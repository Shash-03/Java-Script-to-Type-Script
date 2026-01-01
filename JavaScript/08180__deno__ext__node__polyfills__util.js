"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDeepStrictEqual = exports.getSystemErrorName = exports.getSystemErrorMessage = exports.TextEncoder = exports.TextDecoder = exports.isArray = exports.types = exports.styleText = exports.stripVTControlCharacters = exports.promisify = exports.parseArgs = exports.inspect = exports.formatWithOptions = exports.format = exports.debug = exports.debuglog = exports.callbackify = void 0;
exports._extend = _extend;
exports.inherits = inherits;
exports.toUSVString = toUSVString;
exports.log = log;
exports.deprecate = deprecate;
exports.aborted = aborted;
exports.getCallSites = getCallSites;
const mod_js_1 = require("ext:core/mod.js");
const ops_1 = require("ext:core/ops");
const { ArrayIsArray, ArrayPrototypeJoin, ArrayPrototypeMap, Date, DatePrototypeGetDate, DatePrototypeGetHours, DatePrototypeGetMinutes, DatePrototypeGetMonth, DatePrototypeGetSeconds, ErrorCaptureStackTrace, NumberPrototypeToString, ObjectDefineProperty, ObjectKeys, ObjectSetPrototypeOf, ReflectApply, ReflectConstruct, SafeSet, SetPrototypeAdd, SetPrototypeHas, StringPrototypeIsWellFormed, StringPrototypePadStart, StringPrototypeToWellFormed, PromiseResolve, PromiseWithResolvers, } = mod_js_1.primordials;
const util_mjs_1 = require("ext:deno_node/internal/util.mjs");
Object.defineProperty(exports, "promisify", { enumerable: true, get: function () { return util_mjs_1.promisify; } });
const _util_callbackify_js_1 = require("ext:deno_node/_util/_util_callbackify.js");
Object.defineProperty(exports, "callbackify", { enumerable: true, get: function () { return _util_callbackify_js_1.callbackify; } });
const debuglog_ts_1 = require("ext:deno_node/internal/util/debuglog.ts");
Object.defineProperty(exports, "debuglog", { enumerable: true, get: function () { return debuglog_ts_1.debuglog; } });
Object.defineProperty(exports, "debug", { enumerable: true, get: function () { return debuglog_ts_1.debuglog; } });
const inspect_mjs_1 = require("ext:deno_node/internal/util/inspect.mjs");
Object.defineProperty(exports, "format", { enumerable: true, get: function () { return inspect_mjs_1.format; } });
Object.defineProperty(exports, "formatWithOptions", { enumerable: true, get: function () { return inspect_mjs_1.formatWithOptions; } });
Object.defineProperty(exports, "inspect", { enumerable: true, get: function () { return inspect_mjs_1.inspect; } });
Object.defineProperty(exports, "stripVTControlCharacters", { enumerable: true, get: function () { return inspect_mjs_1.stripVTControlCharacters; } });
Object.defineProperty(exports, "styleText", { enumerable: true, get: function () { return inspect_mjs_1.styleText; } });
const error_codes_ts_1 = require("ext:deno_node/internal/error_codes.ts");
const types_1 = __importDefault(require("node:util/types"));
exports.types = types_1.default;
const comparisons_ts_1 = require("ext:deno_node/internal/util/comparisons.ts");
Object.defineProperty(exports, "isDeepStrictEqual", { enumerable: true, get: function () { return comparisons_ts_1.isDeepStrictEqual; } });
const node_process_1 = __importDefault(require("node:process"));
const validators_mjs_1 = require("ext:deno_node/internal/validators.mjs");
const parse_args_js_1 = require("ext:deno_node/internal/util/parse_args/parse_args.js");
Object.defineProperty(exports, "parseArgs", { enumerable: true, get: function () { return parse_args_js_1.parseArgs; } });
const abortSignal = __importStar(require("ext:deno_web/03_abort_signal.js"));
const errors_ts_1 = require("ext:deno_node/internal/errors.ts");
/** @deprecated - use `Array.isArray()` instead. */
exports.isArray = ArrayIsArray;
/** @deprecated Use Object.assign() instead. */
function _extend(target, source) {
    // Don't do anything if source isn't an object
    if (source === null || typeof source !== "object")
        return target;
    const keys = ObjectKeys(source);
    let i = keys.length;
    while (i--) {
        target[keys[i]] = source[keys[i]];
    }
    return target;
}
/**
 * https://nodejs.org/api/util.html#util_util_inherits_constructor_superconstructor
 * @param ctor Constructor function which needs to inherit the prototype.
 * @param superCtor Constructor function to inherit prototype from.
 */
function inherits(ctor, superCtor) {
    if (ctor === undefined || ctor === null) {
        throw new error_codes_ts_1.codes.ERR_INVALID_ARG_TYPE("ctor", "Function", ctor);
    }
    if (superCtor === undefined || superCtor === null) {
        throw new error_codes_ts_1.codes.ERR_INVALID_ARG_TYPE("superCtor", "Function", superCtor);
    }
    if (superCtor.prototype === undefined) {
        throw new error_codes_ts_1.codes.ERR_INVALID_ARG_TYPE("superCtor.prototype", "Object", superCtor.prototype);
    }
    ObjectDefineProperty(ctor, "super_", {
        __proto__: null,
        value: superCtor,
        writable: true,
        configurable: true,
    });
    ObjectSetPrototypeOf(ctor.prototype, superCtor.prototype);
}
const _utils_ts_1 = require("ext:deno_node/_utils.ts");
Object.defineProperty(exports, "getSystemErrorMessage", { enumerable: true, get: function () { return _utils_ts_1.getSystemErrorMessage; } });
Object.defineProperty(exports, "getSystemErrorName", { enumerable: true, get: function () { return _utils_ts_1.getSystemErrorName; } });
exports.TextDecoder = _utils_ts_1._TextDecoder;
exports.TextEncoder = _utils_ts_1._TextEncoder;
function toUSVString(str) {
    if (StringPrototypeIsWellFormed(str)) {
        return str;
    }
    return StringPrototypeToWellFormed(str);
}
function pad(n) {
    return StringPrototypePadStart(NumberPrototypeToString(n), 2, "0");
}
const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
];
/**
 * @returns 26 Feb 16:19:34
 */
function timestamp() {
    const d = new Date();
    const t = ArrayPrototypeJoin([
        pad(DatePrototypeGetHours(d)),
        pad(DatePrototypeGetMinutes(d)),
        pad(DatePrototypeGetSeconds(d)),
    ], ":");
    return `${DatePrototypeGetDate(d)} ${months[DatePrototypeGetMonth(d)]} ${t}`;
}
/**
 * Log is just a thin wrapper to console.log that prepends a timestamp
 * @deprecated
 */
// deno-lint-ignore no-explicit-any
function log(...args) {
    // deno-lint-ignore no-console
    console.log("%s - %s", timestamp(), ReflectApply(inspect_mjs_1.format, undefined, args));
}
// Keep a list of deprecation codes that have been warned on so we only warn on
// each one once.
const codesWarned = new SafeSet();
// Mark that a method should not be used.
// Returns a modified function which warns once by default.
// If --no-deprecation is set, then it is a no-op.
// deno-lint-ignore no-explicit-any
function deprecate(fn, msg, code) {
    if (node_process_1.default.noDeprecation === true) {
        return fn;
    }
    if (code !== undefined) {
        (0, validators_mjs_1.validateString)(code, "code");
    }
    let warned = false;
    // deno-lint-ignore no-explicit-any
    function deprecated(...args) {
        if (!warned && !(0, ops_1.op_node_call_is_from_dependency)()) {
            warned = true;
            if (code !== undefined) {
                if (!SetPrototypeHas(codesWarned, code)) {
                    node_process_1.default.emitWarning(msg, "DeprecationWarning", code, deprecated);
                    SetPrototypeAdd(codesWarned, code);
                }
            }
            else {
                // deno-lint-ignore no-explicit-any
                node_process_1.default.emitWarning(msg, "DeprecationWarning", deprecated);
            }
        }
        if (new.target) {
            return ReflectConstruct(fn, args, new.target);
        }
        return ReflectApply(fn, this, args);
    }
    // The wrapper will keep the same prototype as fn to maintain prototype chain
    ObjectSetPrototypeOf(deprecated, fn);
    if (fn.prototype) {
        // Setting this (rather than using Object.setPrototype, as above) ensures
        // that calling the unwrapped constructor gives an instanceof the wrapped
        // constructor.
        deprecated.prototype = fn.prototype;
    }
    return deprecated;
}
// deno-lint-ignore require-await
async function aborted(signal, 
// deno-lint-ignore no-explicit-any
_resource) {
    if (signal === undefined) {
        throw new errors_ts_1.ERR_INVALID_ARG_TYPE("signal", "AbortSignal", signal);
    }
    (0, validators_mjs_1.validateAbortSignal)(signal, "signal");
    if (signal.aborted) {
        return PromiseResolve();
    }
    const abortPromise = PromiseWithResolvers();
    signal[abortSignal.add](abortPromise.resolve);
    return abortPromise.promise;
}
function prepareStackTrace(_error, stackTraces) {
    return ArrayPrototypeMap(stackTraces, (stack) => {
        return ({
            functionName: stack.getFunctionName() ?? "",
            // TODO(kt3k): This needs to be script's id
            scriptId: "0",
            scriptName: stack.getFileName(),
            lineNumber: stack.getLineNumber(),
            column: stack.getColumnNumber(),
            columnNumber: stack.getColumnNumber(),
        });
    });
}
const kDefaultMaxCallStackSizeToCapture = 200;
// deno-lint-ignore-start
/**
 * Returns the call sites of the current call stack
 * @param frameCount The limit of the number of frames to return
 * @param _options The options
 * @returns The call sites
 */
function getCallSites(frameCount = 10, options = { __proto__: null }) {
    (0, validators_mjs_1.validateNumber)(frameCount, "frameCount", 0, kDefaultMaxCallStackSizeToCapture);
    if (options) {
        (0, validators_mjs_1.validateObject)(options, "options");
    }
    const target = {};
    // deno-lint-ignore prefer-primordials
    const original = Error.prepareStackTrace;
    // deno-lint-ignore prefer-primordials
    const limitOriginal = Error.stackTraceLimit;
    // deno-lint-ignore prefer-primordials
    Error.stackTraceLimit = frameCount;
    // deno-lint-ignore prefer-primordials
    Error.prepareStackTrace = prepareStackTrace;
    ErrorCaptureStackTrace(target, getCallSites);
    const capturedTraces = target.stack;
    // deno-lint-ignore prefer-primordials
    Error.prepareStackTrace = original;
    // deno-lint-ignore prefer-primordials
    Error.stackTraceLimit = limitOriginal;
    return capturedTraces;
}
exports.default = {
    format: inspect_mjs_1.format,
    formatWithOptions: inspect_mjs_1.formatWithOptions,
    inspect: inspect_mjs_1.inspect,
    _extend,
    getCallSites,
    getSystemErrorName: _utils_ts_1.getSystemErrorName,
    getSystemErrorMessage: _utils_ts_1.getSystemErrorMessage,
    aborted,
    deprecate,
    callbackify: _util_callbackify_js_1.callbackify,
    parseArgs: parse_args_js_1.parseArgs,
    promisify: util_mjs_1.promisify,
    inherits,
    types: types_1.default,
    stripVTControlCharacters: inspect_mjs_1.stripVTControlCharacters,
    TextDecoder: exports.TextDecoder,
    TextEncoder: exports.TextEncoder,
    toUSVString,
    log,
    debuglog: debuglog_ts_1.debuglog,
    debug: debuglog_ts_1.debuglog,
    isDeepStrictEqual: comparisons_ts_1.isDeepStrictEqual,
    isArray: exports.isArray,
    styleText: inspect_mjs_1.styleText,
};
