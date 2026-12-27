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

    var h = React.createElement;
    var View = RN.View;
    var ScrollView = RN.ScrollView || RN.View;
    var RNText = RN.Text;
    var RNTextInput = RN.TextInput;
    var Pressable = RN.Pressable || RN.TouchableOpacity || RN.View;
    var Image = RN.Image;

    // Discord native components.
    var cardMod = api.metro.findByProps("Card");
    var CardComp = cardMod && cardMod.Card;
    var stackMod = api.metro.findByProps("Stack");
    var StackComp = stackMod && stackMod.Stack;
    var textMod = api.metro.findByProps("Text", "LegacyText");
    var NativeText = textMod && textMod.Text;
    if (!RNTextInput && textMod && textMod.RNTextInput) RNTextInput = textMod.RNTextInput;
    var iconMod = api.metro.findByProps("IconButton");
    var IconButtonComp = iconMod && iconMod.IconButton;
    var uiMod = api.metro.findByProps("FormSwitch");
    var FormSwitchComp = uiMod && uiMod.FormSwitch;
    var ButtonComp = uiMod && uiMod.Button;
    var inputMod = api.metro.findByProps("TextInput", "TextArea") || api.metro.findByProps("TextInput");
    var NativeTextInput = (uiMod && uiMod.TextInput) || (inputMod && inputMod.TextInput);
    var actionSheetMod = api.metro.findByProps("showSimpleActionSheet");
    var showSimpleActionSheet = actionSheetMod && actionSheetMod.showSimpleActionSheet;
    var hideActionSheet = null;
    try {
        var hideMod = api.metro.findByProps("hideActionSheet") || api.metro.findByProps("openLazy", "hideActionSheet");
        if (hideMod && typeof hideMod.hideActionSheet === "function") hideActionSheet = hideMod.hideActionSheet;
    } catch (e) {}
    var assetsMod = api.metro.findByProps("getAssetByID");

    var assetCache = {};
    var wantedAssets = {
        "WrenchIcon": true,
        "SettingsIcon": true,
        "CircleInformationIcon-primary": true,
        "CircleInformationIcon": true
    };
    var assetsResolved = false;
    function resolveAssets() {
        if (assetsResolved) return;
        assetsResolved = true;
        if (!assetsMod || typeof assetsMod.getAssetByID !== "function") return;
        api.metro.forEachModule(function (id, exports) {
            if (typeof exports !== "number") return;
            try {
                var asset = assetsMod.getAssetByID(exports);
                if (asset && asset.name && wantedAssets[asset.name] && assetCache[asset.name] === undefined) {
                    assetCache[asset.name] = exports;
                }
            } catch (e) {}
        });
    }
    function findAssetId(name) {
        if (!assetsResolved) resolveAssets();
        return assetCache[name];
    }

    var gearIcon = findAssetId("WrenchIcon") || findAssetId("SettingsIcon");
    var infoIcon = findAssetId("CircleInformationIcon-primary") || findAssetId("CircleInformationIcon");

    var flashListMod = null;
    try { flashListMod = api.metro.findByProps("FlashList"); } catch (e) {}
    var FlashListComp = flashListMod && flashListMod.FlashList;
    var NativeList = FlashListComp || RN.FlatList || null;

    function Txt(props) {
        var variant = props.variant || "text-md/medium";
        var style = props.style;
        if (NativeText) {
            var nativeProps = {
                variant: variant,
                numberOfLines: props.numberOfLines,
                style: style
            };
            if (props.color) nativeProps.color = props.color;
            return h(NativeText, nativeProps, props.children);
        }
        var heading = variant.indexOf("heading") === 0;
        var semibold = variant.indexOf("semibold") !== -1 || variant.indexOf("bold") !== -1;
        var color = "#dbdee1";
        if (props.color === "text-strong") color = "#f2f3f5";
        else if (props.color === "text-muted") color = "#b5bac1";
        else if (props.color === "text-danger") color = "#f23f43";
        var fontSize = 14;
        if (heading) fontSize = variant.indexOf("lg") !== -1 ? 20 : (variant.indexOf("sm") !== -1 ? 15 : 17);
        else if (variant.indexOf("text-sm") === 0) fontSize = 12;
        else if (variant.indexOf("text-xs") === 0) fontSize = 11;
        return h(RNText, {
            numberOfLines: props.numberOfLines,
            style: [{ color: color, fontSize: fontSize, fontWeight: semibold ? "700" : "400" }, style]
        }, props.children);
    }

    function ActionIcon(props) {
        if (IconButtonComp && props.iconId) {
            return h(IconButtonComp, {
                size: "sm",
                variant: "secondary",
                icon: props.iconId,
                onPress: props.onPress,
                disabled: !!props.disabled
            });
        }
        return h(Pressable, {
            onPress: props.onPress,
            disabled: !!props.disabled,
            style: {
                width: 30, height: 30, borderRadius: 15,
                alignItems: "center", justifyContent: "center",
                backgroundColor: "#2b2d31", marginLeft: 4,
                opacity: props.disabled ? 0.5 : 1
            }
        }, h(RNText, { style: { color: "#f2f3f5", fontSize: 16 } }, props.glyph));
    }

    function SwitchControl(props) {
        var disabled = !!props.disabled;
        if (FormSwitchComp) {
            return h(Pressable, {
                onPress: function () { if (!disabled) props.onChange(!props.value); },
                disabled: disabled,
                style: { marginLeft: 4, opacity: disabled ? 0.5 : 1 }
            }, h(View, { pointerEvents: "none" }, h(FormSwitchComp, { value: !!props.value })));
        }
        if (RN.Switch) {
            return h(RN.Switch, {
                value: !!props.value,
                disabled: disabled,
                onValueChange: props.onChange
            });
        }
        return h(Pressable, {
            onPress: function () { if (!disabled) props.onChange(!props.value); },
            style: {
                paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
                backgroundColor: props.value ? "#5865f2" : "#4e5058"
            }
        }, h(RNText, { style: { color: "#ffffff", fontSize: 12 } }, props.value ? "ON" : "OFF"));
    }

    function TagPills(tags) {
        if (!tags || !tags.length) return null;
        var pills = [];
        for (var i = 0; i < tags.length; i++) {
            if (typeof tags[i] !== "string" || !tags[i]) continue;
            pills.push(h(View, {
                key: tags[i],
                style: {
                    borderWidth: 1, borderColor: "#3f4147", borderRadius: 999,
                    paddingHorizontal: 10, paddingVertical: 4,
                    marginRight: 6, marginBottom: 6
                }
            }, h(Txt, { variant: "text-sm/medium", color: "text-muted" }, tags[i])));
        }
        if (!pills.length) return null;
        return h(View, { style: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 } }, pills);
    }

    function renderInput(props) {
        if (NativeTextInput) {
            var nativeProps = {
                label: props.label,
                value: props.value === undefined ? "" : String(props.value),
                onChange: props.onChange,
                size: "md"
            };
            if (props.description) nativeProps.description = props.description;
            if (props.placeholder) nativeProps.placeholder = props.placeholder;
            if (props.isClearable) nativeProps.isClearable = true;
            if (props.keyboardType) nativeProps.keyboardType = props.keyboardType;
            if (props.style) nativeProps.style = props.style;
            return h(NativeTextInput, nativeProps);
        }
        return h(RNTextInput, {
            value: props.value === undefined ? "" : String(props.value),
            onChangeText: props.onChange,
            placeholder: props.placeholder || "",
            placeholderTextColor: "#949ba4",
            keyboardType: props.keyboardType,
            style: [{
                paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8,
                borderWidth: 1, borderColor: "#3f4147", backgroundColor: "#1e1f22",
                color: "#f2f3f5", fontSize: 14
            }, props.style]
        });
    }

    function PluginCard(props) {
        var plugin = props.plugin;
        var disabled = plugin.status === "unported";
        var hasSettings = plugin.settings && plugin.settings.length > 0;
        var enabled = !!api.settings.plugins[plugin.id];
        var description = plugin.description || "";
        if (disabled) description = (description ? description + " " : "") + "Not ported yet.";

        var body = h(View, { style: { padding: 12 } },
            h(View, { style: { flexDirection: "row", alignItems: "center", marginBottom: 6 } },
                h(View, { style: { flex: 1, marginRight: 4 } },
                    h(Txt, { variant: "heading-md/semibold", color: "text-strong", numberOfLines: 2 }, plugin.name)
                ),
                hasSettings
                    ? h(ActionIcon, { iconId: gearIcon, glyph: "⚙", onPress: function () { props.onOpen(plugin, "settings"); } })
                    : h(ActionIcon, { iconId: infoIcon, glyph: "ⓘ", onPress: function () { props.onOpen(plugin, "info"); } }),
                h(SwitchControl, {
                    value: enabled,
                    disabled: disabled,
                    onChange: function (next) { props.onToggle(plugin, next); }
                })
            ),
            h(Txt, { variant: "text-sm/medium", color: "text-muted", numberOfLines: 3 }, description)
        );

        if (CardComp) {
            return h(View, { style: { width: "100%", marginBottom: 10 } }, h(CardComp, null, body));
        }
        return h(View, {
            style: {
                width: "100%", marginBottom: 10, backgroundColor: "#1e1f22",
                borderRadius: 10, borderWidth: 1, borderColor: "#2b2d31"
            }
        }, body);
    }

    function settingDefault(def) {
        if (def.defaultValue !== undefined) return def.defaultValue;
        if (def.type === "select" && def.options && def.options.length) return def.options[0].value;
        if (def.type === "boolean") return false;
        if (def.type === "number") return 0;
        return "";
    }

    function renderSettingControl(def, values, update) {
        var value = values[def.key];
        if (value === undefined) value = settingDefault(def);
        if (def.type === "boolean") {
            return h(SwitchControl, {
                value: !!value,
                onChange: function (next) { update(def.key, next); }
            });
        }
        if (def.type === "select") {
            var options = def.options || [];
            var chips = [];
            for (var i = 0; i < options.length; i++) {
                (function (option) {
                    var active = option.value === value;
                    chips.push(h(Pressable, {
                        key: String(option.value),
                        onPress: function () { update(def.key, option.value); },
                        style: {
                            paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999,
                            marginRight: 6, marginBottom: 6,
                            borderWidth: 1,
                            borderColor: active ? "#5865f2" : "#3f4147",
                            backgroundColor: active ? "#5865f2" : "transparent"
                        }
                    }, h(Txt, { variant: "text-sm/semibold", color: active ? undefined : "text-muted", style: active ? { color: "#ffffff" } : undefined }, option.label)));
                })(options[i]);
            }
            return h(View, { style: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 } }, chips);
        }
        return renderInput({
            value: value,
            placeholder: def.description || "",
            keyboardType: def.type === "number" ? "numeric" : undefined,
            onChange: function (next) {
                if (def.type === "number") {
                    var parsed = Number(next);
                    if (isNaN(parsed)) return;
                    update(def.key, parsed);
                } else {
                    update(def.key, next);
                }
            },
            style: { marginTop: 8 }
        });
    }

    function PluginDetailPage(props) {
        var plugin = props.plugin;
        var state = React.useState(0);
        var setState = state[1];
        var rerender = function () { setState(function (n) { return n + 1; }); };
        var values = api.settings.pluginSettings[plugin.id] || {};
        var defs = plugin.settings || [];
        var tags = plugin.tags || [];
        var author = plugin.category === "equicord" ? "Equicord" : "BetterChudcord";
        if (plugin.authors && plugin.authors.length) {
            var names = [];
            for (var a = 0; a < plugin.authors.length; a++) {
                var au = plugin.authors[a];
                if (typeof au === "string") names.push(au);
                else if (au && au.name) names.push(au.name);
            }
            if (names.length) author = names.join(", ");
        }

        var update = function (key, value) {
            values[key] = value;
            api.saveSettings();
            api.applyPlugin(plugin.id);
            rerender();
        };
        var reset = function () {
            for (var i = 0; i < defs.length; i++) {
                values[defs[i].key] = settingDefault(defs[i]);
            }
            api.saveSettings();
            api.applyPlugin(plugin.id);
            rerender();
        };

        var content = [];
        content.push(h(View, { key: "header", style: { marginBottom: 16 } },
            h(Txt, { variant: "heading-lg/semibold", color: "text-strong" }, plugin.name),
            h(Txt, { variant: "text-md/medium", style: { marginTop: 6 } }, plugin.description || ""),
            TagPills(tags),
            h(View, { style: { marginTop: 14 } },
                h(Txt, { variant: "heading-md/semibold", color: "text-strong", style: { marginBottom: 6 } }, "Authors"),
                h(View, { style: { flexDirection: "row", alignItems: "center" } },
                    h(View, {
                        style: {
                            width: 30, height: 30, borderRadius: 15, backgroundColor: "#5865f2",
                            alignItems: "center", justifyContent: "center", marginRight: 8
                        }
                    }, h(RNText, { style: { color: "#ffffff", fontSize: 14, fontWeight: "700" } }, String(author).charAt(0).toUpperCase())),
                    h(Txt, { variant: "text-md/medium" }, author)
                )
            )
        ));

        if (plugin.status === "unported") {
            content.push(h(Txt, {
                key: "unported",
                variant: "text-sm/semibold",
                color: "text-danger",
                style: { marginBottom: 12 }
            }, "Not ported yet — Equicord source patches require a mobile runtime port."));
        }

        if (defs.length) {
            var rows = [];
            for (var i = 0; i < defs.length; i++) {
                (function (def) {
                    var isSwitch = def.type === "boolean";
                    rows.push(h(View, {
                        key: def.key,
                        style: {
                            paddingVertical: 12,
                            borderBottomWidth: 1,
                            borderBottomColor: "#2b2d31"
                        }
                    },
                        h(View, { style: { flexDirection: "row", alignItems: "center" } },
                            h(View, { style: { flex: 1, paddingRight: 12 } },
                                h(Txt, { variant: "text-md/semibold", color: "text-strong" }, def.label || def.key),
                                def.description ? h(Txt, { variant: "text-sm/medium", color: "text-muted", style: { marginTop: 2 } }, def.description) : null
                            ),
                            isSwitch ? renderSettingControl(def, values, update) : null
                        ),
                        isSwitch ? null : renderSettingControl(def, values, update)
                    ));
                })(defs[i]);
            }

            content.push(h(Txt, { key: "settings-title", variant: "heading-md/semibold", color: "text-strong", style: { marginBottom: 8 } }, "Settings"));
            if (CardComp) {
                content.push(h(CardComp, { key: "settings-card" }, h(View, { style: { paddingHorizontal: 12 } }, rows)));
            } else {
                content.push(h(View, {
                    key: "settings-card",
                    style: { backgroundColor: "#1e1f22", borderRadius: 10, borderWidth: 1, borderColor: "#2b2d31", paddingHorizontal: 12 }
                }, rows));
            }
            if (ButtonComp) {
                content.push(h(View, { key: "reset", style: { marginTop: 16, flexDirection: "row" } },
                    h(ButtonComp, { text: "Reset", size: "sm", variant: "destructive", onPress: reset })
                ));
            } else {
                content.push(h(Pressable, {
                    key: "reset",
                    onPress: reset,
                    style: { alignSelf: "flex-start", marginTop: 16, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: "#da373c" }
                }, h(RNText, { style: { color: "#ffffff", fontWeight: "700" } }, "Reset")));
            }
        } else {
            content.push(h(Txt, { key: "info-title", variant: "heading-md/semibold", color: "text-strong", style: { marginBottom: 6 } }, "Info"));
            content.push(h(Txt, { key: "info-text", variant: "text-md/medium" }, "This plugin has no configurable settings."));
        }

        return h(ScrollView, { style: { flex: 1 }, contentContainerStyle: { padding: 16 } }, content);
    }

    function openPicker(key, title, options, current, onSelect) {
        if (showSimpleActionSheet) {
            try {
                showSimpleActionSheet({
                    key: key,
                    header: {
                        title: title,
                        onClose: function () { if (hideActionSheet) hideActionSheet(); }
                    },
                    options: options.map(function (option) {
                        return {
                            label: option.label,
                            onPress: function () {
                                if (hideActionSheet) hideActionSheet();
                                onSelect(option.value);
                            }
                        };
                    })
                });
                return;
            } catch (e) {
                warn("settings UI: action sheet failed", e);
            }
        }
        var index = 0;
        for (var i = 0; i < options.length; i++) {
            if (options[i].value === current) {
                index = i;
                break;
            }
        }
        onSelect(options[(index + 1) % options.length].value);
    }

    function Dropdown(props) {
        return h(Pressable, {
            onPress: props.onPress,
            style: [{
                flex: 1, height: 42, borderRadius: 8, borderWidth: 1,
                borderColor: "#3f4147", backgroundColor: "#1e1f22",
                paddingHorizontal: 12, flexDirection: "row",
                alignItems: "center", justifyContent: "space-between"
            }, props.style]
        },
            h(Txt, { variant: "text-md/medium", numberOfLines: 1, style: { flex: 1 } }, props.label),
            h(RNText, { style: { color: "#b5bac1", fontSize: 18, marginLeft: 6 } }, "⌄")
        );
    }

    function PluginsPage() {
        var searchHook = React.useState("");
        var search = searchHook[0];
        var setSearch = searchHook[1];
        var statusHook = React.useState("all");
        var statusFilter = statusHook[0];
        var setStatusFilter = statusHook[1];
        var tagHook = React.useState("all");
        var tagFilter = tagHook[0];
        var setTagFilter = tagHook[1];
        var rerenderHook = React.useState(0);
        var setRerender = rerenderHook[1];
        var rerender = function () { setRerender(function (n) { return n + 1; }); };

        var plugins = api.plugins || [];
        var tagSet = {};
        for (var i = 0; i < plugins.length; i++) {
            var pluginTags = plugins[i].tags || [];
            for (var t = 0; t < pluginTags.length; t++) {
                if (typeof pluginTags[t] === "string" && pluginTags[t]) tagSet[pluginTags[t]] = true;
            }
        }
        var tagNames = Object.keys(tagSet).sort();
        var tagOptions = [{ label: "Filter by Tags", value: "all" }];
        for (var ti = 0; ti < tagNames.length; ti++) {
            tagOptions.push({ label: tagNames[ti], value: tagNames[ti] });
        }
        var statusOptions = [
            { label: "Show All", value: "all" },
            { label: "Enabled", value: "enabled" },
            { label: "Disabled", value: "disabled" }
        ];

        var query = String(search || "").trim().toLowerCase();
        function matches(plugin) {
            var enabled = !!api.settings.plugins[plugin.id];
            if (statusFilter === "enabled" && !enabled) return false;
            if (statusFilter === "disabled" && enabled) return false;
            if (tagFilter !== "all") {
                var tags = plugin.tags || [];
                if (tags.indexOf(tagFilter) === -1) return false;
            }
            if (!query) return true;
            var haystack = [plugin.name || "", plugin.description || "", plugin.id || "", (plugin.tags || []).join(" ")].join(" ").toLowerCase();
            return haystack.indexOf(query) !== -1;
        }

        function openDetail(plugin) {
            var navigation = navRefModule.getRootNavigationRef();
            if (!navigation || typeof navigation.navigate !== "function") {
                warn("settings UI: root navigation is unavailable");
                return;
            }
            navigation.navigate("BETTERCHUDCORD_CUSTOM_PAGE", {
                title: plugin.name,
                render: function () {
                    return h(PluginDetailPage, { plugin: plugin });
                }
            });
        }

        var statusLabel = "Show All";
        for (var si = 0; si < statusOptions.length; si++) {
            if (statusOptions[si].value === statusFilter) statusLabel = statusOptions[si].label;
        }
        var tagLabel = "Filter by Tags";
        for (var tii = 0; tii < tagOptions.length; tii++) {
            if (tagOptions[tii].value === tagFilter) tagLabel = tagOptions[tii].label;
        }

        var searchInput = h(RNTextInput, {
            value: search,
            onChangeText: setSearch,
            placeholder: "Search for a plugin...",
            placeholderTextColor: "#949ba4",
            style: { color: "#f2f3f5", fontSize: 15, paddingVertical: 10 }
        });

        var filterSection = h(View, { key: "filters", style: { marginBottom: 16 } },
            h(Txt, { variant: "heading-md/semibold", color: "text-strong", style: { marginBottom: 8 } }, "Filters"),
            h(View, {
                style: {
                    borderWidth: 1, borderColor: "#3f4147", borderRadius: 8,
                    backgroundColor: "#1e1f22", paddingHorizontal: 12, marginBottom: 8
                }
            }, searchInput),
            h(View, { style: { flexDirection: "row", justifyContent: "space-between" } },
                h(View, { style: { flex: 1, marginRight: 4 } },
                    h(Dropdown, {
                        label: statusLabel,
                        onPress: function () {
                            openPicker("bc-status-filter", "Show plugins", statusOptions, statusFilter, setStatusFilter);
                        }
                    })
                ),
                h(View, { style: { flex: 1, marginLeft: 4 } },
                    h(Dropdown, {
                        label: tagLabel,
                        onPress: function () {
                            openPicker("bc-tag-filter", "Filter by Tags", tagOptions, tagFilter, setTagFilter);
                        }
                    })
                )
            ),
            h(Txt, { variant: "heading-md/semibold", color: "text-strong", style: { marginTop: 16, marginBottom: 8 } }, "Plugins")
        );

        var categories = [
            { id: "betterchudcord", title: "BetterChudcord" },
            { id: "equicord", title: "Equicord" }
        ];
        var listData = [];
        for (var c = 0; c < categories.length; c++) {
            (function (category) {
                var list = [];
                for (var j = 0; j < plugins.length; j++) {
                    var plugin = plugins[j];
                    if ((plugin.category || "betterchudcord") !== category.id) continue;
                    if (!matches(plugin)) continue;
                    list.push(plugin);
                }
                if (!list.length) return;
                list.sort(function (a, b) {
                    var sa = a.status === "ported" ? 0 : 1;
                    var sb = b.status === "ported" ? 0 : 1;
                    if (sa !== sb) return sa - sb;
                    return String(a.name).localeCompare(String(b.name));
                });
                listData.push({
                    type: "category",
                    key: "category:" + category.id,
                    title: category.title,
                    count: list.length
                });
                for (var k = 0; k < list.length; k++) {
                    listData.push({
                        type: "plugin",
                        key: "plugin:" + list[k].id,
                        plugin: list[k]
                    });
                }
            })(categories[c]);
        }

        function renderListItem(info) {
            var item = info.item;
            if (item.type === "category") {
                return h(View, { style: { paddingTop: 6, paddingBottom: 8 } },
                    h(Txt, { variant: "heading-md/semibold", color: "text-strong" }, item.title + " (" + item.count + ")")
                );
            }
            var plugin = item.plugin;
            return h(PluginCard, {
                plugin: plugin,
                onOpen: function (p) { openDetail(p); },
                onToggle: function (p, next) {
                    if (p.status === "unported") return;
                    api.settings.plugins[p.id] = next;
                    api.saveSettings();
                    api.applyPlugin(p.id);
                    rerender();
                }
            });
        }

        var emptyView = null;
        if (!listData.length) {
            emptyView = h(View, { style: { paddingVertical: 24, alignItems: "center" } },
                h(Txt, { variant: "text-md/medium", color: "text-muted" }, "No plugins found."));
        }

        if (NativeList) {
            var listProps = {
                data: listData,
                keyExtractor: function (item) { return item.key; },
                renderItem: renderListItem,
                ListHeaderComponent: filterSection,
                ListEmptyComponent: emptyView,
                initialNumToRender: 8,
                maxToRenderPerBatch: 8,
                windowSize: 6,
                removeClippedSubviews: true,
                style: { flex: 1 },
                contentContainerStyle: { padding: 16 }
            };
            if (FlashListComp) listProps.estimatedItemSize = 110;
            return h(NativeList, listProps);
        }

        var children = [filterSection];
        for (var d = 0; d < listData.length; d++) {
            children.push(renderListItem({ item: listData[d] }));
        }
        if (emptyView) children.push(emptyView);
        return h(ScrollView, { style: { flex: 1 }, contentContainerStyle: { padding: 16 } }, children);
    }

    function SettingsPage() {
        var state = React.useState(0);
        var setState = state[1];
        var rerender = function () { setState(function (n) { return n + 1; }); };

        function settingsRow(label, note, value, onChange) {
            return h(Pressable, {
                onPress: function () { onChange(!value); },
                style: {
                    flexDirection: "row", alignItems: "center",
                    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#2b2d31"
                }
            },
                h(View, { style: { flex: 1, paddingRight: 12 } },
                    h(Txt, { variant: "text-md/semibold", color: "text-strong" }, label),
                    note ? h(Txt, { variant: "text-sm/medium", color: "text-muted", style: { marginTop: 2 } }, note) : null
                ),
                h(SwitchControl, { value: value, onChange: onChange })
            );
        }

        var rows = [
            settingsRow("No Track", "Block Sentry, AppsFlyer and analytics tracking.", !!api.settings.noTrack, function (next) {
                api.settings.noTrack = next; api.saveSettings(); api.applySetting("noTrack"); rerender();
            }),
            settingsRow("Developer Settings", "Expose Discord developer experiment settings.", !!api.settings.developerSettings, function (next) {
                api.settings.developerSettings = next; api.saveSettings(); api.applySetting("developerSettings"); rerender();
            }),
            settingsRow("Silent Typing", "Do not send typing indicators.", !!api.settings.silentTyping, function (next) {
                api.settings.silentTyping = next; api.saveSettings(); api.applySetting("silentTyping"); rerender();
            }),
            settingsRow("AMOLED Theme", "Experimental pure-black theme. Reload if colors do not update.", !!api.settings.amoled, function (next) {
                api.settings.amoled = next; api.saveSettings(); api.applySetting("amoled"); rerender();
            })
        ];

        var speedOptions = [0.5, 1, 1.5, 2];
        var speedButtons = [];
        for (var i = 0; i < speedOptions.length; i++) {
            (function (speed) {
                var active = Math.abs(Number(api.settings.animationSpeed) - speed) < 0.01;
                speedButtons.push(h(Pressable, {
                    key: String(speed),
                    onPress: function () { api.settings.animationSpeed = speed; api.saveSettings(); rerender(); },
                    style: {
                        paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999,
                        marginRight: 6, borderWidth: 1,
                        borderColor: active ? "#5865f2" : "#3f4147",
                        backgroundColor: active ? "#5865f2" : "transparent"
                    }
                }, h(Txt, { variant: "text-sm/semibold", style: active ? { color: "#ffffff" } : undefined }, String(speed) + "x")));
            })(speedOptions[i]);
        }

        var speedCard = h(View, { style: { paddingHorizontal: 12, paddingVertical: 12 } },
            h(Txt, { variant: "text-md/semibold", color: "text-strong" }, "Animation Speed"),
            h(Txt, { variant: "text-sm/medium", color: "text-muted", style: { marginTop: 2, marginBottom: 8 } }, "Scales Android animations inside Discord. Applied within a few seconds."),
            h(View, { style: { flexDirection: "row", alignItems: "center" } }, speedButtons)
        );

        var content = [
            h(Txt, { key: "title", variant: "heading-lg/semibold", color: "text-strong", style: { marginBottom: 12 } }, "Settings"),
            CardComp
                ? h(CardComp, { key: "general" }, h(View, { style: { paddingHorizontal: 12 } }, rows))
                : h(View, { key: "general", style: { backgroundColor: "#1e1f22", borderRadius: 10, borderWidth: 1, borderColor: "#2b2d31", paddingHorizontal: 12 } }, rows),
            h(Txt, { key: "anim-title", variant: "heading-md/semibold", color: "text-strong", style: { marginTop: 16, marginBottom: 8 } }, "Animation"),
            CardComp
                ? h(CardComp, { key: "animation" }, speedCard)
                : h(View, { key: "animation", style: { backgroundColor: "#1e1f22", borderRadius: 10, borderWidth: 1, borderColor: "#2b2d31" } }, speedCard),
            h(Txt, { key: "footer", variant: "text-sm/medium", color: "text-muted", style: { marginTop: 12 } }, "BetterChudcord " + api.version)
        ];

        return h(ScrollView, { style: { flex: 1 }, contentContainerStyle: { padding: 16 } }, content);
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
            render: function () { return h(component, null); }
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
            IconComponent: function () { return gearIcon ? h(Image, { source: gearIcon, style: { width: 20, height: 20 } }) : null; },
            onPress: function () { openPage("Settings", SettingsPage); },
            withArrow: true
        },
        BETTERCHUDCORD_PLUGINS: {
            type: "pressable",
            useTitle: function () { return "Plugins"; },
            title: function () { return "Plugins"; },
            IconComponent: function () { return infoIcon ? h(Image, { source: infoIcon, style: { width: 20, height: 20 } }) : null; },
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
            set: function (value) { current = value; }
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
    log("settings UI patched (Equicord cards + native components)");
    return true;
}
