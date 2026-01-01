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
Object.defineProperty(exports, "__esModule", { value: true });
exports.promises = exports.setUnrefTimeout = void 0;
exports.setTimeout = setTimeout;
exports.clearTimeout = clearTimeout;
exports.setInterval = setInterval;
exports.clearInterval = clearInterval;
exports.setImmediate = setImmediate;
exports.clearImmediate = clearImmediate;
const mod_js_1 = require("ext:core/mod.js");
const { FunctionPrototypeBind, ObjectDefineProperty, Promise, PromiseReject, PromiseWithResolvers, SafeArrayIterator, SafePromisePrototypeFinally, } = mod_js_1.primordials;
const ops_1 = require("ext:core/ops");
const timers_mjs_1 = require("ext:deno_node/internal/timers.mjs");
const validators_mjs_1 = require("ext:deno_node/internal/validators.mjs");
const util_mjs_1 = require("ext:deno_node/internal/util.mjs");
var timers_mjs_2 = require("ext:deno_node/internal/timers.mjs");
Object.defineProperty(exports, "setUnrefTimeout", { enumerable: true, get: function () { return timers_mjs_2.setUnrefTimeout; } });
const timers = __importStar(require("ext:deno_web/02_timers.js"));
const errors_ts_1 = require("ext:deno_node/internal/errors.ts");
const event_target_mjs_1 = require("ext:deno_node/internal/event_target.mjs");
const clearTimeout_ = timers.clearTimeout;
const clearInterval_ = timers.clearInterval;
function setTimeout(callback, timeout, ...args) {
    (0, validators_mjs_1.validateFunction)(callback, "callback");
    return new timers_mjs_1.Timeout(callback, timeout, args, false, true);
}
function cancelListenerHandler(clear, reject, signal) {
    if (!this._destroyed) {
        clear(this);
        reject(new errors_ts_1.AbortError(undefined, { cause: signal?.reason }));
    }
}
function setTimeoutPromise(after, value, options = util_mjs_1.kEmptyObject) {
    try {
        if (typeof after !== "undefined") {
            (0, validators_mjs_1.validateNumber)(after, "delay");
        }
        (0, validators_mjs_1.validateObject)(options, "options");
        if (typeof options?.signal !== "undefined") {
            (0, validators_mjs_1.validateAbortSignal)(options.signal, "options.signal");
        }
        if (typeof options?.ref !== "undefined") {
            (0, validators_mjs_1.validateBoolean)(options.ref, "options.ref");
        }
    }
    catch (err) {
        return PromiseReject(err);
    }
    const { signal, ref = true } = options;
    if (signal?.aborted) {
        return PromiseReject(new errors_ts_1.AbortError(undefined, { cause: signal.reason }));
    }
    let oncancel;
    const { promise, resolve, reject } = PromiseWithResolvers();
    const timeout = new timers_mjs_1.Timeout(resolve, after, [value], false, ref);
    if (signal) {
        oncancel = FunctionPrototypeBind(cancelListenerHandler, timeout, clearTimeout, reject, signal);
        signal.addEventListener("abort", oncancel, {
            __proto__: null,
            [event_target_mjs_1.kResistStopPropagation]: true,
        });
    }
    return oncancel !== undefined
        ? SafePromisePrototypeFinally(promise, () => signal.removeEventListener("abort", oncancel))
        : promise;
}
ObjectDefineProperty(setTimeout, util_mjs_1.promisify.custom, {
    __proto__: null,
    enumerable: true,
    get() {
        return setTimeoutPromise;
    },
});
function clearTimeout(timeout) {
    if (timeout == null) {
        return;
    }
    const id = +timeout;
    (0, timers_mjs_1.getActiveTimer)(id)?.[timers_mjs_1.kDestroy]();
    clearTimeout_(id);
}
function setInterval(callback, timeout, ...args) {
    (0, validators_mjs_1.validateFunction)(callback, "callback");
    return new timers_mjs_1.Timeout(callback, timeout, args, true, true);
}
function clearInterval(timeout) {
    if (timeout == null) {
        return;
    }
    const id = +timeout;
    (0, timers_mjs_1.getActiveTimer)(id)?.[timers_mjs_1.kDestroy]();
    clearInterval_(id);
}
function setImmediate(cb, ...args) {
    (0, validators_mjs_1.validateFunction)(cb, "callback");
    return new timers_mjs_1.Immediate(cb, ...new SafeArrayIterator(args));
}
function clearImmediate(immediate) {
    if (!immediate?._onImmediate || immediate._destroyed) {
        return;
    }
    (0, ops_1.op_immediate_count)(false);
    immediate._destroyed = true;
    if (immediate[timers_mjs_1.kRefed]) {
        (0, ops_1.op_immediate_ref_count)(false);
    }
    immediate[timers_mjs_1.kRefed] = null;
    immediate._onImmediate = null;
    timers_mjs_1.immediateQueue.remove(immediate);
}
async function* setIntervalAsync(after, value, options = { __proto__: null }) {
    (0, validators_mjs_1.validateObject)(options, "options");
    if (typeof options?.signal !== "undefined") {
        (0, validators_mjs_1.validateAbortSignal)(options.signal, "options.signal");
    }
    if (typeof options?.ref !== "undefined") {
        (0, validators_mjs_1.validateBoolean)(options.ref, "options.ref");
    }
    const { signal, ref = true } = options;
    if (signal?.aborted) {
        throw new errors_ts_1.AbortError(undefined, { cause: signal?.reason });
    }
    let onCancel = undefined;
    let interval = undefined;
    try {
        let notYielded = 0;
        let callback = undefined;
        let rejectCallback = undefined;
        interval = new timers_mjs_1.Timeout(() => {
            notYielded++;
            if (callback) {
                callback();
                callback = undefined;
                rejectCallback = undefined;
            }
        }, after, [], true, ref);
        if (signal) {
            onCancel = () => {
                clearInterval(interval);
                if (rejectCallback) {
                    rejectCallback(signal.reason);
                    callback = undefined;
                    rejectCallback = undefined;
                }
            };
            signal.addEventListener("abort", onCancel, { once: true });
        }
        while (!signal?.aborted) {
            if (notYielded === 0) {
                await new Promise((resolve, reject) => {
                    callback = resolve;
                    rejectCallback = reject;
                });
            }
            for (; notYielded > 0; notYielded--) {
                yield value;
            }
        }
    }
    catch (error) {
        if (signal?.aborted) {
            throw new errors_ts_1.AbortError(undefined, { cause: signal?.reason });
        }
        throw error;
    }
    finally {
        if (interval) {
            clearInterval(interval);
        }
        if (onCancel) {
            signal?.removeEventListener("abort", onCancel);
        }
    }
}
exports.promises = {
    setTimeout: setTimeoutPromise,
    setImmediate: (0, util_mjs_1.promisify)(setImmediate),
    setInterval: setIntervalAsync,
};
exports.promises.scheduler = {
    async wait(delay, options) {
        return await setTimeoutPromise(delay, undefined, options);
    },
    yield: exports.promises.setImmediate,
};
exports.default = {
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    setImmediate,
    setUnrefTimeout: timers_mjs_1.setUnrefTimeout,
    clearImmediate,
    promises: exports.promises,
};
