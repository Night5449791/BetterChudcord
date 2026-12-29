package com.betterchudcord.xposed

import android.app.Activity
import android.app.AlertDialog
import android.content.BroadcastReceiver
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.view.accessibility.AccessibilityNodeInfo
import android.content.Context
import android.content.ContextWrapper
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.AdapterView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Switch
import android.widget.TextView
import io.github.libxposed.api.XposedInterface
import io.github.libxposed.api.XposedModule
import org.json.JSONObject
import java.lang.ref.WeakReference
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicInteger

/**
 * Adds a "BetterChudcord" row to Discord Phoenix's in-app settings screen and opens a
 * native settings dialog when it is tapped.
 *
 * The Phoenix settings screen is a native Android view tree whose rows carry test ids
 * such as `settings.row.account` in the view tag `R.id.react_test_id` (shown as the
 * resource-id by accessibility / uiautomator). We hook view attachment and
 * `ViewGroup.addView`, look for those rows, and insert a sibling row that copies the
 * layout and text styling of the row next to it.
 */
object PhoenixMenu {
    private const val TAG = "BetterChudcord"
    private const val SETTINGS_ROOT_TAG = "settings-phone"
    private const val ROW_TAG_PREFIX = "settings.row."
    private const val OUR_ROW_TAG = "settings.row.betterchudcord"
    private const val ROW_TEXT = "BetterChudcord"
    private const val FALLBACK_REACT_TEST_ID = 0x7f0a03d9
    private const val SILENT_TYPING = "SilentTyping"

    private var moduleRef: XposedModule? = null
    private val mainHandler = Handler(Looper.getMainLooper())
    private val attachCount = AtomicInteger()
    private val addCount = AtomicInteger()
    private val scanCount = AtomicInteger()
    private val dumpedClasses = ConcurrentHashMap<String, AtomicInteger>()
    private val debugReceiverRegistered = AtomicInteger()

    @Volatile
    private var reactTestIdKey = 0

    @Volatile
    private var currentActivity: WeakReference<Activity>? = null

    private var pendingRoot: WeakReference<View>? = null

    @Volatile
    private var lastSkipLog: String? = null

    private val pendingScan = Runnable {
        val root = pendingRoot?.get()?.takeIf { it.isAttachedToWindow }
            ?: currentActivity?.get()?.window?.decorView
        if (root != null) {
            runCatching { scanNow(root) }
                .onFailure { log("settings scan failed: $it") }
        }
    }

    fun install(module: XposedModule, classLoader: ClassLoader) {
        moduleRef = module
        hookActivityResume(module)
        hookViewAttachment(module)
        hookAddView(module)
    }

    private fun log(message: String) {
        runCatching { moduleRef?.log(Log.INFO, TAG, message) }
            .onFailure { Log.i(TAG, message) }
    }


    private fun debugFields(view: View) {
        val counter = dumpedClasses.getOrPut(view.javaClass.name) { AtomicInteger() }
        if (counter.getAndIncrement() >= 2) return
        val key = reactTestIdKey(view)
        val resolved = runCatching { view.resources.getIdentifier("react_test_id", "id", "com.discord") }.getOrDefault(-1)
        log("debugFields ${view.javaClass.name} key=$key resolved=$resolved tag=${view.tag} cd=${view.contentDescription} a11y=${view.accessibilityDelegate?.javaClass?.name}")
        var cls: Class<*>? = view.javaClass
        while (cls != null && cls.name.startsWith("com.discord")) {
            for (field in cls.declaredFields) {
                runCatching {
                    field.isAccessible = true
                    val value = field.get(view)
                    if (value is String || value is CharSequence || value is Number || value is Boolean) {
                        log("  field ${cls.name}.${field.name}=$value")
                    } else if (value != null) {
                        log("  field ${cls.name}.${field.name}:${value.javaClass.name}")
                    }
                }
            }
            cls = cls.superclass
        }
    }

    private fun hookActivityResume(module: XposedModule) {
        runCatching {
            val onResume = Activity::class.java.getDeclaredMethod("onResume")
            module.hook(onResume).intercept(object : XposedInterface.Hooker {
                override fun intercept(chain: XposedInterface.Chain): Any? {
                    val result = chain.proceed()
                    runCatching {
                        val activity = chain.getThisObject() as? Activity
                        if (activity != null) {
                            currentActivity = WeakReference(activity)
                            log("activity resumed: ${activity.javaClass.name}")
                            if (debugReceiverRegistered.compareAndSet(0, 1)) {
                                val receiver = object : BroadcastReceiver() {
                                    override fun onReceive(context: Context?, intent: Intent?) {
                                        runCatching { debugDumpTree() }.onFailure { log("debugDumpTree failed: $it") }
                                    }
                                }
                                val filter = IntentFilter("com.betterchudcord.DEBUG_TREE")
                                if (Build.VERSION.SDK_INT >= 33) {
                                    activity.registerReceiver(receiver, filter, Context.RECEIVER_EXPORTED)
                                } else {
                                    activity.registerReceiver(receiver, filter)
                                }
                                log("debug receiver registered")
                            }
                        }
                    }
                    return result
                }
            })
        }.onFailure { log("activity resume hook unavailable: $it") }
    }


    private fun debugDumpTree() {
        val root = currentActivity?.get()?.window?.decorView ?: run {
            log("debugDumpTree: no activity")
            return
        }
        log("debugDumpTree start root=${root.javaClass.name}")
        val queue = ArrayDeque<View>()
        queue.add(root)
        var count = 0
        while (queue.isNotEmpty() && count < 1500) {
            val view = queue.removeFirst()
            count++
            val info = runCatching { view.createAccessibilityNodeInfo() }.getOrNull()
            val rid = info?.viewIdResourceName
            val txt = info?.text?.toString()
            val desc = info?.contentDescription?.toString()
            if (!rid.isNullOrEmpty() || !txt.isNullOrEmpty() || !desc.isNullOrEmpty()) {
                log("node ${view.javaClass.name} rid=$rid text=$txt desc=$desc bounds=${view.left},${view.top},${view.right},${view.bottom} tag=${view.tag}")
            }
            if (view is ViewGroup) {
                for (i in 0 until view.childCount) queue.add(view.getChildAt(i))
            }
        }
        log("debugDumpTree end nodes=$count")
    }

    private fun hookViewAttachment(module: XposedModule) {
        runCatching {
            val onAttached = View::class.java.getDeclaredMethod("onAttachedToWindow")
            module.hook(onAttached).intercept(object : XposedInterface.Hooker {
                override fun intercept(chain: XposedInterface.Chain): Any? {
                    val result = chain.proceed()
                    runCatching {
                        val view = chain.getThisObject() as? View ?: return result
                        val n = attachCount.incrementAndGet()
                        val id = testId(view)
                        if (n <= 5 || n % 200 == 0) log("attach#$n ${view.javaClass.name} id=$id")
                        if (id != null) log("attach id=$id class=${view.javaClass.name}")
                        if (view.javaClass.name.startsWith("com.discord.nativeapp.leyline")) debugFields(view)
                        if (isSettingsView(view)) scheduleScan(view.rootView)
                    }
                    return result
                }
            })
            log("hooked View.onAttachedToWindow for Phoenix settings menu")
        }.onFailure { log("view attach hook unavailable: $it") }
    }

    private fun hookAddView(module: XposedModule) {
        runCatching {
            val addView = ViewGroup::class.java.getDeclaredMethod(
                "addView",
                View::class.java,
                Int::class.javaPrimitiveType,
                ViewGroup.LayoutParams::class.java,
            )
            module.hook(addView).intercept(object : XposedInterface.Hooker {
                override fun intercept(chain: XposedInterface.Chain): Any? {
                    val result = chain.proceed()
                    runCatching {
                        val parent = chain.getThisObject() as? ViewGroup ?: return result
                        val child = chain.getArg(0) as? View ?: return result
                        val n = addCount.incrementAndGet()
                        val cid = testId(child)
                        val pid = testId(parent)
                        if (n <= 5 || n % 200 == 0) log("add#$n parent=${parent.javaClass.name} child=${child.javaClass.name} cid=$cid pid=$pid")
                        if (cid != null || pid != null) log("add cid=$cid pid=$pid parent=${parent.javaClass.name} child=${child.javaClass.name}")
                        if (isSettingsView(child) || isSettingsView(parent)) {
                            scheduleScan(parent.rootView ?: parent)
                        }
                    }
                    return result
                }
            })
            log("hooked ViewGroup.addView for Phoenix settings menu")
        }.onFailure { log("addView hook unavailable: $it") }
    }

    private fun reactTestIdKey(view: View): Int {
        val cached = reactTestIdKey
        if (cached != 0) return cached
        val resolved = runCatching {
            val id = view.resources.getIdentifier("react_test_id", "id", "com.discord")
            if (id != 0) id else FALLBACK_REACT_TEST_ID
        }.getOrDefault(FALLBACK_REACT_TEST_ID)
        reactTestIdKey = resolved
        return resolved
    }

    private fun testId(view: View): String? {
        val key = reactTestIdKey(view)
        if (key != 0) {
            val tag = runCatching { view.getTag(key) }.getOrNull()
            if (tag is String && tag.isNotEmpty()) return tag
        }
        val tag = runCatching { view.tag }.getOrNull()
        return tag as? String
    }

    private fun isSettingsView(view: View): Boolean {
        val id = testId(view)
        if (id == SETTINGS_ROOT_TAG || id?.startsWith(ROW_TAG_PREFIX) == true) return true
        val parent = view.parent as? View ?: return false
        val parentId = testId(parent) ?: return false
        return parentId == SETTINGS_ROOT_TAG ||
            parentId.startsWith(ROW_TAG_PREFIX) ||
            parentId.startsWith("settings.")
    }

    private fun scheduleScan(root: View?) {
        if (root == null) return
        pendingRoot = WeakReference(root)
        mainHandler.removeCallbacks(pendingScan)
        mainHandler.postDelayed(pendingScan, 150L)
    }

    private fun scanNow(root: View) {
        val sc = scanCount.incrementAndGet()
        val rows = ArrayList<View>()
        var existing = false
        val stack = ArrayDeque<View>()
        stack.add(root)
        while (stack.isNotEmpty()) {
            val view = stack.removeLast()
            val id = testId(view)
            if (id == OUR_ROW_TAG) {
                existing = true
                break
            }
            if (id != null && id.startsWith(ROW_TAG_PREFIX)) rows.add(view)
            if (view is ViewGroup) {
                for (i in view.childCount - 1 downTo 0) stack.add(view.getChildAt(i))
            }
        }
        if (sc <= 5 || rows.isNotEmpty()) log("scan#$sc rows=${rows.size} existing=$existing root=${root.javaClass.name}")
        if (existing || rows.isEmpty()) return

        val context = root.context
        if (!isPhoenixActive(context)) {
            val reason = "ReactJS client active; Phoenix BetterChudcord row skipped"
            if (reason != lastSkipLog) {
                lastSkipLog = reason
                log(reason)
            }
            return
        }

        val anchor = rows.last()
        val parent = anchor.parent as? ViewGroup ?: return
        val parentClass = parent.javaClass.name
        if (parentClass.contains("RecyclerView") || parent is AdapterView<*>) {
            val reason = "settings rows use $parentClass; BetterChudcord row skipped"
            if (reason != lastSkipLog) {
                lastSkipLog = reason
                log(reason)
            }
            return
        }

        val row = buildRow(context, anchor)
        val key = reactTestIdKey(anchor)
        if (key != 0) runCatching { row.setTag(key, OUR_ROW_TAG) }
        row.setOnClickListener {
            val activity = findActivity(context) ?: currentActivity?.get()
            if (activity == null) {
                log("no activity available to show BetterChudcord menu")
            } else {
                runCatching { showDialog(activity) }
                    .onFailure { log("failed to show BetterChudcord menu: $it") }
            }
        }

        val index = (parent.indexOfChild(anchor) + 1).coerceAtMost(parent.childCount)
        parent.addView(row, index, copyLayoutParams(anchor.layoutParams))
        lastSkipLog = null
        log("injected BetterChudcord row into $parentClass at index $index (settings rows=${rows.size})")
    }

    private fun copyLayoutParams(lp: ViewGroup.LayoutParams?): ViewGroup.LayoutParams {
        if (lp == null) {
            return ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
            )
        }
        if (lp is LinearLayout.LayoutParams) {
            val copy = LinearLayout.LayoutParams(lp.width, lp.height)
            copy.weight = lp.weight
            copy.gravity = lp.gravity
            copy.leftMargin = lp.leftMargin
            copy.topMargin = lp.topMargin
            copy.rightMargin = lp.rightMargin
            copy.bottomMargin = lp.bottomMargin
            return copy
        }
        val copy = ViewGroup.MarginLayoutParams(lp.width, lp.height)
        if (lp is ViewGroup.MarginLayoutParams) {
            copy.leftMargin = lp.leftMargin
            copy.topMargin = lp.topMargin
            copy.rightMargin = lp.rightMargin
            copy.bottomMargin = lp.bottomMargin
        }
        return copy
    }

    private fun buildRow(context: Context, anchor: View): Button {
        val row = Button(context)
        row.text = ROW_TEXT
        row.isAllCaps = false
        row.gravity = Gravity.CENTER_VERTICAL or Gravity.START

        val label = findFirstTextView(anchor)
        if (label != null) {
            runCatching {
                row.setTextSize(TypedValue.COMPLEX_UNIT_PX, label.textSize)
                row.setTextColor(label.textColors)
                row.typeface = label.typeface
                row.letterSpacing = label.letterSpacing
            }
        }
        val labelInset = label?.let { textLeftInAnchor(anchor, it) } ?: anchor.paddingLeft
        runCatching {
            row.setPadding(labelInset.coerceAtLeast(anchor.paddingLeft), 0, anchor.paddingRight, 0)
            val anchorHeight = anchor.height
            val fallbackHeight = anchor.minimumHeight
            if (anchorHeight > 0) row.minimumHeight = anchorHeight
            else if (fallbackHeight > 0) row.minimumHeight = fallbackHeight
            val background = anchor.background?.constantState?.newDrawable(context.resources)?.mutate()
            if (background != null) row.background = background
            else row.background = null
        }
        row.isClickable = true
        row.isFocusable = true
        row.contentDescription = ROW_TEXT
        return row
    }

    private fun findFirstTextView(view: View): TextView? {
        if (view is TextView && view.text?.isNotEmpty() == true) return view
        if (view is ViewGroup) {
            for (i in 0 until view.childCount) {
                findFirstTextView(view.getChildAt(i))?.let { return it }
            }
        }
        return null
    }

    private fun textLeftInAnchor(anchor: View, label: TextView): Int {
        var x = 0
        var current: View? = label
        while (current != null && current !== anchor) {
            x += current.left
            current = current.parent as? View
        }
        return if (current === anchor) x else anchor.paddingLeft
    }

    private fun isPhoenixActive(context: Context): Boolean = runCatching {
        context.getSharedPreferences("discord_fat_client", Context.MODE_PRIVATE)
            .getString("launch_client", null) == ClientMode.PHOENIX
    }.getOrDefault(false)

    private fun findActivity(context: Context): Activity? {
        var current: Context? = context
        var depth = 0
        while (current is ContextWrapper && depth++ < 8) {
            if (current is Activity) return current
            current = current.baseContext
        }
        return current as? Activity
    }

    private fun showDialog(activity: Activity) {
        val density = activity.resources.displayMetrics.density
        val dp: (Int) -> Int = { value -> (value * density + 0.5f).toInt() }

        val container = LinearLayout(activity).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(24), dp(8), dp(24), dp(12))
        }
        val scroll = ScrollView(activity).apply {
            addView(container)
        }

        container.addView(sectionHeader(activity, dp, "Phoenix"))

        val pluginEnabled = readPluginEnabled(SILENT_TYPING)
        addSwitch(
            container,
            activity,
            dp,
            "Silent Typing",
            "Hide your typing indicator (Equicord plugin, hot-reloads)",
            pluginEnabled,
        ) { checked -> setPluginEnabled(SILENT_TYPING, checked) }

        val globally = readPluginSetting(SILENT_TYPING, "enabledGlobally", true)
        addSwitch(
            container,
            activity,
            dp,
            "Silent Typing: enabled globally",
            "Plugin option: hide typing everywhere instead of using location lists",
            globally,
        ) { checked -> setPluginSetting(SILENT_TYPING, "enabledGlobally", checked) }

        addSwitch(
            container,
            activity,
            dp,
            "No Track",
            "Block Sentry, AppsFlyer and crash reporting",
            NativeSettings.noTrackEnabled(),
        ) { checked ->
            val updated = NativeSettings.updateLegacy("noTrack", checked)
            if (updated == null) {
                log("failed to write noTrack to settings.json")
            } else {
                log("menu set noTrack=$checked")
            }
        }

        container.addView(sectionHeader(activity, dp, "Legacy ReactJS features (not yet on Phoenix)"))
        val pending = listOf(
            "Developer Settings",
            "Fake Nitro",
            "Unindent",
            "Don't Round My Timestamps",
            "Platform Spoof (iOS)",
            "Hide Typing Indicator",
            "Hide Friend Request Badge",
        )
        for (label in pending) addUnavailableRow(container, activity, dp, label)

        val note = TextView(activity).apply {
            text = "Those features only work in the ReactJS client for now."
            textSize = 12f
            alpha = 0.6f
            setPadding(0, dp(4), 0, dp(8))
        }
        container.addView(note)

        AlertDialog.Builder(activity)
            .setTitle("BetterChudcord")
            .setView(scroll)
            .setPositiveButton("Close", null)
            .show()
    }

    private fun sectionHeader(context: Context, dp: (Int) -> Int, title: String): TextView =
        TextView(context).apply {
            text = title
            textSize = 13f
            alpha = 0.7f
            setPadding(0, dp(12), 0, dp(4))
        }

    private fun addSwitch(
        parent: LinearLayout,
        context: Context,
        dp: (Int) -> Int,
        title: String,
        summary: String,
        checked: Boolean,
        onChange: (Boolean) -> Unit,
    ) {
        val row = LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(0, dp(10), 0, dp(10))
        }
        val textColumn = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
        }
        textColumn.addView(TextView(context).apply {
            text = title
            textSize = 16f
        })
        textColumn.addView(TextView(context).apply {
            text = summary
            textSize = 12f
            alpha = 0.7f
        })
        val toggle = Switch(context).apply {
            isChecked = checked
            setOnCheckedChangeListener { _, value ->
                runCatching { onChange(value) }
                    .onFailure { log("menu toggle failed: $it") }
            }
        }
        row.addView(textColumn)
        row.addView(toggle)
        parent.addView(row)
    }

    private fun addUnavailableRow(
        parent: LinearLayout,
        context: Context,
        dp: (Int) -> Int,
        title: String,
    ) {
        val row = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            alpha = 0.45f
            setPadding(0, dp(6), 0, dp(6))
        }
        row.addView(TextView(context).apply {
            text = title
            textSize = 15f
        })
        row.addView(TextView(context).apply {
            text = "Not available in Phoenix yet"
            textSize = 12f
        })
        parent.addView(row)
    }

    private fun readPluginEnabled(name: String): Boolean {
        val file = NativeSettings.equicordSettingsFile() ?: return false
        val root = NativeSettings.readJson(file)
        return root.optJSONObject("plugins")?.optJSONObject(name)?.optBoolean("enabled", false) ?: false
    }

    private fun readPluginSetting(name: String, key: String, fallback: Boolean): Boolean {
        val file = NativeSettings.equicordSettingsFile() ?: return fallback
        val root = NativeSettings.readJson(file)
        val record = root.optJSONObject("plugins")?.optJSONObject(name) ?: return fallback
        return if (record.has(key)) record.optBoolean(key, fallback) else fallback
    }

    private fun setPluginEnabled(name: String, enabled: Boolean) {
        val updated = NativeSettings.updateEquicord { root ->
            val plugins = root.optJSONObject("plugins") ?: JSONObject().also { root.put("plugins", it) }
            val record = plugins.optJSONObject(name) ?: JSONObject().also { plugins.put(name, it) }
            record.put("enabled", enabled)
        }
        if (updated == null) {
            log("failed to update $name enabled=$enabled")
        } else {
            log("menu set $name enabled=$enabled")
        }
    }

    private fun setPluginSetting(name: String, key: String, value: Boolean) {
        val updated = NativeSettings.updateEquicord { root ->
            val plugins = root.optJSONObject("plugins") ?: JSONObject().also { root.put("plugins", it) }
            val record = plugins.optJSONObject(name) ?: JSONObject().also { plugins.put(name, it) }
            record.put(key, value)
        }
        if (updated == null) {
            log("failed to update $name.$key=$value")
        } else {
            log("menu set $name.$key=$value")
        }
    }
}
