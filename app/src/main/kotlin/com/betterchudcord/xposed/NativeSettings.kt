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
    private var lastCheck = 0L

    @Volatile
    private var cachedAnimationScale = 1f

    fun animationScale(): Float {
        val now = SystemClock.elapsedRealtime()
        if (now - lastCheck < 1000L) return cachedAnimationScale
        lastCheck = now

        val dir = filesDir ?: return cachedAnimationScale
        val file = File(dir, "betterchudcord/settings.json")
        if (!file.isFile) {
            cachedAnimationScale = 1f
            return cachedAnimationScale
        }

        cachedAnimationScale = runCatching {
            val json = JSONObject(file.readText())
            val value = json.optDouble("animationSpeed", 1.0)
            if (value.isNaN() || value <= 0.0) 1f else value.toFloat().coerceIn(0.1f, 5f)
        }.getOrDefault(cachedAnimationScale)
        return cachedAnimationScale
    }
}
