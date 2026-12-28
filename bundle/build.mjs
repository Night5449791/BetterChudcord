import { build } from "esbuild";
import { execFileSync } from "child_process";
import { mkdirSync, readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const outJs = path.join(__dirname, "dist", "betterchudcord.js");
const outBundle = path.join(repoRoot, "android", "app", "src", "main", "assets", "betterchudcord.bundle");

mkdirSync(path.dirname(outJs), { recursive: true });
mkdirSync(path.dirname(outBundle), { recursive: true });

await build({
    entryPoints: [path.join(__dirname, "src", "entry.js")],
    bundle: true,
    outfile: outJs,
    format: "iife",
    platform: "neutral",
    target: "es2015",
    supported: {
        "const-and-let": false
    },
    legalComments: "none",
    footer: {
        js: "//# sourceURL=betterchudcord"
    }
});

const bins = {
    win32: "win64-bin/hermesc.exe",
    darwin: "osx-bin/hermesc",
    linux: "linux64-bin/hermesc"
};
if (!(process.platform in bins)) {
    throw new Error("Unsupported platform: " + process.platform);
}

const hermesc = path.join(__dirname, "node_modules", "hermes-compiler", "hermesc", bins[process.platform]);
const source = readFileSync(outJs);
execFileSync(
    hermesc,
    [
        "-finline",
        "-strict",
        "-O",
        "-g1",
        "-reuse-prop-cache",
        "-optimized-eval",
        "-emit-binary",
        "-Wno-undefined-variable",
        "-out",
        outBundle
    ],
    {
        input: source,
        stdio: ["pipe", "inherit", "inherit"]
    }
);

console.log("Built " + outBundle);
