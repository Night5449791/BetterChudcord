package com.betterchudcord.xposed

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

/** Flutter host activity for the BetterChudcord manager. */
class MainActivity : FlutterActivity() {

    private var channel: MethodChannel? = null
    private var pendingPickResult: MethodChannel.Result? = null

    private val serviceListener = App.ServiceListener { service ->
        runOnUiThread {
            channel?.invokeMethod("serviceChanged", mapOf("bound" to (service != null)))
        }
    }

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        val methodChannel = MethodChannel(flutterEngine.dartExecutor.binaryMessenger, CHANNEL)
        channel = methodChannel
        methodChannel.setMethodCallHandler { call, result ->
            try {
                when (call.method) {
                    "getState", "refresh" -> result.success(ManagerBridge.getState(this))
                    "setClientMode" -> result.success(
                        ManagerBridge.setClientMode(this, call.argument<String>("mode") ?: "")
                    )
                    "setPluginEnabled" -> result.success(
                        ManagerBridge.setPluginEnabled(
                            this,
                            call.argument<String>("name") ?: "",
                            call.argument<Boolean>("enabled") ?: false,
                        )
                    )
                    "setPluginSetting" -> result.success(
                        ManagerBridge.setPluginSetting(
                            this,
                            call.argument<String>("plugin") ?: "",
                            call.argument<String>("key") ?: "",
                            call.argument<Any>("value"),
                        )
                    )
                    "resetPluginSettings" -> result.success(
                        ManagerBridge.resetPluginSettings(
                            this,
                            call.argument<String>("plugin") ?: "",
                        )
                    )
                    "importExternalPlugin" -> result.success(
                        ManagerBridge.importExternalPlugin(
                            this,
                            call.argument<String>("name") ?: "plugin.js",
                            call.argument<ByteArray>("bytes") ?: ByteArray(0),
                        )
                    )
                    "deleteExternalPlugin" -> result.success(
                        ManagerBridge.deleteExternalPlugin(
                            this,
                            call.argument<String>("file") ?: "",
                        )
                    )
                    "setLegacySettings" -> result.success(
                        ManagerBridge.setLegacySettings(
                            this,
                            call.argument<String>("json") ?: "{}",
                        )
                    )
                    "pickExternalPlugin" -> pickExternalPlugin(result)
                    "setManagerLanguage" -> result.success(
                        ManagerBridge.setManagerLanguage(
                            this,
                            call.argument<String>("language") ?: "",
                        )
                    )
                    "openDiscord" -> result.success(ManagerBridge.openDiscord(this))
                    "openDiscordSettings" -> result.success(ManagerBridge.openDiscordSettings(this))
                    else -> result.notImplemented()
                }
            } catch (error: Throwable) {
                result.error("manager", error.message ?: error.toString(), null)
            }
        }
    }

    private fun pickExternalPlugin(result: MethodChannel.Result) {
        if (pendingPickResult != null) {
            result.error("busy", "A plugin picker is already open", null)
            return
        }
        pendingPickResult = result
        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = "*/*"
            putExtra(
                Intent.EXTRA_MIME_TYPES,
                arrayOf("application/javascript", "text/javascript", "text/plain", "application/octet-stream"),
            )
        }
        @Suppress("DEPRECATION")
        startActivityForResult(intent, PICK_PLUGIN_REQUEST)
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != PICK_PLUGIN_REQUEST) return
        val pending = pendingPickResult
        pendingPickResult = null
        if (resultCode != Activity.RESULT_OK || data?.data == null) {
            pending?.success(null)
            return
        }
        val uri = data.data!!
        val bytes = runCatching {
            contentResolver.openInputStream(uri)?.use { it.readBytes() }
        }.getOrNull()
        if (bytes == null || bytes.isEmpty()) {
            pending?.success(null)
            return
        }
        val name = displayNameOf(uri) ?: "plugin.js"
        val imported = ManagerBridge.importExternalPlugin(this, name, bytes)
        pending?.success(if (imported) name else null)
    }

    private fun displayNameOf(uri: Uri): String? {
        var name: String? = null
        runCatching {
            contentResolver.query(
                uri,
                arrayOf(OpenableColumns.DISPLAY_NAME),
                null,
                null,
                null,
            )?.use { cursor ->
                if (cursor.moveToFirst()) {
                    val index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                    if (index >= 0) name = cursor.getString(index)
                }
            }
        }
        return name
    }

    override fun onStart() {
        super.onStart()
        App.addServiceListener(serviceListener)
    }

    override fun onStop() {
        App.removeServiceListener(serviceListener)
        super.onStop()
    }

    override fun onDestroy() {
        channel?.setMethodCallHandler(null)
        channel = null
        pendingPickResult?.success(null)
        pendingPickResult = null
        super.onDestroy()
    }

    private companion object {
        const val CHANNEL = "com.betterchudcord.xposed/manager"
        const val PICK_PLUGIN_REQUEST = 4101
    }
}
