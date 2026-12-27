import { log, warn } from "./log.js";
import { settings, loadSettings, saveSettings, notifySettingsChanged } from "./storage.js";
import {
    findByProps,
    findByPropsAll,
    findByName,
    findByStoreName,
    findAllByProps,
    addModuleHook,
    notifyAllInitialized,
    requireModule,
    forEachModule,
    getDebugState,
} from "./metro.js";
import { before, after, instead } from "./patcher.js";
import { getNativeModule, readFileText, writeFileText, documentsDir } from "./native.js";
import { patchSettingsUI } from "./ui/settings.js";

var initialized = false;
var externalInstances = [];
var devPatched = typeof WeakSet !== "undefined" ? new WeakSet() : null;
var AMOLED_THEME_KEY = "bc-amoled";

function wrapMethod(object, name, factory) {
    if (!object) return;
    var original;
    try {
        original = object[name];
    } catch (e) {
        return;
    }
    if (typeof original !== "function" || original.__bcWrapped) return;
    var wrapped;
    try {
        wrapped = factory(original);
    } catch (e) {
        return;
    }
    wrapped.__bcWrapped = true;
    try {
        object[name] = wrapped;
    } catch (e) {}
}

function applyNoTrack(exports) {
    if (!exports) return;

    var noSentry = function (original) {
        return function () {
            if (settings.noTrack) return undefined;
            return original.apply(this, arguments);
        };
    };
    var noTrack = function (original) {
        return function () {
            if (settings.noTrack) return Promise.resolve();
            return original.apply(this, arguments);
        };
    };

    wrapMethod(exports, "initSentry", noSentry);
    if (typeof exports.track === "function" && exports.trackMaker) wrapMethod(exports, "track", noTrack);

    var def = exports.default;
    if (!def) return;
    wrapMethod(def, "initSentry", noSentry);
    if (typeof def.track === "function" && def.trackMaker) wrapMethod(def, "track", noTrack);
}

function applyDeveloper(exports) {
    if (!exports) return;
    var candidates = [exports, exports.default];

    for (var i = 0; i < candidates.length; i++) {
        var target = candidates[i];
        if (!target) continue;
        var type = typeof target;
        if (type !== "object" && type !== "function") continue;
        if (devPatched && devPatched.has(target)) continue;

        var ctor = target.constructor;
        var ctorName = ctor && (ctor.displayName || ctor.name);
        if (ctorName !== "DeveloperExperimentStore" && target.displayName !== "DeveloperExperimentStore") {
            continue;
        }

        var proxy = new Proxy(target, {
            get: function (t, prop, receiver) {
                if (prop === "isDeveloper") return !!settings.developerSettings;
                return Reflect.get(t, prop, receiver);
            }
        });

        if (exports.default === target) {
            try {
                exports.default = proxy;
            } catch (e) {}
        } else {
            try {
                Object.defineProperty(exports, "isDeveloper", {
                    configurable: true,
                    get: function () {
                        return !!settings.developerSettings;
                    }
                });
            } catch (e) {}
        }
        if (devPatched) {
            devPatched.add(target);
            devPatched.add(proxy);
        }
    }
}

function applySilentTyping(exports) {
    if (!exports) return;
    var targets = [exports, exports.default];
    var names = ["startTyping", "stopTyping", "sendTyping"];

    for (var i = 0; i < targets.length; i++) {
        var target = targets[i];
        if (!target) continue;
        for (var j = 0; j < names.length; j++) {
            (function (name) {
                wrapMethod(target, name, function (original) {
                    return function () {
                        if (settings.silentTyping) return undefined;
                        return original.apply(this, arguments);
                    };
                });
            })(names[j]);
        }
    }
}

function applyModulePatches(id, exports) {
    applyNoTrack(exports);
    applyDeveloper(exports);
    applySilentTyping(exports);
    applyGenericPluginPatches(exports);
}

function applyAmoled(enabled) {
    var tokenRef = findByProps("SemanticColor");
    if (!tokenRef) {
        warn("SemanticColor module not found; AMOLED theme skipped");
        return;
    }

    var appearance = findByProps("updateTheme");
    var themeKey = AMOLED_THEME_KEY;

    try {
        if (enabled) {
            if (tokenRef.Theme) tokenRef.Theme.BC_AMOLED = themeKey;
            if (tokenRef.RawColor) tokenRef.RawColor.BC_AMOLED_BLACK = "#000000";

            var semantic = tokenRef.SemanticColor || {};
            var semanticKeys = Object.keys(semantic);
            for (var i = 0; i < semanticKeys.length; i++) {
                var key = semanticKeys[i];
                var map = semantic[key];
                if (!map) continue;
                var base = map.darker || map.dark || map.light;
                if (!base) continue;

                var clone = {};
                for (var prop in base) clone[prop] = base[prop];
                if (/BACKGROUND|BG_|CHAT|MODAL|HEADER|SIDEBAR|CARD|PANEL|INPUT|ELEVATION|SURFACE/i.test(key)) {
                    if (Object.prototype.hasOwnProperty.call(clone, "raw")) clone.raw = "BC_AMOLED_BLACK";
                    if (typeof clone.value === "string") clone.value = "#000000";
                }
                map[themeKey] = clone;
            }

            var shadow = tokenRef.Shadow || {};
            var shadowKeys = Object.keys(shadow);
            for (var j = 0; j < shadowKeys.length; j++) {
                var shadowMap = shadow[shadowKeys[j]];
                if (!shadowMap || !shadowMap.darker) continue;
                var shadowClone = {};
                for (var shadowProp in shadowMap.darker) shadowClone[shadowProp] = shadowMap.darker[shadowProp];
                shadowMap[themeKey] = shadowClone;
            }

            if (appearance && typeof appearance.updateTheme === "function") {
                if (typeof appearance.setShouldSyncAppearanceSettings === "function") {
                    appearance.setShouldSyncAppearanceSettings(false);
                }
                appearance.updateTheme(themeKey);
            }
        } else {
            if (tokenRef.Theme) {
                try {
                    delete tokenRef.Theme.BC_AMOLED;
                } catch (e) {}
            }
            if (appearance && typeof appearance.updateTheme === "function") {
                appearance.updateTheme("darker");
            }
        }
    } catch (e) {
        warn("AMOLED theme update failed", e);
    }
}

function applySetting(key) {
    if (key === "amoled") applyAmoled(!!settings.amoled);
}

function loadExternalPlugins(api) {
    var list = settings.externalPlugins;
    if (!Array.isArray(list) || !list.length) return;

    for (var i = 0; i < list.length; i++) {
        (function (file) {
            if (typeof file !== "string" || file.indexOf("..") !== -1 || file.charAt(0) === "/") return;
            var path = "betterchudcord/plugins/" + file;
            readFileText(path).then(function (source) {
                if (!source) {
                    warn("external plugin file is missing: " + path);
                    return;
                }
                var factory = (0, eval)("(function(betterchudcord){\n" + source + "\n})");
                var result = factory(api);
                var instance = typeof result === "function" ? result() : result;
                if (instance && typeof instance.onLoad === "function") instance.onLoad();
                if (instance) externalInstances.push(instance);
                log("loaded external plugin: " + file);
            }).catch(function (e) {
                warn("external plugin failed: " + file, e);
            });
        })(list[i]);
    }
}

function createApi() {
    var api = {
        version: "0.1.0",
        settings: settings,
        saveSettings: function () {
            var result = saveSettings();
            notifySettingsChanged("*");
            return result;
        },
        applySetting: applySetting,
        applyPlugin: applyPlugin,
        plugins: builtinPlugins,
        metro: {
            findByProps: findByProps,
            findByPropsAll: findByPropsAll,
            findByName: findByName,
            findByStoreName: findByStoreName,
            findAllByProps: findAllByProps,
            requireModule: requireModule,
            forEachModule: forEachModule,
            addModuleHook: addModuleHook
        },
        patcher: {
            before: before,
            after: after,
            instead: instead
        },
        native: {
            getNativeModule: getNativeModule,
            readFileText: readFileText,
            writeFileText: writeFileText,
            documentsDir: documentsDir
        },
        log: log,
        warn: warn
    };
    return api;
}

function scheduleSettingsUI(api) {
    var attempts = 0;
    function attempt() {
        attempts++;
        var ok = false;
        try {
            ok = patchSettingsUI(api);
        } catch (e) {
            warn("settings UI patch threw", e);
        }
        if (!ok && attempts < 10) setTimeout(attempt, 2000);
    }
    setTimeout(attempt, 1500);
}

var FAKE_NITRO_CAPABILITIES = {
    canUseCustomStickersEverywhere: "enableStickerBypass",
    canUseSoundboardEverywhere: "enableStickerBypass",
    canUseHighVideoUploadQuality: "enableStreamQualityBypass",
    canStreamQuality: "enableStreamQualityBypass",
    canUseEmojisEverywhere: "enableEmojiBypass",
    canUseAnimatedEmojis: "enableEmojiBypass",
    canUseClientThemes: null,
    canUsePremiumAppIcons: null,
    canUsePremiumProfileCustomization: null,
    canInstallPremiumApplications: null,
    canRedeemPremiumPerks: null
};

var emojiStoreCache;

function fakeNitroEnabled() {
    return !!settings.plugins.fakeNitro;
}

function fakeNitroSetting(key) {
    var pluginSettings = settings.pluginSettings && settings.pluginSettings.fakeNitro;
    return pluginSettings ? pluginSettings[key] : undefined;
}

function applyFakeNitroCapabilities(target) {
    var names = Object.keys(FAKE_NITRO_CAPABILITIES);
    for (var i = 0; i < names.length; i++) {
        (function (name) {
            var settingKey = FAKE_NITRO_CAPABILITIES[name];
            wrapMethod(target, name, function (original) {
                return function () {
                    if (fakeNitroEnabled() && (!settingKey || fakeNitroSetting(settingKey))) return true;
                    return original.apply(this, arguments);
                };
            });
        })(names[i]);
    }
}

function getEmojiStore() {
    if (emojiStoreCache === undefined) {
        emojiStoreCache = findByProps("getCustomEmojiById") || null;
    }
    return emojiStoreCache;
}

function isEmojiUsable(id) {
    var store = getEmojiStore();
    if (!store) return false;
    try {
        if (typeof store.getUsableCustomEmojiById === "function") {
            return !!store.getUsableCustomEmojiById(id);
        }
    } catch (e) {}
    try {
        var emoji = typeof store.getCustomEmojiById === "function" ? store.getCustomEmojiById(id) : null;
        return !!emoji && emoji.available !== false;
    } catch (e) {}
    return false;
}

function transformMessageContent(content) {
    if (!fakeNitroEnabled()) return content;
    var pluginSettings = settings.pluginSettings && settings.pluginSettings.fakeNitro;
    if (!pluginSettings || !pluginSettings.enableEmojiBypass || !pluginSettings.transformEmojis) return content;
    if (typeof content !== "string" || content.indexOf("<") === -1) return content;

    var size = Number(pluginSettings.emojiSize) || 48;
    var linkTemplate = typeof pluginSettings.hyperLinkText === "string" ? pluginSettings.hyperLinkText : "{{NAME}}";
    return content.replace(/<(a?):([A-Za-z0-9_~]+):(\d+)>/g, function (match, animatedFlag, name, id, offset, original) {
        if (isEmojiUsable(id)) return match;
        var animated = animatedFlag === "a";
        var ext = animated ? "gif" : "png";
        var url = "https://cdn.discordapp.com/emojis/" + id + "." + ext +
            "?size=" + size + "&name=" + encodeURIComponent(name) + "&lossless=true";
        var linkText = linkTemplate.replace(/\{\{NAME\}\}/g, name);
        var replacement = pluginSettings.useEmojiHyperLinks ? "[" + linkText + "](" + url + ")" : url;
        var before = original.charAt(offset - 1);
        var after = original.charAt(offset + match.length);
        if (before && !/\s/.test(before)) replacement = " " + replacement;
        if (after && !/\s/.test(after)) replacement = replacement + " ";
        return replacement;
    });
}

function transformSendArgs(args) {
    for (var i = 0; i < args.length; i++) {
        var arg = args[i];
        if (typeof arg === "string") {
            var next = transformMessageContent(arg);
            if (next !== arg) {
                try { args[i] = next; } catch (e) {}
            }
            continue;
        }
        if (!arg || typeof arg !== "object") continue;
        if (typeof arg.content === "string") {
            var transformed = transformMessageContent(arg.content);
            if (transformed !== arg.content) {
                try { arg.content = transformed; } catch (e) {}
            }
        }
    }
}

function applyFakeNitroMessageHook(target) {
    var names = ["sendMessage", "editMessage"];
    for (var i = 0; i < names.length; i++) {
        (function (name) {
            wrapMethod(target, name, function (original) {
                return function () {
                    var args = Array.prototype.slice.call(arguments);
                    if (fakeNitroEnabled()) {
                        try { transformSendArgs(args); } catch (e) {}
                    }
                    return original.apply(this, args);
                };
            });
        })(names[i]);
    }
}

function applyGenericPluginPatches(exports) {
    if (!exports) return;
    var targets = [exports, exports.default];

    for (var i = 0; i < targets.length; i++) {
        var target = targets[i];
        if (!target) continue;

        wrapMethod(target, "getTypingUsers", function (original) {
            return function () {
                if (settings.plugins.noTypingIndicator) return {};
                return original.apply(this, arguments);
            };
        });
        wrapMethod(target, "getPlatform", function (original) {
            return function () {
                if (settings.plugins.platformSpoof) return "ios";
                return original.apply(this, arguments);
            };
        });
        wrapMethod(target, "getPendingCount", function (original) {
            return function () {
                if (settings.plugins.noPendingCount) return 0;
                return original.apply(this, arguments);
            };
        });
        applyFakeNitroCapabilities(target);
        applyFakeNitroMessageHook(target);
    }
}

function applyDontRoundMyTimestamps(enabled) {
    var moment = findByProps("relativeTimeRounding");
    if (!moment || typeof moment.relativeTimeRounding !== "function") {
        warn("moment.relativeTimeRounding module not found");
        return;
    }
    try {
        moment.relativeTimeRounding(enabled ? Math.floor : Math.round);
    } catch (e) {
        warn("failed to update relativeTimeRounding", e);
    }
}

function applyPlugin(id) {
    if (id === "dontRoundMyTimestamps") {
        applyDontRoundMyTimestamps(!!settings.plugins.dontRoundMyTimestamps);
    }
}

function initPluginPatches() {
    applyDontRoundMyTimestamps(!!settings.plugins.dontRoundMyTimestamps);
    // Force module discovery so generic wrappers are installed even if the
    // modules have not been required by Discord yet.
    findByProps("getTypingUsers");
    findByProps("getPlatform");
    findByProps("getPendingCount");
    findByProps("canUseCustomStickersEverywhere");
    findByProps("sendMessage");
    findByProps("getCustomEmojiById");
}

var builtinPlugins = [
    {
        id: "fakeNitro",
        name: "FakeNitro",
        description: "Allows you to send fake emojis/stickers, use nitro themes, and stream in nitro quality.",
        defaultEnabled: false,
        settings: [
            { key: "enableEmojiBypass", type: "boolean", label: "Enable Emoji Bypass", description: "Allow external and animated emojis without Nitro." },
            {
                key: "emojiSize", type: "select", label: "Emoji Size", description: "Size used when generating fake emoji links.",
                options: [
                    { label: "48px", value: 48 }, { label: "96px", value: 96 }, { label: "128px", value: 128 },
                    { label: "160px", value: 160 }, { label: "256px", value: 256 }
                ]
            },
            { key: "transformEmojis", type: "boolean", label: "Transform Emojis", description: "Convert unusable custom emoji markdown in outgoing messages into links." },
            { key: "enableStickerBypass", type: "boolean", label: "Enable Sticker Bypass", description: "Allow using stickers and soundboards without Nitro." },
            {
                key: "stickerSize", type: "select", label: "Sticker Size", description: "Size used when generating fake sticker links.",
                options: [
                    { label: "160px", value: 160 }, { label: "256px", value: 256 },
                    { label: "512px", value: 512 }
                ]
            },
            { key: "transformStickers", type: "boolean", label: "Transform Stickers", description: "Enable fake sticker transformations where supported." },
            { key: "transformCompoundSentence", type: "boolean", label: "Transform Compound Sentences", description: "Transform fake emoji links in longer sentences." },
            { key: "enableStreamQualityBypass", type: "boolean", label: "Stream Quality Bypass", description: "Allow high video upload quality and stream quality without Nitro." },
            { key: "enableClipsBypass", type: "boolean", label: "Clips Bypass", description: "Enable the Clips bypass option (best-effort on mobile)." },
            { key: "useEmojiHyperLinks", type: "boolean", label: "Use Emoji Hyperlinks", description: "Send fake emojis as markdown hyperlinks." },
            { key: "useStickerHyperLinks", type: "boolean", label: "Use Sticker Hyperlinks", description: "Send fake stickers as markdown hyperlinks." },
            { key: "hyperLinkText", type: "string", label: "Hyperlink Text", description: "Text used for fake emoji links. {{NAME}} is replaced with the emoji name." },
            { key: "disableEmbedPermissionCheck", type: "boolean", label: "Disable Embed Permission Check", description: "Skip the embed permission confirmation for fake emoji links." }
        ]
    },
    {
        id: "dontRoundMyTimestamps",
        name: "Don't Round My Timestamps",
        description: "Always round relative timestamps down (7.6y becomes 7y instead of 8y).",
        defaultEnabled: false
    },
    {
        id: "noTypingIndicator",
        name: "Hide Typing Indicator",
        description: "Hide other users' typing indicator by returning an empty typing map.",
        defaultEnabled: false
    },
    {
        id: "platformSpoof",
        name: "Platform Spoof (iOS)",
        description: "Report this Android client as iOS to Discord's platform module.",
        defaultEnabled: false
    },
    {
        id: "noPendingCount",
        name: "Hide Friend Request Badge",
        description: "Return 0 from the pending friend request count.",
        defaultEnabled: false
    }
];

export function initRuntime() {
    if (initialized) return;
    initialized = true;

    var api = createApi();
    globalThis.betterchudcord = api;
    globalThis.BetterChudcord = api;

    addModuleHook(applyModulePatches);
    notifyAllInitialized();

    loadSettings().then(function () {
        applyAmoled(!!settings.amoled);
        initPluginPatches();
        loadExternalPlugins(api);
        scheduleSettingsUI(api);
        log("runtime initialized " + JSON.stringify(getDebugState()));
    }).catch(function (e) {
        warn("settings load failed", e);
        initPluginPatches();
        loadExternalPlugins(api);
        scheduleSettingsUI(api);
    });
}
