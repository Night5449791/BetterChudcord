package com.betterchudcord.xposed

import android.app.Application
import io.github.libxposed.service.XposedService
import io.github.libxposed.service.XposedServiceHelper

/**
 * Connects to the libxposed framework service so [SettingsActivity] can store the
 * client-mode choice in LSPosed's remote preferences, which the module running inside
 * Discord reads on startup.
 */
class App : Application(), XposedServiceHelper.OnServiceListener {

    override fun onCreate() {
        super.onCreate()
        XposedServiceHelper.registerListener(this)
    }

    override fun onServiceBind(service: XposedService) {
        serviceRef = service
        val saved = getSharedPreferences(ClientMode.PREFS, MODE_PRIVATE)
            .getString(ClientMode.KEY, null)
        if (saved == ClientMode.LEGACY || saved == ClientMode.PHOENIX) {
            pushMode(service, saved)
        }
    }

    override fun onServiceDied(service: XposedService) {
        if (serviceRef === service) serviceRef = null
    }

    companion object {
        @Volatile
        private var serviceRef: XposedService? = null

        fun pushClientMode(mode: String) {
            val service = serviceRef ?: return
            pushMode(service, mode)
        }

        private fun pushMode(service: XposedService, mode: String) {
            runCatching {
                service.getRemotePreferences(ClientMode.PREFS)
                    .edit()
                    .putString(ClientMode.KEY, mode)
                    .commit()
            }
        }
    }
}
