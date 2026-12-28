(function () {
    "use strict";

    const pluginName = globalThis.__bcPluginName;
    const manifest = JSON.parse(globalThis.__bcManifestJson || "{}");
    const native = globalThis.__bcNative;

    const describe = args => args.map(value => {
        if (typeof value === "string") return value;
        if (value instanceof Error) return value.stack || String(value);
        try { return JSON.stringify(value); } catch (_) { return String(value); }
    }).join(" ");

    function readSettings() {
        try {
            const raw = native.readSettings();
            const parsed = raw ? JSON.parse(raw) : {};
            return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
        } catch (_) {
            return {};
        }
    }

    function writeSettings(doc) {
        try { return Boolean(native.writeSettings(JSON.stringify(doc))); } catch (_) { return false; }
    }

    function pluginSettings(create) {
        const doc = readSettings();
        if (!doc.plugins || typeof doc.plugins !== "object" || Array.isArray(doc.plugins)) doc.plugins = {};
        let record = doc.plugins[pluginName];
        if ((!record || typeof record !== "object" || Array.isArray(record)) && create) {
            record = {};
            doc.plugins[pluginName] = record;
        }
        return {
            doc,
            record: record && typeof record === "object" && !Array.isArray(record) ? record : null,
        };
    }

    function readStorage() {
        try {
            const raw = native.readStorage();
            const parsed = raw ? JSON.parse(raw) : {};
            return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
        } catch (_) {
            return {};
        }
    }

    const api = {
        apiVersion: 1,
        runtime: Object.freeze({
            name: "BetterChudcord Phoenix",
            client: "phoenix",
            platform: "android",
            jsEngine: "QuickJS",
            equicordCompatibility: "equicord-2",
        }),
        plugin: Object.freeze({ name: pluginName, manifest: Object.freeze(manifest) }),
        log: Object.freeze({
            debug: (...args) => native.log("debug", describe(args)),
            info: (...args) => native.log("info", describe(args)),
            warn: (...args) => native.log("warn", describe(args)),
            error: (...args) => native.log("error", describe(args)),
        }),
        storage: Object.freeze({
            get(key, fallback) {
                const all = readStorage();
                return Object.prototype.hasOwnProperty.call(all, key) ? all[key] : fallback;
            },
            set(key, value) {
                const all = readStorage();
                all[key] = value;
                native.writeStorage(JSON.stringify(all));
                return value;
            },
            delete(key) {
                const all = readStorage();
                const existed = Object.prototype.hasOwnProperty.call(all, key);
                delete all[key];
                if (existed) native.writeStorage(JSON.stringify(all));
                return existed;
            },
            all() {
                return readStorage();
            },
        }),
        settings: Object.freeze({
            get(key, fallback) {
                const { record } = pluginSettings(false);
                return record && Object.prototype.hasOwnProperty.call(record, key) ? record[key] : fallback;
            },
            set(key, value) {
                const { doc, record } = pluginSettings(true);
                record[key] = value;
                writeSettings(doc);
                return value;
            },
            all() {
                const { record } = pluginSettings(false);
                return record ? Object.assign({}, record) : {};
            },
        }),
        native: Object.freeze({
            setSilentTyping(enabled) {
                return Boolean(native.setSilentTyping(Boolean(enabled)));
            },
            isSilentTypingEnabled() {
                return Boolean(native.isSilentTypingEnabled());
            },
            runtimeInfo() {
                try { return JSON.parse(native.runtimeInfo()); } catch (_) { return {}; }
            },
        }),
        definePlugin(definition) {
            if (globalThis.equicord && typeof globalThis.equicord.definePlugin === "function") {
                return globalThis.equicord.definePlugin(definition);
            }
            return definition;
        },
    };

    Object.defineProperty(api, "equicord", {
        get() { return globalThis.equicord; },
        enumerable: true,
    });
    Object.freeze(api);
    Object.defineProperty(globalThis, "betterchudcord", {
        value: api,
        enumerable: true,
        configurable: false,
        writable: false,
    });
    Object.defineProperty(globalThis, "BetterChudcord", {
        value: api,
        enumerable: false,
        configurable: false,
        writable: false,
    });
})();
