"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
// Copyright Joyent, Inc. and Node.js contributors. All rights reserved. MIT license.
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeAllListeners = exports.removeListener = exports.allowedNodeEnvironmentFlags = exports.execPath = exports.setuid = exports.setgid = exports.seteuid = exports.setegid = exports.getuid = exports.getgid = exports.geteuid = exports.getegid = exports.abort = exports.umask = exports.exit = exports.execArgv = exports.argv = exports.stdout = exports.stdin = exports.stderr = exports.ppid = exports.pid = exports.platform = exports.arch = exports.argv0 = exports.versions = exports.version = exports.getBuiltinModule = exports.env = exports.cwd = exports.chdir = exports.nextTick = void 0;
exports.cpuUsage = cpuUsage;
exports.emitWarning = emitWarning;
exports.hrtime = hrtime;
exports.memoryUsage = memoryUsage;
exports.dlopen = dlopen;
exports.kill = kill;
exports.loadEnvFile = loadEnvFile;
// TODO(petamoriken): enable prefer-primordials for node polyfills
// deno-lint-ignore-file prefer-primordials
const mod_js_1 = require("ext:core/mod.js");
const debuglog_ts_1 = require("ext:deno_node/internal/util/debuglog.ts");
const inspect_mjs_1 = require("ext:deno_node/internal/util/inspect.mjs");
const ops_1 = require("ext:core/ops");
const _utils_ts_1 = require("ext:deno_node/_utils.ts");
const node_events_1 = require("node:events");
const node_module_1 = __importStar(require("node:module"));
Object.defineProperty(exports, "getBuiltinModule", { enumerable: true, get: function () { return node_module_1.getBuiltinModule; } });
const report_ts_1 = require("ext:deno_node/internal/process/report.ts");
const warning_ts_1 = require("ext:deno_node/internal/process/warning.ts");
const validators_mjs_1 = require("ext:deno_node/internal/validators.mjs");
const errors_ts_1 = require("ext:deno_node/internal/errors.ts");
const options_ts_1 = require("ext:deno_node/internal/options.ts");
const asserts_ts_1 = require("ext:deno_node/_util/asserts.ts");
const node_path_1 = require("node:path");
const _00_infra_js_1 = require("ext:deno_web/00_infra.js");
const process_ts_1 = require("ext:deno_node/_process/process.ts");
Object.defineProperty(exports, "chdir", { enumerable: true, get: function () { return process_ts_1.chdir; } });
Object.defineProperty(exports, "cwd", { enumerable: true, get: function () { return process_ts_1.cwd; } });
Object.defineProperty(exports, "env", { enumerable: true, get: function () { return process_ts_1.env; } });
Object.defineProperty(exports, "nextTick", { enumerable: true, get: function () { return process_ts_1.nextTick; } });
Object.defineProperty(exports, "version", { enumerable: true, get: function () { return process_ts_1.version; } });
Object.defineProperty(exports, "versions", { enumerable: true, get: function () { return process_ts_1.versions; } });
const exiting_ts_1 = require("ext:deno_node/_process/exiting.ts");
const streams_mjs_1 = require("ext:deno_node/_process/streams.mjs");
const _next_tick_ts_1 = require("ext:deno_node/_next_tick.ts");
const timers_mjs_1 = require("ext:deno_node/internal/timers.mjs");
const os_ts_1 = require("ext:deno_node/_util/os.ts");
const io = __importStar(require("ext:deno_io/12_io.js"));
const denoOs = __importStar(require("ext:deno_os/30_os.js"));
exports.argv0 = "";
exports.arch = "";
exports.platform = os_ts_1.isWindows ? "win32" : ""; // initialized during bootstrap
exports.pid = 0;
exports.ppid = 0;
let stdin, stdout, stderr;
const mod_ts_1 = require("ext:deno_node/internal_binding/mod.ts");
const constants = __importStar(require("ext:deno_node/internal_binding/constants.ts"));
const uv = __importStar(require("ext:deno_node/internal_binding/uv.ts"));
const per_thread_mjs_1 = require("ext:deno_node/internal/process/per_thread.mjs");
const { NumberMAX_SAFE_INTEGER } = mod_js_1.primordials;
const notImplementedEvents = [
    "multipleResolves",
];
exports.argv = ["", ""];
// In Node, `process.exitCode` is initially `undefined` until set.
// And retains any value as long as it's nullish or number-ish.
let ProcessExitCode;
exports.execArgv = [];
/** https://nodejs.org/api/process.html#process_process_exit_code */
const exit = (code) => {
    if (code || code === 0) {
        process.exitCode = code;
    }
    else if (Number.isNaN(code)) {
        process.exitCode = 1;
    }
    ProcessExitCode = denoOs.getExitCode();
    if (!process._exiting) {
        process._exiting = true;
        // FIXME(bartlomieju): this is wrong, we won't be using syscall to exit
        // and thus the `unload` event will not be emitted to properly trigger "emit"
        // event on `process`.
        process.emit("exit", ProcessExitCode);
    }
    // Any valid thing `process.exitCode` set is already held in Deno.exitCode.
    // At this point, we don't have to pass around Node's raw/string exit value.
    process.reallyExit(ProcessExitCode);
};
exports.exit = exit;
/** https://nodejs.org/api/process.html#processumaskmask */
const umask = () => {
    // Always return the system default umask value.
    // We don't use Deno.umask here because it has a race
    // condition bug.
    // See https://github.com/denoland/deno_std/issues/1893#issuecomment-1032897779
    return 0o22;
};
exports.umask = umask;
const abort = () => {
    (0, ops_1.op_process_abort)();
};
exports.abort = abort;
function addReadOnlyProcessAlias(name, option, enumerable = true) {
    const value = (0, options_ts_1.getOptionValue)(option);
    if (value) {
        Object.defineProperty(process, name, {
            writable: false,
            configurable: true,
            enumerable,
            value,
        });
    }
}
// Ensure that a previously passed in value is valid. Currently, the native
// implementation always returns numbers <= Number.MAX_SAFE_INTEGER.
function previousCpuUsageValueIsValid(num) {
    return typeof num === "number" && num >= 0 && num <= NumberMAX_SAFE_INTEGER;
}
function cpuUsage(previousValue) {
    const cpuValues = Deno.cpuUsage(previousValue);
    if (previousValue) {
        if (!previousCpuUsageValueIsValid(previousValue.user)) {
            (0, validators_mjs_1.validateObject)(previousValue, "prevValue");
            (0, validators_mjs_1.validateNumber)(previousValue.user, "prevValue.user");
            throw new errors_ts_1.ERR_INVALID_ARG_VALUE_RANGE("prevValue.user", previousValue.user);
        }
        if (!previousCpuUsageValueIsValid(previousValue.system)) {
            (0, validators_mjs_1.validateNumber)(previousValue.system, "prevValue.system");
            throw new errors_ts_1.ERR_INVALID_ARG_VALUE_RANGE("prevValue.system", previousValue.system);
        }
        return {
            user: cpuValues.user - previousValue.user,
            system: cpuValues.system - previousValue.system,
        };
    }
    return cpuValues;
}
function createWarningObject(warning, type, code, 
// deno-lint-ignore ban-types
ctor, detail) {
    (0, asserts_ts_1.assert)(typeof warning === "string");
    // deno-lint-ignore no-explicit-any
    const warningErr = new Error(warning);
    warningErr.name = String(type || "Warning");
    if (code !== undefined) {
        warningErr.code = code;
    }
    if (detail !== undefined) {
        warningErr.detail = detail;
    }
    // @ts-ignore this function is not available in lib.dom.d.ts
    Error.captureStackTrace(warningErr, ctor || process.emitWarning);
    return warningErr;
}
function doEmitWarning(warning) {
    process.emit("warning", warning);
}
/** https://nodejs.org/api/process.html#process_process_emitwarning_warning_options */
function emitWarning(warning, type, code, 
// deno-lint-ignore ban-types
ctor) {
    let detail;
    if (type !== null && typeof type === "object" && !Array.isArray(type)) {
        ctor = type.ctor;
        code = type.code;
        if (typeof type.detail === "string") {
            detail = type.detail;
        }
        type = type.type || "Warning";
    }
    else if (typeof type === "function") {
        ctor = type;
        code = undefined;
        type = "Warning";
    }
    if (type !== undefined) {
        (0, validators_mjs_1.validateString)(type, "type");
    }
    if (typeof code === "function") {
        ctor = code;
        code = undefined;
    }
    else if (code !== undefined) {
        (0, validators_mjs_1.validateString)(code, "code");
    }
    if (typeof warning === "string") {
        warning = createWarningObject(warning, type, code, ctor, detail);
    }
    else if (!(warning instanceof Error)) {
        throw new errors_ts_1.ERR_INVALID_ARG_TYPE("warning", ["Error", "string"], warning);
    }
    if (warning.name === "DeprecationWarning") {
        // deno-lint-ignore no-explicit-any
        if (process.noDeprecation) {
            return;
        }
        // deno-lint-ignore no-explicit-any
        if (process.throwDeprecation) {
            // Delay throwing the error to guarantee that all former warnings were
            // properly logged.
            return process.nextTick(() => {
                throw warning;
            });
        }
    }
    process.nextTick(doEmitWarning, warning);
}
function hrtime(time) {
    const milli = performance.now();
    const sec = Math.floor(milli / 1000);
    const nano = Math.floor(milli * 1000000 - sec * 1000000000);
    if (!time) {
        return [sec, nano];
    }
    const [prevSec, prevNano] = time;
    return [sec - prevSec, nano - prevNano];
}
hrtime.bigint = function () {
    const [sec, nano] = hrtime();
    return BigInt(sec) * 1000000000n + BigInt(nano);
};
function memoryUsage() {
    return {
        ...Deno.memoryUsage(),
        arrayBuffers: 0,
    };
}
memoryUsage.rss = function () {
    return memoryUsage().rss;
};
// Returns a negative error code than can be recognized by errnoException
function _kill(pid, sig) {
    const maybeMapErrno = (res) => 
    // the windows implementation is ported from libuv, so the error numbers already match libuv and don't need mapping
    res === 0 ? res : os_ts_1.isWindows ? res : uv.mapSysErrnoToUvErrno(res);
    // signal 0 does not exist in constants.os.signals, thats why it have to be handled explicitly
    if (sig === 0) {
        return maybeMapErrno((0, ops_1.op_node_process_kill)(pid, 0));
    }
    const maybeSignal = Object.entries(constants.os.signals).find(([_, numericCode]) => numericCode === sig);
    if (!maybeSignal) {
        return uv.codeMap.get("EINVAL");
    }
    return maybeMapErrno((0, ops_1.op_node_process_kill)(pid, sig));
}
function dlopen(module, filename, _flags) {
    // NOTE(bartlomieju): _flags is currently ignored, but we don't warn for it
    // as it makes DX bad, even though it might not be needed:
    // https://github.com/denoland/deno/issues/20075
    node_module_1.default._extensions[".node"](module, filename);
    return module;
}
function kill(pid, sig = "SIGTERM") {
    if (pid != (pid | 0)) {
        throw new errors_ts_1.ERR_INVALID_ARG_TYPE("pid", "number", pid);
    }
    let err;
    if (typeof sig === "number") {
        err = process._kill(pid, sig);
    }
    else {
        if (sig in constants.os.signals) {
            // @ts-ignore Index previously checked
            err = process._kill(pid, constants.os.signals[sig]);
        }
        else {
            throw new errors_ts_1.ERR_UNKNOWN_SIGNAL(sig);
        }
    }
    if (err) {
        throw (0, errors_ts_1.errnoException)(err, "kill");
    }
    return true;
}
let getgid, getuid, getegid, geteuid, setegid, seteuid, setgid, setuid;
function wrapIdSetter(syscall, fn) {
    return function (id) {
        if (typeof id === "number") {
            (0, validators_mjs_1.validateUint32)(id, "id");
            id >>>= 0;
        }
        else if (typeof id !== "string") {
            throw new errors_ts_1.ERR_INVALID_ARG_TYPE("id", ["number", "string"], id);
        }
        try {
            fn(id);
        }
        catch (err) {
            throw (0, errors_ts_1.denoErrorToNodeError)(err, { syscall });
        }
    };
}
if (!os_ts_1.isWindows) {
    exports.getgid = getgid = () => Deno.gid();
    exports.getuid = getuid = () => Deno.uid();
    exports.getegid = getegid = () => (0, ops_1.op_getegid)();
    exports.geteuid = geteuid = () => (0, ops_1.op_geteuid)();
    if (!os_ts_1.isAndroid) {
        exports.setegid = setegid = wrapIdSetter("setegid", ops_1.op_node_process_setegid);
        exports.seteuid = seteuid = wrapIdSetter("seteuid", ops_1.op_node_process_seteuid);
        exports.setgid = setgid = wrapIdSetter("setgid", ops_1.op_node_process_setgid);
        exports.setuid = setuid = wrapIdSetter("setuid", ops_1.op_node_process_setuid);
    }
}
const ALLOWED_FLAGS = (0, per_thread_mjs_1.buildAllowedFlags)();
// deno-lint-ignore no-explicit-any
function uncaughtExceptionHandler(err, origin) {
    // The origin parameter can be 'unhandledRejection' or 'uncaughtException'
    // depending on how the uncaught exception was created. In Node.js,
    // exceptions thrown from the top level of a CommonJS module are reported as
    // 'uncaughtException', while exceptions thrown from the top level of an ESM
    // module are reported as 'unhandledRejection'. Deno does not have a true
    // CommonJS implementation, so all exceptions thrown from the top level are
    // reported as 'uncaughtException'.
    process.emit("uncaughtExceptionMonitor", err, origin);
    process.emit("uncaughtException", err, origin);
}
exports.execPath = Object.freeze({
    __proto__: String.prototype,
    toString() {
        exports.execPath = Deno.execPath();
        return exports.execPath;
    },
    get length() {
        return this.toString().length;
    },
    [Symbol.for("Deno.customInspect")](inspect, options) {
        return inspect(this.toString(), options);
    },
    // deno-lint-ignore no-explicit-any
});
// The process class needs to be an ES5 class because it can be instantiated
// in Node without the `new` keyword. It's not a true class in Node. Popular
// test runners like Jest rely on this.
// deno-lint-ignore no-explicit-any
function Process() {
    // deno-lint-ignore no-explicit-any
    if (!(this instanceof Process))
        return new Process();
    node_events_1.EventEmitter.call(this);
}
Process.prototype = Object.create(node_events_1.EventEmitter.prototype);
/** https://nodejs.org/api/process.html#process_process_events */
Process.prototype.on = function (event, 
// deno-lint-ignore no-explicit-any
listener) {
    if (notImplementedEvents.includes(event)) {
        (0, _utils_ts_1.warnNotImplemented)(`process.on("${event}")`);
        node_events_1.EventEmitter.prototype.on.call(this, event, listener);
    }
    else if (event.startsWith("SIG")) {
        if (event === "SIGBREAK" && Deno.build.os !== "windows") {
            // Ignores SIGBREAK if the platform is not windows.
        }
        else if (event === "SIGTERM" && Deno.build.os === "windows") {
            // Ignores SIGTERM on windows.
        }
        else if (event !== "SIGBREAK" && event !== "SIGINT" && Deno.build.os === "windows") {
            // TODO(#26331): Ignores all signals except SIGBREAK and SIGINT on windows.
        }
        else {
            node_events_1.EventEmitter.prototype.on.call(this, event, listener);
            Deno.addSignalListener(event, listener);
        }
    }
    else {
        node_events_1.EventEmitter.prototype.on.call(this, event, listener);
    }
    return this;
};
Process.prototype.off = function (event, 
// deno-lint-ignore no-explicit-any
listener) {
    if (notImplementedEvents.includes(event)) {
        (0, _utils_ts_1.warnNotImplemented)(`process.off("${event}")`);
        node_events_1.EventEmitter.prototype.off.call(this, event, listener);
    }
    else if (event.startsWith("SIG")) {
        if (event === "SIGBREAK" && Deno.build.os !== "windows") {
            // Ignores SIGBREAK if the platform is not windows.
        }
        else if (event !== "SIGBREAK" && event !== "SIGINT" && Deno.build.os === "windows") {
            // Ignores all signals except SIGBREAK and SIGINT on windows.
        }
        else {
            node_events_1.EventEmitter.prototype.off.call(this, event, listener);
            Deno.removeSignalListener(event, listener);
        }
    }
    else {
        node_events_1.EventEmitter.prototype.off.call(this, event, listener);
    }
    return this;
};
Process.prototype.emit = function (event, 
// deno-lint-ignore no-explicit-any
...args) {
    if (event.startsWith("SIG")) {
        if (event === "SIGBREAK" && Deno.build.os !== "windows") {
            // Ignores SIGBREAK if the platform is not windows.
        }
        else {
            Deno.kill(Deno.pid, event);
        }
    }
    else {
        return node_events_1.EventEmitter.prototype.emit.call(this, event, ...args);
    }
    return true;
};
Process.prototype.prependListener = function (event, 
// deno-lint-ignore no-explicit-any
listener) {
    if (notImplementedEvents.includes(event)) {
        (0, _utils_ts_1.warnNotImplemented)(`process.prependListener("${event}")`);
        node_events_1.EventEmitter.prototype.prependListener.call(this, event, listener);
    }
    else if (event.startsWith("SIG")) {
        if (event === "SIGBREAK" && Deno.build.os !== "windows") {
            // Ignores SIGBREAK if the platform is not windows.
        }
        else {
            node_events_1.EventEmitter.prototype.prependListener.call(this, event, listener);
            Deno.addSignalListener(event, listener);
        }
    }
    else {
        node_events_1.EventEmitter.prototype.prependListener.call(this, event, listener);
    }
    return this;
};
Process.prototype.addListener = function (event, 
// deno-lint-ignore no-explicit-any
listener) {
    if (notImplementedEvents.includes(event)) {
        (0, _utils_ts_1.warnNotImplemented)(`process.addListener("${event}")`);
    }
    return this.on(event, listener);
};
Process.prototype.removeListener = function (event, // deno-lint-ignore no-explicit-any
listener) {
    if (notImplementedEvents.includes(event)) {
        (0, _utils_ts_1.warnNotImplemented)(`process.removeListener("${event}")`);
    }
    return this.off(event, listener);
};
/** https://nodejs.org/api/process.html#process_process */
// @ts-ignore TS doesn't work well with ES5 classes
const process = new Process();
/** https://nodejs.org/api/process.html#processrelease */
Object.defineProperty(process, "release", {
    get() {
        return {
            name: "node",
            sourceUrl: `https://nodejs.org/download/release/${process_ts_1.version}/node-${process_ts_1.version}.tar.gz`,
            headersUrl: `https://nodejs.org/download/release/${process_ts_1.version}/node-${process_ts_1.version}-headers.tar.gz`,
        };
    },
});
/** https://nodejs.org/api/process.html#process_process_arch */
Object.defineProperty(process, "arch", {
    get() {
        return exports.arch;
    },
});
Object.defineProperty(process, "report", {
    get() {
        return report_ts_1.report;
    },
});
Object.defineProperty(process, "title", {
    get() {
        return "deno";
    },
    set(_value) {
        // NOTE(bartlomieju): this is a noop. Node.js doesn't guarantee that the
        // process name will be properly set and visible from other tools anyway.
        // Might revisit in the future.
    },
});
/**
 * https://nodejs.org/api/process.html#process_process_argv
 * Read permissions are required in order to get the executable route
 */
process.argv = exports.argv;
Object.defineProperty(process, "argv0", {
    get() {
        return exports.argv0;
    },
    set(_val) { },
});
/** https://nodejs.org/api/process.html#process_process_chdir_directory */
process.chdir = process_ts_1.chdir;
/** https://nodejs.org/api/process.html#processconfig */
process.config = {
    target_defaults: {
        default_configuration: "Release",
    },
    variables: {
        llvm_version: "0.0",
        enable_lto: "false",
    },
};
process.cpuUsage = cpuUsage;
/** https://nodejs.org/api/process.html#process_process_cwd */
process.cwd = process_ts_1.cwd;
/**
 * https://nodejs.org/api/process.html#process_process_env
 * Requires env permissions
 */
process.env = process_ts_1.env;
/** https://nodejs.org/api/process.html#process_process_execargv */
process.execArgv = exports.execArgv;
/** https://nodejs.org/api/process.html#process_process_exit_code */
process.exit = exports.exit;
/** https://nodejs.org/api/process.html#processabort */
process.abort = exports.abort;
// NB(bartlomieju): this is a private API in Node.js, but there are packages like
// `aws-iot-device-sdk-v2` that depend on it
// https://github.com/denoland/deno/issues/30115
process._rawDebug = (...args) => {
    mod_js_1.core.print(`${(0, inspect_mjs_1.format)(...args)}\n`, true);
};
// Undocumented Node API that is used by `signal-exit` which in turn
// is used by `node-tap`. It was marked for removal a couple of years
// ago. See https://github.com/nodejs/node/blob/6a6b3c54022104cc110ab09044a2a0cecb8988e7/lib/internal/bootstrap/node.js#L172
process.reallyExit = (code) => {
    return Deno.exit(code || 0);
};
process._exiting = exiting_ts_1._exiting;
/** https://nodejs.org/api/process.html#processexitcode_1 */
Object.defineProperty(process, "exitCode", {
    get() {
        return ProcessExitCode;
    },
    set(code) {
        let parsedCode;
        if (code == null) {
            parsedCode = 0;
        }
        else if (typeof code === "number") {
            parsedCode = code;
        }
        else if (typeof code === "string") {
            parsedCode = Number(code);
        }
        else {
            throw new errors_ts_1.ERR_INVALID_ARG_TYPE("code", "number", code);
        }
        if (!Number.isInteger(parsedCode)) {
            throw new errors_ts_1.ERR_OUT_OF_RANGE("code", "an integer", parsedCode);
        }
        denoOs.setExitCode(parsedCode);
        ProcessExitCode = code;
    },
});
// Typed as any to avoid importing "module" module for types
process.mainModule = undefined;
/** https://nodejs.org/api/process.html#process_process_nexttick_callback_args */
process.nextTick = process_ts_1.nextTick;
process.dlopen = dlopen;
/** https://nodejs.org/api/process.html#process_process_pid */
Object.defineProperty(process, "pid", {
    get() {
        return exports.pid;
    },
});
/** https://nodejs.org/api/process.html#processppid */
Object.defineProperty(process, "ppid", {
    get() {
        return Deno.ppid;
    },
});
/** https://nodejs.org/api/process.html#process_process_platform */
Object.defineProperty(process, "platform", {
    get() {
        return exports.platform;
    },
});
// https://nodejs.org/api/process.html#processsetsourcemapsenabledval
process.setSourceMapsEnabled = (_val) => {
    // This is a no-op in Deno. Source maps are always enabled.
    // TODO(@satyarohith): support disabling source maps if needed.
};
// Source maps are always enabled in Deno.
Object.defineProperty(process, "sourceMapsEnabled", {
    get() {
        return true; // Source maps are always enabled in Deno.
    },
    enumerable: true,
    configurable: true,
});
/**
 * Returns the current high-resolution real time in a [seconds, nanoseconds]
 * tuple.
 *
 * Note: You need to give --allow-hrtime permission to Deno to actually get
 * nanoseconds precision values. If you don't give 'hrtime' permission, the returned
 * values only have milliseconds precision.
 *
 * `time` is an optional parameter that must be the result of a previous process.hrtime() call to diff with the current time.
 *
 * These times are relative to an arbitrary time in the past, and not related to the time of day and therefore not subject to clock drift. The primary use is for measuring performance between intervals.
 * https://nodejs.org/api/process.html#process_process_hrtime_time
 */
process.hrtime = hrtime;
/**
 * @private
 *
 * NodeJS internal, use process.kill instead
 */
process._kill = _kill;
/** https://nodejs.org/api/process.html#processkillpid-signal */
process.kill = kill;
process.memoryUsage = memoryUsage;
/** https://nodejs.org/api/process.html#process_process_stderr */
process.stderr = stderr;
/** https://nodejs.org/api/process.html#process_process_stdin */
process.stdin = stdin;
/** https://nodejs.org/api/process.html#process_process_stdout */
process.stdout = stdout;
/** https://nodejs.org/api/process.html#process_process_version */
process.version = process_ts_1.version;
/** https://nodejs.org/api/process.html#process_process_versions */
process.versions = process_ts_1.versions;
/** https://nodejs.org/api/process.html#process_process_emitwarning_warning_options */
process.emitWarning = emitWarning;
process.binding = (name) => {
    return (0, mod_ts_1.getBinding)(name);
};
/** https://nodejs.org/api/process.html#processumaskmask */
process.umask = () => {
    // Always return the system default umask value.
    // We don't use Deno.umask here because it has a race
    // condition bug.
    // See https://github.com/denoland/deno_std/issues/1893#issuecomment-1032897779
    return 0o22;
};
/** This method is removed on Windows */
process.getgid = getgid;
/** This method is removed on Windows */
process.getuid = getuid;
/** This method is removed on Windows */
process.getegid = getegid;
/** This method is removed on Windows */
process.geteuid = geteuid;
/** This method is removed on Windows */
process.setegid = setegid;
/** This method is removed on Windows */
process.seteuid = seteuid;
/** This method is removed on Windows */
process.setgid = setgid;
/** This method is removed on Windows */
process.setuid = setuid;
process.getBuiltinModule = node_module_1.getBuiltinModule;
// TODO(kt3k): Implement this when we added -e option to node compat mode
process._eval = undefined;
function loadEnvFile(path = ".env") {
    return (0, ops_1.op_node_load_env_file)(path);
}
process.loadEnvFile = loadEnvFile;
/** https://nodejs.org/api/process.html#processexecpath */
Object.defineProperty(process, "execPath", {
    get() {
        return String(exports.execPath);
    },
    set(path) {
        exports.execPath = path;
    },
});
/** https://nodejs.org/api/process.html#processuptime */
process.uptime = () => {
    return Number((performance.now() / 1000).toFixed(9));
};
/** https://nodejs.org/api/process.html#processallowednodeenvironmentflags */
Object.defineProperty(process, "allowedNodeEnvironmentFlags", {
    get() {
        return ALLOWED_FLAGS;
    },
});
exports.allowedNodeEnvironmentFlags = ALLOWED_FLAGS;
process.features = { inspector: false };
// TODO(kt3k): Get the value from --no-deprecation flag.
process.noDeprecation = false;
process.moduleLoadList = [];
if (os_ts_1.isWindows) {
    delete process.getgid;
    delete process.getuid;
    delete process.getegid;
    delete process.geteuid;
}
Object.defineProperty(process, Symbol.toStringTag, {
    enumerable: false,
    writable: true,
    configurable: false,
    value: "process",
});
addReadOnlyProcessAlias("noDeprecation", "--no-deprecation");
addReadOnlyProcessAlias("throwDeprecation", "--throw-deprecation");
exports.removeListener = process.removeListener;
exports.removeAllListeners = process.removeAllListeners;
let unhandledRejectionListenerCount = 0;
let rejectionHandledListenerCount = 0;
let uncaughtExceptionListenerCount = 0;
let beforeExitListenerCount = 0;
let exitListenerCount = 0;
process.on("newListener", (event) => {
    switch (event) {
        case "unhandledRejection":
            unhandledRejectionListenerCount++;
            break;
        case "rejectionHandled":
            rejectionHandledListenerCount++;
            break;
        case "uncaughtException":
            uncaughtExceptionListenerCount++;
            break;
        case "beforeExit":
            beforeExitListenerCount++;
            break;
        case "exit":
            exitListenerCount++;
            break;
        default:
            return;
    }
    synchronizeListeners();
});
process.on("removeListener", (event) => {
    switch (event) {
        case "unhandledRejection":
            unhandledRejectionListenerCount--;
            break;
        case "rejectionHandled":
            rejectionHandledListenerCount--;
            break;
        case "uncaughtException":
            uncaughtExceptionListenerCount--;
            break;
        case "beforeExit":
            beforeExitListenerCount--;
            break;
        case "exit":
            exitListenerCount--;
            break;
        default:
            return;
    }
    synchronizeListeners();
});
function processOnError(event) {
    if (process.listenerCount("uncaughtException") > 0) {
        event.preventDefault();
    }
    uncaughtExceptionHandler(event.error, "uncaughtException");
}
function dispatchProcessBeforeExitEvent() {
    process.emit("beforeExit", process.exitCode || 0);
    (0, _next_tick_ts_1.processTicksAndRejections)();
    return mod_js_1.core.eventLoopHasMoreWork();
}
function dispatchProcessExitEvent() {
    if (!process._exiting) {
        process._exiting = true;
        process.emit("exit", process.exitCode || 0);
    }
}
function synchronizeListeners() {
    // Install special "unhandledrejection" handler, that will be called
    // last.
    if (unhandledRejectionListenerCount > 0 || uncaughtExceptionListenerCount > 0) {
        mod_js_1.internals.nodeProcessUnhandledRejectionCallback = (event) => {
            if (process.listenerCount("unhandledRejection") === 0) {
                // The Node.js default behavior is to raise an uncaught exception if
                // an unhandled rejection occurs and there are no unhandledRejection
                // listeners.
                event.preventDefault();
                uncaughtExceptionHandler(event.reason, "unhandledRejection");
                return;
            }
            event.preventDefault();
            process.emit("unhandledRejection", event.reason, event.promise);
        };
    }
    else {
        mod_js_1.internals.nodeProcessUnhandledRejectionCallback = undefined;
    }
    // Install special "handledrejection" handler, that will be called
    // last.
    if (rejectionHandledListenerCount > 0) {
        mod_js_1.internals.nodeProcessRejectionHandledCallback = (event) => {
            process.emit("rejectionHandled", event.reason, event.promise);
        };
    }
    else {
        mod_js_1.internals.nodeProcessRejectionHandledCallback = undefined;
    }
    if (uncaughtExceptionListenerCount > 0) {
        globalThis.addEventListener("error", processOnError);
    }
    else {
        globalThis.removeEventListener("error", processOnError);
    }
}
mod_js_1.internals.dispatchProcessBeforeExitEvent = dispatchProcessBeforeExitEvent;
mod_js_1.internals.dispatchProcessExitEvent = dispatchProcessExitEvent;
// Should be called only once, in `runtime/js/99_main.js` when the runtime is
// bootstrapped.
mod_js_1.internals.__bootstrapNodeProcess = function (argv0Val, args, denoVersions, nodeDebug, warmup = false) {
    if (!warmup) {
        exports.argv0 = argv0Val || "";
        exports.argv[0] = exports.argv0;
        exports.argv[1] = Deno.mainModule?.startsWith("file:")
            ? (0, _00_infra_js_1.pathFromURL)(new URL(Deno.mainModule))
            : (0, node_path_1.join)(Deno.cwd(), "$deno$node.mjs");
        // Manually concatenate these arrays to avoid triggering the getter
        for (let i = 0; i < args.length; i++) {
            exports.argv[i + 2] = args[i];
        }
        for (const [key, value] of Object.entries(denoVersions)) {
            process_ts_1.versions[key] = value;
        }
        mod_js_1.core.setNextTickCallback(_next_tick_ts_1.processTicksAndRejections);
        mod_js_1.core.setImmediateCallback(timers_mjs_1.runImmediates);
        mod_js_1.core.setMacrotaskCallback(_next_tick_ts_1.runNextTicks);
        (0, _next_tick_ts_1.enableNextTick)();
        // Replace stdout/stderr if they are not terminals
        if (!io.stdout.isTerminal()) {
            /** https://nodejs.org/api/process.html#process_process_stdout */
            exports.stdout = stdout = process.stdout = (0, streams_mjs_1.createWritableStdioStream)(io.stdout, "stdout");
        }
        if (!io.stderr.isTerminal()) {
            /** https://nodejs.org/api/process.html#process_process_stderr */
            exports.stderr = stderr = process.stderr = (0, streams_mjs_1.createWritableStdioStream)(io.stderr, "stderr");
        }
        exports.arch = (0, process_ts_1.arch)();
        exports.platform = os_ts_1.isWindows ? "win32" : Deno.build.os;
        exports.pid = Deno.pid;
        exports.ppid = Deno.ppid;
        (0, debuglog_ts_1.initializeDebugEnv)(nodeDebug);
        if ((0, options_ts_1.getOptionValue)("--warnings")) {
            process.on("warning", warning_ts_1.onWarning);
        }
        // Replace stdin if it is not a terminal
        const newStdin = (0, streams_mjs_1.initStdin)();
        if (newStdin) {
            exports.stdin = stdin = process.stdin = newStdin;
        }
        delete mod_js_1.internals.__bootstrapNodeProcess;
    }
    else {
        // Warmup, assuming stdin/stdout/stderr are all terminals
        exports.stdin = stdin = process.stdin = (0, streams_mjs_1.initStdin)(true);
        /** https://nodejs.org/api/process.html#process_process_stdout */
        exports.stdout = stdout = process.stdout = (0, streams_mjs_1.createWritableStdioStream)(io.stdout, "stdout", true);
        /** https://nodejs.org/api/process.html#process_process_stderr */
        exports.stderr = stderr = process.stderr = (0, streams_mjs_1.createWritableStdioStream)(io.stderr, "stderr", true);
    }
};
exports.default = process;
