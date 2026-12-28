package com.betterchudcord.xposed

import android.content.Context
import android.content.ContextWrapper
import android.content.res.AssetManager
import android.content.res.XModuleResources
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.widget.Toast
import java.io.File
import java.util.zip.ZipFile
import de.robv.android.xposed.IXposedHookLoadPackage
import de.robv.android.xposed.IXposedHookZygoteInit
import de.robv.android.xposed.XC_MethodHook
import de.robv.android.xposed.XposedBridge
import de.robv.android.xposed.XposedHelpers
import de.robv.android.xposed.callbacks.XC_LoadPackage
import java.util.Collections
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicBoolean

/**
 * LSPosed entry point. Runs inside the main Discord process and injects the BetterChudcord
 * Hermes bundle before Discord's own React Native bundle is loaded.
 *
 * Instead of relying on R8-obfuscated delegate class names, we hook the public React Native
 * JSBundleLoader factory methods. The returned loader object is asked to load our asset first,
 * then the original loadScript() call loads Discord's bundle.
 */
class Main : IXposedHookLoadPackage, IXposedHookZygoteInit {

    private var modulePath: String? = null

    @Volatile
    private var appContext: Context? = null

    private val hookedLoaderClasses: MutableSet<Class<*>> =
        Collections.newSetFromMap(ConcurrentHashMap<Class<*>, Boolean>())

    private val nativeAccessBypassLoaded = AtomicBoolean(false)

    private companion object {
        const val TAG = "BetterChudcord"
        const val TARGET_PACKAGE = "com.discord"
        const val BUNDLE_ASSET = "assets://betterchudcord.bundle"
        const val DELEGATE_CLASS = "com.facebook.react.bridge.JSBundleLoaderDelegate"
        const val LOADER_CLASS = "com.facebook.react.bridge.JSBundleLoader"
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
        hookScriptLoader(lpparam.classLoader, path)
        NativeTweaks.install(lpparam.classLoader)
    }

    /**
     * Extracts and loads the small native helper that patches Discord's Phoenix
     * ClientAccessGate selector in libapp.so. The helper polls for libapp.so,
     * since Phoenix loads it lazily after this module is initialized.
     */
    private fun installPhoenixAccessBypass(ctx: Context, modulePath: String) {
        if (!nativeAccessBypassLoaded.compareAndSet(false, true)) return
        if (!Build.SUPPORTED_ABIS.contains("arm64-v8a")) {
            XposedBridge.log("$TAG: Phoenix access bypass skipped (arm64-v8a not present)")
            return
        }
        runCatching {
            val entryName = "lib/arm64-v8a/libbetterchudcord.so"
            val outDir = File(ctx.codeCacheDir, "betterchudcord-native")
            outDir.mkdirs()
            val outFile = File(outDir, "libbetterchudcord.so")
            ZipFile(modulePath).use { zip ->
                val entry = zip.getEntry(entryName) ?: error("missing $entryName in module APK")
                zip.getInputStream(entry).use { input ->
                    outFile.outputStream().use { output -> input.copyTo(output) }
                }
            }
            outFile.setReadable(true, false)
            System.load(outFile.absolutePath)
            XposedBridge.log("$TAG: Phoenix access bypass native loaded")
        }.onFailure { XposedBridge.log("$TAG: Phoenix access bypass native load failed: $it") }
    }

    private fun hookContext() {
        runCatching {
            val attach = ContextWrapper::class.java.getDeclaredMethod("attachBaseContext", Context::class.java)
            attach.isAccessible = true
            XposedBridge.hookMethod(attach, object : XC_MethodHook() {
                override fun afterHookedMethod(param: MethodHookParam) {
                    val ctx = param.args.firstOrNull() as? Context ?: return
                    appContext = ctx.applicationContext ?: ctx
                    runCatching { NativeSettings.filesDir = ctx.filesDir }
                    modulePath?.let { installPhoenixAccessBypass(ctx, it) }
                }
            })
        }.onFailure { XposedBridge.log("$TAG: context hook failed: $it") }
    }

    private fun hookScriptLoader(classLoader: ClassLoader, path: String) {
        val resources by lazy { XModuleResources.createInstance(path, null) }
        val injected = AtomicBoolean(false)
        val delegateClass = runCatching { classLoader.loadClass(DELEGATE_CLASS) }.getOrNull()

        fun inject(delegate: Any?) {
            if (delegate == null) return
            if (!injected.compareAndSet(false, true)) return
            try {
                val method = delegate.javaClass.getMethod(
                    "loadScriptFromAssets",
                    AssetManager::class.java,
                    String::class.java,
                    Boolean::class.javaPrimitiveType,
                )
                method.invoke(delegate, resources.assets, BUNDLE_ASSET, true)
                XposedBridge.log("$TAG: injected JS bundle via ${delegate.javaClass.name}")
                showDebugToast("BetterChudcord JS injected")
            } catch (t: Throwable) {
                XposedBridge.log("$TAG: JS bundle injection failed: $t")
            }
        }

        fun hookLoaderInstance(loader: Any?) {
            if (loader == null || delegateClass == null) return
            val cls = loader.javaClass
            if (!hookedLoaderClasses.add(cls)) return
            runCatching {
                val loadScript = cls.getMethod("loadScript", delegateClass)
                XposedBridge.hookMethod(loadScript, object : XC_MethodHook() {
                    override fun beforeHookedMethod(param: MethodHookParam) {
                        inject(param.args.firstOrNull())
                    }
                })
                XposedBridge.log("$TAG: hooked ${cls.name}.loadScript")
            }.onFailure {
                hookedLoaderClasses.remove(cls)
                XposedBridge.log("$TAG: failed to hook ${cls.name}.loadScript: $it")
            }
        }

        val loaderClass = runCatching { classLoader.loadClass(LOADER_CLASS) }.getOrNull()
        if (loaderClass != null) {
            // createAssetLoader(Context, String, boolean)
            hookFactory(
                loaderClass,
                "createAssetLoader",
                arrayOf<Class<*>>(Context::class.java, String::class.java, Boolean::class.javaPrimitiveType!!),
            ) { hookLoaderInstance(it.result) }

            // createFileLoader(String)
            hookFactory(loaderClass, "createFileLoader", arrayOf(String::class.java)) {
                hookLoaderInstance(it.result)
            }

            // createFileLoader(String, String, boolean)
            hookFactory(
                loaderClass,
                "createFileLoader",
                arrayOf<Class<*>>(String::class.java, String::class.java, Boolean::class.javaPrimitiveType!!),
            ) { hookLoaderInstance(it.result) }

            // createCachedBundleFromNetworkLoader(String, String)
            hookFactory(
                loaderClass,
                "createCachedBundleFromNetworkLoader",
                arrayOf(String::class.java, String::class.java),
            ) { hookLoaderInstance(it.result) }

            // createCachedSplitBundleFromNetworkLoader(String, String)
            hookFactory(
                loaderClass,
                "createCachedSplitBundleFromNetworkLoader",
                arrayOf(String::class.java, String::class.java),
            ) { hookLoaderInstance(it.result) }
        } else {
            XposedBridge.log("$TAG: $LOADER_CLASS not found, trying concrete loader classes")
        }

        // Fallback for builds where the public factory methods were removed/inlined.
        val concreteLoaders = listOf(
            "com.facebook.react.bridge.JSBundleLoader\$Companion\$createAssetLoader\$1",
            "com.facebook.react.bridge.JSBundleLoader\$Companion\$createCachedBundleFromNetworkLoader\$1",
            "com.facebook.react.bridge.JSBundleLoader\$Companion\$createCachedSplitBundleFromNetworkLoader\$1",
            "com.facebook.react.bridge.JSBundleLoader\$Companion\$createFileLoader\$1",
        )
        for (name in concreteLoaders) {
            val cls = runCatching { classLoader.loadClass(name) }.getOrNull() ?: continue
            val delegate = delegateClass ?: continue
            val loadScript = runCatching { cls.getMethod("loadScript", delegate) }.getOrNull() ?: continue
            if (!hookedLoaderClasses.add(cls)) continue
            XposedBridge.hookMethod(loadScript, object : XC_MethodHook() {
                override fun beforeHookedMethod(param: MethodHookParam) {
                    inject(param.args.firstOrNull())
                }
            })
            XposedBridge.log("$TAG: hooked fallback loader ${cls.name}")
        }
    }

    private fun hookFactory(
        owner: Class<*>,
        name: String,
        params: Array<Class<*>>,
        after: (XC_MethodHook.MethodHookParam) -> Unit,
    ) {
        val method = runCatching { owner.getDeclaredMethod(name, *params) }.getOrNull()
        if (method == null) {
            XposedBridge.log("$TAG: factory $name(${params.joinToString { it.simpleName }}) not found")
            return
        }
        XposedBridge.hookMethod(method, object : XC_MethodHook() {
            override fun afterHookedMethod(param: MethodHookParam) {
                runCatching { after(param) }
                    .onFailure { XposedBridge.log("$TAG: loader factory hook $name failed: $it") }
            }
        })
    }

    private fun showDebugToast(message: String) {
        if (!BuildConfig.DEBUG) return
        val ctx = appContext ?: return
        runCatching {
            Handler(Looper.getMainLooper()).post {
                Toast.makeText(ctx, message, Toast.LENGTH_SHORT).show()
            }
        }
    }
}
