use std::fs;

#[test]
fn js_plugin_runs_and_persists_storage_and_settings() {
    let base = std::env::temp_dir().join(format!("bc-phoenix-test-{}", std::process::id()));
    let _ = fs::remove_dir_all(&base);
    let betterchudcord = base.join("betterchudcord");
    let plugins = betterchudcord.join("phoenix-plugins");
    fs::create_dir_all(&plugins).unwrap();
    fs::write(
        betterchudcord.join("equicord-settings.json"),
        r#"{"plugins":{"SilentTyping":{"enabled":true},"TestPlugin":{"enabled":true}}}"#,
    )
    .unwrap();

    let code = r#"// @name TestPlugin
// @description Test plugin
// @author tester
// @enabled true
betterchudcord.storage.set("counter", 42);
betterchudcord.settings.set("hello", "world");
if (typeof equicord !== "object") throw new Error("equicord missing");
if (betterchudcord.apiVersion !== 1) throw new Error("bad api version");
equicord.definePlugin({
  name: "TestPlugin",
  description: "Test plugin",
  authors: [{ name: "tester" }],
  start() {
    equicord.storage.set("started", true);
    betterchudcord.native.setSilentTyping(true);
  },
});
"#;
    fs::write(plugins.join("TestPlugin.js"), code).unwrap();

    betterchudcord::simulate(base.to_str().unwrap());

    let storage = fs::read_to_string(betterchudcord.join("phoenix-plugin-data/TestPlugin.json"))
        .expect("plugin storage should be written");
    assert!(storage.contains("\"started\":true"), "storage was {storage}");
    let settings = fs::read_to_string(betterchudcord.join("equicord-settings.json")).unwrap();
    assert!(settings.contains("\"hello\""), "settings were {settings}");
    let _ = fs::remove_dir_all(&base);
}
