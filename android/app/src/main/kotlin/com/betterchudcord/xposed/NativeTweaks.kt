package com.betterchudcord.xposed

import android.util.Log
import io.github.libxposed.api.XposedInterface
import io.github.libxposed.api.XposedModule
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Small native-side tweaks that are safer or cheaper to do in Java than in the JS bundle:
 * - block Sentry / AppsFlyer / Discord crash-reporting hooks
 * - scale Android animation durations using the JS-side animationSpeed setting
 */
object NativeTweaks {
    private const val TAG = "BetterChudcord"

    fun install(module: XposedModule, classLoader: ClassLoader) {
        installNoTrack(module, classLoader)
        installAnimationHooks(module)
    }

    private fun info(module: XposedModule, message: String) {
        module.log(Log.INFO, TAG, message)
    }

    private fun warn(module: XposedModule, message: String, error: Throwable? = null) {
        if (error == null) {
            module.log(Log.WARN, TAG, message)
        } else {
            module.log(Log.WARN, TAG, message, error)
        }
    }

    private fun installNoTrack(module: XposedModule, classLoader: ClassLoader) {
        runCatching {
            val sentry = classLoader.loadClass("io.sentry.android.core.SentryInitProvider")
            val onCreate = sentry.getDeclaredMethod("onCreate")
            module.hook(onCreate).intercept(object : XposedInterface.Hooker {
                override fun intercept(chain: XposedInterface.Chain): Any? {
                    if (NativeSettings.noTrackEnabled()) return true
                    return chain.proceed()
                }
            })
            info(module, "SentryInitProvider hook installed (gated by noTrack)")
        }.onFailure { warn(module, "Sentry hook unavailable", it) }

        runCatching {
            val appsFlyer = classLoader.loadClass("com.appsflyer.AppsFlyerLib")
            val getInstance = appsFlyer.getDeclaredMethod("getInstance")
            val hooked = AtomicBoolean(false)
            module.hook(getInstance).intercept(object : XposedInterface.Hooker {
                override fun intercept(chain: XposedInterface.Chain): Any? {
                    val result = chain.proceed()
                    val impl = result?.javaClass ?: return result
                    if (!hooked.compareAndSet(false, true)) return result
                    impl.declaredMethods.filter { it.name == "start" }.forEach { method ->
                        runCatching {
                            module.hook(method).intercept(object : XposedInterface.Hooker {
                                override fun intercept(inner: XposedInterface.Chain): Any? {
                                    if (NativeSettings.noTrackEnabled()) return null
                                    return inner.proceed()
                                }
                            })
                        }.onFailure { warn(module, "AppsFlyer start hook failed", it) }
                    }
                    return result
                }
            })
            info(module, "AppsFlyerLib.start hook installed (gated by noTrack)")
        }.onFailure { warn(module, "AppsFlyer hook unavailable", it) }

        runCatching {
            val crashReporting = classLoader.loadClass("com.discord.crash_reporting.CrashReporting")
            crashReporting.declaredMethods
                .filter { it.name == "libdiscoreAddBreadcrumb" || it.name == "libdiscoreEmitRustPanic" }
                .forEach { method ->
                    val returnsString = method.returnType == String::class.java
                    module.hook(method).intercept(object : XposedInterface.Hooker {
                        override fun intercept(chain: XposedInterface.Chain): Any? {
                            if (!NativeSettings.noTrackEnabled()) return chain.proceed()
                            return if (returnsString) "" else null
                        }
                    })
                }
            info(module, "libdiscore crash reporting hooks installed (gated by noTrack)")
        }.onFailure { warn(module, "CrashReporting hooks unavailable", it) }
    }

    private fun installAnimationHooks(module: XposedModule) {
        hookDuration(module, "android.animation.ValueAnimator")
        hookDuration(module, "android.view.animation.Animation")
    }

    private fun hookDuration(module: XposedModule, className: String) {
        runCatching {
            val cls = Class.forName(className)
            val setDuration = cls.getDeclaredMethod("setDuration", Long::class.javaPrimitiveType)
            module.hook(setDuration).intercept(object : XposedInterface.Hooker {
                override fun intercept(chain: XposedInterface.Chain): Any? {
                    val scale = NativeSettings.animationScale()
                    if (scale == 1f) return chain.proceed()
                    val duration = chain.getArg(0) as? Long ?: return chain.proceed()
                    if (duration <= 0L) return chain.proceed()
                    val scaled = (duration * scale).toLong().coerceAtLeast(1L)
                    return chain.proceed(arrayOf<Any?>(scaled))
                }
            })
        }.onFailure { warn(module, "animation hook $className unavailable", it) }
    }
}
