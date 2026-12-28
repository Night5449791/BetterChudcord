package com.betterchudcord.xposed

/** JNI entry points provided by the Rust `libbetterchudcord.so`. */
object PhoenixRuntime {
    @JvmStatic
    external fun nativeInit(dataDir: String): Boolean
}
