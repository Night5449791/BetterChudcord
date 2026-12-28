plugins {
    id("com.android.application")
    id("kotlin-android")
    id("dev.flutter.flutter-gradle-plugin")
}

android {
    namespace = "com.betterchudcord.xposed"
    compileSdk = 36

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    defaultConfig {
        applicationId = "com.betterchudcord.xposed"
        minSdk = 26
        targetSdk = 36
        versionCode = 25
        versionName = "0.6.0"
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
        }
    }
}

flutter {
    source = "../.."
}

dependencies {
    compileOnly("io.github.libxposed:api:102.0.0")
    implementation("io.github.libxposed:service:101.0.0")
}
