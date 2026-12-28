package com.betterchudcord.xposed

import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

/** Flutter host activity for the BetterChudcord manager. */
class MainActivity : FlutterActivity() {

    private var channel: MethodChannel? = null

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
                    "openDiscord" -> result.success(ManagerBridge.openDiscord(this))
                    "openDiscordSettings" -> result.success(ManagerBridge.openDiscordSettings(this))
                    else -> result.notImplemented()
                }
            } catch (error: Throwable) {
                result.error("manager", error.message ?: error.toString(), null)
            }
        }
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
        super.onDestroy()
    }

    private companion object {
        const val CHANNEL = "com.betterchudcord.xposed/manager"
    }
}
