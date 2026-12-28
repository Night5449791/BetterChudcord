package com.betterchudcord.xposed

import android.app.Application
import android.content.SharedPreferences
import android.os.ParcelFileDescriptor
import io.github.libxposed.service.XposedService
import io.github.libxposed.service.XposedServiceHelper
import java.io.File
import java.util.concurrent.CopyOnWriteArraySet

/**
 * Connects to the libxposed framework service so the Flutter manager can store
 * preferences in LSPosed's remote preferences and shared files, which the module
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
        syncExternalPluginFiles(service)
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
        syncString(service, prefs, ClientMode.KEY, ClientMode.PENDING_KEY) {
            it == ClientMode.LEGACY || it == ClientMode.PHOENIX
        }
        syncString(service, prefs, ClientMode.PLUGINS_KEY, ClientMode.PLUGINS_PENDING_KEY)
        syncString(
            service,
            prefs,
            ClientMode.PLUGIN_SETTINGS_KEY,
            ClientMode.PLUGIN_SETTINGS_PENDING_KEY,
        )
        syncString(
            service,
            prefs,
            ClientMode.LEGACY_SETTINGS_KEY,
            ClientMode.LEGACY_SETTINGS_PENDING_KEY,
        )
    }

    private fun syncString(
        service: XposedService,
        prefs: SharedPreferences,
        key: String,
        pendingKey: String,
        validator: ((String) -> Boolean)? = null,
    ) {
        val local = prefs.getString(key, null)
        val validLocal = local != null && (validator?.invoke(local) ?: true)
        val pending = prefs.getBoolean(pendingKey, false)
        if (pending && validLocal) {
            if (pushString(service, key, local!!)) {
                prefs.edit().putBoolean(pendingKey, false).commit()
            }
            return
        }
        val remote = readRemoteString(key, service)
        if (remote != null && (validator?.invoke(remote) ?: true)) {
            if (local != remote) {
                prefs.edit().putString(key, remote).commit()
            }
        } else if (validLocal) {
            pushString(service, key, local!!)
        }
    }

    /** Mirrors external plugin JS files from the manager's private folder into LSPosed remote files. */
    private fun syncExternalPluginFiles(service: XposedService) {
        val dir = File(filesDir, "external-plugins")
        val files = dir.listFiles()
            ?.filter { it.isFile && it.name.endsWith(".js") }
            ?: emptyList()
        val expected = mutableSetOf<String>()
        for (file in files) {
            val remoteName = "plugin-${file.name}"
            expected.add(remoteName)
            runCatching { writeRemoteFile(service, remoteName, file.readBytes()) }
        }
        val remote = runCatching { service.listRemoteFiles()?.toList() ?: emptyList() }
            .getOrDefault(emptyList())
        for (name in remote) {
            if (name.startsWith("plugin-") && name !in expected) {
                runCatching { service.deleteRemoteFile(name) }
            }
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

        fun readRemoteString(key: String, service: XposedService? = serviceRef): String? {
            val svc = service ?: return null
            return runCatching {
                svc.getRemotePreferences(ClientMode.PREFS).getString(key, null)
            }.getOrNull()
        }

        fun readRemotePlugins(): String? = readRemoteString(ClientMode.PLUGINS_KEY)

        fun pushString(key: String, value: String): Boolean {
            val service = serviceRef ?: return false
            return pushString(service, key, value)
        }

        fun pushClientMode(mode: String): Boolean = pushString(ClientMode.KEY, mode)

        fun pushPhoenixPlugins(json: String): Boolean = pushString(ClientMode.PLUGINS_KEY, json)

        fun pushPluginSettings(json: String): Boolean =
            pushString(ClientMode.PLUGIN_SETTINGS_KEY, json)

        fun pushLegacySettings(json: String): Boolean =
            pushString(ClientMode.LEGACY_SETTINGS_KEY, json)

        fun pushRevision(): Boolean =
            pushString(ClientMode.EXTERNAL_REVISION_KEY, System.currentTimeMillis().toString())

        fun writeExternalPluginFile(fileName: String, bytes: ByteArray): Boolean {
            val service = serviceRef ?: return false
            return writeRemoteFile(service, "plugin-$fileName", bytes)
        }

        fun deleteExternalPluginFile(fileName: String): Boolean {
            val service = serviceRef ?: return false
            return runCatching { service.deleteRemoteFile("plugin-$fileName") }.getOrDefault(false)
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

private fun writeRemoteFile(service: XposedService, name: String, bytes: ByteArray): Boolean =
    runCatching {
        val pfd = service.openRemoteFile(name)
        ParcelFileDescriptor.AutoCloseOutputStream(pfd).use { out ->
            runCatching { out.channel.truncate(0) }
            out.write(bytes)
            out.flush()
        }
        true
    }.getOrDefault(false)
