import { log, warn } from "./log.js";
import { settings, saveSettings } from "./storage.js";
import {
    forEachModule
} from "./metro.js";
import { before, after, instead } from "./patcher.js";

export var OptionType = {
    STRING: 0,
    NUMBER: 1,
    BIGINT: 2,
    BOOLEAN: 3,
    SELECT: 4,
    SLIDER: 5,
    COMPONENT: 6,
    CUSTOM: 7
};

export var StartAt = {
    Init: 0,
    WebpackReady: 1,
    DOMContentLoaded: 2
};

export var ReporterTestable = {
    None: 0,
    Start: 1,
    Patches: 2,
    FluxEvents: 4,
    All: 7
};

export var PluginTags = [
    "Accessibility", "Activity", "Appearance", "Chat", "Commands", "Console",
    "Customisation", "Developers", "Emotes", "Friends", "Fun", "Media",
    "Notifications", "Organisation", "Privacy", "Reactions", "Roles", "Servers",
    "Shortcuts", "Utility", "Voice"
];

export function definePlugin(plugin) {
    plugin.started = false;
    plugin.isEquicordPlugin = true;
    return plugin;
}

export function makeRange(start, end, step) {
    step = step || 1;
    var result = [];
    for (var value = start; value <= end; value += step) {
        result.push(Math.round(value * 100) / 100);
    }
    return result;
}

/* ------------------------------------------------------------------------- */
/* Lazy helpers                                                              */
/* ------------------------------------------------------------------------- */

export function proxyLazy(factory) {
    var resolved = false;
    var value;
    function resolve() {
        if (!resolved) {
            resolved = true;
            try {
                value = factory();
            } catch (e) {
                warn("proxyLazy factory failed", e);
                value = undefined;
            }
        }
        return value;
    }
    return new Proxy(function () {}, {
        get: function (target, prop) {
            var obj = resolve();
            if (obj == null) return undefined;
            return obj[prop];
        },
        set: function (target, prop, next) {
            var obj = resolve();
            if (obj == null) return false;
            obj[prop] = next;
            return true;
        },
        apply: function (target, thisArg, args) {
            var fn = resolve();
            return fn.apply(thisArg, args);
        },
        construct: function (target, args) {
            var fn = resolve();
            return new (Function.prototype.bind.apply(fn, [null].concat(args)))();
        },
        has: function (target, prop) {
            var obj = resolve();
            return obj != null && prop in obj;
        },
        ownKeys: function () {
            var obj = resolve();
            return obj ? Reflect.ownKeys(obj) : [];
        },
        getOwnPropertyDescriptor: function (target, prop) {
            var obj = resolve();
            return obj ? Object.getOwnPropertyDescriptor(obj, prop) : undefined;
        }
    });
}

export function makeLazy(factory) {
    var resolved = false;
    var value;
    return function () {
        if (!resolved) {
            resolved = true;
            value = factory();
        }
        return value;
    };
}

export function lazyDestructure(factory) {
    var resolved = false;
    var value;
    function resolve() {
        if (!resolved) {
            resolved = true;
            value = factory();
        }
        return value;
    }
    return new Proxy(function () {}, {
        get: function (target, prop) {
            var obj = resolve();
            return obj == null ? undefined : obj[prop];
        },
        apply: function (target, thisArg, args) {
            var fn = resolve();
            return fn.apply(thisArg, args);
        }
    });
}

/* ------------------------------------------------------------------------- */
/* Settings compatibility                                                    */
/* ------------------------------------------------------------------------- */

export function definePluginSettings(def, checks) {
    if (checks) {
        for (var name in checks) {
            if (def[name] && checks[name]) Object.assign(def[name], checks[name]);
        }
    }

    var defined = {
        def: def,
        pluginName: "",
        withPrivateSettings: function () {
            return defined;
        },
        use: function () {
            return defined.store;
        }
    };

    Object.defineProperty(defined, "plain", {
        enumerable: true,
        get: function () {
            if (!defined.pluginName) throw new Error("Cannot access settings before plugin is initialized");
            return ensurePluginSettingsObject(defined.pluginName, def);
        }
    });

    Object.defineProperty(defined, "store", {
        enumerable: true,
        get: function () {
            if (!defined.pluginName) throw new Error("Cannot access settings before plugin is initialized");
            return getSettingsProxy(defined.pluginName, def);
        }
    });

    return defined;
}

var settingsProxyCache = {};

function ensurePluginSettingsObject(pluginName, def) {
    if (!settings.pluginSettings) settings.pluginSettings = {};
    if (!settings.pluginSettings[pluginName]) settings.pluginSettings[pluginName] = {};
    var target = settings.pluginSettings[pluginName];
    if (!def) return target;

    for (var key in def) {
        if (target[key] !== undefined) continue;
        var definition = def[key];
        if (!definition) continue;
        if (Object.prototype.hasOwnProperty.call(definition, "default")) {
            target[key] = definition.default;
        } else if (definition.type === OptionType.SELECT && definition.options && definition.options.length) {
            var chosen = definition.options[0];
            for (var i = 0; i < definition.options.length; i++) {
                if (definition.options[i].default) {
                    chosen = definition.options[i];
                    break;
                }
            }
            target[key] = chosen.value;
        } else if (definition.type === OptionType.BOOLEAN) {
            target[key] = false;
        } else if (definition.type === OptionType.STRING) {
            target[key] = "";
        } else if (definition.type === OptionType.NUMBER || definition.type === OptionType.SLIDER) {
            target[key] = typeof definition.min === "number" ? definition.min : 0;
        }
    }
    return target;
}

function getSettingsProxy(pluginName, def) {
    var cacheKey = pluginName + ":" + (def ? Object.keys(def).join(",") : "");
    if (settingsProxyCache[cacheKey]) return settingsProxyCache[cacheKey];
    var target = ensurePluginSettingsObject(pluginName, def);
    var proxy = new Proxy(target, {
        get: function (t, prop, receiver) {
            if (prop === "plain") return t;
            return Reflect.get(t, prop, receiver);
        },
        set: function (t, prop, value) {
            t[prop] = value;
            try { saveSettings(); } catch (e) {}
            return true;
        }
    });
    settingsProxyCache[cacheKey] = proxy;
    return proxy;
}

/* ------------------------------------------------------------------------- */
/* Webpack compatibility                                                     */
/* ------------------------------------------------------------------------- */

export function stringMatches(source, filter) {
    for (var i = 0; i < filter.length; i++) {
        var f = filter[i];
        if (typeof f === "string") {
            if (source.indexOf(f) === -1) return false;
        } else if (f instanceof RegExp) {
            if (f.global) f.lastIndex = 0;
            if (!f.test(source)) return false;
        }
    }
    return true;
}

function scanNested(exports, predicate, results) {
    if (!exports) return;
    if (predicate(exports)) results.push(exports);
    if (typeof exports !== "object" && typeof exports !== "function") return;
    for (var key in exports) {
        try {
            var nested = exports[key];
            if (nested && nested !== exports && predicate(nested)) results.push(nested);
        } catch (e) {}
    }
}

export var filters = {
    byProps: function () {
        var props = Array.prototype.slice.call(arguments);
        var filter = function (m) {
            if (!m) return false;
            if (props.length === 1) return m[props[0]] !== undefined;
            for (var i = 0; i < props.length; i++) {
                if (m[props[i]] === undefined) return false;
            }
            return true;
        };
        filter.$$vencordProps = props.slice();
        filter.$$vencordFilter = "byProps";
        return filter;
    },
    byCode: function () {
        var code = Array.prototype.slice.call(arguments);
        var filter = function (m) {
            if (typeof m !== "function") return false;
            var source;
            try {
                source = Function.prototype.toString.call(m);
            } catch (e) {
                return false;
            }
            return stringMatches(source, code);
        };
        filter.$$vencordProps = code.slice();
        filter.$$vencordFilter = "byCode";
        return filter;
    },
    byStoreName: function (name) {
        return function (m) {
            try {
                return !!m && m.constructor && m.constructor.displayName === name;
            } catch (e) {
                return false;
            }
        };
    },
    componentByCode: function () {
        var byCode = filters.byCode.apply(null, arguments);
        return function (m) {
            var inner = m;
            while (inner != null) {
                if (byCode(inner)) return true;
                if (!inner.$$typeof) return false;
                if (inner.type) inner = inner.type;
                else if (inner.render) inner = inner.render;
                else return false;
            }
            return false;
        };
    },
    byClassNames: function () {
        return function () { return false; };
    }
};

function normalizeFilter(filter) {
    if (typeof filter === "function") return filter;
    if (Array.isArray(filter)) return filters.byProps.apply(null, filter);
    if (typeof filter === "string") return filters.byCode(filter);
    return function () { return false; };
}

export function find(filter, options) {
    var predicate = normalizeFilter(filter);
    var found = null;
    forEachModule(function (id, exports) {
        var results = [];
        scanNested(exports, predicate, results);
        if (results.length) {
            found = results[0];
            return false;
        }
    });
    return found;
}

export function findAll(filter, options) {
    var predicate = normalizeFilter(filter);
    var results = [];
    forEachModule(function (id, exports) {
        scanNested(exports, predicate, results);
    });
    return results;
}

export function findBulk() {
    var filtersList = Array.prototype.slice.call(arguments);
    var results = [];
    for (var i = 0; i < filtersList.length; i++) {
        results.push(find(filtersList[i]));
    }
    return results;
}

export function findByProps() {
    var props = Array.prototype.slice.call(arguments);
    var result = find(filters.byProps.apply(null, props));
    if (!result) warn("webpack.findByProps found no module: " + props.join(","));
    return result;
}

export function findByPropsLazy() {
    var props = Array.prototype.slice.call(arguments);
    return proxyLazy(function () { return findByProps.apply(null, props); });
}

export function findByPropsAll() {
    var props = Array.prototype.slice.call(arguments);
    return findAll(filters.byProps.apply(null, props));
}

export function findAllByProps() {
    return findByPropsAll.apply(null, arguments);
}

export function findByName(name, defaultExport) {
    if (defaultExport === undefined) defaultExport = true;
    return find(function (m) {
        if (!m) return false;
        return m.name === name || m.displayName === name;
    });
}

export function findByStoreName(name) {
    return findStore(name);
}

export function findByCode() {
    var code = Array.prototype.slice.call(arguments);
    return find(filters.byCode.apply(null, code));
}

export function findByCodeLazy() {
    var code = Array.prototype.slice.call(arguments);
    return proxyLazy(function () { return findByCode.apply(null, code); });
}

export function findStore(name) {
    var result = find(function (m) {
        if (!m) return false;
        try {
            if (m.constructor && m.constructor.displayName === name) return true;
            if (typeof m.getName === "function" && m.getName() === name) return true;
            if (m.displayName === name) return true;
        } catch (e) {}
        return false;
    });
    if (!result) {
        result = find(function (m) {
            if (!m) return false;
            try {
                return typeof m.getName === "function" && m.getName() === name;
            } catch (e) {
                return false;
            }
        });
    }
    return result;
}

export function findStoreLazy(name) {
    return proxyLazy(function () { return findStore(name) || {}; });
}

export function findComponentByCode() {
    var code = Array.prototype.slice.call(arguments);
    return find(filters.componentByCode.apply(null, code));
}

export function findComponentLazy(filter) {
    return proxyLazy(function () { return find(filter) || function () { return null; }; });
}

export function findComponentByCodeLazy() {
    var code = Array.prototype.slice.call(arguments);
    return proxyLazy(function () { return findComponentByCode.apply(null, code) || function () { return null; }; });
}

export function findExportedComponentLazy() {
    var props = Array.prototype.slice.call(arguments);
    return proxyLazy(function () { return findByProps.apply(null, props) || function () { return null; }; });
}

export function mapMangledModule(code, mappers) {
    var result = {};
    for (var name in mappers) {
        result[name] = find(mappers[name]);
    }
    return result;
}

export function mapMangledModuleLazy(code, mappers) {
    return proxyLazy(function () { return mapMangledModule(code, mappers); });
}

export function waitFor(filter, callback, options) {
    var predicate = normalizeFilter(filter);
    var attempts = 0;
    function check() {
        var found = find(predicate);
        if (found) {
            try {
                callback(found, null);
            } catch (e) {
                warn("waitFor callback failed", e);
            }
            return;
        }
        attempts++;
        if (attempts < 60) setTimeout(check, 250);
    }
    check();
}

export function waitForStore(name, callback) {
    var attempts = 0;
    function check() {
        var store = findStore(name);
        if (store) {
            try {
                callback(store);
            } catch (e) {
                warn("waitForStore callback failed", e);
            }
            return;
        }
        attempts++;
        if (attempts < 60) setTimeout(check, 250);
    }
    check();
}

export function onceReady() {
    return new Promise(function (resolve) {
        setTimeout(resolve, 0);
    });
}

/* ------------------------------------------------------------------------- */
/* MessageEvents compatibility                                               */
/* ------------------------------------------------------------------------- */

var preSendListeners = [];
var preEditListeners = [];
var clickListeners = [];

export function addMessagePreSendListener(listener) {
    preSendListeners.push(listener);
    return listener;
}
export function removeMessagePreSendListener(listener) {
    var i = preSendListeners.indexOf(listener);
    if (i >= 0) preSendListeners.splice(i, 1);
    return i >= 0;
}
export function addMessagePreEditListener(listener) {
    preEditListeners.push(listener);
    return listener;
}
export function removeMessagePreEditListener(listener) {
    var i = preEditListeners.indexOf(listener);
    if (i >= 0) preEditListeners.splice(i, 1);
    return i >= 0;
}
export function addMessageClickListener(listener) {
    clickListeners.push(listener);
    return listener;
}
export function removeMessageClickListener(listener) {
    var i = clickListeners.indexOf(listener);
    if (i >= 0) clickListeners.splice(i, 1);
    return i >= 0;
}

export function dispatchPreSend(channelId, messageObj, options, props) {
    for (var i = 0; i < preSendListeners.length; i++) {
        try {
            var result = preSendListeners[i](channelId, messageObj, options, props);
            if (result && result.cancel) return true;
        } catch (e) {
            warn("pre-send listener failed", e);
        }
    }
    return false;
}

export function dispatchPreEdit(channelId, messageId, messageObj) {
    for (var i = 0; i < preEditListeners.length; i++) {
        try {
            var result = preEditListeners[i](channelId, messageId, messageObj);
            if (result && result.cancel) return true;
        } catch (e) {
            warn("pre-edit listener failed", e);
        }
    }
    return false;
}

/* ------------------------------------------------------------------------- */
/* Common stores / React / Discord helpers                                   */
/* ------------------------------------------------------------------------- */

var common = {};

function lazyCommon(name, factory) {
    Object.defineProperty(common, name, {
        enumerable: true,
        configurable: true,
        get: function () {
            var value = factory();
            try {
                Object.defineProperty(common, name, {
                    enumerable: true,
                    configurable: true,
                    writable: true,
                    value: value
                });
            } catch (e) {}
            return value;
        }
    });
}

var storeNames = [
    "MessageStore", "PermissionStore", "GuildChannelStore", "ReadStateStore",
    "PresenceStore", "AccessibilityStore", "PendingReplyStore", "GuildStore",
    "GuildRoleStore", "GuildScheduledEventStore", "GuildMemberCountStore",
    "GuildMemberStore", "UserStore", "AuthenticationStore", "ApplicationStore",
    "UserProfileStore", "SelectedChannelStore", "SelectedGuildStore",
    "ChannelStore", "TypingStore", "RelationshipStore", "VoiceStateStore",
    "EmojiStore", "StickersStore", "ThemeStore", "WindowStore", "DraftStore",
    "StreamerModeStore", "SpotifyStore", "MediaEngineStore",
    "NotificationSettingsStore", "SpellCheckStore", "UploadAttachmentStore",
    "OverridePremiumTypeStore", "RunningGameStore", "ActiveJoinedThreadsStore",
    "UserGuildSettingsStore", "UserSettingsProtoStore", "CallStore",
    "ChannelRTCStore", "FriendsStore", "InstantInviteStore", "InviteStore",
    "LocaleStore", "RTCConnectionStore", "SoundboardStore", "PopoutWindowStore",
    "ApplicationCommandIndexStore", "EditMessageStore", "QuestStore",
    "ExperimentStore", "UserAffinitiesStore", "ApplicationStreamingStore",
    "ApplicationStreamPreviewStore", "SortedGuildStore", "JoinedThreadsStore",
    "SafetyHubStore", "PrivateChannelSortStore", "AuthorizedAppsStore",
    "ChannelSectionStore", "ExpandedGuildFolderStore", "AuthSessionsStore",
    "ConnectedAccountsStore", "ChannelMemberStore", "ThreadMemberListStore",
    "CollapsedVoiceChannelStore", "ReferencedMessageStore", "SessionsStore",
    "GuildAvailabilityStore", "UserGuildJoinRequestStore", "BasicGuildStore",
    "GuildProfileStore", "ChannelAffinitiesStore", "SelfPresenceStore",
    "MessageRequestStore", "GuildReadStateStore", "ActiveThreadsStore",
    "CategoryCollapseStore", "ChannelPinsStore", "ContextMenuStore",
    "FavoriteStore", "FriendRequestsStore", "GameStore", "IdleStore",
    "IncomingCallStore", "KeybindsStore", "LayerStore", "MessageReactionsStore",
    "NoteStore", "RecentMentionsStore", "SortedVoiceStateStore", "SoundpackStore",
    "SpatialAudioStore", "SpeakingStore", "StageInstanceStore", "ThreadMembersStore",
    "TopEmojiStore", "VoiceChannelEffectsStore"
];

for (var si = 0; si < storeNames.length; si++) {
    (function (name) {
        lazyCommon(name, function () {
            return findStore(name) || {};
        });
    })(storeNames[si]);
}

lazyCommon("Flux", function () { return findByProps("connectStores") || {}; });
lazyCommon("FluxDispatcher", function () {
    return findByProps("subscribe", "dispatch", "unsubscribe") ||
        findByProps("_interceptors") ||
        { subscribe: function () {}, unsubscribe: function () {}, dispatch: function () {} };
});
lazyCommon("React", function () {
    return findByProps("createElement", "useState", "useEffect") ||
        findByProps("createElement", "Component") ||
        {};
});
lazyCommon("ReactDOM", function () { return findByProps("createPortal") || {}; });
lazyCommon("moment", function () { return findByProps("relativeTimeRounding") || {}; });
lazyCommon("IconUtils", function () {
    return findByProps("getEmojiURL") || findByProps("getGuildIconURL") || {};
});
lazyCommon("PermissionsBits", function () {
    return findByProps("USE_EXTERNAL_EMOJIS", "EMBED_LINKS") || {};
});
lazyCommon("DraftType", function () { return findByProps("ChannelMessage", "SlashCommand") || {}; });
lazyCommon("StickerFormatType", function () { return findByProps("PNG", "APNG", "LOTTIE", "GIF") || {}; });
lazyCommon("CloudUploadPlatform", function () { return findByProps("WEB", "REACT_NATIVE") || {}; });
lazyCommon("UploadHandler", function () { return findByProps("promptToUpload") || {}; });
lazyCommon("UploadAttachmentStore", function () { return findStore("UploadAttachmentStore") || {}; });
lazyCommon("UserSettingsActionCreators", function () {
    return findByProps("PreloadedUserSettingsActionCreators") || {};
});
lazyCommon("UserSettingsProtoStore", function () { return findStore("UserSettingsProtoStore") || {}; });
lazyCommon("useStateFromStores", function () {
    return findByProps("useStateFromStores") || function () { return null; };
});
lazyCommon("useState", function () {
    return function () {
        var R = common.React;
        return R.useState.apply(R, arguments);
    };
});
lazyCommon("useEffect", function () {
    return function () {
        var R = common.React;
        return R.useEffect.apply(R, arguments);
    };
});
lazyCommon("useLayoutEffect", function () {
    return function () {
        var R = common.React;
        return R.useLayoutEffect.apply(R, arguments);
    };
});
lazyCommon("useMemo", function () {
    return function () {
        var R = common.React;
        return R.useMemo.apply(R, arguments);
    };
});
lazyCommon("useRef", function () {
    return function () {
        var R = common.React;
        return R.useRef.apply(R, arguments);
    };
});
lazyCommon("useReducer", function () {
    return function () {
        var R = common.React;
        return R.useReducer.apply(R, arguments);
    };
});
lazyCommon("useCallback", function () {
    return function () {
        var R = common.React;
        return R.useCallback.apply(R, arguments);
    };
});
lazyCommon("openModal", function () { return findByProps("openModal") || function () {}; });
lazyCommon("closeModal", function () { return findByProps("closeModal") || function () {}; });
lazyCommon("openAlert", function () { return findByProps("openAlert") || function () {}; });
lazyCommon("showToast", function () { return findByProps("showToast") || function () {}; });
lazyCommon("showNotification", function () { return findByProps("showNotification") || function () {}; });

export function getCurrentGuild() {
    try {
        var selected = findStore("SelectedGuildStore");
        var guildStore = findStore("GuildStore");
        if (selected && guildStore) {
            var id = selected.getSelectedGuildId ? selected.getSelectedGuildId() : null;
            return id && guildStore.getGuild ? guildStore.getGuild(id) : null;
        }
    } catch (e) {}
    return null;
}

export function getIntlMessage() {
    return "";
}

export function getCurrentUser() {
    try {
        var store = findStore("UserStore");
        return store && store.getCurrentUser ? store.getCurrentUser() : null;
    } catch (e) {
        return null;
    }
}

export function getSelectedChannelId() {
    try {
        var store = findStore("SelectedChannelStore");
        return store && store.getChannelId ? store.getChannelId() : null;
    } catch (e) {
        return null;
    }
}

/* ------------------------------------------------------------------------- */
/* Utility modules                                                           */
/* ------------------------------------------------------------------------- */

function Logger(scope, color) {
    this.scope = scope || "Plugin";
}
Logger.prototype.log = function () {
    log.apply(null, [this.scope].concat(Array.prototype.slice.call(arguments)));
};
Logger.prototype.info = Logger.prototype.log;
Logger.prototype.debug = Logger.prototype.log;
Logger.prototype.warn = function () {
    warn.apply(null, [this.scope].concat(Array.prototype.slice.call(arguments)));
};
Logger.prototype.error = function () {
    warn.apply(null, [this.scope].concat(Array.prototype.slice.call(arguments)));
};

var devProxy = new Proxy({}, {
    get: function (target, prop) {
        if (prop === "toString") return function () { return "[Devs]"; };
        return { name: String(prop), id: 0 };
    }
});

var constantsModule = {
    Devs: devProxy,
    EquicordDevs: devProxy,
    VencordDevs: devProxy,
    PluginTags: PluginTags,
    REPLUGGED_DEV: { name: "Replugged", id: 0 },
    VENBOT_DEV: { name: "Venbot", id: 0 }
};

var miscModule = {
    classes: function () {
        var out = [];
        for (var i = 0; i < arguments.length; i++) {
            if (arguments[i]) out.push(arguments[i]);
        }
        return out.join(" ");
    },
    parseUrl: function (url) {
        try { return new URL(url); } catch (e) { return null; }
    },
    sleep: function (ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    },
    escapeRegExp: function (s) {
        return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    },
    isValidHttpUrl: function (url) {
        try {
            var u = new URL(url);
            return u.protocol === "http:" || u.protocol === "https:";
        } catch (e) {
            return false;
        }
    },
    wordsToTitle: function (words) {
        return String(words).replace(/\w\S*/g, function (word) {
            return word.charAt(0).toUpperCase() + word.slice(1);
        });
    },
    pluralise: function (word, count) {
        return count === 1 ? word : word + "s";
    },
    isEmpty: function (obj) {
        if (!obj) return true;
        return Object.keys(obj).length === 0;
    },
    identity: function (x) { return x; },
    noop: function () {}
};

var typesModule = {
    definePlugin: definePlugin,
    definePluginSettings: definePluginSettings,
    makeRange: makeRange,
    PluginTags: PluginTags,
    OptionType: OptionType,
    StartAt: StartAt,
    ReporterTestable: ReporterTestable
};

var webpackModule = {
    find: find,
    findAll: findAll,
    findBulk: findBulk,
    findByProps: findByProps,
    findByPropsLazy: findByPropsLazy,
    findByCode: findByCode,
    findByCodeLazy: findByCodeLazy,
    findStore: findStore,
    findStoreLazy: findStoreLazy,
    findComponentByCode: findComponentByCode,
    findComponentLazy: findComponentLazy,
    findComponentByCodeLazy: findComponentByCodeLazy,
    findExportedComponentLazy: findExportedComponentLazy,
    findByName: findByName,
    findByStoreName: findByStoreName,
    findByPropsAll: findByPropsAll,
    findAllByProps: findAllByProps,
    mapMangledModule: mapMangledModule,
    mapMangledModuleLazy: mapMangledModuleLazy,
    waitFor: waitFor,
    waitForStore: waitForStore,
    onceReady: onceReady,
    proxyLazy: proxyLazy,
    proxyLazyWebpack: proxyLazy,
    LazyComponentWebpack: findComponentLazy,
    filters: filters,
    common: common,
    Common: common,
    wreq: {
        c: {},
        m: {}
    },
    cache: {}
};

var settingsModule = {
    definePluginSettings: definePluginSettings,
    Settings: settings,
    PlainSettings: settings,
    SettingsStore: {
        plain: settings,
        store: settings,
        markAsChanged: function () { saveSettings(); }
    },
    useSettings: function () {
        return settings;
    },
    migratePluginSettings: function () {},
    migrateSettingsFromPlugin: function () {},
    migrateOldSettingToNewPlugin: function () {}
};

var messageEventsModule = {
    addMessagePreSendListener: addMessagePreSendListener,
    removeMessagePreSendListener: removeMessagePreSendListener,
    addMessagePreEditListener: addMessagePreEditListener,
    removeMessagePreEditListener: removeMessagePreEditListener,
    addMessageClickListener: addMessageClickListener,
    removeMessageClickListener: removeMessageClickListener,
    _handlePreSend: dispatchPreSend,
    _handlePreEdit: dispatchPreEdit
};

var pluginManagerModule = {
    isPluginEnabled: function (name) {
        return !!(settings.plugins && settings.plugins[name]);
    },
    isPluginRequired: function () { return false; },
    pluginRequiresRestart: function () { return false; },
    startPlugin: function () {},
    stopPlugin: function () {},
    startAllPlugins: function () {},
    stopAllPlugins: function () {}
};

function stubModule(name) {
    return new Proxy({}, {
        get: function (target, prop) {
            if (prop === "__esModule") return true;
            if (prop === "default") return target;
            if (prop === "then") return undefined;
            if (typeof prop === "symbol") return undefined;
            if (!(prop in target)) {
                target[prop] = function () {
                    warn("stub called: " + name + "." + String(prop));
                    return undefined;
                };
            }
            return target[prop];
        }
    });
}

var stubModules = {};
function getStub(name) {
    if (!stubModules[name]) stubModules[name] = stubModule(name);
    return stubModules[name];
}

var apiModules = {
    "@api/Settings": settingsModule,
    "@api/MessageEvents": messageEventsModule,
    "@api/PluginManager": pluginManagerModule,
    "@api/Commands": getStub("@api/Commands"),
    "@api/ContextMenu": getStub("@api/ContextMenu"),
    "@api/ChatButtons": getStub("@api/ChatButtons"),
    "@api/Notices": getStub("@api/Notices"),
    "@api/Badges": getStub("@api/Badges"),
    "@api/Styles": getStub("@api/Styles"),
    "@api/MessagePopover": getStub("@api/MessagePopover"),
    "@api/MessageAccessories": getStub("@api/MessageAccessories"),
    "@api/MessageDecorations": getStub("@api/MessageDecorations"),
    "@api/MemberListDecorators": getStub("@api/MemberListDecorators"),
    "@api/ProfileSections": getStub("@api/ProfileSections"),
    "@api/UserArea": getStub("@api/UserArea"),
    "@api/HeaderBar": getStub("@api/HeaderBar"),
    "@api/ProfileCollections": getStub("@api/ProfileCollections"),
    "@api/NicknameIcons": getStub("@api/NicknameIcons"),
    "@api/DataStore": getStub("@api/DataStore")
};

export function resolveCompatModule(id) {
    if (apiModules[id]) return apiModules[id];
    switch (id) {
        case "@webpack":
            return webpackModule;
        case "@webpack/common":
            return common;
        case "@webpack/patcher":
            return { patches: [], before: before, after: after, instead: instead };
        case "@utils/types":
            return typesModule;
        case "@utils/Logger":
            return { Logger: Logger, logger: new Logger("Equicord") };
        case "@utils/constants":
            return constantsModule;
        case "@utils/lazy":
            return { proxyLazy: proxyLazy, makeLazy: makeLazy, lazyDestructure: lazyDestructure };
        case "@utils/misc":
            return miscModule;
        case "@utils/react":
            return {
                useForceUpdater: function () {},
                useStateFromStores: common.useStateFromStores,
                useEffect: common.useEffect,
                useState: common.useState,
                useMemo: common.useMemo,
                useRef: common.useRef,
                useReducer: common.useReducer,
                useCallback: common.useCallback,
                useLayoutEffect: common.useLayoutEffect
            };
        case "@utils/discord":
            return {
                getCurrentGuild: getCurrentGuild,
                getIntlMessage: getIntlMessage,
                getCurrentUser: getCurrentUser,
                getSelectedChannelId: getSelectedChannelId
            };
        case "@utils/patches":
            return {
                canonicalizeMatch: function (x) { return x; },
                canonicalizeFind: function (x) { return x; },
                canonicalizeReplacement: function (x) { return x; },
                wrapFactorySource: function (x) { return x; }
            };
        case "@utils/text":
            return {
                escapeRegExp: miscModule.escapeRegExp,
                wordsToTitle: miscModule.wordsToTitle
            };
        case "@utils/index":
            return Object.assign({}, miscModule, {
                Logger: Logger,
                proxyLazy: proxyLazy,
                makeLazy: makeLazy,
                lazyDestructure: lazyDestructure
            });
        case "react":
            return common.React;
        case "react-native":
            return findByProps("View", "Text", "ScrollView") || {};
        case "@vencord/discord-types":
        case "@vencord/discord-types/enums":
            return getStub(id);
        default:
            if (id.indexOf("@api/") === 0 || id.indexOf("@utils/") === 0 ||
                id.indexOf("@components/") === 0 || id.indexOf("@webpack/") === 0) {
                return getStub(id);
            }
            return undefined;
    }
}

export function createCompatRequire() {
    return function (id) {
        var resolved = resolveCompatModule(id);
        if (resolved === undefined) {
            warn("unknown compat module: " + id);
            resolved = getStub(id);
        }
        return resolved;
    };
}

export var equicord = {
    definePlugin: definePlugin,
    definePluginSettings: definePluginSettings,
    makeRange: makeRange,
    OptionType: OptionType,
    StartAt: StartAt,
    ReporterTestable: ReporterTestable,
    PluginTags: PluginTags,
    filters: filters,
    find: find,
    findAll: findAll,
    findBulk: findBulk,
    findByProps: findByProps,
    findByPropsLazy: findByPropsLazy,
    findByCode: findByCode,
    findByCodeLazy: findByCodeLazy,
    findStore: findStore,
    findStoreLazy: findStoreLazy,
    findComponentByCode: findComponentByCode,
    findComponentLazy: findComponentLazy,
    findComponentByCodeLazy: findComponentByCodeLazy,
    findExportedComponentLazy: findExportedComponentLazy,
    mapMangledModule: mapMangledModule,
    mapMangledModuleLazy: mapMangledModuleLazy,
    waitFor: waitFor,
    waitForStore: waitForStore,
    onceReady: onceReady,
    proxyLazy: proxyLazy,
    makeLazy: makeLazy,
    lazyDestructure: lazyDestructure,
    common: common,
    webpack: webpackModule,
    patcher: { before: before, after: after, instead: instead },
    MessageEvents: messageEventsModule,
    Settings: settingsModule,
    PluginManager: pluginManagerModule,
    Logger: Logger,
    createCompatRequire: createCompatRequire,
    resolveCompatModule: resolveCompatModule
};
