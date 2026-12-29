package com.betterchudcord.xposed

import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.content.ContextWrapper
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.ViewTreeObserver
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Switch
import android.widget.TextView
import io.github.libxposed.api.XposedInterface
import io.github.libxposed.api.XposedModule
import org.json.JSONObject
import java.lang.ref.WeakReference

/**
 * Adds a "BetterChudcord" entry to Discord Phoenix's in-app Settings screen and opens a
 * native settings dialog when it is tapped.
 *
 * Phoenix ("leyline") renders its UI with custom Android views whose accessibility node
 * ids carry test tags such as `settings-phone` and `settings.row.privacy`. Those ids are
 * not stored as View tags, so we query `View.createAccessibilityNodeInfo()` on the view
 * tree, find the privacy row, and place a native overlay button directly beneath it in
 * the Activity's content FrameLayout. An OnPreDrawListener keeps the button aligned while
 * the settings list scrolls and hides it when the settings screen closes.
 */
object PhoenixMenu {
    private const val TAG = "BetterChudcord"
    private const val SETTINGS_ROOT_ID = "settings-phone"
    private const val ROW_ID_PREFIX = "settings.row."
    private const val PREFERRED_ANCHOR = "settings.row.privacy"
    private const val ROW_TEXT = "BetterChudcord"
    private const val SILENT_TYPING = "SilentTyping"

    private var moduleRef: XposedModule? = null
    private val mainHandler = Handler(Looper.getMainLooper())

    @Volatile
    private var currentActivity: WeakReference<Activity>? = null

    private var pendingRoot: WeakReference<View>? = null
    private var anchorRef: WeakReference<View>? = null
    private var contentRef: WeakReference<FrameLayout>? = null
    private var overlayRef: WeakReference<FrameLayout>? = null
    private var buttonRef: WeakReference<Button>? = null
    private var preDrawListener: ViewTreeObserver.OnPreDrawListener? = null

    private val pendingScan = Runnable {
        val root = pendingRoot?.get()?.takeIf { it.isAttachedToWindow }
            ?: currentActivity?.get()?.window?.decorView
        if (root != null) {
            runCatching { scanNow(root) }
                .onFailure { log("settings scan failed: $it") }
        }
    }

    fun install(module: XposedModule) {
        moduleRef = module
        hookActivityResume(module)
        hookViewAttachment(module)
        hookAddView(module)
    }

    private fun log(message: String) {
        runCatching { moduleRef?.log(Log.INFO, TAG, message) }
            .onFailure { Log.i(TAG, message) }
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
                            hideOverlay()
                        }
                    }
                    return result
                }
            })
        }.onFailure { log("activity resume hook unavailable: $it") }
    }

    private fun hookViewAttachment(module: XposedModule) {
        runCatching {
            val onAttached = View::class.java.getDeclaredMethod("onAttachedToWindow")
            module.hook(onAttached).intercept(object : XposedInterface.Hooker {
                override fun intercept(chain: XposedInterface.Chain): Any? {
                    val result = chain.proceed()
                    runCatching {
                        val view = chain.getThisObject() as? View ?: return result
                        if (view.javaClass.name.startsWith("com.discord.nativeapp.leyline")) {
                            scheduleScan(view.rootView)
                        }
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
                        if (child.javaClass.name.startsWith("com.discord.nativeapp.leyline")) {
                            scheduleScan(parent.rootView ?: parent)
                        }
                    }
                    return result
                }
            })
            log("hooked ViewGroup.addView for Phoenix settings menu")
        }.onFailure { log("addView hook unavailable: $it") }
    }

    private fun scheduleScan(root: View?) {
        if (root == null) return
        if (anchorRef?.get()?.isAttachedToWindow == true) return
        pendingRoot = WeakReference(root)
        mainHandler.removeCallbacks(pendingScan)
        mainHandler.postDelayed(pendingScan, 300L)
    }

    private fun accessibilityId(view: View): String? = runCatching {
        val info = view.createAccessibilityNodeInfo() ?: return null
        val id = info.viewIdResourceName
        if (Build.VERSION.SDK_INT < 30) runCatching { info.recycle() }
        id
    }.getOrNull()

    private fun scanNow(root: View) {
        if (anchorRef?.get()?.isAttachedToWindow == true) return
        if (!isPhoenixActive(root.context)) return

        val stack = ArrayDeque<View>()
        stack.add(root)
        var settingsRootSeen = false
        val rows = ArrayList<View>()
        var preferred: View? = null
        while (stack.isNotEmpty()) {
            val view = stack.removeLast()
            val id = accessibilityId(view)
            if (id == SETTINGS_ROOT_ID) settingsRootSeen = true
            if (id == PREFERRED_ANCHOR) preferred = view
            else if (id != null && id.startsWith(ROW_ID_PREFIX)) rows.add(view)
            if (view is ViewGroup) {
                for (i in view.childCount - 1 downTo 0) stack.add(view.getChildAt(i))
            }
        }
        val anchor = preferred ?: rows.firstOrNull()
        if (!settingsRootSeen || anchor == null) {
            hideOverlay()
            return
        }
        installOverlay(anchor)
    }

    private fun installOverlay(anchor: View) {
        val activity = findActivity(anchor.context) ?: currentActivity?.get()
        val content = activity?.findViewById<View>(android.R.id.content) as? FrameLayout
        if (activity == null || content == null) {
            log("no activity/content available for BetterChudcord menu")
            return
        }
        val existing = overlayRef?.get()
        if (buttonRef?.get() != null && existing?.parent === content) {
            anchorRef = WeakReference(anchor)
            updatePosition()
            return
        }

        val overlay = FrameLayout(activity).apply {
            isClickable = false
            isFocusable = false
        }
        val button = buildRow(activity, anchor)
        button.setOnClickListener {
            runCatching { showDialog(activity) }
                .onFailure { log("failed to show BetterChudcord menu: $it") }
        }
        overlay.addView(button)
        content.addView(
            overlay,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT,
            ),
        )

        anchorRef = WeakReference(anchor)
        contentRef = WeakReference(content)
        overlayRef = WeakReference(overlay)
        buttonRef = WeakReference(button)

        val listener = object : ViewTreeObserver.OnPreDrawListener {
            override fun onPreDraw(): Boolean {
                updatePosition()
                return true
            }
        }
        content.viewTreeObserver.addOnPreDrawListener(listener)
        preDrawListener = listener
        updatePosition()
        log("injected BetterChudcord row below $PREFERRED_ANCHOR")
    }

    private fun updatePosition() {
        val anchor = anchorRef?.get()
        val button = buttonRef?.get()
        val content = contentRef?.get()
        val overlay = overlayRef?.get()
        if (anchor == null || button == null || content == null || overlay == null) {
            hideOverlay()
            return
        }
        if (!anchor.isAttachedToWindow || !content.isAttachedToWindow) {
            hideOverlay()
            return
        }
        val anchorLoc = IntArray(2)
        val contentLoc = IntArray(2)
        anchor.getLocationInWindow(anchorLoc)
        content.getLocationInWindow(contentLoc)
        val density = content.resources.displayMetrics.density
        val gap = (density * 2f).toInt()
        val x = anchorLoc[0] - contentLoc[0]
        val top = anchorLoc[1] - contentLoc[1] + anchor.height + gap
        val width = anchor.width.coerceAtLeast(1)
        val height = anchor.height.coerceAtLeast((density * 48f).toInt())
        val headerBottom = (density * 231f).toInt()
        val visible = top + height <= content.height && top >= headerBottom - height / 2
        if (!visible) {
            button.visibility = View.GONE
            return
        }
        button.visibility = View.VISIBLE
        val lp = button.layoutParams as FrameLayout.LayoutParams
        if (lp.width != width || lp.height != height || lp.leftMargin != x || lp.topMargin != top) {
            lp.width = width
            lp.height = height
            lp.leftMargin = x
            lp.topMargin = top
            lp.gravity = Gravity.TOP or Gravity.START
            button.layoutParams = lp
        }
    }

    private fun hideOverlay() {
        val listener = preDrawListener
        val content = contentRef?.get()
        if (listener != null && content != null) {
            runCatching { content.viewTreeObserver.removeOnPreDrawListener(listener) }
        }
        preDrawListener = null
        overlayRef?.get()?.let { overlay ->
            (overlay.parent as? ViewGroup)?.removeView(overlay)
        }
        anchorRef = null
        contentRef = null
        overlayRef = null
        buttonRef = null
    }

    private fun buildRow(context: Context, anchor: View): Button {
        val density = context.resources.displayMetrics.density
        val row = Button(context)
        row.text = ROW_TEXT
        row.isAllCaps = false
        row.gravity = Gravity.CENTER_VERTICAL or Gravity.START
        row.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
        row.setTextColor(Color.rgb(242, 243, 245))
        val inset = (density * 44f).toInt().coerceAtMost((anchor.width * 0.25f).toInt())
        row.setPadding(inset, 0, (density * 16f).toInt(), 0)
        val background = GradientDrawable().apply {
            setColor(Color.rgb(43, 45, 49))
            cornerRadius = density * 6f
        }
        row.background = background
        row.isClickable = true
        row.isFocusable = true
        row.contentDescription = ROW_TEXT
        row.layoutParams = FrameLayout.LayoutParams(anchor.width, anchor.height).apply {
            gravity = Gravity.TOP or Gravity.START
        }
        return row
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
        val scroll = ScrollView(activity).apply { addView(container) }

        container.addView(sectionHeader(activity, dp, "Phoenix"))

        addSwitch(
            container,
            activity,
            dp,
            "Silent Typing",
            "Hide your typing indicator (Equicord plugin, hot-reloads)",
            readPluginEnabled(SILENT_TYPING),
        ) { checked -> setPluginEnabled(SILENT_TYPING, checked) }

        addSwitch(
            container,
            activity,
            dp,
            "Silent Typing: enabled globally",
            "Plugin option: hide typing everywhere instead of using location lists",
            readPluginSetting(SILENT_TYPING, "enabledGlobally", true),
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
        return NativeSettings.readJson(file)
            .optJSONObject("plugins")?.optJSONObject(name)?.optBoolean("enabled", false) ?: false
    }

    private fun readPluginSetting(name: String, key: String, fallback: Boolean): Boolean {
        val file = NativeSettings.equicordSettingsFile() ?: return fallback
        val record = NativeSettings.readJson(file)
            .optJSONObject("plugins")?.optJSONObject(name) ?: return fallback
        return if (record.has(key)) record.optBoolean(key, fallback) else fallback
    }

    private fun setPluginEnabled(name: String, enabled: Boolean) {
        val updated = NativeSettings.updateEquicord { root ->
            val plugins = root.optJSONObject("plugins") ?: JSONObject().also { root.put("plugins", it) }
            val record = plugins.optJSONObject(name) ?: JSONObject().also { plugins.put(name, it) }
            record.put("enabled", enabled)
        }
        log(if (updated == null) "failed to update $name enabled=$enabled"
            else "menu set $name enabled=$enabled")
    }

    private fun setPluginSetting(name: String, key: String, value: Boolean) {
        val updated = NativeSettings.updateEquicord { root ->
            val plugins = root.optJSONObject("plugins") ?: JSONObject().also { root.put("plugins", it) }
            val record = plugins.optJSONObject(name) ?: JSONObject().also { plugins.put(name, it) }
            record.put(key, value)
        }
        log(if (updated == null) "failed to update $name.$key=$value"
            else "menu set $name.$key=$value")
    }
}
