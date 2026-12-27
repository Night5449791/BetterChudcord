function copyProps(source, target) {
    try {
        var keys = Object.keys(source);
        for (var i = 0; i < keys.length; i++) {
            try {
                target[keys[i]] = source[keys[i]];
            } catch (e) {}
        }
    } catch (e) {}
}

export function before(name, parent, callback) {
    if (!parent) return function () {};
    var original = parent[name];
    if (typeof original !== "function") return function () {};

    var wrapper = function () {
        var args = Array.prototype.slice.call(arguments);
        var replacement = callback(args, wrapper);
        if (replacement && typeof replacement === "object" && replacement.length !== undefined) {
            args = replacement;
        }
        return original.apply(this, args);
    };
    copyProps(original, wrapper);
    try {
        parent[name] = wrapper;
    } catch (e) {
        return function () {};
    }
    return function () {
        try {
            if (parent[name] === wrapper) parent[name] = original;
        } catch (e) {}
    };
}

export function after(name, parent, callback) {
    if (!parent) return function () {};
    var original = parent[name];
    if (typeof original !== "function") return function () {};

    var wrapper = function () {
        var args = Array.prototype.slice.call(arguments);
        var result = original.apply(this, args);
        var replacement = callback(args, result);
        return replacement === undefined ? result : replacement;
    };
    copyProps(original, wrapper);
    try {
        parent[name] = wrapper;
    } catch (e) {
        return function () {};
    }
    return function () {
        try {
            if (parent[name] === wrapper) parent[name] = original;
        } catch (e) {}
    };
}

export function instead(name, parent, callback) {
    if (!parent) return function () {};
    var original = parent[name];
    if (typeof original !== "function") return function () {};

    var wrapper = function () {
        var self = this;
        var args = Array.prototype.slice.call(arguments);
        var originalFn = function () {
            var callArgs = arguments.length ? Array.prototype.slice.call(arguments) : args;
            return original.apply(self, callArgs);
        };
        return callback(args, originalFn);
    };
    copyProps(original, wrapper);
    try {
        parent[name] = wrapper;
    } catch (e) {
        return function () {};
    }
    return function () {
        try {
            if (parent[name] === wrapper) parent[name] = original;
        } catch (e) {}
    };
}
