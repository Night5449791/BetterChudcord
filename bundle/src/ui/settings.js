import { log, warn } from "../log.js";

var patched = false;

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

    // Discord's native redesigned settings components.
    var NativeComponents = api.metro.findByProps("TableSwitchRow", "TableRowGroup", "TableRowIcon");
    if (!NativeComponents) {
        var mod = api.metro.findByProps("TableSwitchRow");
        if (mod && mod.TableSwitchRow) NativeComponents = mod;
    }

    var TableSwitchRow = NativeComponents && NativeComponents.TableSwitchRow;
    var TableRow = (NativeComponents && NativeComponents.TableRow) || api.metro.findByProps("TableRow", "TableRowIcon");
    var TableRowGroup = NativeComponents && NativeComponents.TableRowGroup;
    var TableRowIcon = NativeComponents && NativeComponents.TableRowIcon;
    var TableRadioGroup = NativeComponents && NativeComponents.TableRadioGroup;
    var TableRadioRow = NativeComponents && NativeComponents.TableRadioRow;
    var TextInputMod = api.metro.findByProps("TextInput", "TextArea");
    var NativeTextInput = TextInputMod && TextInputMod.TextInput;
    var Stack = api.metro.findByProps("Stack", "TableRow");
    var StackComp = Stack && Stack.Stack;

    if (!TableSwitchRow) {
        // Fallback to Discord's legacy FormSwitchRow if the redesigned module is unavailable.
        var Forms = api.metro.findByProps("FormSwitchRow", "FormSection");
        if (Forms && Forms.FormSwitchRow) {
            TableSwitchRow = function (props) {
                return h(Forms.FormSwitchRow, {
                    label: props.label,
                    subLabel: props.subLabel,
                    value: props.value,
                    disabled: props.disabled,
                    onValueChange: props.onValueChange
                });
            };
        }
    }

    if (!TableSwitchRow) {
        warn("settings UI: native Discord switch row not found");
        return false;
    }

    var h = React.createElement;
    var View = RN.View;
    var ScrollView = RN.ScrollView || RN.View;
    var Text = RN.Text;

    function rowIcon() {
        if (!TableRowIcon) return undefined;
        return h(TableRowIcon, { source: undefined });
    }

    function SwitchRow(props) {
        var extra = {};
        if (props.subLabel !== undefined) extra.subLabel = props.subLabel;
        if (props.disabled !== undefined) extra.disabled = props.disabled;
        if (TableRowIcon) extra.icon = rowIcon();
        extra.label = props.label;
        extra.value = !!props.value;
        extra.onValueChange = function (next) {
            if (props.disabled) return;
            props.onChange(next);
        };

        // If the plugin has its own settings page, make the row navigate there via trailing arrow.
        if (props.onSettings && TableRow && !TableSwitchRow.__bcHasTrailing) {
            return h(View, {
                style: { flexDirection: "row", alignItems: "center" }
            },
                h(TableSwitchRow, extra),
                h(TableRow, {
                    arrow: true,
                    label: "",
                    onPress: props.onSettings
                })
            );
        }
        return h(TableSwitchRow, extra);
    }

    function SelectRow(props) {
        var options = props.options || [];
        var buttons = [];
        for (var i = 0; i < options.length; i++) {
            (function (option) {
                var active = option.value === props.value;
                buttons.push(h(TableRadioRow || View, {
                    key: String(option.value),
                    label: option.label,
                    value: String(option.value),
                    onPress: function () { props.onChange(option.value); },
                    icon: TableRowIcon ? rowIcon() : undefined
                }));
            })(options[i]);
        }
        if (TableRadioGroup) {
            return h(TableRadioGroup, {
                title: props.label,
                value: String(props.value),
                onChange: function (next) {
                    for (var j = 0; j < options.length; j++) {
                        if (String(options[j].value) === next) props.onChange(options[j].value);
                    }
                }
            }, buttons);
        }
        return h(View, { style: { paddingVertical: 10 } },
            h(Text, { style: { marginBottom: 8 } }, props.label),
            buttons
        );
    }

    function SettingsPage() {
        var state = React.useState(0);
        var setState = state[1];
        var rerender = function () {
            setState(function (n) { return n + 1; });
        };

        return h(ScrollView, { style: { flex: 1 } },
            h(View, { style: { paddingVertical: 24, paddingHorizontal: 12 } },
                TableRowGroup ? h(TableRowGroup, { title: "General" },
                    h(SwitchRow, {
                        label: "No Track",
                        note: "Block Sentry, AppsFlyer and analytics tracking.",
                        value: !!api.settings.noTrack,
                        onChange: function (next) {
                            api.settings.noTrack = next;
                            api.saveSettings();
                            api.applySetting("noTrack");
                            rerender();
                        }
                    }),
                    h(SwitchRow, {
                        label: "Developer Settings",
                        note: "Expose Discord developer experiment settings.",
                        value: !!api.settings.developerSettings,
                        onChange: function (next) {
                            api.settings.developerSettings = next;
                            api.saveSettings();
                            api.applySetting("developerSettings");
                            rerender();
                        }
                    }),
                    h(SwitchRow, {
                        label: "Silent Typing",
                        note: "Do not send typing indicators.",
                        value: !!api.settings.silentTyping,
                        onChange: function (next) {
                            api.settings.silentTyping = next;
                            api.saveSettings();
                            api.applySetting("silentTyping");
                            rerender();
                        }
                    }),
                    h(SwitchRow, {
                        label: "AMOLED Theme",
                        note: "Experimental pure-black theme. Reload if colors do not update.",
                        value: !!api.settings.amoled,
                        onChange: function (next) {
                            api.settings.amoled = next;
                            api.saveSettings();
                            api.applySetting("amoled");
                            rerender();
                        }
                    })
                ) : h(View, null,
                    h(SwitchRow, {
                        label: "No Track", value: !!api.settings.noTrack,
                        onChange: function (next) { api.settings.noTrack = next; api.saveSettings(); api.applySetting("noTrack"); rerender(); }
                    }),
                    h(SwitchRow, {
                        label: "Developer Settings", value: !!api.settings.developerSettings,
                        onChange: function (next) { api.settings.developerSettings = next; api.saveSettings(); api.applySetting("developerSettings"); rerender(); }
                    }),
                    h(SwitchRow, {
                        label: "Silent Typing", value: !!api.settings.silentTyping,
                        onChange: function (next) { api.settings.silentTyping = next; api.saveSettings(); api.applySetting("silentTyping"); rerender(); }
                    }),
                    h(SwitchRow, {
                        label: "AMOLED Theme", value: !!api.settings.amoled,
                        onChange: function (next) { api.settings.amoled = next; api.saveSettings(); api.applySetting("amoled"); rerender(); }
                    })
                ),
                TableRowGroup ? h(TableRowGroup, { title: "Animation" },
                    h(SelectRow, {
                        label: "Animation Speed",
                        note: "Scales Android animations inside Discord.",
                        options: [
                            { label: "0.5x", value: 0.5 }, { label: "1x", value: 1 },
                            { label: "1.5x", value: 1.5 }, { label: "2x", value: 2 }
                        ],
                        value: api.settings.animationSpeed,
                        onChange: function (next) {
                            api.settings.animationSpeed = next;
                            api.saveSettings();
                            rerender();
                        }
                    })
                ) : null
            )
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
                var label = def.label || def.key;
                var description = def.description || "";
                if (def.type === "boolean") {
                    rows.push(h(SwitchRow, {
                        key: def.key,
                        label: label,
                        subLabel: description,
                        value: !!values[def.key],
                        onChange: function (next) { update(def.key, next); }
                    }));
                } else if (def.type === "select") {
                    rows.push(h(SelectRow, {
                        key: def.key,
                        label: label,
                        note: description,
                        options: def.options || [],
                        value: values[def.key],
                        onChange: function (next) { update(def.key, next); }
                    }));
                } else if (def.type === "string" || def.type === "number") {
                    if (NativeTextInput) {
                        rows.push(h(NativeTextInput, {
                            key: def.key,
                            label: label,
                            placeholder: description,
                            value: values[def.key] === undefined ? "" : String(values[def.key]),
                            onChange: function (next) {
                                var v = def.type === "number" ? Number(next) : next;
                                if (def.type === "number" && isNaN(v)) return;
                                update(def.key, v);
                            }
                        }));
                    } else {
                        rows.push(h(TableRow || View, {
                            key: def.key,
                            label: label + ": " + String(values[def.key] === undefined ? "" : values[def.key])
                        }));
                    }
                }
            })(defs[i]);
        }

        return h(ScrollView, { style: { flex: 1 } },
            h(View, { style: { paddingVertical: 24, paddingHorizontal: 12 } },
                TableRowGroup ? h(TableRowGroup, { title: plugin.name }, rows) : h(View, null, rows)
            )
        );
    }

    function PluginsPage() {
        var state = React.useState(0);
        var setState = state[1];
        var rerender = function () {
            setState(function (n) { return n + 1; });
        };

        var plugins = api.plugins || [];
        var categories = [
            { id: "betterchudcord", title: "BetterChudcord" },
            { id: "equicord", title: "Equicord" }
        ];

        var groups = [];
        for (var c = 0; c < categories.length; c++) {
            (function (category) {
                var list = [];
                for (var i = 0; i < plugins.length; i++) {
                    var plugin = plugins[i];
                    if ((plugin.category || "betterchudcord") === category.id) list.push(plugin);
                }
                if (!list.length) return;
                list.sort(function (a, b) {
                    var sa = a.status === "ported" ? 0 : 1;
                    var sb = b.status === "ported" ? 0 : 1;
                    if (sa !== sb) return sa - sb;
                    return String(a.name).localeCompare(String(b.name));
                });
                var rows = [];
                for (var j = 0; j < list.length; j++) {
                    (function (plugin) {
                        var disabled = plugin.status === "unported";
                        var note = disabled
                            ? "Not ported yet — Equicord source patches require a mobile runtime port."
                            : (plugin.description || "");
                        var hasSettings = plugin.settings && plugin.settings.length > 0;
                        rows.push(h(SwitchRow, {
                            key: plugin.id,
                            label: plugin.name,
                            subLabel: note,
                            value: !!api.settings.plugins[plugin.id],
                            disabled: disabled,
                            onSettings: hasSettings ? function () { openPluginSettings(plugin); } : undefined,
                            onChange: function (next) {
                                if (disabled) return;
                                api.settings.plugins[plugin.id] = next;
                                api.saveSettings();
                                api.applyPlugin(plugin.id);
                                rerender();
                            }
                        }));
                    })(list[j]);
                }
                groups.push(h(TableRowGroup || View, {
                    key: category.id,
                    title: category.title + " (" + list.length + ")"
                }, rows));
            })(categories[c]);
        }

        return h(ScrollView, { style: { flex: 1 } },
            h(View, { style: { paddingVertical: 24, paddingHorizontal: 12 } },
                groups
            )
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
            IconComponent: function () { return TableRowIcon ? h(TableRowIcon, { source: undefined }) : null; },
            onPress: function () { openPage("Settings", SettingsPage); },
            withArrow: true
        },
        BETTERCHUDCORD_PLUGINS: {
            type: "pressable",
            useTitle: function () { return "Plugins"; },
            title: function () { return "Plugins"; },
            IconComponent: function () { return TableRowIcon ? h(TableRowIcon, { source: undefined }) : null; },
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
    log("settings UI patched (native Discord components)");
    return true;
}
