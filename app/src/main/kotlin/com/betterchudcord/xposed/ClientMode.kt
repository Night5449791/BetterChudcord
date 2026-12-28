package com.betterchudcord.xposed

/** Shared constants for the native client-mode setting and its ContentProvider. */
object ClientMode {
    const val PREFS = "betterchudcord_native"
    const val KEY = "client_mode"

    const val LEGACY = "legacy"
    const val PHOENIX = "phoenix"

    const val AUTHORITY = "com.betterchudcord.xposed.settings"
    const val METHOD_GET = "get_client_mode"
}
