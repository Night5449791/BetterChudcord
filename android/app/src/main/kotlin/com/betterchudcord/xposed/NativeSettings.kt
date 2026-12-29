package com.betterchudcord.xposed

import android.os.SystemClock
import org.json.JSONObject
import java.io.File

/**
 * Reads the JSON settings written by the JS bundle (files/betterchudcord/settings.json)
 * so native hooks can react to the same settings without a second bridge.
 */
object NativeSettings {
    @Volatile
    var filesDir: File? = null

    @Volatile
    private var lastParseCheck = 0L

    @Volatile
    private var cachedAnimationScale = 1f

    @Volatile
    private var cachedNoTrack = true

    private fun legacySettingsFile(): File? =
        filesDir?.let { File(it, "betterchudcord/settings.json") }

    private fun readJson(file: File): JSONObject =
        if (file.isFile) {
            runCatching { JSONObject(file.readText()) }.getOrDefault(JSONObject())
        } else {
            JSONObject()
        }

    @Synchronized
    private fun writeJsonAtomic(file: File, json: JSONObject): Boolean {
        val parent = file.parentFile
        if (parent != null && !parent.exists()) parent.mkdirs()
        return runCatching {
            val text = json.toString(2)
            val tmp = File(parent, "${file.name}.tmp")
            tmp.writeText(text)
            if (!tmp.renameTo(file)) {
                file.writeText(text)
                tmp.delete()
            }
            lastParseCheck = 0L
            true
        }.getOrDefault(false)
    }

    /**
     * Merges one top-level key into Discord's settings.json and returns the updated object.
     * Used by the in-Discord BetterChudcord menu; manager-synced edits still merge other keys.
     */
    @Synchronized
    fun updateLegacy(key: String, value: Any?): JSONObject? {
        val file = legacySettingsFile() ?: return null
        val json = readJson(file)
        json.put(key, value)
        return if (writeJsonAtomic(file, json)) json else null
    }

    /** Toggles one legacy ReactJS plugin flag (e.g. plugins.fakeNitro) in settings.json. */
    @Synchronized
    fun updateLegacyPlugin(name: String, enabled: Boolean): Boolean {
        val file = legacySettingsFile() ?: return false
        val json = readJson(file)
        val plugins = json.optJSONObject("plugins") ?: JSONObject().also { json.put("plugins", it) }
        plugins.put(name, enabled)
        return writeJsonAtomic(file, json)
    }

    fun legacyPluginEnabled(name: String): Boolean {
        val file = legacySettingsFile() ?: return false
        return readJson(file).optJSONObject("plugins")?.optBoolean(name, false) ?: false
    }

    @Synchronized
    private fun refreshLegacy() {
        val now = SystemClock.elapsedRealtime()
        if (lastParseCheck != 0L && now - lastParseCheck < 500L) return
        lastParseCheck = now

        val json = legacySettingsFile()?.let { readJson(it) } ?: JSONObject()

        cachedAnimationScale = runCatching {
            val value = json.optDouble("animationSpeed", 1.0)
            if (value.isNaN() || value <= 0.0) 1f else value.toFloat().coerceIn(0.1f, 5f)
        }.getOrDefault(1f)
        cachedNoTrack = if (json.has("noTrack")) json.optBoolean("noTrack", true) else true
    }

    fun animationScale(): Float {
        refreshLegacy()
        return cachedAnimationScale
    }

    /** True by default, matching the legacy ReactJS client's `noTrack: true` default. */
    fun noTrackEnabled(): Boolean {
        refreshLegacy()
        return cachedNoTrack
    }
}
