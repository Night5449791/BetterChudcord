package com.betterchudcord.xposed

import android.app.Application
import io.github.libxposed.service.XposedService
import io.github.libxposed.service.XposedServiceHelper
import java.util.concurrent.CopyOnWriteArraySet

/**
 * Connects to the libxposed framework service so [SettingsActivity] can store the
 * client-mode choice in LSPosed's remote preferences, which the module running inside
 * Discord reads and watches dynamically.
 */
class App : Application(), XposedServiceHelper.OnServiceListener {

    fun interface ServiceListener {
        fun onServiceChanged(service: XposedService?)
    }

    override fun onCreate() {
        super.onCreate()
        XposedServiceHelper.registerListener(this)
    }

    override fun onServiceBind(service: XposedService) {
        serviceRef = service
        syncWithRemote(service)
        notifyServiceChanged(service)
    }

    override fun onServiceDied(service: XposedService) {
        if (serviceRef === service) {
            serviceRef = null
            notifyServiceChanged(null)
        }
    }

    /**
     * Remote preferences are the source of truth. A pending local choice (saved before the
     * service binder arrived) is pushed first; otherwise the local cache mirrors the remote.
     */
    private fun syncWithRemote(service: XposedService) {
        val prefs = getSharedPreferences(ClientMode.PREFS, MODE_PRIVATE)
        val local = prefs.getString(ClientMode.KEY, null)
        val validLocal = local == ClientMode.LEGACY || local == ClientMode.PHOENIX
        val pending = prefs.getBoolean(ClientMode.PENDING_KEY, false)
        if (pending && validLocal) {
            if (pushMode(service, local!!)) {
                prefs.edit().putBoolean(ClientMode.PENDING_KEY, false).commit()
            }
            return
        }
        val remote = readRemoteMode(service)
        if (remote != null) {
            if (local != remote) {
                prefs.edit().putString(ClientMode.KEY, remote).commit()
            }
        } else if (validLocal) {
            pushMode(service, local!!)
        }
    }

    private fun notifyServiceChanged(service: XposedService?) {
        for (listener in listeners) {
            runCatching { listener.onServiceChanged(service) }
        }
    }

    companion object {
        @Volatile
        private var serviceRef: XposedService? = null

        private val listeners = CopyOnWriteArraySet<ServiceListener>()

        fun addServiceListener(listener: ServiceListener) {
            listeners.add(listener)
        }

        fun removeServiceListener(listener: ServiceListener) {
            listeners.remove(listener)
        }

        fun readRemoteMode(service: XposedService? = serviceRef): String? {
            val svc = service ?: return null
            val mode = runCatching {
                svc.getRemotePreferences(ClientMode.PREFS).getString(ClientMode.KEY, null)
            }.getOrNull()
            return if (mode == ClientMode.LEGACY || mode == ClientMode.PHOENIX) mode else null
        }

        fun pushClientMode(mode: String): Boolean {
            val service = serviceRef ?: return false
            return pushMode(service, mode)
        }

        private fun pushMode(service: XposedService, mode: String): Boolean =
            runCatching {
                service.getRemotePreferences(ClientMode.PREFS)
                    .edit()
                    .putString(ClientMode.KEY, mode)
                    .commit()
            }.getOrDefault(false)
    }
}
