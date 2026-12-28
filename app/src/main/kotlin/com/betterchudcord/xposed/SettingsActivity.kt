package com.betterchudcord.xposed

import android.app.Activity
import android.content.Intent
import android.content.SharedPreferences
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast

/**
 * Launcher-visible native settings screen. Stores the preferred Discord client and
 * lets the LSPosed module apply it as Discord starts.
 */
class SettingsActivity : Activity() {

    private lateinit var prefs: SharedPreferences
    private lateinit var statusView: TextView
    private lateinit var legacyRadio: RadioButton
    private lateinit var phoenixRadio: RadioButton

    private val serviceListener = App.ServiceListener { _ ->
        runOnUiThread { refreshSelection() }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        prefs = getSharedPreferences(ClientMode.PREFS, MODE_PRIVATE)

        val night = (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) ==
            Configuration.UI_MODE_NIGHT_YES
        val bg = if (night) Color.parseColor("#1e1f22") else Color.parseColor("#ffffff")
        val fg = if (night) Color.parseColor("#f2f3f5") else Color.parseColor("#111214")
        val muted = if (night) Color.parseColor("#b5bac1") else Color.parseColor("#5c5e66")
        val accent = Color.parseColor("#5865F2")

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(24), dp(32), dp(24), dp(24))
            setBackgroundColor(bg)
        }

        root.addView(TextView(this).apply {
            text = "BetterChudcord"
            textSize = 28f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(fg)
        })

        root.addView(TextView(this).apply {
            text = "Choose which Discord client BetterChudcord should launch on this device."
            textSize = 15f
            setTextColor(muted)
            setPadding(0, dp(8), 0, dp(20))
        })

        statusView = TextView(this).apply {
            textSize = 15f
            setTextColor(fg)
            setPadding(0, 0, 0, dp(16))
        }
        root.addView(statusView)

        val group = RadioGroup(this).apply {
            orientation = RadioGroup.VERTICAL
        }
        legacyRadio = RadioButton(this).apply {
            id = View.generateViewId()
            text = "ReactJS (legacy React Native client)"
            textSize = 17f
            setTextColor(fg)
            buttonTintList = ColorStateList.valueOf(accent)
            setPadding(0, dp(8), 0, dp(8))
        }
        phoenixRadio = RadioButton(this).apply {
            id = View.generateViewId()
            text = "Phoenix (Rust client)"
            textSize = 17f
            setTextColor(fg)
            buttonTintList = ColorStateList.valueOf(accent)
            setPadding(0, dp(8), 0, dp(8))
        }
        group.addView(legacyRadio)
        group.addView(phoenixRadio)
        root.addView(group)

        root.addView(TextView(this).apply {
            text = "The selection is stored for the BetterChudcord LSPosed module. " +
                "Close Discord completely first; the chosen client is applied the next time Discord starts."
            textSize = 13f
            setTextColor(muted)
            setPadding(0, dp(16), 0, dp(24))
        })

        val buttons = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val save = Button(this).apply {
            text = "Save selection"
            setOnClickListener { saveSelection() }
        }
        val open = Button(this).apply {
            text = "Open Discord"
            setOnClickListener { openDiscord() }
        }
        buttons.addView(save, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f).apply {
            marginEnd = dp(8)
        })
        buttons.addView(open, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        root.addView(buttons)

        val scroll = ScrollView(this).apply { addView(root) }
        setContentView(scroll)

        refreshSelection()
    }

    override fun onStart() {
        super.onStart()
        App.addServiceListener(serviceListener)
        refreshSelection()
    }

    override fun onResume() {
        super.onResume()
        refreshSelection()
    }

    override fun onStop() {
        App.removeServiceListener(serviceListener)
        super.onStop()
    }

    /** Mirrors the current remote client_mode value into the radio buttons and status text. */
    private fun refreshSelection() {
        val mode = App.readRemoteMode() ?: prefs.getString(ClientMode.KEY, null)
        when (mode) {
            ClientMode.LEGACY -> if (!legacyRadio.isChecked) legacyRadio.isChecked = true
            ClientMode.PHOENIX -> if (!phoenixRadio.isChecked) phoenixRadio.isChecked = true
        }
        updateStatus(mode)
    }

    private fun saveSelection() {
        val mode = when {
            phoenixRadio.isChecked -> ClientMode.PHOENIX
            legacyRadio.isChecked -> ClientMode.LEGACY
            else -> {
                Toast.makeText(this, "Select a client first", Toast.LENGTH_SHORT).show()
                return
            }
        }
        prefs.edit()
            .putString(ClientMode.KEY, mode)
            .putBoolean(ClientMode.PENDING_KEY, true)
            .commit()
        val pushed = App.pushClientMode(mode)
        if (pushed) {
            prefs.edit().putBoolean(ClientMode.PENDING_KEY, false).commit()
        }
        updateStatus(mode)
        val label = if (mode == ClientMode.PHOENIX) "Phoenix" else "ReactJS"
        val message = if (pushed) {
            "Saved: $label"
        } else {
            "Saved: $label (will sync when LSPosed service connects)"
        }
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
    }

    private fun updateStatus(mode: String?) {
        statusView.text = when (mode) {
            ClientMode.LEGACY -> "Selected client: ReactJS (legacy) — applies on next Discord start"
            ClientMode.PHOENIX -> "Selected client: Phoenix — applies on next Discord start"
            else -> "Selected client: not forced (Discord decides)"
        }
    }

    private fun openDiscord() {
        val intent = packageManager.getLaunchIntentForPackage("com.discord")
        if (intent == null) {
            Toast.makeText(this, "Discord is not installed", Toast.LENGTH_SHORT).show()
            return
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { startActivity(intent) }
            .onFailure { Toast.makeText(this, "Could not open Discord: $it", Toast.LENGTH_LONG).show() }
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()
}
