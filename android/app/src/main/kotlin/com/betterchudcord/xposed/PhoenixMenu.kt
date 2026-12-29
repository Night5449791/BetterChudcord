package com.betterchudcord.xposed

import android.app.Activity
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
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Switch as AndroidSwitch
import android.widget.TextView
import io.github.libxposed.api.XposedInterface
import io.github.libxposed.api.XposedModule
import java.lang.ref.WeakReference

/**
 * Adds a native "BetterChudcord" entry to Discord Phoenix's in-app Settings screen and opens
 * a native in-app BetterChudcord settings page (not an Android AlertDialog) when tapped.
 *
 * Phoenix ("leyline") renders its settings with custom Android views whose accessibility node
 * ids carry test tags such as `settings-phone` and `settings.row.privacy`. Those ids are not
 * stored as View tags, so we query `View.createAccessibilityNodeInfo()`, locate the privacy
 * row, and insert a Discord-styled row into the settings list. Tapping it swaps the settings
 * screen content for our BetterChudcord settings page; Back restores the original content.
 */
object PhoenixMenu {
    private const val TAG = "BetterChudcord"
    private const val SETTINGS_ROOT_ID = "settings-phone"
    private const val ROW_ID_PREFIX = "settings.row."
    private const val PREFERRED_ANCHOR = "settings.row.privacy"
    private const val ROW_TEXT = "BetterChudcord"

    private const val COLOR_BG = 0xFF1E1F22.toInt()
    private const val COLOR_ROW = 0xFF2B2D31.toInt()
    private const val COLOR_TEXT = 0xFFF2F3F5.toInt()
    private const val COLOR_MUTED = 0xFF949BA4.toInt()
    private const val COLOR_DIVIDER = 0xFF3F4147.toInt()
    private const val COLOR_BRAND = 0xFF5865F2.toInt()

    private var moduleRef: XposedModule? = null
    private val mainHandler = Handler(Looper.getMainLooper())

    @Volatile
    private var currentActivity: WeakReference<Activity>? = null

    private var pendingRoot: WeakReference<View>? = null
    private var rowRef: WeakReference<View>? = null
    private var settingsRootRef: WeakReference<ViewGroup>? = null
    private var pageRef: WeakReference<View>? = null
    private var hiddenChildren: List<Pair<View, Int>> = emptyList()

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
        if (rowRef?.get()?.isAttachedToWindow == true || pageRef?.get()?.isAttachedToWindow == true) return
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
        var settingsRoot: ViewGroup? = null
        val rows = ArrayList<View>()
        var preferred: View? = null
        while (stack.isNotEmpty()) {
            val view = stack.removeLast()
            val id = accessibilityId(view)
            if (id == SETTINGS_ROOT_ID) settingsRoot = view as? ViewGroup
            if (id == PREFERRED_ANCHOR) preferred = view
            else if (id != null && id.startsWith(ROW_ID_PREFIX)) rows.add(view)
            if (view is ViewGroup) {
                for (i in view.childCount - 1 downTo 0) stack.add(view.getChildAt(i))
            }
        }
        val anchor = preferred ?: rows.firstOrNull()
        if (settingsRoot == null || anchor == null) return
        settingsRootRef = WeakReference(settingsRoot)
        installRow(anchor, settingsRoot)
    }

    private fun installRow(anchor: View, settingsRoot: ViewGroup) {
        var current: View? = anchor
        var container: ViewGroup? = null
        var rowWrapper: View? = null
        while (current != null) {
            val parent = current.parent as? ViewGroup ?: break
            if (parent is LinearLayout) {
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
        val row = buildRow(rowWrapper.context, ROW_TEXT, rowWrapper.height, anchor.background)
        row.setOnClickListener {
            runCatching { openSettingsPage(activity, settingsRoot) }
                .onFailure { log("failed to show BetterChudcord settings page: $it") }
        }
        val index = (container.indexOfChild(rowWrapper) + 1).coerceAtMost(container.childCount)
        container.addView(row, index, params)
        rowRef = WeakReference(row)
        log("injected native BetterChudcord settings row into ${container.javaClass.name} at $index")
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

    private fun dp(context: Context, value: Float): Int =
        (value * context.resources.displayMetrics.density + 0.5f).toInt()

    /** A Discord-styled settings row: icon, label, optional summary, chevron or switch. */
    private fun buildRow(
        context: Context,
        title: String,
        height: Int,
        rowBackground: android.graphics.drawable.Drawable? = null,
        summary: String? = null,
        checked: Boolean? = null,
        disabled: Boolean = false,
    ): LinearLayout {
        val row = LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(context, 13f), 0, dp(context, 16f), 0)
            minimumHeight = height
            isClickable = checked == null && !disabled
            isFocusable = isClickable
            alpha = if (disabled) 0.45f else 1f
            contentDescription = title
        }
        val bg = rowBackground?.constantState?.newDrawable(context.resources)?.mutate()
            ?: GradientDrawable().apply { setColor(COLOR_ROW) }
        row.background = bg

        val icon = TextView(context).apply {
            text = "B"
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            setTextColor(Color.WHITE)
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(COLOR_BRAND)
            }
        }
        row.addView(icon, LinearLayout.LayoutParams(dp(context, 19f), dp(context, 19f)))

        val textColumn = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
            setPadding(dp(context, 13f), 0, dp(context, 8f), 0)
        }
        textColumn.addView(TextView(context).apply {
            text = title
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            setTextColor(COLOR_TEXT)
        })
        if (summary != null) {
            textColumn.addView(TextView(context).apply {
                text = summary
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                setTextColor(COLOR_MUTED)
            })
        }
        row.addView(textColumn)

        if (checked != null) {
            val toggle = AndroidSwitch(context).apply {
                isChecked = checked
                isEnabled = !disabled
            }
            row.addView(toggle)
        } else {
            row.addView(TextView(context).apply {
                text = "›"
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 24f)
                setTextColor(COLOR_MUTED)
                gravity = Gravity.CENTER
            })
        }
        return row
    }

    private fun openSettingsPage(activity: Activity, settingsRoot: ViewGroup) {
        if (pageRef?.get()?.isAttachedToWindow == true) return
        hiddenChildren = (0 until settingsRoot.childCount).map { i ->
            val child = settingsRoot.getChildAt(i)
            child to child.visibility
        }
        for ((child, _) in hiddenChildren) child.visibility = View.GONE

        val density = activity.resources.displayMetrics.density
        fun dp(value: Float): Int = (value * density + 0.5f).toInt()

        val page = LinearLayout(activity).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(COLOR_BG)
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT,
            )
        }

        val statusBar = dp(32f)
        val header = LinearLayout(activity).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(COLOR_BG)
            setPadding(dp(12f), dp(12f) + statusBar, dp(16f), dp(12f))
        }
        val back = TextView(activity).apply {
            text = "‹"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 30f)
            setTextColor(COLOR_TEXT)
            setPadding(dp(4f), 0, dp(16f), 0)
            setOnClickListener { closeSettingsPage() }
        }
        header.addView(back, LinearLayout.LayoutParams(dp(40f), dp(48f)))
        header.addView(TextView(activity).apply {
            text = ROW_TEXT
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 20f)
            setTextColor(COLOR_TEXT)
        })
        page.addView(header, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            dp(56f) + statusBar,
        ))
        page.addView(divider(activity))

        val content = LinearLayout(activity).apply {
            orientation = LinearLayout.VERTICAL
        }
        content.addView(sectionHeader(activity, "Phoenix"))

        val noTrackRow = buildRow(
            activity,
            "No Track",
            dp(56f),
            summary = "Block Sentry, AppsFlyer and crash reporting",
            checked = NativeSettings.noTrackEnabled(),
        )
        val toggle = noTrackRow.getChildAt(2) as AndroidSwitch
        toggle.setOnCheckedChangeListener { _, checked -> setNoTrack(checked) }
        content.addView(noTrackRow)
        content.addView(divider(activity))

        val fakeNitroRow = buildRow(
            activity,
            "Fake Nitro",
            dp(56f),
            summary = "Bypass Nitro emoji capability checks (more options in Manager)",
            checked = NativeSettings.legacyPluginEnabled("fakeNitro"),
        )
        val fakeNitroToggle = fakeNitroRow.getChildAt(2) as AndroidSwitch
        fakeNitroToggle.setOnCheckedChangeListener { _, checked ->
            val ok = NativeSettings.updateLegacyPlugin("fakeNitro", checked)
            log(if (ok) "menu set fakeNitro=$checked" else "failed to write fakeNitro=$checked")
        }
        content.addView(fakeNitroRow)
        content.addView(divider(activity))

        content.addView(sectionHeader(activity, "Legacy ReactJS features (not yet on Phoenix)"))
        val pending = listOf(
            "Developer Settings",
            "Unindent",
            "Don't Round My Timestamps",
            "Platform Spoof (iOS)",
            "Hide Typing Indicator",
            "Hide Friend Request Badge",
            "Silent Typing",
        )
        for (label in pending) {
            content.addView(buildRow(activity, label, dp(48f), disabled = true))
        }
        content.addView(TextView(activity).apply {
            text = "Those features only work in the ReactJS client for now."
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            setTextColor(COLOR_MUTED)
            setPadding(dp(16f), dp(8f), dp(16f), dp(16f))
        })

        val scroll = ScrollView(activity).apply { addView(content) }
        page.addView(scroll, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            0,
            1f,
        ))

        settingsRoot.addView(page)
        page.bringToFront()
        pageRef = WeakReference(page)
        log("opened native BetterChudcord settings page")
    }

    private fun closeSettingsPage() {
        val page = pageRef?.get() ?: return
        (page.parent as? ViewGroup)?.removeView(page)
        pageRef = null
        for ((child, visibility) in hiddenChildren) {
            if (child.parent != null) child.visibility = visibility
        }
        hiddenChildren = emptyList()
        log("closed BetterChudcord settings page")
    }

    private fun divider(context: Context): View = View(context).apply {
        setBackgroundColor(COLOR_DIVIDER)
        layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 1)
    }

    private fun sectionHeader(context: Context, title: String): TextView =
        TextView(context).apply {
            text = title
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            setTextColor(COLOR_MUTED)
            setPadding(dp(context, 16f), dp(context, 16f), dp(context, 16f), dp(context, 8f))
        }

    private fun setNoTrack(checked: Boolean) {
        val updated = NativeSettings.updateLegacy("noTrack", checked)
        log(if (updated == null) "failed to write noTrack to settings.json"
            else "menu set noTrack=$checked (local settings.json)")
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
}
