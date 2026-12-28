plugins {
    id("com.android.application")
    id("dev.flutter.flutter-gradle-plugin")
}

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
        versionCode = 26
        versionName = "0.7.0"
    }

    signingConfigs {
        create("module") {
            storeFile = file("../../keystore/***REMOVED***.jks")
            storePassword = "***REMOVED***"
            keyAlias = "betterchudcord"
            keyPassword = "***REMOVED***"
        }
    }

    buildTypes {
        getByName("debug") {
            signingConfig = signingConfigs.getByName("module")
        }
        getByName("release") {
            signingConfig = signingConfigs.getByName("module")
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
