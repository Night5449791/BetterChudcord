package com.betterchudcord.xposed

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import org.json.JSONObject

/** Backend for the Flutter manager UI. */
object ManagerBridge {

    private data class PluginAsset(
        val name: String,
        val description: String,
        val tags: String,
    )

    fun getState(ctx: Context): Map<String, Any?> {
        val prefs = ctx.getSharedPreferences(ClientMode.PREFS, Context.MODE_PRIVATE)
        val moduleInfo = runCatching { ctx.packageManager.getPackageInfo(ctx.packageName, 0) }.getOrNull()
        val discordInfo = runCatching { ctx.packageManager.getPackageInfo("com.discord", 0) }.getOrNull()
        val mode = App.readRemoteMode() ?: prefs.getString(ClientMode.KEY, null) ?: ""
        val localPluginsRaw = prefs.getString(ClientMode.PLUGINS_KEY, "{}") ?: "{}"
        val pluginStates = runCatching { JSONObject(localPluginsRaw) }.getOrDefault(JSONObject())
        val plugins = loadBundledPlugins(ctx).map { plugin ->
            mapOf(
                "name" to plugin.name,
                "description" to plugin.description,
                "tags" to plugin.tags,
                "enabled" to pluginStates.optBoolean(plugin.name, false),
            )
        }

        return mapOf(
            "moduleVersion" to (moduleInfo?.versionName ?: ""),
            "moduleVersionCode" to (moduleInfo?.let { versionCode(it) } ?: 0L),
            "discordInstalled" to (discordInfo != null),
            "discordVersion" to (discordInfo?.versionName ?: ""),
            "clientMode" to mode,
            "serviceBound" to App.isServiceBound(),
            "remotePluginsSynced" to (App.readRemotePlugins() != null),
            "plugins" to plugins,
            "runtimeInfo" to mapOf(
                "engine" to "Rust + QuickJS",
                "equicordApi" to "Equicord 2 API compatible",
                "betterchudcordApi" to 1,
            ),
            "settingsPath" to "/data/data/com.discord/files/betterchudcord/equicord-settings.json",
        )
    }

    fun setClientMode(ctx: Context, mode: String): Boolean {
        if (mode != ClientMode.LEGACY && mode != ClientMode.PHOENIX) return false
        val prefs = ctx.getSharedPreferences(ClientMode.PREFS, Context.MODE_PRIVATE)
        prefs.edit()
            .putString(ClientMode.KEY, mode)
            .putBoolean(ClientMode.PENDING_KEY, true)
            .commit()
        val pushed = App.pushClientMode(mode)
        if (pushed) {
            prefs.edit().putBoolean(ClientMode.PENDING_KEY, false).commit()
        }
        return pushed
    }

    fun setPluginEnabled(ctx: Context, name: String, enabled: Boolean): Boolean {
        if (name.isEmpty()) return false
        val prefs = ctx.getSharedPreferences(ClientMode.PREFS, Context.MODE_PRIVATE)
        val states = runCatching {
            JSONObject(prefs.getString(ClientMode.PLUGINS_KEY, "{}") ?: "{}")
        }.getOrDefault(JSONObject())
        states.put(name, enabled)
        val json = states.toString()
        prefs.edit()
            .putString(ClientMode.PLUGINS_KEY, json)
            .putBoolean(ClientMode.PLUGINS_PENDING_KEY, true)
            .commit()
        val pushed = App.pushPhoenixPlugins(json)
        if (pushed) {
            prefs.edit().putBoolean(ClientMode.PLUGINS_PENDING_KEY, false).commit()
        }
        return pushed
    }

    fun openDiscord(ctx: Context): Boolean {
        val intent = ctx.packageManager.getLaunchIntentForPackage("com.discord") ?: return false
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return runCatching {
            ctx.startActivity(intent)
            true
        }.getOrDefault(false)
    }

    fun openDiscordSettings(ctx: Context): Boolean {
        val intent = Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.parse("package:com.discord"),
        ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return runCatching {
            ctx.startActivity(intent)
            true
        }.getOrDefault(false)
    }

    private fun loadBundledPlugins(ctx: Context): List<PluginAsset> {
        val files = runCatching {
            ctx.assets.list("phoenix-plugins")?.filter { it.endsWith(".js") }?.sorted()
        }.getOrNull() ?: return emptyList()
        return files.mapNotNull { parsePlugin(ctx, it) }
    }

    private fun parsePlugin(ctx: Context, fileName: String): PluginAsset? {
        val text = runCatching {
            ctx.assets.open("phoenix-plugins/$fileName").bufferedReader().use { it.readText() }
        }.getOrNull() ?: return null
        var name = fileName.removeSuffix(".js")
        var description = ""
        var tags = ""
        var lines = 0
        for (line in text.lineSequence()) {
            val trimmed = line.trim()
            if (trimmed.startsWith("// @name ")) {
                name = trimmed.removePrefix("// @name ").trim()
            } else if (trimmed.startsWith("// @description ")) {
                description = trimmed.removePrefix("// @description ").trim()
            } else if (trimmed.startsWith("// @tags ")) {
                tags = trimmed.removePrefix("// @tags ").trim()
            } else if (trimmed.isNotEmpty() && !trimmed.startsWith("//")) {
                break
            }
            if (++lines > 80) break
        }
        return PluginAsset(name, description, tags)
    }

    private fun versionCode(info: android.content.pm.PackageInfo): Long =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            info.longVersionCode
        } else {
            @Suppress("DEPRECATION")
            info.versionCode.toLong()
        }
}
