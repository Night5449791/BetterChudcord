package com.betterchudcord.xposed

import android.app.Application
import io.github.libxposed.service.XposedService
import io.github.libxposed.service.XposedServiceHelper
import java.util.concurrent.CopyOnWriteArraySet

/**
 * Connects to the libxposed framework service so the launcher app can store
 * BetterChudcord preferences in LSPosed's remote preferences, which the module
 * running inside Discord reads and watches dynamically.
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
     * Remote preferences are the source of truth. Pending local values (saved before the
     * service binder arrived) are pushed first; otherwise the local cache mirrors the remote.
     */
    private fun syncWithRemote(service: XposedService) {
        val prefs = getSharedPreferences(ClientMode.PREFS, MODE_PRIVATE)
        syncMode(service, prefs)
        syncPlugins(service, prefs)
    }

    private fun syncMode(service: XposedService, prefs: android.content.SharedPreferences) {
        val local = prefs.getString(ClientMode.KEY, null)
        val validLocal = local == ClientMode.LEGACY || local == ClientMode.PHOENIX
        val pending = prefs.getBoolean(ClientMode.PENDING_KEY, false)
        if (pending && validLocal) {
            if (pushString(service, ClientMode.KEY, local!!)) {
                prefs.edit().putBoolean(ClientMode.PENDING_KEY, false).commit()
            }
            return
        }
        val remote = readRemoteString(ClientMode.KEY, service)
        if (remote == ClientMode.LEGACY || remote == ClientMode.PHOENIX) {
            if (local != remote) {
                prefs.edit().putString(ClientMode.KEY, remote).commit()
            }
        } else if (validLocal) {
            pushString(service, ClientMode.KEY, local!!)
        }
    }

    private fun syncPlugins(service: XposedService, prefs: android.content.SharedPreferences) {
        val local = prefs.getString(ClientMode.PLUGINS_KEY, null)
        val pending = prefs.getBoolean(ClientMode.PLUGINS_PENDING_KEY, false)
        if (pending && local != null) {
            if (pushString(service, ClientMode.PLUGINS_KEY, local)) {
                prefs.edit().putBoolean(ClientMode.PLUGINS_PENDING_KEY, false).commit()
            }
            return
        }
        val remote = readRemoteString(ClientMode.PLUGINS_KEY, service)
        if (remote != null) {
            if (local != remote) {
                prefs.edit().putString(ClientMode.PLUGINS_KEY, remote).commit()
            }
        } else if (local != null) {
            pushString(service, ClientMode.PLUGINS_KEY, local)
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

        fun isServiceBound(): Boolean = serviceRef != null

        fun addServiceListener(listener: ServiceListener) {
            listeners.add(listener)
        }

        fun removeServiceListener(listener: ServiceListener) {
            listeners.remove(listener)
        }

        fun readRemoteMode(service: XposedService? = serviceRef): String? {
            val mode = readRemoteString(ClientMode.KEY, service)
            return if (mode == ClientMode.LEGACY || mode == ClientMode.PHOENIX) mode else null
        }

        fun readRemotePlugins(): String? = readRemoteString(ClientMode.PLUGINS_KEY, serviceRef)

        fun pushClientMode(mode: String): Boolean {
            val service = serviceRef ?: return false
            return pushString(service, ClientMode.KEY, mode)
        }

        fun pushPhoenixPlugins(json: String): Boolean {
            val service = serviceRef ?: return false
            return pushString(service, ClientMode.PLUGINS_KEY, json)
        }

        private fun readRemoteString(key: String, service: XposedService? = serviceRef): String? {
            val svc = service ?: return null
            return runCatching {
                svc.getRemotePreferences(ClientMode.PREFS).getString(key, null)
            }.getOrNull()
        }

        private fun pushString(service: XposedService, key: String, value: String): Boolean =
            runCatching {
                service.getRemotePreferences(ClientMode.PREFS)
                    .edit()
                    .putString(key, value)
                    .commit()
            }.getOrDefault(false)
    }
}
