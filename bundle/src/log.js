export function log() {
    var args = Array.prototype.slice.call(arguments);
    args.unshift("[BetterChudcord]");
    try {
        if (typeof console !== "undefined" && console.log) console.log.apply(console, args);
    } catch (e) {}
}

export function warn() {
    var args = Array.prototype.slice.call(arguments);
    args.unshift("[BetterChudcord]");
    try {
        if (typeof console !== "undefined" && console.warn) console.warn.apply(console, args);
        else if (typeof console !== "undefined" && console.log) console.log.apply(console, args);
    } catch (e) {}
}
