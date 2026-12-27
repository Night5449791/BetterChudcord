import { installMetroHooks, setReadyHandler } from "./metro.js";
import { initRuntime } from "./runtime.js";

(function () {
    try {
        if (typeof globalThis !== "undefined" && !globalThis.window) {
            globalThis.window = globalThis;
        }
    } catch (e) {}

    try {
        Object.freeze = Object.seal = Object;
    } catch (e) {}

    setReadyHandler(function () {
        initRuntime();
    });

    installMetroHooks();
})();
