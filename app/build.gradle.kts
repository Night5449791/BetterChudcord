plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.betterchudcord.xposed"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.betterchudcord.xposed"
        minSdk = 26
        targetSdk = 36
        versionCode = 24
        versionName = "0.5.4"
    }

    signingConfigs {
        create("module") {
            storeFile = rootProject.file("keystore/***REMOVED***.jks")
            storePassword = "***REMOVED***"
            keyAlias = "betterchudcord"
            keyPassword = "***REMOVED***"
        }
    }

    buildTypes {
        debug {
            signingConfig = signingConfigs.getByName("module")
        }
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("module")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    compileOnly("io.github.libxposed:api:102.0.0")
    implementation("io.github.libxposed:service:101.0.0")
}
