package com.betterchudcord.xposed

/** Shared constants for the native client-mode and Phoenix settings preferences. */
object ClientMode {
    const val PREFS = "betterchudcord_native"
    const val KEY = "client_mode"
    const val PENDING_KEY = "client_mode_pending"
    const val PLUGINS_KEY = "phoenix_plugins"
    const val PLUGINS_PENDING_KEY = "phoenix_plugins_pending"

    const val LEGACY = "legacy"
    const val PHOENIX = "phoenix"
}
