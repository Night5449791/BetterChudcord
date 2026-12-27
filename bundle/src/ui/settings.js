import { log, warn } from "../log.js";

var patched = false;
var colors = {
    bg: "#111214",
    card: "#1e1f22",
    text: "#f2f3f5",
    muted: "#b5bac1",
    border: "#2b2d31",
    accent: "#5865f2"
};

export function patchSettingsUI(api) {
    if (patched) return true;

    var React = api.metro.findByProps("createElement", "useState", "useEffect");
    if (!React || typeof React.createElement !== "function") {
        log("settings UI: React not found");
        return false;
    }

    var RN = api.metro.findByProps("View", "Text", "ScrollView", "Switch");
    if (!RN) RN = api.metro.findByProps("View", "Text", "ScrollView");
    if (!RN || !RN.View || !RN.Text) {
        log("settings UI: React Native components not found");
        return false;
    }

    var settingConstants = api.metro.findByProps("SETTING_RENDERER_CONFIG");
    if (!settingConstants) {
        log("settings UI: SETTING_RENDERER_CONFIG not found");
        return false;
    }

    var createListModule = api.metro.findByProps("createList");
    if (!createListModule || typeof createListModule.createList !== "function") {
        log("settings UI: createList not found");
        return false;
    }

    var navRefModule = api.metro.findByProps("getRootNavigationRef");
    if (!navRefModule || typeof navRefModule.getRootNavigationRef !== "function") {
        log("settings UI: root navigation ref not found");
        return false;
    }

    var NavigationNative = api.metro.findByProps("NavigationContainer");
    if (!NavigationNative) NavigationNative = api.metro.findByProps("useNavigation", "useRoute");
    if (!NavigationNative || typeof NavigationNative.useNavigation !== "function" || typeof NavigationNative.useRoute !== "function") {
        log("settings UI: navigation module not found");
        return false;
    }

    var h = React.createElement;
    var View = RN.View;
    var Text = RN.Text;
    var ScrollView = RN.ScrollView || RN.View;
    var Switch = RN.Switch;
    var Pressable = RN.Pressable || RN.TouchableOpacity;

    function SwitchRow(props) {
        var label = props.label;
        var note = props.note;
        var value = !!props.value;
        var onChange = props.onChange;

        var control;
        if (Switch) {
            control = h(Switch, {
                value: value,
                onValueChange: onChange
            });
        } else {
            var ToggleButton = Pressable || View;
            control = h(ToggleButton, {
                onPress: function () { onChange(!value); },
                style: {
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 6,
                    backgroundColor: colors.accent
                }
            }, h(Text, { style: { color: "#ffffff", fontSize: 13 } }, value ? "ON" : "OFF"));
        }

        var gear = null;
        if (props.onSettings) {
            var GearButton = Pressable || View;
            gear = h(GearButton, {
                onPress: props.onSettings,
                style: {
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    marginRight: 8,
                    borderRadius: 6,
                    backgroundColor: colors.border
                }
            }, h(Text, { style: { color: colors.text, fontSize: 16 } }, "⚙"));
        }

        return h(View, {
            style: {
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: colors.border
            }
        },
            h(View, { style: { flex: 1, paddingRight: 12 } },
                h(Text, { style: { color: colors.text, fontSize: 16 } }, label),
                note ? h(Text, { style: { color: colors.muted, fontSize: 12, marginTop: 2 } }, note) : null
            ),
            gear,
            control
        );
    }

    function ToggleRow(props) {
        var settingKey = props.settingKey;
        return h(SwitchRow, {
            label: props.label,
            note: props.note,
            value: !!api.settings[settingKey],
            onChange: function (next) {
                api.settings[settingKey] = next;
                api.saveSettings();
                api.applySetting(settingKey);
                if (props.onChanged) props.onChanged();
            }
        });
    }

    function SpeedRow(props) {
        var speeds = [0.5, 1, 1.5, 2];
        var buttons = [];
        for (var i = 0; i < speeds.length; i++) {
            (function (speed) {
                var active = Math.abs(Number(api.settings.animationSpeed) - speed) < 0.01;
                var Button = Pressable || View;
                buttons.push(h(Button, {
                    key: String(speed),
                    onPress: function () {
                        api.settings.animationSpeed = speed;
                        api.saveSettings();
                        if (props.onChanged) props.onChanged();
                    },
                    style: {
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        marginRight: 6,
                        borderRadius: 6,
                        backgroundColor: active ? colors.accent : colors.border
                    }
                }, h(Text, { style: { color: active ? "#ffffff" : colors.text, fontSize: 13 } }, String(speed) + "x")));
            })(speeds[i]);
        }

        return h(View, {
            style: {
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: colors.border
            }
        },
            h(Text, { style: { color: colors.text, fontSize: 16 } }, "Animation Speed"),
            h(Text, { style: { color: colors.muted, fontSize: 12, marginTop: 2, marginBottom: 8 } }, "Scales Android animations inside Discord. Applied within a few seconds."),
            h(View, { style: { flexDirection: "row", alignItems: "center" } }, buttons)
        );
    }

    function SettingsPage() {
        var state = React.useState(0);
        var setState = state[1];
        var rerender = function () {
            setState(function (n) { return n + 1; });
        };

        return h(ScrollView, {
            style: { flex: 1, backgroundColor: colors.bg },
            contentContainerStyle: { padding: 16 }
        },
            h(View, {
                style: {
                    backgroundColor: colors.card,
                    borderRadius: 10,
                    paddingHorizontal: 14
                }
            },
                h(ToggleRow, {
                    label: "No Track",
                    settingKey: "noTrack",
                    note: "Block Sentry, AppsFlyer and analytics tracking.",
                    onChanged: rerender
                }),
                h(ToggleRow, {
                    label: "Developer Settings",
                    settingKey: "developerSettings",
                    note: "Expose Discord developer experiment settings.",
                    onChanged: rerender
                }),
                h(ToggleRow, {
                    label: "Silent Typing",
                    settingKey: "silentTyping",
                    note: "Do not send typing indicators.",
                    onChanged: rerender
                }),
                h(ToggleRow, {
                    label: "AMOLED Theme",
                    settingKey: "amoled",
                    note: "Experimental pure-black theme. Reload if colors do not update.",
                    onChanged: rerender
                }),
                h(SpeedRow, { onChanged: rerender })
            ),
            h(Text, { style: { color: colors.muted, fontSize: 12, marginTop: 12 } }, "BetterChudcord " + api.version)
        );
    }

    function SelectRow(props) {
        var options = props.options || [];
        var value = props.value;
        var buttons = [];
        for (var i = 0; i < options.length; i++) {
            (function (option) {
                var active = option.value === value;
                var Button = Pressable || View;
                buttons.push(h(Button, {
                    key: String(option.value),
                    onPress: function () { props.onChange(option.value); },
                    style: {
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        marginRight: 6,
                        marginBottom: 6,
                        borderRadius: 6,
                        backgroundColor: active ? colors.accent : colors.border
                    }
                }, h(Text, { style: { color: active ? "#ffffff" : colors.text, fontSize: 13 } }, option.label)));
            })(options[i]);
        }

        return h(View, {
            style: {
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: colors.border
            }
        },
            h(Text, { style: { color: colors.text, fontSize: 16 } }, props.label),
            props.note ? h(Text, { style: { color: colors.muted, fontSize: 12, marginTop: 2, marginBottom: 8 } }, props.note) : null,
            h(View, { style: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" } }, buttons)
        );
    }

    function PluginSettingsPage(props) {
        var plugin = props.plugin;
        var state = React.useState(0);
        var setState = state[1];
        var rerender = function () {
            setState(function (n) { return n + 1; });
        };

        var values = api.settings.pluginSettings[plugin.id] || {};
        var defs = plugin.settings || [];
        var rows = [];

        var update = function (key, value) {
            values[key] = value;
            api.saveSettings();
            api.applyPlugin(plugin.id);
            rerender();
        };

        for (var i = 0; i < defs.length; i++) {
            (function (def) {
                if (def.type === "boolean") {
                    rows.push(h(SwitchRow, {
                        key: def.key,
                        label: def.label,
                        note: def.description,
                        value: !!values[def.key],
                        onChange: function (next) { update(def.key, next); }
                    }));
                } else if (def.type === "select") {
                    rows.push(h(SelectRow, {
                        key: def.key,
                        label: def.label,
                        note: def.description,
                        options: def.options || [],
                        value: values[def.key],
                        onChange: function (next) { update(def.key, next); }
                    }));
                } else if (def.type === "number") {
                    var numericInput = null;
                    if (RN.TextInput) {
                        numericInput = h(RN.TextInput, {
                            value: String(values[def.key] === undefined ? "" : values[def.key]),
                            keyboardType: "numeric",
                            onChangeText: function (next) {
                                var parsed = Number(next);
                                if (!isNaN(parsed)) {
                                    values[def.key] = parsed;
                                    api.saveSettings();
                                    api.applyPlugin(plugin.id);
                                }
                            },
                            style: {
                                marginTop: 8,
                                paddingHorizontal: 10,
                                paddingVertical: 6,
                                borderRadius: 6,
                                borderWidth: 1,
                                borderColor: colors.border,
                                color: colors.text,
                                backgroundColor: colors.bg
                            }
                        });
                    } else {
                        numericInput = h(Text, { style: { color: colors.muted, fontSize: 12, marginTop: 4 } }, String(values[def.key] || ""));
                    }
                    rows.push(h(View, {
                        key: def.key,
                        style: {
                            paddingVertical: 12,
                            borderBottomWidth: 1,
                            borderBottomColor: colors.border
                        }
                    },
                        h(Text, { style: { color: colors.text, fontSize: 16 } }, def.label),
                        def.description ? h(Text, { style: { color: colors.muted, fontSize: 12, marginTop: 2 } }, def.description) : null,
                        numericInput
                    ));
                } else if (def.type === "string") {
                    var input = null;
                    if (RN.TextInput) {
                        input = h(RN.TextInput, {
                            value: String(values[def.key] === undefined ? "" : values[def.key]),
                            onChangeText: function (next) {
                                values[def.key] = next;
                                api.saveSettings();
                            },
                            placeholder: def.defaultValue || "",
                            placeholderTextColor: colors.muted,
                            style: {
                                marginTop: 8,
                                paddingHorizontal: 10,
                                paddingVertical: 6,
                                borderRadius: 6,
                                borderWidth: 1,
                                borderColor: colors.border,
                                color: colors.text,
                                backgroundColor: colors.bg
                            }
                        });
                    } else {
                        input = h(Text, { style: { color: colors.muted, fontSize: 12, marginTop: 4 } }, String(values[def.key] || ""));
                    }
                    rows.push(h(View, {
                        key: def.key,
                        style: {
                            paddingVertical: 12,
                            borderBottomWidth: 1,
                            borderBottomColor: colors.border
                        }
                    },
                        h(Text, { style: { color: colors.text, fontSize: 16 } }, def.label),
                        def.description ? h(Text, { style: { color: colors.muted, fontSize: 12, marginTop: 2 } }, def.description) : null,
                        input
                    ));
                }
            })(defs[i]);
        }

        return h(ScrollView, {
            style: { flex: 1, backgroundColor: colors.bg },
            contentContainerStyle: { padding: 16 }
        },
            h(View, {
                style: {
                    backgroundColor: colors.card,
                    borderRadius: 10,
                    paddingHorizontal: 14
                }
            }, rows),
            h(Text, { style: { color: colors.muted, fontSize: 12, marginTop: 12 } }, plugin.description || "")
        );
    }

    function PluginsPage() {
        var state = React.useState(0);
        var setState = state[1];
        var rerender = function () {
            setState(function (n) { return n + 1; });
        };

        var rows = [];
        var plugins = api.plugins || [];
        for (var i = 0; i < plugins.length; i++) {
            (function (plugin) {
                var value = !!api.settings.plugins[plugin.id];
                var hasSettings = plugin.settings && plugin.settings.length > 0;
                rows.push(h(SwitchRow, {
                    key: plugin.id,
                    label: plugin.name,
                    note: plugin.description,
                    value: value,
                    onSettings: hasSettings ? function () { openPluginSettings(plugin); } : undefined,
                    onChange: function (next) {
                        api.settings.plugins[plugin.id] = next;
                        api.saveSettings();
                        api.applyPlugin(plugin.id);
                        rerender();
                    }
                }));
            })(plugins[i]);
        }

        return h(ScrollView, {
            style: { flex: 1, backgroundColor: colors.bg },
            contentContainerStyle: { padding: 16 }
        },
            h(View, {
                style: {
                    backgroundColor: colors.card,
                    borderRadius: 10,
                    paddingHorizontal: 14
                }
            }, rows),
            h(Text, { style: { color: colors.muted, fontSize: 12, marginTop: 12 } }, "Ported Equicord-style plugins. External plugins can be listed in settings.json under externalPlugins.")
        );
    }

    function CustomPageRenderer() {
        var navigation = NavigationNative.useNavigation();
        var route = NavigationNative.useRoute();
        var params = route && route.params ? route.params : {};

        React.useEffect(function () {
            if (navigation && typeof navigation.setOptions === "function") {
                navigation.setOptions({ title: params.title || "BetterChudcord" });
            }
        }, []);

        if (typeof params.render === "function") return params.render();
        return h(SettingsPage, null);
    }

    function openPage(title, component) {
        var navigation = navRefModule.getRootNavigationRef();
        if (!navigation || typeof navigation.navigate !== "function") {
            warn("settings UI: root navigation is unavailable");
            return;
        }
        navigation.navigate("BETTERCHUDCORD_CUSTOM_PAGE", {
            title: title,
            render: function () {
                return h(component, null);
            }
        });
    }

    function openPluginSettings(plugin) {
        var navigation = navRefModule.getRootNavigationRef();
        if (!navigation || typeof navigation.navigate !== "function") {
            warn("settings UI: root navigation is unavailable");
            return;
        }
        navigation.navigate("BETTERCHUDCORD_CUSTOM_PAGE", {
            title: plugin.name,
            render: function () {
                return h(PluginSettingsPage, { plugin: plugin });
            }
        });
    }

    var extra = {
        BETTERCHUDCORD_CUSTOM_PAGE: {
            type: "route",
            useTitle: function () { return "BetterChudcord"; },
            title: function () { return "BetterChudcord"; },
            screen: {
                route: "BETTERCHUDCORD_CUSTOM_PAGE",
                getComponent: function () { return CustomPageRenderer; }
            }
        },
        BETTERCHUDCORD_SETTINGS: {
            type: "pressable",
            useTitle: function () { return "Settings"; },
            title: function () { return "Settings"; },
            IconComponent: function () { return null; },
            onPress: function () { openPage("Settings", SettingsPage); },
            withArrow: true
        },
        BETTERCHUDCORD_PLUGINS: {
            type: "pressable",
            useTitle: function () { return "Plugins"; },
            title: function () { return "Plugins"; },
            IconComponent: function () { return null; },
            onPress: function () { openPage("Plugins", PluginsPage); },
            withArrow: true
        }
    };

    var current = settingConstants.SETTING_RENDERER_CONFIG;
    try {
        Object.defineProperty(settingConstants, "SETTING_RENDERER_CONFIG", {
            enumerable: true,
            configurable: true,
            get: function () {
                var base = current || {};
                var result = {};
                for (var key in base) result[key] = base[key];
                for (var extraKey in extra) result[extraKey] = extra[extraKey];
                return result;
            },
            set: function (value) {
                current = value;
            }
        });
    } catch (e) {
        try {
            settingConstants.SETTING_RENDERER_CONFIG = Object.assign({}, current || {}, extra);
        } catch (e2) {
            warn("settings UI: could not patch SETTING_RENDERER_CONFIG", e2);
            return false;
        }
    }

    var originalCreateList = createListModule.createList;
    createListModule.createList = function (config) {
        try {
            if (config && Array.isArray(config.sections)) {
                var sections = config.sections;
                var exists = false;
                for (var i = 0; i < sections.length; i++) {
                    if (sections[i] && sections[i].label === "BetterChudcord") {
                        exists = true;
                        break;
                    }
                }
                if (!exists) {
                    var entry = {
                        label: "BetterChudcord",
                        title: "BetterChudcord",
                        settings: ["BETTERCHUDCORD_SETTINGS", "BETTERCHUDCORD_PLUGINS"]
                    };
                    var accountIndex = -1;
                    for (var j = 0; j < sections.length; j++) {
                        var section = sections[j];
                        if (section && section.settings && section.settings.indexOf("ACCOUNT") !== -1) {
                            accountIndex = j;
                            break;
                        }
                    }
                    if (accountIndex >= 0) sections.splice(accountIndex + 1, 0, entry);
                    else sections.push(entry);
                }
            }
        } catch (e) {
            warn("settings UI: createList patch failed", e);
        }
        return originalCreateList.apply(this, arguments);
    };

    patched = true;
    log("settings UI patched (Settings + Plugins)");
    return true;
}
