package com.betterchudcord.xposed

/** Shared constants for the native client-mode and Phoenix settings preferences. */
object ClientMode {
    const val PREFS = "betterchudcord_native"
    const val KEY = "client_mode"
    const val PENDING_KEY = "client_mode_pending"
    const val PLUGINS_KEY = "phoenix_plugins"
    const val PLUGINS_PENDING_KEY = "phoenix_plugins_pending"
    const val PLUGIN_SETTINGS_KEY = "phoenix_plugin_settings"
    const val PLUGIN_SETTINGS_PENDING_KEY = "phoenix_plugin_settings_pending"
    const val LEGACY_SETTINGS_KEY = "legacy_settings"
    const val LEGACY_SETTINGS_PENDING_KEY = "legacy_settings_pending"
    const val EXTERNAL_REVISION_KEY = "external_plugins_revision"

    const val LEGACY = "legacy"
    const val PHOENIX = "phoenix"
}
