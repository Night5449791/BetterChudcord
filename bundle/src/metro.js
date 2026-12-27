import { log } from "./log.js";

var realRequire = null;
var readyHandler = null;
var prepared = false;
var wrapped = false;
var moduleHooks = [];
var blacklist = {};

function getWindow() {
    if (typeof window !== "undefined") return window;
    return globalThis;
}

function toObjectMap(value) {
    if (!value) return value;
    if (typeof Map !== "undefined" && value instanceof Map) {
        var obj = {};
        value.forEach(function (v, k) {
            obj[k] = v;
        });
        return obj;
    }
    return value;
}

export function setReadyHandler(handler) {
    readyHandler = handler;
}

export function addModuleHook(hook) {
    moduleHooks.push(hook);
    return function () {
        var index = moduleHooks.indexOf(hook);
        if (index >= 0) moduleHooks.splice(index, 1);
    };
}

export function getModulesObject() {
    var w = getWindow();
    try {
        if (w.modules) {
            w.modules = toObjectMap(w.modules);
            return w.modules;
        }
        if (typeof w.__c === "function") {
            w.modules = toObjectMap(w.__c());
            return w.modules;
        }
    } catch (e) {
        log("getModulesObject failed", e);
    }
    return null;
}

function notifyModuleLoaded(id, exports) {
    for (var i = 0; i < moduleHooks.length; i++) {
        try {
            moduleHooks[i](id, exports);
        } catch (e) {
            log("module hook failed", e);
        }
    }
}

export function notifyAllInitialized() {
    var mods = getModulesObject();
    if (!mods) return;
    var keys = Object.keys(mods);
    for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var mod = mods[key];
        try {
            if (mod && mod.isInitialized && mod.publicModule && mod.publicModule.exports) {
                notifyModuleLoaded(Number(key), mod.publicModule.exports);
            }
        } catch (e) {}
    }
}

export function wrapFactories() {
    if (wrapped) return;
    var mods = getModulesObject();
    if (!mods) return;
    wrapped = true;

    var keys = Object.keys(mods);
    for (var i = 0; i < keys.length; i++) {
        (function (key) {
            var mod = mods[key];
            if (!mod) return;
            if (typeof mod.factory !== "function" || mod.factory.__bcWrapped) return;

            var original = mod.factory;
            var wrapper = function () {
                var args = arguments;
                var result = original.apply(this, args);
                try {
                    var moduleObject = args[4] || mod.publicModule;
                    var exports = moduleObject && moduleObject.exports;
                    if (exports) notifyModuleLoaded(Number(key), exports);
                } catch (e) {}
                return result;
            };
            wrapper.__bcWrapped = true;
            mod.factory = wrapper;
        })(keys[i]);
    }
}

export function isBadExports(exports) {
    if (!exports) return true;
    if (exports === getWindow()) return true;
    try {
        if (exports.default && exports.default[Symbol.toStringTag] === "IntlMessagesProxy") return true;
        if (Object.getPrototypeOf(exports) === Object.prototype && Reflect.ownKeys(exports).length === 0) return true;
    } catch (e) {}
    return false;
}

export function requireModule(id) {
    var numeric = Number(id);
    if (!realRequire) return undefined;
    if (!numeric || isNaN(numeric)) return undefined;
    if (blacklist[numeric]) return undefined;
    try {
        return realRequire(numeric);
    } catch (e) {
        blacklist[numeric] = true;
        return undefined;
    }
}

export function forEachModule(callback) {
    var mods = getModulesObject();
    if (!mods) return;
    var keys = Object.keys(mods);
    for (var i = 0; i < keys.length; i++) {
        var id = Number(keys[i]);
        if (!id || isNaN(id)) continue;
        var exports = requireModule(id);
        if (isBadExports(exports)) continue;
        if (callback(id, exports) === false) return;
    }
}

function matchExports(exports, predicate, raw) {
    if (!exports) return null;
    if (exports.__esModule && exports.default && predicate(exports.default, true)) {
        return raw ? exports : exports.default;
    }
    if (!raw && predicate(exports, false)) return exports;
    return null;
}

export function findExports(predicate, raw) {
    var found = null;
    forEachModule(function (id, exports) {
        var match = matchExports(exports, predicate, raw);
        if (match) {
            found = match;
            return false;
        }
    });
    return found;
}

export function findExportsAll(predicate, raw) {
    var found = [];
    forEachModule(function (id, exports) {
        var match = matchExports(exports, predicate, raw);
        if (match) found.push(match);
    });
    return found;
}

function propsPredicate(props) {
    return function (m) {
        if (!m) return false;
        for (var i = 0; i < props.length; i++) {
            if (m[props[i]] === undefined || m[props[i]] === null) return false;
        }
        return true;
    };
}

export function findByProps() {
    var props = Array.prototype.slice.call(arguments);
    if (!props.length) return undefined;
    return findExports(propsPredicate(props), false);
}

export function findByPropsAll() {
    var props = Array.prototype.slice.call(arguments);
    if (!props.length) return [];
    return findExportsAll(propsPredicate(props), false);
}

export function findAllByProps() {
    return findByPropsAll.apply(null, arguments);
}

export function findByName(name, defaultExport) {
    if (defaultExport === undefined) defaultExport = true;
    var predicate = function (m) {
        return !!m && (m.name === name || m.displayName === name);
    };
    if (!defaultExport) {
        return findExports(function (m, isDefault) {
            return isDefault && predicate(m);
        }, true);
    }
    return findExports(predicate, false);
}

export function findByStoreName(name) {
    return findExports(function (m) {
        if (!m || typeof m.getName !== "function") return false;
        try {
            return m.getName() === name;
        } catch (e) {
            return false;
        }
    }, false);
}

export function getDebugState() {
    var mods = getModulesObject();
    var keys = mods ? Object.keys(mods) : [];
    return {
        hasRequire: typeof realRequire === "function",
        hasModules: !!mods,
        moduleCount: keys.length,
        sampleKeys: keys.slice(0, 5)
    };
}

export function prepare() {
    if (prepared) return;
    prepared = true;
    wrapFactories();
    try {
        if (readyHandler) readyHandler();
    } catch (e) {
        log("ready handler failed", e);
    }
}

export function installMetroHooks() {
    var w = getWindow();

    if (typeof w.__r === "function") {
        // Our bundle was loaded after Metro already initialized.
        realRequire = w.__r;
        prepare();
        return;
    }

    var dValue;
    var requireValue;

    try {
        Object.defineProperty(globalThis, "__d", {
            configurable: true,
            get: function () {
                try {
                    if (w.Object && !w.modules && typeof w.__c === "function") {
                        w.modules = toObjectMap(w.__c());
                    }
                } catch (e) {}
                return dValue;
            },
            set: function (value) {
                dValue = value;
            }
        });
    } catch (e) {
        log("failed to define __d hook", e);
    }

    try {
        Object.defineProperty(globalThis, "__r", {
            configurable: true,
            get: function () {
                return requireValue;
            },
            set: function (value) {
                if (typeof value !== "function") {
                    requireValue = value;
                    return;
                }
                realRequire = value;
                requireValue = function patchedRequire(id) {
                    if (id === 0) {
                        prepare();
                        return realRequire(0);
                    }
                    return realRequire(id);
                };
            }
        });
    } catch (e) {
        log("failed to define __r hook", e);
    }
}
