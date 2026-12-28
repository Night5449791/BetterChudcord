package com.betterchudcord.xposed

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.Locale

/** Backend for the Flutter manager UI. */
object ManagerBridge {

    private const val MANAGER_PREFS = "manager_prefs"
    private const val LANGUAGE_KEY = "manager_language"

    /** Manager-only UI language ("zh" or "en"); never synced to Discord. */
    fun managerLanguage(ctx: Context): String {
        val saved = ctx.getSharedPreferences(MANAGER_PREFS, Context.MODE_PRIVATE)
            .getString(LANGUAGE_KEY, null)
        if (saved == "zh" || saved == "en") return saved
        return if (Locale.getDefault().language == "zh") "zh" else "en"
    }

    fun setManagerLanguage(ctx: Context, language: String): Boolean {
        if (language != "zh" && language != "en") return false
        return ctx.getSharedPreferences(MANAGER_PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(LANGUAGE_KEY, language)
            .commit()
    }

    fun getState(ctx: Context): Map<String, Any?> {
        val prefs = ctx.getSharedPreferences(ClientMode.PREFS, Context.MODE_PRIVATE)
        val moduleInfo = runCatching { ctx.packageManager.getPackageInfo(ctx.packageName, 0) }.getOrNull()
        val discordInfo = runCatching { ctx.packageManager.getPackageInfo("com.discord", 0) }.getOrNull()
        val mode = App.readRemoteMode() ?: prefs.getString(ClientMode.KEY, null) ?: ""
        val pluginStates = readObject(prefs.getString(ClientMode.PLUGINS_KEY, "{}"))
        val pluginOverrides = readObject(prefs.getString(ClientMode.PLUGIN_SETTINGS_KEY, "{}"))
        val runtimeLogFile = File(ctx.filesDir, "runtime/phoenix-runtime.log")
        val runtimeLog = if (runtimeLogFile.isFile) runtimeLogFile.readText() else ""
        val runtimeLogUpdated = ctx.getSharedPreferences("runtime_log", Context.MODE_PRIVATE)
            .getLong("updated_at", 0L)

        return mapOf(
            "moduleVersion" to (moduleInfo?.versionName ?: ""),
            "moduleVersionCode" to (moduleInfo?.let { versionCode(it) } ?: 0L),
            "discordInstalled" to (discordInfo != null),
            "discordVersion" to (discordInfo?.versionName ?: ""),
            "discordVersionCode" to (discordInfo?.let { versionCode(it) } ?: 0L),
            "clientMode" to mode,
            "serviceBound" to App.isServiceBound(),
            "remotePluginsSynced" to (App.readRemotePlugins() != null),
            "plugins" to loadBundledPlugins(ctx, pluginStates, pluginOverrides),
            "externalPlugins" to loadExternalPlugins(ctx, pluginStates),
            "runtimeInfo" to mapOf(
                "engine" to "Rust + QuickJS",
                "equicordApi" to "Equicord 2 API compatible",
                "betterchudcordApi" to 1,
                "dataStore" to "File-backed",
                "logMirror" to runtimeLogUpdated,
            ),
            "settingsPath" to "/data/data/com.discord/files/betterchudcord/equicord-settings.json",
            "legacySettingsPath" to "/data/data/com.discord/files/betterchudcord/settings.json",
            "pluginDir" to "/data/data/com.discord/files/betterchudcord/phoenix-plugins",
            "runtimeLog" to runtimeLog,
            "runtimeLogUpdatedAt" to runtimeLogUpdated,
            "legacySettings" to prefs.getString(ClientMode.LEGACY_SETTINGS_KEY, null),
            "pluginSettings" to prefs.getString(ClientMode.PLUGIN_SETTINGS_KEY, "{}"),
            "externalDir" to File(ctx.filesDir, "external-plugins").absolutePath,
            "managerLanguage" to managerLanguage(ctx),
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
        val states = readObject(prefs.getString(ClientMode.PLUGINS_KEY, "{}"))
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

    fun setPluginSetting(ctx: Context, plugin: String, key: String, value: Any?): Boolean {
        if (plugin.isEmpty() || key.isEmpty()) return false
        val prefs = ctx.getSharedPreferences(ClientMode.PREFS, Context.MODE_PRIVATE)
        val root = readObject(prefs.getString(ClientMode.PLUGIN_SETTINGS_KEY, "{}"))
        val record = root.optJSONObject(plugin) ?: JSONObject().also { root.put(plugin, it) }
        record.put(key, JSONObject.wrap(value) ?: JSONObject.NULL)
        val json = root.toString()
        prefs.edit()
            .putString(ClientMode.PLUGIN_SETTINGS_KEY, json)
            .putBoolean(ClientMode.PLUGIN_SETTINGS_PENDING_KEY, true)
            .commit()
        val pushed = App.pushPluginSettings(json)
        if (pushed) {
            prefs.edit().putBoolean(ClientMode.PLUGIN_SETTINGS_PENDING_KEY, false).commit()
        }
        return pushed
    }

    fun resetPluginSettings(ctx: Context, plugin: String): Boolean {
        val prefs = ctx.getSharedPreferences(ClientMode.PREFS, Context.MODE_PRIVATE)
        val root = readObject(prefs.getString(ClientMode.PLUGIN_SETTINGS_KEY, "{}"))
        root.remove(plugin)
        val json = root.toString()
        prefs.edit()
            .putString(ClientMode.PLUGIN_SETTINGS_KEY, json)
            .putBoolean(ClientMode.PLUGIN_SETTINGS_PENDING_KEY, true)
            .commit()
        val pushed = App.pushPluginSettings(json)
        if (pushed) {
            prefs.edit().putBoolean(ClientMode.PLUGIN_SETTINGS_PENDING_KEY, false).commit()
        }
        return pushed
    }

    fun setLegacySettings(ctx: Context, json: String): Boolean {
        val parsed = runCatching { JSONObject(json) }.getOrNull() ?: return false
        val prefs = ctx.getSharedPreferences(ClientMode.PREFS, Context.MODE_PRIVATE)
        val text = parsed.toString()
        prefs.edit()
            .putString(ClientMode.LEGACY_SETTINGS_KEY, text)
            .putBoolean(ClientMode.LEGACY_SETTINGS_PENDING_KEY, true)
            .commit()
        val pushed = App.pushLegacySettings(text)
        if (pushed) {
            prefs.edit().putBoolean(ClientMode.LEGACY_SETTINGS_PENDING_KEY, false).commit()
        }
        return pushed
    }

    fun importExternalPlugin(ctx: Context, fileName: String, bytes: ByteArray): Boolean {
        if (bytes.isEmpty()) return false
        val safeName = sanitizePluginName(fileName)
        val dir = File(ctx.filesDir, "external-plugins")
        if (!dir.exists() && !dir.mkdirs()) return false
        File(dir, safeName).writeBytes(bytes)
        App.writeExternalPluginFile(safeName, bytes)
        App.pushRevision()
        return true
    }

    fun deleteExternalPlugin(ctx: Context, fileName: String): Boolean {
        val safeName = sanitizePluginName(fileName)
        val file = File(File(ctx.filesDir, "external-plugins"), safeName)
        val removed = file.isFile && file.delete()
        App.deleteExternalPluginFile(safeName)
        App.pushRevision()
        return removed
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

    private fun loadBundledPlugins(
        ctx: Context,
        states: JSONObject,
        overrides: JSONObject,
    ): List<Map<String, Any?>> {
        val index = runCatching {
            ctx.assets.open("phoenix-plugins/index.json").bufferedReader().use { it.readText() }
        }.getOrNull()
        if (index != null) {
            val parsed = runCatching { JSONObject(index) }.getOrNull()
            val array = parsed?.optJSONArray("plugins")
            if (array != null) {
                val result = ArrayList<Map<String, Any?>>()
                for (i in 0 until array.length()) {
                    val plugin = array.optJSONObject(i) ?: continue
                    result.add(buildBundledPlugin(plugin, states, overrides))
                }
                if (result.isNotEmpty()) return result
            }
        }
        return loadBundledPluginsFromHeaders(ctx, states, overrides)
    }

    private fun buildBundledPlugin(
        plugin: JSONObject,
        states: JSONObject,
        overrides: JSONObject,
    ): Map<String, Any?> {
        val name = plugin.optString("name")
        val settings = ArrayList<Map<String, Any?>>()
        val values = LinkedHashMap<String, Any?>()
        val settingsArray = plugin.optJSONArray("settings")
        if (settingsArray != null) {
            for (i in 0 until settingsArray.length()) {
                val setting = settingsArray.optJSONObject(i) ?: continue
                settings.add(jsonToMap(setting))
                values[setting.optString("key")] = jsonValue(setting.opt("default"))
            }
        }
        val pluginOverride = overrides.optJSONObject(name)
        if (pluginOverride != null) {
            val keys = pluginOverride.keys()
            while (keys.hasNext()) {
                val key = keys.next()
                values[key] = jsonValue(pluginOverride.opt(key))
            }
        }
        val enabled = states.optBoolean(name, plugin.optBoolean("enabledByDefault", false))
        return mapOf(
            "file" to plugin.optString("file", "$name.js"),
            "name" to name,
            "description" to plugin.optString("description"),
            "authors" to jsonToValue(plugin.optJSONArray("authors") ?: JSONArray()),
            "tags" to jsonToValue(plugin.optJSONArray("tags") ?: JSONArray()),
            "enabledByDefault" to plugin.optBoolean("enabledByDefault", false),
            "enabled" to enabled,
            "settings" to settings,
            "values" to values,
        )
    }

    private fun loadBundledPluginsFromHeaders(
        ctx: Context,
        states: JSONObject,
        overrides: JSONObject,
    ): List<Map<String, Any?>> {
        val files = runCatching {
            ctx.assets.list("phoenix-plugins")?.filter { it.endsWith(".js") }?.sorted()
        }.getOrNull() ?: return emptyList()
        return files.mapNotNull { fileName ->
            val text = runCatching {
                ctx.assets.open("phoenix-plugins/$fileName").bufferedReader().use { it.readText() }
            }.getOrNull() ?: return@mapNotNull null
            val meta = parseHeader(fileName, text)
            val enabled = states.optBoolean(meta.name, false)
            mapOf(
                "file" to fileName,
                "name" to meta.name,
                "description" to meta.description,
                "authors" to emptyList<Any>(),
                "tags" to meta.tags.split(',').map { it.trim() }.filter { it.isNotEmpty() },
                "enabledByDefault" to false,
                "enabled" to enabled,
                "settings" to emptyList<Any>(),
                "values" to emptyMap<String, Any?>(),
            )
        }
    }

    private fun loadExternalPlugins(ctx: Context, states: JSONObject): List<Map<String, Any?>> {
        val dir = File(ctx.filesDir, "external-plugins")
        val files = dir.listFiles()
            ?.filter { it.isFile && it.name.endsWith(".js") }
            ?.sortedBy { it.name }
            ?: return emptyList()
        return files.map { file ->
            val text = runCatching { file.readText() }.getOrDefault("")
            val meta = parseHeader(file.name, text)
            mapOf(
                "file" to file.name,
                "name" to meta.name,
                "description" to meta.description,
                "tags" to meta.tags,
                "enabled" to states.optBoolean(meta.name, false),
                "size" to file.length(),
            )
        }
    }

    private data class HeaderMeta(val name: String, val description: String, val tags: String)

    private fun parseHeader(fileName: String, text: String): HeaderMeta {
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
        return HeaderMeta(name, description, tags)
    }

    private fun sanitizePluginName(fileName: String): String {
        val base = fileName.substringAfterLast('/').substringAfterLast('\\')
        val cleaned = base.replace(Regex("[^A-Za-z0-9._-]"), "_").ifEmpty { "plugin.js" }
        return if (cleaned.endsWith(".js")) cleaned else "$cleaned.js"
    }

    private fun readObject(raw: String?): JSONObject =
        runCatching { JSONObject(raw ?: "{}") }.getOrDefault(JSONObject())

    private fun jsonToValue(array: JSONArray): List<Any?> =
        (0 until array.length()).map { jsonValue(array.opt(it)) }

    private fun jsonValue(value: Any?): Any? = when (value) {
        null, JSONObject.NULL -> null
        is JSONObject -> jsonToMap(value)
        is JSONArray -> (0 until value.length()).map { jsonValue(value.opt(it)) }
        else -> value
    }

    private fun jsonToMap(obj: JSONObject): Map<String, Any?> {
        val result = LinkedHashMap<String, Any?>()
        val keys = obj.keys()
        while (keys.hasNext()) {
            val key = keys.next()
            result[key] = jsonValue(obj.opt(key))
        }
        return result
    }

    private fun versionCode(info: android.content.pm.PackageInfo): Long =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            info.longVersionCode
        } else {
            @Suppress("DEPRECATION")
            info.versionCode.toLong()
        }
}
