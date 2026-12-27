import { log } from "./log.js";
import { getNativeCacheModule, readFileText, writeFileText } from "./native.js";

export var SETTINGS_PATH = "betterchudcord/settings.json";
export var CACHE_KEY = "BetterChudcordSettings";

export var settings = {
    noTrack: true,
    developerSettings: false,
    silentTyping: false,
    amoled: false,
    animationSpeed: 1,
    phoenix: {
        allowSwitchWithoutNitro: true,
        forcePhoenix: false
    },
    plugins: {
        dontRoundMyTimestamps: false,
        noTypingIndicator: false,
        platformSpoof: false,
        noPendingCount: false,
        fakeNitro: false,
        unindent: false
    },
    pluginSettings: {
        fakeNitro: {
            enableEmojiBypass: true,
            emojiSize: 48,
            transformEmojis: true,
            enableStickerBypass: true,
            stickerSize: 160,
            transformStickers: true,
            transformCompoundSentence: false,
            enableStreamQualityBypass: true,
            enableClipsBypass: true,
            useStickerHyperLinks: true,
            useEmojiHyperLinks: true,
            hyperLinkText: "{{NAME}}",
            disableEmbedPermissionCheck: false
        }
    },
    externalPlugins: []
};

var loaded = false;
var listeners = [];

function merge(raw) {
    if (!raw || typeof raw !== "object") return;
    if (Object.prototype.hasOwnProperty.call(raw, "noTrack")) settings.noTrack = !!raw.noTrack;
    if (Object.prototype.hasOwnProperty.call(raw, "developerSettings")) settings.developerSettings = !!raw.developerSettings;
    if (Object.prototype.hasOwnProperty.call(raw, "silentTyping")) settings.silentTyping = !!raw.silentTyping;
    if (Object.prototype.hasOwnProperty.call(raw, "amoled")) settings.amoled = !!raw.amoled;
    if (Object.prototype.hasOwnProperty.call(raw, "animationSpeed")) {
        var speed = Number(raw.animationSpeed);
        if (!isNaN(speed) && speed > 0) settings.animationSpeed = speed;
    }
    if (Object.prototype.hasOwnProperty.call(raw, "plugins") && raw.plugins && typeof raw.plugins === "object") {
        for (var pluginId in raw.plugins) {
            if (Object.prototype.hasOwnProperty.call(raw.plugins, pluginId)) {
                settings.plugins[pluginId] = !!raw.plugins[pluginId];
            }
        }
    }
    if (Object.prototype.hasOwnProperty.call(raw, "phoenix") && raw.phoenix && typeof raw.phoenix === "object") {
        if (Object.prototype.hasOwnProperty.call(raw.phoenix, "allowSwitchWithoutNitro")) settings.phoenix.allowSwitchWithoutNitro = !!raw.phoenix.allowSwitchWithoutNitro;
        if (Object.prototype.hasOwnProperty.call(raw.phoenix, "forcePhoenix")) settings.phoenix.forcePhoenix = !!raw.phoenix.forcePhoenix;
    }
    if (Object.prototype.hasOwnProperty.call(raw, "pluginSettings") && raw.pluginSettings && typeof raw.pluginSettings === "object") {
        for (var pluginId in raw.pluginSettings) {
            var source = raw.pluginSettings[pluginId];
            if (!source || typeof source !== "object") continue;
            if (!settings.pluginSettings[pluginId]) settings.pluginSettings[pluginId] = {};
            var target = settings.pluginSettings[pluginId];
            for (var key in source) {
                if (!Object.prototype.hasOwnProperty.call(source, key)) continue;
                if (typeof target[key] === "boolean") {
                    target[key] = !!source[key];
                } else if (typeof target[key] === "number") {
                    var num = Number(source[key]);
                    if (!isNaN(num)) target[key] = num;
                } else if (typeof target[key] === "string") {
                    target[key] = String(source[key]);
                } else {
                    target[key] = source[key];
                }
            }
        }
    }
    if (Object.prototype.hasOwnProperty.call(raw, "externalPlugins") && Array.isArray(raw.externalPlugins)) {
        settings.externalPlugins = raw.externalPlugins.filter(function (item) {
            return typeof item === "string";
        });
    }
}

export function loadSettings() {
    if (loaded) return Promise.resolve(settings);
    loaded = true;

    return readFileText(SETTINGS_PATH).catch(function () {
        return null;
    }).then(function (raw) {
        if (raw) {
            try {
                merge(JSON.parse(raw));
            } catch (e) {
                log("settings JSON is invalid", e);
            }
            return null;
        }

        // One-time migration from the MMKV cache fallback.
        var cache = getNativeCacheModule();
        if (!cache || typeof cache.getItem !== "function") return null;
        return Promise.resolve(cache.getItem(CACHE_KEY)).catch(function () {
            return null;
        }).then(function (cached) {
            if (!cached) return null;
            try {
                merge(JSON.parse(cached));
            } catch (e) {}
            return null;
        });
    }).then(function () {
        return saveSettings();
    }).then(function () {
        return settings;
    });
}

export function saveSettings() {
    var json = JSON.stringify(settings);
    return writeFileText(SETTINGS_PATH, json).catch(function (e) {
        log("file settings save failed, trying MMKV", e);
        var cache = getNativeCacheModule();
        if (cache && typeof cache.setItem === "function") {
            try {
                cache.setItem(CACHE_KEY, json);
            } catch (e2) {}
        }
    });
}

export function onSettingsChanged(listener) {
    listeners.push(listener);
    return function () {
        var index = listeners.indexOf(listener);
        if (index >= 0) listeners.splice(index, 1);
    };
}

export function notifySettingsChanged(key) {
    for (var i = 0; i < listeners.length; i++) {
        try {
            listeners[i](key, settings[key]);
        } catch (e) {}
    }
}
