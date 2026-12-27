// Example BetterChudcord external plugin using the Equicord-compatible API.
// Save as:
//   /data/data/com.discord/files/betterchudcord/plugins/example.js
// and add "example.js" to settings.json -> externalPlugins.
//
// The file is loaded as CommonJS. For raw Equicord plugins, bundle the plugin
// to CommonJS first (esbuild --bundle --format=cjs --platform=neutral) and keep
// imports from @webpack, @api/*, @utils/* unresolved/external so the compat
// require() below can resolve them.

const { definePlugin, OptionType } = require("@utils/types");
const { definePluginSettings } = require("@api/Settings");
const { findByProps } = require("@webpack");

const settings = definePluginSettings({
    exampleToggle: {
        type: OptionType.BOOLEAN,
        description: "An example boolean setting",
        default: true
    },
    exampleMode: {
        type: OptionType.SELECT,
        description: "An example select setting",
        options: [
            { label: "Mode A", value: "a", default: true },
            { label: "Mode B", value: "b" }
        ]
    },
    exampleText: {
        type: OptionType.STRING,
        description: "An example string setting",
        default: "hello"
    }
});

module.exports = definePlugin({
    name: "ExampleEquicordPlugin",
    description: "Example plugin using the Equicord-compatible API",
    settings,
    start() {
        const platform = findByProps("getPlatform");
        betterchudcord.log(
            "ExampleEquicordPlugin started",
            !!platform,
            settings.store.exampleToggle,
            settings.store.exampleMode,
            settings.store.exampleText
        );
    },
    stop() {
        betterchudcord.log("ExampleEquicordPlugin stopped");
    }
});
