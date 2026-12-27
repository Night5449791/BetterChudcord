package com.betterchudcord.xposed

import android.content.Context
import android.content.ContextWrapper
import android.content.res.AssetManager
import android.content.res.XModuleResources
import de.robv.android.xposed.IXposedHookLoadPackage
import de.robv.android.xposed.IXposedHookZygoteInit
import de.robv.android.xposed.XC_MethodHook
import de.robv.android.xposed.XposedBridge
import de.robv.android.xposed.callbacks.XC_LoadPackage
import org.luckypray.dexkit.DexKitBridge
import org.luckypray.dexkit.wrap.DexMethod
import java.util.concurrent.atomic.AtomicBoolean

/**
 * LSPosed entry point. Runs inside the main Discord process, injects the BetterChudcord
 * Hermes bundle before Discord's own React Native bundle, and installs a few native tweaks.
 */
class Main : IXposedHookLoadPackage, IXposedHookZygoteInit {

    private var modulePath: String? = null

    private companion object {
        const val TAG = "BetterChudcord"
        const val TARGET_PACKAGE = "com.discord"
        const val BUNDLE_ASSET = "assets://betterchudcord.bundle"
    }

    override fun initZygote(startupParam: IXposedHookZygoteInit.StartupParam) {
        modulePath = startupParam.modulePath
    }

    override fun handleLoadPackage(lpparam: XC_LoadPackage.LoadPackageParam) {
        if (lpparam.packageName != TARGET_PACKAGE) return
        // Discord's Phoenix restart process must not load a second copy.
        if (lpparam.processName != lpparam.packageName) return

        val path = modulePath
        if (path == null) {
            XposedBridge.log("$TAG: modulePath is not initialized")
            return
        }

        NativeSettings.filesDir = java.io.File(lpparam.appInfo.dataDir, "files")
        XposedBridge.log("$TAG: loading in ${lpparam.processName}")

        hookContext()
        hookScriptLoader(lpparam, path)
        NativeTweaks.install(lpparam.classLoader)
    }

    private fun hookContext() {
        runCatching {
            val attach = ContextWrapper::class.java.getDeclaredMethod("attachBaseContext", Context::class.java)
            attach.isAccessible = true
            XposedBridge.hookMethod(attach, object : XC_MethodHook() {
                override fun afterHookedMethod(param: MethodHookParam) {
                    val ctx = param.args.firstOrNull() as? Context ?: return
                    runCatching { NativeSettings.filesDir = ctx.filesDir }
                }
            })
        }.onFailure { XposedBridge.log("$TAG: context hook failed: $it") }
    }

    private fun hookScriptLoader(lpparam: XC_LoadPackage.LoadPackageParam, path: String) {
        val loaderClass = findLoaderClass(lpparam.classLoader) ?: run {
            XposedBridge.log("$TAG: JSBundleLoaderDelegate implementation not found")
            return
        }

        val loadFromAssets = runCatching {
            loaderClass.getDeclaredMethod(
                "loadScriptFromAssets",
                AssetManager::class.java,
                String::class.java,
                Boolean::class.javaPrimitiveType,
            ).apply { isAccessible = true }
        }.getOrNull()

        val loadFromFile = runCatching {
            loaderClass.getDeclaredMethod(
                "loadScriptFromFile",
                String::class.java,
                String::class.java,
                Boolean::class.javaPrimitiveType,
            ).apply { isAccessible = true }
        }.getOrNull()

        if (loadFromAssets == null) {
            XposedBridge.log("$TAG: loadScriptFromAssets missing on ${loaderClass.name}")
            return
        }

        val moduleResources by lazy { XModuleResources.createInstance(path, null) }
        val injected = AtomicBoolean(false)

        val hook = object : XC_MethodHook() {
            override fun beforeHookedMethod(param: MethodHookParam) {
                if (!injected.compareAndSet(false, true)) return
                try {
                    val sync = if (param.args.size > 2) param.args[2] else null
                    XposedBridge.invokeOriginalMethod(
                        loadFromAssets,
                        param.thisObject,
                        arrayOf(moduleResources.assets, BUNDLE_ASSET, sync),
                    )
                    XposedBridge.log("$TAG: injected JS bundle via ${loaderClass.name}")
                } catch (t: Throwable) {
                    XposedBridge.log("$TAG: JS bundle injection failed: $t")
                }
            }
        }

        runCatching { XposedBridge.hookMethod(loadFromAssets, hook) }
            .onFailure { XposedBridge.log("$TAG: failed to hook loadScriptFromAssets: $it") }
        loadFromFile?.let { method ->
            runCatching { XposedBridge.hookMethod(method, hook) }
                .onFailure { XposedBridge.log("$TAG: failed to hook loadScriptFromFile: $it") }
        }
        XposedBridge.log("$TAG: hooked React Native loader ${loaderClass.name}")
    }

    private fun findLoaderClass(classLoader: ClassLoader): Class<*>? {
        val found = runCatching {
            val bridge = DexKitBridge.create(classLoader, true)
            try {
                val methods = bridge.findMethod {
                    matcher {
                        declaredClass { addInterface("com.facebook.react.bridge.JSBundleLoaderDelegate") }
                        name("loadScriptFromFile")
                        addInvoke { declaredClass("com.facebook.react.runtime.ReactInstance") }
                    }
                }
                methods.firstOrNull()?.let { data ->
                    DexMethod(data.descriptor).getMethodInstance(classLoader).declaringClass
                }
            } finally {
                bridge.close()
            }
        }.onFailure { XposedBridge.log("$TAG: DexKit loader lookup failed: $it") }.getOrNull()

        if (found != null) return found

        val candidates = listOf(
            "com.facebook.react.runtime.ReactInstance\$loadJSBundle\$1",
            "com.facebook.react.runtime.ReactInstance\$1",
            "com.facebook.react.bridge.CatalystInstanceImpl",
            "org.chromium.net.j",
        )
        for (name in candidates) {
            val cls = runCatching { classLoader.loadClass(name) }.getOrNull() ?: continue
            if (hasLoaderMethods(cls)) return cls
        }
        return null
    }

    private fun hasLoaderMethods(cls: Class<*>): Boolean =
        runCatching {
            cls.getDeclaredMethod(
                "loadScriptFromAssets",
                AssetManager::class.java,
                String::class.java,
                Boolean::class.javaPrimitiveType,
            )
        }.isSuccess && runCatching {
            cls.getDeclaredMethod(
                "loadScriptFromFile",
                String::class.java,
                String::class.java,
                Boolean::class.javaPrimitiveType,
            )
        }.isSuccess
}
