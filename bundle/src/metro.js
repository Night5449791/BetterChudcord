import { log } from "./log.js";

var realRequire = null;
var readyHandler = null;
var prepared = false;
var moduleHooks = [];
var blacklist = {};
var definitions = {};
var defineCount = 0;
var originalDefine = null;

function getWindow() {
    if (typeof window !== "undefined") return window;
    return globalThis;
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
    return definitions;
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
    var keys = Object.keys(definitions);
    for (var i = 0; i < keys.length; i++) {
        var def = definitions[keys[i]];
        if (def && def.exports) notifyModuleLoaded(def.rawId, def.exports);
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
    if (!realRequire) return undefined;
    var key = String(id);
    var def = definitions[key];
    if (!def) return undefined;
    if (blacklist[key]) return undefined;
    try {
        return realRequire(def.rawId);
    } catch (e) {
        blacklist[key] = true;
        return undefined;
    }
}

export function forEachModule(callback) {
    var keys = Object.keys(definitions);
    for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var exports = requireModule(key);
        if (isBadExports(exports)) continue;
        if (callback(definitions[key].rawId, exports) === false) return;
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

function findModuleObject(args) {
    for (var i = 0; i < args.length; i++) {
        var value = args[i];
        if (value && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "exports")) {
            return value;
        }
    }
    return null;
}

function findFactoryIndex(args) {
    for (var i = 0; i < args.length; i++) {
        if (typeof args[i] === "function") return i;
    }
    return -1;
}

function findModuleId(args, factoryIndex) {
    // Modern Metro: __d(global, factory, moduleId, dependencyMap)
    // Legacy Metro: __d(factory, moduleId, dependencyMap, verboseName)
    for (var i = factoryIndex + 1; i < args.length; i++) {
        if (typeof args[i] === "number") return args[i];
    }
    for (var j = 0; j < args.length; j++) {
        if (typeof args[j] === "number") return args[j];
    }
    for (var k = factoryIndex + 1; k < args.length; k++) {
        if (typeof args[k] === "string") return args[k];
    }
    return null;
}

function findDependencyMap(args) {
    for (var i = 0; i < args.length; i++) {
        if (Array.isArray(args[i])) return args[i];
    }
    return null;
}

function wrapDefine(original) {
    return function defineProxy() {
        var args = Array.prototype.slice.call(arguments);
        var factoryIndex = findFactoryIndex(args);
        var id = factoryIndex >= 0 ? findModuleId(args, factoryIndex) : null;

        if (factoryIndex >= 0 && id !== null && id !== undefined) {
            var factory = args[factoryIndex];
            var key = String(id);
            if (!definitions[key]) {
                var wrappedFactory = function () {
                    var result = factory.apply(this, arguments);
                    try {
                        var moduleObject = findModuleObject(arguments);
                        if (moduleObject) {
                            var def = definitions[key];
                            if (def) def.exports = moduleObject.exports;
                            if (moduleObject.exports) notifyModuleLoaded(id, moduleObject.exports);
                        }
                    } catch (e) {
                        log("module patch failed", e);
                    }
                    return result;
                };
                definitions[key] = {
                    rawId: id,
                    factory: wrappedFactory,
                    dependencyMap: findDependencyMap(args),
                    exports: null
                };
                args[factoryIndex] = wrappedFactory;
                defineCount++;
            }
        }
        return original.apply(this, args);
    };
}

export function getDebugState() {
    var keys = Object.keys(definitions);
    return {
        hasRequire: typeof realRequire === "function",
        defineCount: defineCount,
        moduleCount: keys.length,
        sampleKeys: keys.slice(0, 5)
    };
}

export function prepare() {
    if (prepared) return;
    prepared = true;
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
                return dValue;
            },
            set: function (value) {
                if (typeof value === "function") {
                    originalDefine = value;
                    dValue = wrapDefine(value);
                } else {
                    dValue = value;
                }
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
