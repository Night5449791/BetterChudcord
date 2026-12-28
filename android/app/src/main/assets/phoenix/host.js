(function () {
    "use strict";

    const pluginName = globalThis.__bcPluginName;
    const manifest = JSON.parse(globalThis.__bcManifestJson || "{}");
    const native = globalThis.__bcNative;

    let settingsDoc = {};
    try {
        const raw = native.readSettings();
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) settingsDoc = parsed;
        }
    } catch (_) {
        settingsDoc = {};
    }
    if (!settingsDoc.plugins || typeof settingsDoc.plugins !== "object" || Array.isArray(settingsDoc.plugins)) {
        settingsDoc.plugins = {};
    }

    function saveSettings() {
        try {
            return Boolean(native.writeSettings(JSON.stringify(settingsDoc)));
        } catch (error) {
            try { native.log("error", "failed to save equicord settings: " + error); } catch (_) {}
            return false;
        }
    }

    const splitPath = path => String(path || "").split(".").filter(Boolean);

    function getNode(path) {
        let node = settingsDoc;
        for (const part of splitPath(path)) {
            if (node === null || typeof node !== "object" || !(part in node)) return undefined;
            node = node[part];
        }
        return node;
    }

    function setNode(path, value) {
        const parts = splitPath(path);
        if (!parts.length) return;
        let node = settingsDoc;
        for (let i = 0; i < parts.length - 1; i++) {
            const part = parts[i];
            if (!node[part] || typeof node[part] !== "object" || Array.isArray(node[part])) node[part] = {};
            node = node[part];
        }
        node[parts[parts.length - 1]] = value;
    }

    function deleteNode(path) {
        const parts = splitPath(path);
        if (!parts.length) return;
        let node = settingsDoc;
        for (let i = 0; i < parts.length - 1; i++) {
            if (!node || typeof node !== "object") return;
            node = node[parts[i]];
        }
        if (node && typeof node === "object") delete node[parts[parts.length - 1]];
    }

    function pluginRecord() {
        let record = settingsDoc.plugins[pluginName];
        if (!record || typeof record !== "object" || Array.isArray(record)) {
            record = {};
            settingsDoc.plugins[pluginName] = record;
        }
        return record;
    }

    const existing = settingsDoc.plugins[pluginName];
    const explicitEnabled = existing && typeof existing === "object" && typeof existing.enabled === "boolean"
        ? existing.enabled
        : undefined;
    globalThis.__bcEnabled = explicitEnabled !== undefined
        ? explicitEnabled
        : manifest.enabledByDefault === true;

    const subscriptions = new Set();

    const host = {
        log(level, message) {
            native.log(String(level || "info"), String(message));
        },
        defineSettings(json) {
            // Settings metadata is kept in the plugin bundle; no UI schema needed yet.
        },
        getSetting(key) {
            const record = settingsDoc.plugins[pluginName];
            if (!record || typeof record !== "object" || key === "enabled") return undefined;
            if (!Object.prototype.hasOwnProperty.call(record, key)) return undefined;
            return JSON.stringify(record[key]);
        },
        setSetting(key, json, quiet) {
            try {
                const record = pluginRecord();
                if (json === undefined || json === null) delete record[key];
                else record[key] = JSON.parse(json);
                saveSettings();
                return true;
            } catch (_) {
                return false;
            }
        },
        settingsOp(op, payloadJson) {
            let payload = {};
            try { payload = JSON.parse(payloadJson || "{}"); } catch (_) {}
            const path = payload.path;
            switch (op) {
                case "get": {
                    const value = getNode(path);
                    if (value === undefined) return "{}";
                    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
                        return JSON.stringify({ node: true });
                    }
                    return JSON.stringify({ value });
                }
                case "set":
                    setNode(path, payload.value);
                    saveSettings();
                    return "{}";
                case "delete":
                    deleteNode(path);
                    saveSettings();
                    return "{}";
                case "keys":
                case "stored": {
                    const value = getNode(path);
                    return JSON.stringify({
                        value: value && typeof value === "object" ? Object.keys(value) : [],
                    });
                }
                case "move": {
                    const value = getNode(path);
                    if (value !== undefined) {
                        deleteNode(path);
                        setNode(payload.value, value);
                        saveSettings();
                    }
                    return "{}";
                }
                case "clear":
                    settingsDoc = { plugins: {} };
                    saveSettings();
                    return "{}";
                default:
                    return "{}";
            }
        },
        readStorage() {
            return native.readStorage();
        },
        writeStorage(json) {
            native.writeStorage(String(json));
        },
        subscribe(kind, event) {
            subscriptions.add(String(kind) + "\0" + String(event));
        },
        unsubscribe(kind, event) {
            subscriptions.delete(String(kind) + "\0" + String(event));
        },
        setTimer(wait) {
            return native.setTimer(Number(wait) || 0);
        },
        restartTimer(id, wait) {
            native.restartTimer(Number(id) >>> 0, Number(wait) || 0);
        },
        clearTimer(id) {
            native.clearTimer(Number(id) >>> 0);
        },
        requestId() {
            return native.requestId();
        },
        generateId() {
            return String(native.requestId());
        },
        natives() {
            return ["setSilentTyping"];
        },
        callNative(name, argsJson) {
            try {
                const args = JSON.parse(argsJson || "[]");
                if (name === "setSilentTyping") {
                    const ok = Boolean(native.setSilentTyping(Boolean(args[0])));
                    return JSON.stringify({ value: ok });
                }
                return JSON.stringify({ error: "native function not available: " + name });
            } catch (error) {
                return JSON.stringify({ error: String(error) });
            }
        },
        pluginInfo(name) {
            if (name === null || name === undefined) return JSON.stringify([pluginName]);
            if (name !== pluginName) return "null";
            return JSON.stringify({
                name: pluginName,
                description: manifest.description || "",
                authors: manifest.authors || [],
                tags: manifest.tags || [],
                enabled: Boolean(globalThis.__bcEnabled),
                started: Boolean(globalThis.__bcPluginStarted),
                required: false,
            });
        },
        gatewayOpName(op) {
            const names = {
                0: "DISPATCH", 1: "HEARTBEAT", 2: "IDENTIFY", 3: "PRESENCE_UPDATE",
                4: "VOICE_STATE_UPDATE", 6: "RESUME", 7: "RECONNECT",
                8: "REQUEST_GUILD_MEMBERS", 9: "INVALID_SESSION", 10: "HELLO", 11: "HEARTBEAT_ACK",
            };
            return names[op] || String(op);
        },
        sendGateway() {
            return JSON.stringify({ error: "gateway frames are not wired to Android Phoenix yet" });
        },
        dispatchLocal() {
            return "gateway events are not wired to Android Phoenix yet";
        },
        storeQuery() { return undefined; },
        getUser() { return undefined; },
        request() {},
        fetch() {},
        frecencyOp() { return "null"; },
        iconNames() { return []; },
        surfaceClassesAvailable() { return false; },
        surfaceData() { return "{}"; },
        publishSurfaceProps() { return null; },
        removeSurfaceProvider() {},
        requestSurfaceRefresh() {},
        extensionOp(op) {
            if (op === "list") return "[]";
            if (op === "counts") return "{}";
            return JSON.stringify({ ok: true, id: 1 });
        },
        badgeOp(op) {
            if (op === "list" || op === "get") return "[]";
            if (op === "remove") return JSON.stringify({ ok: false });
            return "{}";
        },
        memberDecoratorOp() { return "{}"; },
        notificationOp(op) { return op === "log" ? "[]" : JSON.stringify({ ok: true, id: "0" }); },
        noticeOp() { return "{}"; },
        modalOp() { return JSON.stringify({ ok: false, error: "modals are not wired to Android Phoenix yet" }); },
        overlay(frame) {
            return frame ? "false" : JSON.stringify({ width: 0, height: 0 });
        },
        listCommands() { return "[]"; },
        registerCommand() { return true; },
        unregisterCommand() {},
        takeCommandArgs() { return "null"; },
        sendBotMessage() { return "null"; },
        updateMessage() { return false; },
        dataStoreOp(store, op, payloadJson) {
            const storeName = String(store ?? "default");
            let data = {};
            try {
                const raw = native.readDataStore(storeName);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) data = parsed;
                }
            } catch (_) {}
            let payload = {};
            try { payload = JSON.parse(payloadJson || "{}"); } catch (_) {}
            const save = () => {
                try { native.writeDataStore(storeName, JSON.stringify(data)); } catch (_) {}
            };
            switch (op) {
                case "get":
                    return JSON.stringify({
                        value: {
                            found: Object.prototype.hasOwnProperty.call(data, payload.key),
                            value: data[payload.key],
                        },
                    });
                case "set":
                    data[payload.key] = payload.value;
                    save();
                    return JSON.stringify({ value: null });
                case "setMany":
                    for (const [key, value] of payload.entries || []) data[key] = value;
                    save();
                    return JSON.stringify({ value: null });
                case "del":
                    delete data[payload.key];
                    save();
                    return JSON.stringify({ value: null });
                case "delMany":
                    for (const key of payload.keys || []) delete data[key];
                    save();
                    return JSON.stringify({ value: null });
                case "clear":
                    data = {};
                    save();
                    return JSON.stringify({ value: null });
                case "keys":
                    return JSON.stringify({ value: Object.keys(data) });
                case "entries":
                    return JSON.stringify({ value: Object.entries(data) });
                case "values":
                    return JSON.stringify({ value: Object.values(data) });
                default:
                    return JSON.stringify({ error: "unsupported dataStore operation: " + op });
            }
        },
        syncOp() { return JSON.stringify({ ok: false }); },
        cloudRequest() {},
        settingsTab() { return null; },
        userSettingsOp() { return "{}"; },
        styleOp() { return "{}"; },
        audioType() { return "unknown"; },
        audioOp() { return "{}"; },
        audioNames() { return "[]"; },
        soundpacks() { return "[]"; },
        soundpackMap() { return "{}"; },
        image() {},
        zip() { return null; },
        pickFile() {},
        pickFiles() {},
        readUpload() {},
        takeUploadChunk() { return new Uint8Array(0); },
        saveFile() {},
        attachImage() {},
        saveBytes() {},
        localSocketOp() {},
        modalPreview() { return null; },
    };

    globalThis.__bcHost = new Proxy(host, {
        get(target, prop) {
            if (prop in target) return target[prop];
            if (typeof prop === "symbol") return undefined;
            return () => "{}";
        },
    });
})();
