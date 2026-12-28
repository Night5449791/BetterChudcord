package com.betterchudcord.xposed

import android.content.Context
import android.content.SharedPreferences
import android.os.Build
import android.util.Log
import io.github.libxposed.api.XposedInterface
import io.github.libxposed.api.XposedModule
import io.github.libxposed.api.XposedModuleInterface
import org.json.JSONObject
import java.io.File
import java.lang.reflect.Method
import java.util.Collections
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicBoolean
import java.util.zip.ZipFile

/**
 * Modern libxposed (LSPosed API 102) entry point. Runs inside the main Discord process and injects
 * the BetterChudcord Hermes bundle before Discord's own React Native bundle is loaded.
 *
 * Instead of relying on R8-obfuscated delegate class names, we hook the public React Native
 * JSBundleLoader factory methods. The returned loader object is asked to load our extracted
 * bundle file first, then the original loadScript() call loads Discord's bundle.
 */
class Main : XposedModule() {

    private var modulePath: String? = null

    private var appDataDir: String? = null

    private val hookedLoaderClasses: MutableSet<Class<*>> =
        Collections.newSetFromMap(ConcurrentHashMap<Class<*>, Boolean>())

    private val nativeAccessBypassLoaded = AtomicBoolean(false)

    private val bundleExtracted = AtomicBoolean(false)

    private val clientModeInitialized = AtomicBoolean(false)

    @Volatile
    private var appContext: Context? = null

    @Volatile
    private var remoteClientPrefs: SharedPreferences? = null

    private val remoteSettingsListener =
        SharedPreferences.OnSharedPreferenceChangeListener { _, key ->
            val ctx = appContext
            if (ctx != null) {
                runCatching {
                    when (key) {
                        null -> {
                            applyClientMode(ctx)
                            applyPhoenixPlugins(ctx)
                        }
                        ClientMode.KEY -> applyClientMode(ctx)
                        ClientMode.PLUGINS_KEY -> applyPhoenixPlugins(ctx)
                    }
                }.onFailure { log(Log.WARN, TAG, "apply updated remote setting failed: $it") }
            }
        }

    @Volatile
    private var extractedBundlePath: String? = null

    private val injected = AtomicBoolean(false)

    private companion object {
        const val TAG = "BetterChudcord"
        const val TARGET_PACKAGE = "com.discord"
        const val BUNDLE_ASSET = "assets://betterchudcord.bundle"
        const val BUNDLE_ASSET_ENTRY = "assets/betterchudcord.bundle"
        const val DELEGATE_CLASS = "com.facebook.react.bridge.JSBundleLoaderDelegate"
        const val LOADER_CLASS = "com.facebook.react.bridge.JSBundleLoader"
    }

    override fun onModuleLoaded(param: XposedModuleInterface.ModuleLoadedParam) {
        // Framework injects into every process of the scoped package. Only the main Discord
        // process should load this module; stop callbacks for :phoenix and other subprocesses.
        if (param.processName != TARGET_PACKAGE) {
            detach()
        }
    }

    override fun onPackageReady(param: XposedModuleInterface.PackageReadyParam) {
        if (param.packageName != TARGET_PACKAGE) return

        val path = runCatching { getModuleApplicationInfo().sourceDir }.getOrNull()
        if (path.isNullOrEmpty()) {
            log(Log.ERROR, TAG, "module sourceDir is unavailable")
            return
        }
        modulePath = path

        val dataDir = param.applicationInfo.dataDir
        appDataDir = dataDir
        NativeSettings.filesDir = File(dataDir, "files")

        log(Log.INFO, TAG, "loading in ${param.packageName} (libxposed api ${getApiVersion()})")

        observeClientMode()
        hookClientMode()
        installPhoenixAccessBypass(dataDir, path)
        hookScriptLoader(param.classLoader)
        NativeTweaks.install(this, param.classLoader)
    }

    /**
     * Watches the module's remote preferences so changes from the launcher app are
     * applied to Discord's launch-client and Phoenix plugin settings immediately.
     */
    private fun observeClientMode() {
        runCatching {
            val prefs = getRemotePreferences(ClientMode.PREFS)
            remoteClientPrefs = prefs
            prefs.registerOnSharedPreferenceChangeListener(remoteSettingsListener)
            log(Log.INFO, TAG, "watching remote ${ClientMode.KEY} and ${ClientMode.PLUGINS_KEY}")
        }.onFailure { log(Log.WARN, TAG, "remote settings watcher unavailable: $it") }
    }

    /**
     * Applies the native launcher setting to Discord's own launch-client preference
     * before Discord decides ReactJS or Phoenix, and whenever the setting changes.
     */
    private fun hookClientMode() {
        runCatching {
            val attach = Class.forName("android.content.ContextWrapper")
                .getDeclaredMethod("attachBaseContext", Context::class.java)
            hook(attach).intercept(object : XposedInterface.Hooker {
                override fun intercept(chain: XposedInterface.Chain): Any? {
                    val base = chain.getArg(0) as? Context
                    val result = chain.proceed()
                    if (base != null) {
                        if (appContext == null) appContext = base.applicationContext ?: base
                        if (clientModeInitialized.compareAndSet(false, true)) {
                            val ctx = appContext ?: base
                            runCatching {
                                applyClientMode(ctx)
                                applyPhoenixPlugins(ctx)
                            }.onFailure { log(Log.WARN, TAG, "apply initial settings failed: $it") }
                        }
                    }
                    return result
                }
            })
        }.onFailure { log(Log.WARN, TAG, "client mode context hook unavailable: $it") }
    }

    @Synchronized
    private fun applyClientMode(ctx: Context) {
        val mode = remoteClientPrefs?.getString(ClientMode.KEY, null)
            ?: runCatching {
                val prefs = getRemotePreferences(ClientMode.PREFS)
                remoteClientPrefs = prefs
                prefs.getString(ClientMode.KEY, null)
            }.onFailure {
                log(Log.WARN, TAG, "read remote client mode failed: $it")
            }.getOrNull()
        if (mode != ClientMode.LEGACY && mode != ClientMode.PHOENIX) {
            log(Log.INFO, TAG, "native client mode not set ($mode)")
            return
        }

        val prefs = ctx.getSharedPreferences("discord_fat_client", Context.MODE_PRIVATE)
        if (prefs.getString("launch_client", null) == mode) return
        val committed = prefs.edit()
            .putString("launch_client", mode)
            .putString("last_launch_client", mode)
            .putInt("phoenix_crash_loop_count", 0)
            .commit()
        log(Log.INFO, TAG, "applied native client mode: $mode (commit=$committed)")
    }

    /**
     * Merges the launcher-managed Phoenix plugin enable flags into Discord's
     * `files/betterchudcord/equicord-settings.json`. The Rust plugin runtime watches
     * this file and reloads plugins when it changes.
     */
    @Synchronized
    private fun applyPhoenixPlugins(ctx: Context) {
        val prefs = remoteClientPrefs ?: runCatching {
            getRemotePreferences(ClientMode.PREFS).also { remoteClientPrefs = it }
        }.getOrNull() ?: return
        val raw = prefs.getString(ClientMode.PLUGINS_KEY, null) ?: return
        val incoming = runCatching { JSONObject(raw) }.getOrNull() ?: return

        val dir = File(ctx.filesDir, "betterchudcord")
        if (!dir.exists() && !dir.mkdirs()) return
        val file = File(dir, "equicord-settings.json")
        val root = if (file.isFile) {
            runCatching { JSONObject(file.readText()) }.getOrDefault(JSONObject())
        } else {
            JSONObject()
        }
        val plugins = root.optJSONObject("plugins") ?: JSONObject().also { root.put("plugins", it) }
        var changed = !file.isFile
        val names = incoming.keys()
        while (names.hasNext()) {
            val name = names.next()
            val enabled = incoming.optBoolean(name, false)
            val record = plugins.optJSONObject(name) ?: JSONObject().also {
                plugins.put(name, it)
                changed = true
            }
            if (!record.has("enabled") || record.optBoolean("enabled") != enabled) {
                record.put("enabled", enabled)
                changed = true
            }
        }
        if (!changed) return

        root.put("plugins", plugins)
        val text = root.toString(2)
        val tmp = File(dir, "equicord-settings.json.tmp")
        tmp.writeText(text)
        if (!tmp.renameTo(file)) {
            file.writeText(text)
            tmp.delete()
        }
        log(Log.INFO, TAG, "applied Phoenix plugin settings: $raw")
    }

    /**
     * Extracts and loads the Rust native runtime that embeds QuickJS (Equicord 2
     * API compatibility and BetterChudcord API), watches for libapp.so, and patches
     * the Phoenix access gate and native hooks.
     */
    private fun installPhoenixAccessBypass(dataDir: String, modulePath: String) {
        if (!nativeAccessBypassLoaded.compareAndSet(false, true)) return
        if (!Build.SUPPORTED_ABIS.contains("arm64-v8a")) {
            log(Log.INFO, TAG, "Phoenix runtime skipped (arm64-v8a not present)")
            return
        }
        runCatching {
            val entryName = "lib/arm64-v8a/libbetterchudcord.so"
            val outDir = File(dataDir, "code_cache/betterchudcord-native")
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
            val started = PhoenixRuntime.nativeInit(dataDir)
            log(Log.INFO, TAG, "BetterChudcord native runtime loaded (init=$started)")
        }.onFailure { log(Log.WARN, TAG, "BetterChudcord native runtime load failed: $it") }
    }

    private fun ensureBundleExtracted(): String {
        val existing = extractedBundlePath
        if (existing != null) {
            val file = File(existing)
            if (file.isFile) return existing
        }
        val dataDir = appDataDir ?: error("app dataDir is unavailable")
        val path = modulePath ?: error("module path is unavailable")
        val outDir = File(dataDir, "code_cache/betterchudcord-bundle")
        outDir.mkdirs()
        val outFile = File(outDir, "betterchudcord.bundle")
        if (bundleExtracted.compareAndSet(false, true) || !outFile.isFile) {
            ZipFile(path).use { zip ->
                val entry = zip.getEntry(BUNDLE_ASSET_ENTRY) ?: error("missing $BUNDLE_ASSET_ENTRY in module APK")
                zip.getInputStream(entry).use { input ->
                    outFile.outputStream().use { output -> input.copyTo(output) }
                }
            }
        }
        outFile.setReadable(true, false)
        extractedBundlePath = outFile.absolutePath
        return outFile.absolutePath
    }

    private fun hookScriptLoader(classLoader: ClassLoader) {
        val delegateClass = runCatching { classLoader.loadClass(DELEGATE_CLASS) }.getOrNull()

        fun inject(delegate: Any?) {
            if (delegate == null) return
            if (!injected.compareAndSet(false, true)) return
            try {
                val bundlePath = ensureBundleExtracted()
                val method = delegate.javaClass.getMethod(
                    "loadScriptFromFile",
                    String::class.java,
                    String::class.java,
                    Boolean::class.javaPrimitiveType,
                )
                method.invoke(delegate, bundlePath, BUNDLE_ASSET, true)
                log(Log.INFO, TAG, "injected JS bundle via ${delegate.javaClass.name}")
            } catch (t: Throwable) {
                log(Log.ERROR, TAG, "JS bundle injection failed: $t")
            }
        }

        fun hookLoaderInstance(loader: Any?) {
            if (loader == null || delegateClass == null) return
            val cls = loader.javaClass
            if (!hookedLoaderClasses.add(cls)) return
            runCatching {
                val loadScript = cls.getMethod("loadScript", delegateClass)
                hook(loadScript).intercept(object : XposedInterface.Hooker {
                    override fun intercept(chain: XposedInterface.Chain): Any? {
                        inject(chain.getArg(0))
                        return chain.proceed()
                    }
                })
                log(Log.INFO, TAG, "hooked ${cls.name}.loadScript")
            }.onFailure {
                hookedLoaderClasses.remove(cls)
                log(Log.WARN, TAG, "failed to hook ${cls.name}.loadScript: $it")
            }
        }

        val loaderClass = runCatching { classLoader.loadClass(LOADER_CLASS) }.getOrNull()
        if (loaderClass != null) {
            // createAssetLoader(Context, String, boolean)
            hookFactory(
                loaderClass,
                "createAssetLoader",
                arrayOf<Class<*>>(Context::class.java, String::class.java, Boolean::class.javaPrimitiveType!!),
            ) { hookLoaderInstance(it) }

            // createFileLoader(String)
            hookFactory(loaderClass, "createFileLoader", arrayOf(String::class.java)) {
                hookLoaderInstance(it)
            }

            // createFileLoader(String, String, boolean)
            hookFactory(
                loaderClass,
                "createFileLoader",
                arrayOf<Class<*>>(String::class.java, String::class.java, Boolean::class.javaPrimitiveType!!),
            ) { hookLoaderInstance(it) }

            // createCachedBundleFromNetworkLoader(String, String)
            hookFactory(
                loaderClass,
                "createCachedBundleFromNetworkLoader",
                arrayOf(String::class.java, String::class.java),
            ) { hookLoaderInstance(it) }

            // createCachedSplitBundleFromNetworkLoader(String, String)
            hookFactory(
                loaderClass,
                "createCachedSplitBundleFromNetworkLoader",
                arrayOf(String::class.java, String::class.java),
            ) { hookLoaderInstance(it) }
        } else {
            log(Log.INFO, TAG, "$LOADER_CLASS not found, trying concrete loader classes")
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
            runCatching {
                hook(loadScript).intercept(object : XposedInterface.Hooker {
                    override fun intercept(chain: XposedInterface.Chain): Any? {
                        inject(chain.getArg(0))
                        return chain.proceed()
                    }
                })
                log(Log.INFO, TAG, "hooked fallback loader ${cls.name}")
            }.onFailure {
                hookedLoaderClasses.remove(cls)
                log(Log.WARN, TAG, "failed to hook fallback loader ${cls.name}: $it")
            }
        }
    }

    private fun hookFactory(
        owner: Class<*>,
        name: String,
        params: Array<Class<*>>,
        after: (Any?) -> Unit,
    ) {
        val method = runCatching { owner.getDeclaredMethod(name, *params) }.getOrNull()
        if (method == null) {
            log(Log.WARN, TAG, "factory $name(${params.joinToString { it.simpleName }}) not found")
            return
        }
        hookAfter(method) { result ->
            runCatching { after(result) }
                .onFailure { log(Log.WARN, TAG, "loader factory hook $name failed: $it") }
        }
    }

    private fun hookAfter(method: Method, action: (Any?) -> Unit) {
        hook(method).intercept(object : XposedInterface.Hooker {
            override fun intercept(chain: XposedInterface.Chain): Any? {
                val result = chain.proceed()
                action(result)
                return result
            }
        })
    }
}
