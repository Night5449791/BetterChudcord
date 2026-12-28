fn main() {
    let dir = std::env::args()
        .nth(1)
        .unwrap_or_else(|| "/tmp/opencode/bc-phoenix-sim".to_owned());
    betterchudcord::simulate(&dir);
}
