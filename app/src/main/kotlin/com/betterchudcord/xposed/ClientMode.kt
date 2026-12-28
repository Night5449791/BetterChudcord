package com.betterchudcord.xposed

/** Shared constants for the native client-mode setting stored in the module's preferences. */
object ClientMode {
    const val PREFS = "betterchudcord_native"
    const val KEY = "client_mode"
    const val PENDING_KEY = "client_mode_pending"

    const val LEGACY = "legacy"
    const val PHOENIX = "phoenix"
}
