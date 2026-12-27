import { log, warn } from "./log.js";
import { settings, saveSettings } from "./storage.js";
import { findByProps } from "./metro.js";

var applied = false;

/**
 * Discord Phoenix is a separate Rust-based client that can be installed alongside
 * the React Native client. In 361.5 Alpha, switching to Phoenix is gated by Nitro
 * (`PhoenixSettingsScreen` calls `useConfig("PhoenixSettingsScreen").requiresNitro`
 * and `isPremium(currentUser, TIER_2)`). This patch removes that gate so non-Nitro
 * accounts can switch to Phoenix, while leaving the real Phoenix native state intact.
 *
 * Note: BetterChudcord's JS runtime only loads in the React Native client; a
 * Phoenix-specific runtime needs to be injected into the Phoenix client separately.
 */
export function initPhoenixPatches() {
    if (applied) return;
    applied = true;

    function removeRequiresNitroGate() {
        var configMod = findByProps("useConfig", "getConfig");
        if (!configMod) {
            warn("Phoenix: useConfig module not found");
            return false;
        }
        var original = configMod.useConfig;
        if (typeof original !== "function" || original.__bcPhoenixPatched) return !!original;

        var patched = function (options, extra) {
            var result = original.apply(this, arguments);
            try {
                var location = options && options.location;
                if (location === "PhoenixSettingsScreen" || location === "PhoenixSetting") {
                    if (result && typeof result === "object") {
                        result.requiresNitro = false;
                    }
                }
            } catch (e) {}
            return result;
        };
        patched.__bcPhoenixPatched = true;
        try {
            configMod.useConfig = patched;
        } catch (e) {
            warn("Phoenix: failed to patch useConfig", e);
            return false;
        }
        log("Phoenix: requiresNitro disabled for Phoenix settings");
        return true;
    }

    function patchPremiumCheck() {
        var premiumMod = findByProps("isPremium", "isPremiumAtLeast");
        if (!premiumMod || typeof premiumMod.isPremium !== "function" || premiumMod.isPremium.__bcPhoenixPatched) {
            return !!premiumMod;
        }
        var original = premiumMod.isPremium;
        var patched = function (user, tier) {
            if (user && settings.phoenix && settings.phoenix.allowSwitchWithoutNitro) {
                return true;
            }
            return original.apply(this, arguments);
        };
        patched.__bcPhoenixPatched = true;
        try {
            premiumMod.isPremium = patched;
            log("Phoenix: isPremium permissive for Phoenix switch");
        } catch (e) {
            warn("Phoenix: failed to patch isPremium", e);
        }
        return true;
    }

    function patchPremiumStore() {
        var premiumStore = findByProps("getPremiumType", "getState");
        if (!premiumStore && typeof globalThis !== "undefined") {
            // Do not blindly touch unrelated stores; only patch when Phoenix-specific
            // premium checks are present.
            return;
        }
    }

    removeRequiresNitroGate();
    patchPremiumCheck();
}

export function detectClientType() {
    // React Native client always has Metro globals; Phoenix (Rust) does not.
    if (typeof globalThis !== "undefined" && (typeof globalThis.__r === "function" || typeof globalThis.__d === "function")) {
        return "react";
    }
    return "phoenix";
}

export function getPhoenixState() {
    var state = {};
    try {
        var launchMod = findByProps("getPhoenixInstallState", "storeLaunchClient");
        if (launchMod && typeof launchMod.getPhoenixInstallState === "function") {
            state.install = launchMod.getPhoenixInstallState();
        }
        if (launchMod && typeof launchMod.getPhoenixLaunchNativeState === "function") {
            state.launch = launchMod.getPhoenixLaunchNativeState();
        }
        var rolloutMod = findByProps("getPhoenixRolloutConfig");
        if (rolloutMod && typeof rolloutMod.getPhoenixRolloutConfig === "function") {
            state.rollout = rolloutMod.getPhoenixRolloutConfig();
        }
    } catch (e) {
        warn("Phoenix: cannot read state", e);
    }
    return state;
}

export function forcePhoenixLaunch() {
    try {
        if (settings.phoenix) settings.phoenix.forcePhoenix = true;
        saveSettings();
        var launchMod = findByProps("storeLaunchClient", "setShouldLaunchPhoenix");
        if (launchMod) {
            var launchClientMod = findByProps("LaunchClient");
            var phoenix = launchClientMod && launchClientMod.LaunchClient && launchClientMod.LaunchClient.PHOENIX;
            if (phoenix && typeof launchMod.storeLaunchClient === "function") {
                launchMod.storeLaunchClient(phoenix);
                log("Phoenix: storeLaunchClient(PHOENIX)");
            }
            if (typeof launchMod.setShouldLaunchPhoenix === "function") {
                launchMod.setShouldLaunchPhoenix(true);
                log("Phoenix: setShouldLaunchPhoenix(true)");
            }
        }
        var bundleUpdater = findByProps("reload");
        if (bundleUpdater && typeof bundleUpdater.reload === "function") {
            bundleUpdater.reload();
        }
    } catch (e) {
        warn("Phoenix: force launch failed", e);
    }
}
