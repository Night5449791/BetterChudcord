use std::env;
use std::fs;
use std::path::Path;

fn main() {
    let root = env::var("CARGO_MANIFEST_DIR").unwrap();
    let plugins = Path::new(&root).join("../android/app/src/main/assets/phoenix-plugins");
    println!("cargo:rerun-if-changed={}", plugins.display());

    let mut files = Vec::new();
    if let Ok(entries) = fs::read_dir(&plugins) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().and_then(|ext| ext.to_str()) == Some("js") {
                println!("cargo:rerun-if-changed={}", path.display());
                files.push(path);
            }
        }
    }
    files.sort();

    let mut out = String::from("pub static BUILTIN_PLUGINS: &[(&str, &str)] = &[\n");
    for path in files {
        let name = path.file_name().unwrap().to_string_lossy().into_owned();
        let absolute = fs::canonicalize(&path).unwrap();
        out.push_str(&format!(
            "    ({name:?}, include_str!({:?})),\n",
            absolute.to_string_lossy()
        ));
    }
    out.push_str("];\n");

    let out_dir = env::var("OUT_DIR").unwrap();
    fs::write(Path::new(&out_dir).join("builtin_plugins.rs"), out).unwrap();
}
