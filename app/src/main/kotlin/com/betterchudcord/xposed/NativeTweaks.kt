package com.betterchudcord.xposed

import de.robv.android.xposed.XC_MethodHook
import de.robv.android.xposed.XposedBridge
import de.robv.android.xposed.XposedHelpers
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Small native-side tweaks that are safer or cheaper to do in Java than in the JS bundle:
 * - block Sentry / AppsFlyer / Discord crash-reporting hooks
 * - scale Android animation durations using the JS-side animationSpeed setting
 */
object NativeTweaks {
    private const val TAG = "BetterChudcord"

    fun install(classLoader: ClassLoader) {
        installNoTrack(classLoader)
        installAnimationHooks(classLoader)
    }

    private fun installNoTrack(classLoader: ClassLoader) {
        runCatching {
            XposedHelpers.findAndHookMethod(
                "io.sentry.android.core.SentryInitProvider",
                classLoader,
                "onCreate",
                object : XC_MethodHook() {
                    override fun beforeHookedMethod(param: MethodHookParam) {
                        param.result = true
                    }
                },
            )
            XposedBridge.log("$TAG: SentryInitProvider blocked")
        }.onFailure { XposedBridge.log("$TAG: Sentry hook unavailable: $it") }

        runCatching {
            val appsFlyer = classLoader.loadClass("com.appsflyer.AppsFlyerLib")
            val getInstance = appsFlyer.getDeclaredMethod("getInstance")
            val hooked = AtomicBoolean(false)
            XposedBridge.hookMethod(getInstance, object : XC_MethodHook() {
                override fun afterHookedMethod(param: MethodHookParam) {
                    val impl = param.result?.javaClass ?: return
                    if (!hooked.compareAndSet(false, true)) return
                    impl.declaredMethods.filter { it.name == "start" }.forEach { method ->
                        runCatching {
                            XposedBridge.hookMethod(method, object : XC_MethodHook() {
                                override fun beforeHookedMethod(p: MethodHookParam) {
                                    p.result = null
                                }
                            })
                        }
                    }
                }
            })
            XposedBridge.log("$TAG: AppsFlyerLib.start blocked")
        }.onFailure { XposedBridge.log("$TAG: AppsFlyer hook unavailable: $it") }

        runCatching {
            val crashReporting = classLoader.loadClass("com.discord.crash_reporting.CrashReporting")
            crashReporting.declaredMethods
                .filter { it.name == "libdiscoreAddBreadcrumb" || it.name == "libdiscoreEmitRustPanic" }
                .forEach { method ->
                    val returnsString = method.returnType == String::class.java
                    XposedBridge.hookMethod(method, object : XC_MethodHook() {
                        override fun beforeHookedMethod(param: MethodHookParam) {
                            param.result = if (returnsString) "" else null
                        }
                    })
                }
            XposedBridge.log("$TAG: libdiscore crash reporting hooks installed")
        }.onFailure { XposedBridge.log("$TAG: CrashReporting hooks unavailable: $it") }
    }

    private fun installAnimationHooks(classLoader: ClassLoader) {
        hookDuration("android.animation.ValueAnimator", classLoader)
        hookDuration("android.view.animation.Animation", classLoader)
    }

    private fun hookDuration(className: String, classLoader: ClassLoader) {
        runCatching {
            XposedHelpers.findAndHookMethod(
                className,
                classLoader,
                "setDuration",
                Long::class.javaPrimitiveType,
                object : XC_MethodHook() {
                    override fun beforeHookedMethod(param: MethodHookParam) {
                        val scale = NativeSettings.animationScale()
                        if (scale == 1f) return
                        val duration = param.args.firstOrNull() as? Long ?: return
                        if (duration <= 0L) return
                        param.args[0] = (duration * scale).toLong().coerceAtLeast(1L)
                    }
                },
            )
        }.onFailure { XposedBridge.log("$TAG: animation hook $className unavailable: $it") }
    }
}
