"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enableDeprecationWarnings = void 0;
exports.setEnableDeprecationWarnings = setEnableDeprecationWarnings;
exports.createDeprecation = createDeprecation;
exports.deprecate = deprecate;
const ts_js_1 = require("./_namespaces/ts.js");
exports.enableDeprecationWarnings = true;
function setEnableDeprecationWarnings(value) {
    exports.enableDeprecationWarnings = value;
}
let typeScriptVersion;
function getTypeScriptVersion() {
    return typeScriptVersion ?? (typeScriptVersion = new ts_js_1.Version(ts_js_1.version));
}
function formatDeprecationMessage(name, error, errorAfter, since, message) {
    let deprecationMessage = error ? "DeprecationError: " : "DeprecationWarning: ";
    deprecationMessage += `'${name}' `;
    deprecationMessage += since ? `has been deprecated since v${since}` : "is deprecated";
    deprecationMessage += error ? " and can no longer be used." : errorAfter ? ` and will no longer be usable after v${errorAfter}.` : ".";
    deprecationMessage += message ? ` ${(0, ts_js_1.formatStringFromArgs)(message, [name])}` : "";
    return deprecationMessage;
}
function createErrorDeprecation(name, errorAfter, since, message) {
    const deprecationMessage = formatDeprecationMessage(name, /*error*/ true, errorAfter, since, message);
    return () => {
        throw new TypeError(deprecationMessage);
    };
}
function createWarningDeprecation(name, errorAfter, since, message) {
    let hasWrittenDeprecation = false;
    return () => {
        if (exports.enableDeprecationWarnings && !hasWrittenDeprecation) {
            ts_js_1.Debug.log.warn(formatDeprecationMessage(name, /*error*/ false, errorAfter, since, message));
            hasWrittenDeprecation = true;
        }
    };
}
function createDeprecation(name, options = {}) {
    const version = typeof options.typeScriptVersion === "string" ? new ts_js_1.Version(options.typeScriptVersion) : options.typeScriptVersion ?? getTypeScriptVersion();
    const errorAfter = typeof options.errorAfter === "string" ? new ts_js_1.Version(options.errorAfter) : options.errorAfter;
    const warnAfter = typeof options.warnAfter === "string" ? new ts_js_1.Version(options.warnAfter) : options.warnAfter;
    const since = typeof options.since === "string" ? new ts_js_1.Version(options.since) : options.since ?? warnAfter;
    const error = options.error || errorAfter && version.compareTo(errorAfter) >= 0;
    const warn = !warnAfter || version.compareTo(warnAfter) >= 0;
    return error ? createErrorDeprecation(name, errorAfter, since, options.message) :
        warn ? createWarningDeprecation(name, errorAfter, since, options.message) :
            ts_js_1.noop;
}
function wrapFunction(deprecation, func) {
    return function () {
        deprecation();
        // eslint-disable-next-line prefer-rest-params
        return func.apply(this, arguments);
    };
}
function deprecate(func, options) {
    const deprecation = createDeprecation(options?.name ?? ts_js_1.Debug.getFunctionName(func), options);
    return wrapFunction(deprecation, func);
}
