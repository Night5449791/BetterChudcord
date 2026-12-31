plugins {
    id("com.android.application")
    id("dev.flutter.flutter-gradle-plugin")
}

val unifiedKeystorePath = System.getenv("KEYSTORE_PATH")?.trim().orEmpty()
val unifiedKeystoreFile = unifiedKeystorePath
    .takeIf { it.isNotEmpty() }
    ?.let(::file)
    ?.takeIf { it.isFile }

android {
    namespace = "com.betterchudcord.xposed"
    compileSdk = 36
    ndkVersion = "27.2.12479018"

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    defaultConfig {
        applicationId = "com.betterchudcord.xposed"
        minSdk = 26
        targetSdk = 36
        versionCode = 28
        versionName = "0.8.0"
    }

    signingConfigs {
        if (unifiedKeystoreFile != null) {
            create("unified") {
                storeFile = unifiedKeystoreFile
                storeType = "PKCS12"
                storePassword = System.getenv("KEYSTORE_PASS")
                keyAlias = System.getenv("KEY_ALIAS") ?: "night5449791"
                keyPassword = System.getenv("KEY_PASSWORD") ?: System.getenv("KEYSTORE_PASS")
            }
        }
    }

    buildTypes {
        getByName("debug") {
            if (unifiedKeystoreFile != null) {
                signingConfig = signingConfigs.getByName("unified")
            }
        }
        getByName("release") {
            signingConfig = signingConfigs.getByName(if (unifiedKeystoreFile != null) "unified" else "debug")
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
        }
    }
}

kotlin {
    compilerOptions {
        jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17
    }
}

flutter {
    source = "../.."
}

dependencies {
    compileOnly("io.github.libxposed:api:102.0.0")
    implementation("io.github.libxposed:service:101.0.0")
}
