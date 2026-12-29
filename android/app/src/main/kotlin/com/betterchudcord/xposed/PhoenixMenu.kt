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
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Switch
import android.widget.TextView
import io.github.libxposed.api.XposedInterface
import io.github.libxposed.api.XposedModule
import org.json.JSONObject
import java.lang.ref.WeakReference

/**
 * Adds a "BetterChudcord" native row to Discord Phoenix's in-app Settings screen and opens a
 * native settings dialog when it is tapped.
 *
 * Phoenix ("leyline") renders its UI with custom Android views whose accessibility node ids
 * carry test tags such as `settings-phone` and `settings.row.privacy`. Those ids are not stored
 * as View tags, so we query `View.createAccessibilityNodeInfo()`, locate the privacy row, walk
 * up to its containing vertical list (`hc$a`), and insert our own Android Button as a real
 * sibling of that row. It therefore scrolls and lays out with the settings list instead of
 * floating above it.
 */
object PhoenixMenu {
    private const val TAG = "BetterChudcord"
    private const val SETTINGS_ROOT_ID = "settings-phone"
    private const val ROW_ID_PREFIX = "settings.row."
    private const val PREFERRED_ANCHOR = "settings.row.privacy"
    private const val SETTINGS_LIST_CLASS = "com.discord.nativeapp.leyline.hc\$a"
    private const val ROW_TEXT = "BetterChudcord"

    private var moduleRef: XposedModule? = null
    private val mainHandler = Handler(Looper.getMainLooper())

    @Volatile
    private var currentActivity: WeakReference<Activity>? = null

    private var pendingRoot: WeakReference<View>? = null
    private var rowRef: WeakReference<View>? = null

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
                        if (activity != null) currentActivity = WeakReference(activity)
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
        if (rowRef?.get()?.isAttachedToWindow == true) return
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
        if (rowRef?.get()?.isAttachedToWindow == true) return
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
        if (!settingsRootSeen || anchor == null) return
        installRow(anchor)
    }

    private fun installRow(anchor: View) {
        var current: View? = anchor
        var container: ViewGroup? = null
        var rowWrapper: View? = null
        while (current != null) {
            val parent = current.parent as? ViewGroup ?: break
            if (parent.javaClass.name == SETTINGS_LIST_CLASS || parent is LinearLayout) {
                container = parent
                rowWrapper = current
                break
            }
            current = parent
        }
        if (container == null || rowWrapper == null) {
            log("settings list container not found for BetterChudcord row")
            return
        }

        val activity = findActivity(container.context) ?: currentActivity?.get()
        if (activity == null) {
            log("no activity available for BetterChudcord row")
            return
        }

        val lp = rowWrapper.layoutParams
        val params = cloneLayoutParams(lp, rowWrapper.width, rowWrapper.height)
        val row = buildRow(rowWrapper.context, rowWrapper.width, rowWrapper.height)
        row.setOnClickListener {
            runCatching { showDialog(activity) }
                .onFailure { log("failed to show BetterChudcord menu: $it") }
        }
        val index = (container.indexOfChild(rowWrapper) + 1).coerceAtMost(container.childCount)
        container.addView(row, index, params)
        rowRef = WeakReference(row)
        log("injected native BetterChudcord row into ${container.javaClass.name} at $index (lp=${lp?.javaClass?.name})")
    }

    private fun cloneLayoutParams(source: ViewGroup.LayoutParams?, width: Int, height: Int): ViewGroup.LayoutParams {
        if (source != null) {
            runCatching {
                val copy = source.javaClass
                    .getConstructor(ViewGroup.LayoutParams::class.java)
                    .newInstance(source)
                copy.width = width
                copy.height = height
                return copy
            }
            runCatching {
                return source.javaClass
                    .getConstructor(Int::class.javaPrimitiveType, Int::class.javaPrimitiveType)
                    .newInstance(width, height)
            }
        }
        return ViewGroup.LayoutParams(width, height)
    }

    private fun buildRow(context: Context, width: Int, height: Int): Button {
        val density = context.resources.displayMetrics.density
        val row = Button(context)
        row.text = ROW_TEXT
        row.isAllCaps = false
        row.gravity = Gravity.CENTER_VERTICAL or Gravity.START
        row.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
        row.setTextColor(Color.rgb(242, 243, 245))
        val inset = (density * 44f).toInt().coerceAtMost((width * 0.25f).toInt())
        row.setPadding(inset, 0, (density * 16f).toInt(), 0)
        row.background = GradientDrawable().apply {
            setColor(Color.rgb(43, 45, 49))
            cornerRadius = density * 6f
        }
        row.isClickable = true
        row.isFocusable = true
        row.contentDescription = ROW_TEXT
        row.layoutParams = ViewGroup.LayoutParams(width, height)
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
            "No Track",
            "Block Sentry, AppsFlyer and crash reporting",
            NativeSettings.noTrackEnabled(),
        ) { checked -> setNoTrack(checked) }

        container.addView(sectionHeader(activity, dp, "Legacy ReactJS features (not yet on Phoenix)"))
        val pending = listOf(
            "Developer Settings",
            "Fake Nitro",
            "Unindent",
            "Don't Round My Timestamps",
            "Platform Spoof (iOS)",
            "Hide Typing Indicator",
            "Hide Friend Request Badge",
            "Silent Typing",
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

    private fun setNoTrack(checked: Boolean) {
        val updated = NativeSettings.updateLegacy("noTrack", checked)
        if (updated == null) {
            log("failed to write noTrack to settings.json")
            return
        }
        log("menu set noTrack=$checked")
        runCatching {
            val prefs = moduleRef?.getRemotePreferences(ClientMode.PREFS) ?: return
            val raw = prefs.getString(ClientMode.LEGACY_SETTINGS_KEY, null)
            val remote = if (raw != null) {
                runCatching { JSONObject(raw) }.getOrDefault(JSONObject())
            } else {
                JSONObject()
            }
            remote.put("noTrack", checked)
            prefs.edit().putString(ClientMode.LEGACY_SETTINGS_KEY, remote.toString()).commit()
            log("menu synced remote legacy_settings noTrack=$checked")
        }.onFailure { log("menu remote noTrack sync failed: $it") }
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
}
