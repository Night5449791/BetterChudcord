import { log } from "./log.js";

function root() {
    if (typeof globalThis !== "undefined") return globalThis;
    return window;
}

export function getNativeModule() {
    var names = Array.prototype.slice.call(arguments);
    var g = root();
    var proxy = g.nativeModuleProxy;

    for (var i = 0; i < names.length; i++) {
        var name = names[i];
        if (typeof g.__turboModuleProxy === "function") {
            try {
                var turbo = g.__turboModuleProxy(name);
                if (turbo) return turbo;
            } catch (e) {}
        }
        if (proxy && proxy[name]) return proxy[name];
        try {
            if (g.__fbBatchedBridge && typeof g.__fbBatchedBridge.getCallableModule === "function") {
                var callable = g.__fbBatchedBridge.getCallableModule(name);
                if (callable) return callable;
            }
        } catch (e) {}
    }
    return undefined;
}

export function getNativeFileModule() {
    return getNativeModule("NativeFileModule", "RTNFileManager", "DCDFileManager");
}

export function getNativeCacheModule() {
    return getNativeModule("NativeCacheModule", "MMKVManager");
}

export function documentsDir() {
    try {
        var mod = getNativeFileModule();
        if (!mod) return null;
        if (typeof mod.getConstants === "function") {
            var constants = mod.getConstants();
            if (constants && constants.DocumentsDirPath) return constants.DocumentsDirPath;
        }
        if (mod.DocumentsDirPath) return mod.DocumentsDirPath;
    } catch (e) {
        log("documentsDir failed", e);
    }
    return null;
}

export function readFileText(relativePath) {
    return new Promise(function (resolve, reject) {
        try {
            var mod = getNativeFileModule();
            if (!mod || typeof mod.readFile !== "function") {
                reject(new Error("NativeFileModule is unavailable"));
                return;
            }
            var dir = documentsDir();
            var fullPath = dir
                ? dir.replace(/\/+$/, "") + "/" + relativePath
                : relativePath;
            var existsPromise = typeof mod.fileExists === "function"
                ? Promise.resolve(mod.fileExists(fullPath))
                : Promise.resolve(true);
            existsPromise.then(function (exists) {
                if (!exists) {
                    resolve(null);
                    return;
                }
                Promise.resolve(mod.readFile(fullPath, "utf8")).then(resolve, reject);
            }, function () {
                Promise.resolve(mod.readFile(fullPath, "utf8")).then(resolve, reject);
            });
        } catch (e) {
            reject(e);
        }
    });
}

export function writeFileText(relativePath, text) {
    return new Promise(function (resolve, reject) {
        try {
            var mod = getNativeFileModule();
            if (!mod || typeof mod.writeFile !== "function") {
                reject(new Error("NativeFileModule is unavailable"));
                return;
            }
            Promise.resolve(mod.writeFile("documents", relativePath, text, "utf8")).then(resolve, reject);
        } catch (e) {
            reject(e);
        }
    });
}
