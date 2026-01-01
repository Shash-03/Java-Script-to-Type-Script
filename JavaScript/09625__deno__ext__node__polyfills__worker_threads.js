"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
// Copyright Joyent and Node contributors. All rights reserved. MIT license.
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
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _NodeWorker_instances, _NodeWorker_id, _NodeWorker_name, _NodeWorker_refCount, _NodeWorker_messagePromise, _NodeWorker_controlPromise, _NodeWorker_workerOnline, _NodeWorker_exited, _NodeWorker_status, _NodeWorker_handleError, _NodeWorker_pollControl, _NodeWorker_pollMessages;
Object.defineProperty(exports, "__esModule", { value: true });
exports.workerData = exports.threadId = exports.parentPort = exports.Worker = exports.MessageChannel = exports.MessagePort = exports.BroadcastChannel = exports.SHARE_ENV = exports.resourceLimits = exports.isMainThread = void 0;
exports.getEnvironmentData = getEnvironmentData;
exports.setEnvironmentData = setEnvironmentData;
exports.markAsUntransferable = markAsUntransferable;
exports.moveMessagePortToContext = moveMessagePortToContext;
exports.receiveMessageOnPort = receiveMessageOnPort;
const mod_js_1 = require("ext:core/mod.js");
const ops_1 = require("ext:core/ops");
const _13_message_port_js_1 = require("ext:deno_web/13_message_port.js");
Object.defineProperty(exports, "MessagePort", { enumerable: true, get: function () { return _13_message_port_js_1.MessagePort; } });
const webidl = __importStar(require("ext:deno_webidl/00_webidl.js"));
const _utils_ts_1 = require("ext:deno_node/_utils.ts");
const node_events_1 = require("node:events");
const _01_broadcast_channel_js_1 = require("ext:deno_web/01_broadcast_channel.js");
Object.defineProperty(exports, "BroadcastChannel", { enumerable: true, get: function () { return _01_broadcast_channel_js_1.BroadcastChannel; } });
const util_ts_1 = require("ext:deno_node/internal_binding/util.ts");
const node_process_1 = __importDefault(require("node:process"));
const node_module_1 = require("node:module");
const { encodeURIComponent, Error, FunctionPrototypeCall, JSONParse, JSONStringify, ObjectHasOwn, ObjectPrototypeIsPrototypeOf, PromiseResolve, SafeMap, SafeSet, SafeWeakMap, StringPrototypeStartsWith, StringPrototypeTrim, Symbol, SymbolFor, SymbolIterator, TypeError, } = mod_js_1.primordials;
const debugWorkerThreads = false;
function debugWT(...args) {
    if (debugWorkerThreads) {
        // deno-lint-ignore prefer-primordials no-console
        console.log(...args);
    }
}
function isWorkerOnlineMsg(data) {
    return typeof data === "object" && data !== null &&
        ObjectHasOwn(data, "type") &&
        data["type"] === "WORKER_ONLINE";
}
const privateWorkerRef = Symbol("privateWorkerRef");
class NodeWorker extends node_events_1.EventEmitter {
    constructor(specifier, options) {
        super();
        _NodeWorker_instances.add(this);
        _NodeWorker_id.set(this, 0);
        _NodeWorker_name.set(this, "");
        _NodeWorker_refCount.set(this, 1);
        _NodeWorker_messagePromise.set(this, undefined);
        _NodeWorker_controlPromise.set(this, undefined);
        _NodeWorker_workerOnline.set(this, false);
        _NodeWorker_exited.set(this, false);
        // "RUNNING" | "CLOSED" | "TERMINATED"
        // "TERMINATED" means that any controls or messages received will be
        // discarded. "CLOSED" means that we have received a control
        // indicating that the worker is no longer running, but there might
        // still be messages left to receive.
        _NodeWorker_status.set(this, "RUNNING");
        // https://nodejs.org/api/worker_threads.html#workerthreadid
        this.threadId = __classPrivateFieldGet(this, _NodeWorker_id, "f");
        // https://nodejs.org/api/worker_threads.html#workerresourcelimits
        this.resourceLimits = {
            maxYoungGenerationSizeMb: -1,
            maxOldGenerationSizeMb: -1,
            codeRangeSizeMb: -1,
            stackSizeMb: 4,
        };
        _NodeWorker_pollControl.set(this, async () => {
            while (__classPrivateFieldGet(this, _NodeWorker_status, "f") === "RUNNING") {
                __classPrivateFieldSet(this, _NodeWorker_controlPromise, (0, ops_1.op_host_recv_ctrl)(__classPrivateFieldGet(this, _NodeWorker_id, "f")), "f");
                if (__classPrivateFieldGet(this, _NodeWorker_refCount, "f") < 1) {
                    mod_js_1.core.unrefOpPromise(__classPrivateFieldGet(this, _NodeWorker_controlPromise, "f"));
                }
                const { 0: type, 1: data } = await __classPrivateFieldGet(this, _NodeWorker_controlPromise, "f");
                // If terminate was called then we ignore all messages
                if (__classPrivateFieldGet(this, _NodeWorker_status, "f") === "TERMINATED") {
                    return;
                }
                switch (type) {
                    case 1: { // TerminalError
                        __classPrivateFieldSet(this, _NodeWorker_status, "CLOSED", "f");
                        if (!__classPrivateFieldGet(this, _NodeWorker_exited, "f")) {
                            __classPrivateFieldSet(this, _NodeWorker_exited, true, "f");
                            this.emit("exit", 1);
                        }
                        return;
                    }
                    case 2: { // Error
                        __classPrivateFieldGet(this, _NodeWorker_instances, "m", _NodeWorker_handleError).call(this, data);
                        break;
                    }
                    case 3: { // Close
                        debugWT(`Host got "close" message from worker: ${__classPrivateFieldGet(this, _NodeWorker_name, "f")}`);
                        __classPrivateFieldSet(this, _NodeWorker_status, "CLOSED", "f");
                        if (!__classPrivateFieldGet(this, _NodeWorker_exited, "f")) {
                            __classPrivateFieldSet(this, _NodeWorker_exited, true, "f");
                            this.emit("exit", 0);
                        }
                        return;
                    }
                    default: {
                        throw new Error(`Unknown worker event: "${type}"`);
                    }
                }
            }
        });
        _NodeWorker_pollMessages.set(this, async () => {
            while (__classPrivateFieldGet(this, _NodeWorker_status, "f") !== "TERMINATED") {
                __classPrivateFieldSet(this, _NodeWorker_messagePromise, (0, ops_1.op_host_recv_message)(__classPrivateFieldGet(this, _NodeWorker_id, "f")), "f");
                if (__classPrivateFieldGet(this, _NodeWorker_refCount, "f") < 1) {
                    mod_js_1.core.unrefOpPromise(__classPrivateFieldGet(this, _NodeWorker_messagePromise, "f"));
                }
                const data = await __classPrivateFieldGet(this, _NodeWorker_messagePromise, "f");
                if (__classPrivateFieldGet(this, _NodeWorker_status, "f") === "TERMINATED" || data === null) {
                    return;
                }
                let message, _transferables;
                try {
                    const v = (0, _13_message_port_js_1.deserializeJsMessageData)(data);
                    message = v[0];
                    _transferables = v[1];
                }
                catch (err) {
                    this.emit("messageerror", err);
                    return;
                }
                if (
                // only emit "online" event once, and since the message
                // has to come before user messages, we are safe to assume
                // it came from us
                !__classPrivateFieldGet(this, _NodeWorker_workerOnline, "f") && isWorkerOnlineMsg(message)) {
                    __classPrivateFieldSet(this, _NodeWorker_workerOnline, true, "f");
                    this.emit("online");
                }
                else {
                    this.emit("message", message);
                }
            }
        });
        this.getHeapSnapshot = () => (0, _utils_ts_1.notImplemented)("Worker.prototype.getHeapSnapshot");
        // fake performance
        this.performance = globalThis.performance;
        if (typeof specifier === "object" &&
            !(specifier.protocol === "data:" || specifier.protocol === "file:")) {
            throw new TypeError("node:worker_threads support only 'file:' and 'data:' URLs");
        }
        if (options?.eval) {
            const code = typeof specifier === "string"
                ? encodeURIComponent(specifier)
                // deno-lint-ignore prefer-primordials
                : specifier.toString();
            specifier = `data:text/javascript,${code}`;
        }
        else if (!(typeof specifier === "object" && specifier.protocol === "data:")) {
            // deno-lint-ignore prefer-primordials
            specifier = specifier.toString();
            specifier = (0, ops_1.op_worker_threads_filename)(specifier) ?? specifier;
        }
        // TODO(bartlomieu): this doesn't match the Node.js behavior, it should be
        // `[worker {threadId}] {name}` or empty string.
        let name = StringPrototypeTrim(options?.name ?? "");
        if (options?.eval) {
            name = "[worker eval]";
        }
        __classPrivateFieldSet(this, _NodeWorker_name, name, "f");
        // One of the most common usages will be to pass `process.env` here,
        // but because `process.env` is a Proxy in Deno, we need to get a plain
        // object out of it - otherwise we'll run in `DataCloneError`s.
        // See https://github.com/denoland/deno/issues/23522.
        let env_ = undefined;
        if (options?.env) {
            env_ = JSONParse(JSONStringify(options?.env));
        }
        const serializedWorkerMetadata = (0, _13_message_port_js_1.serializeJsMessageData)({
            workerData: options?.workerData,
            environmentData: environmentData,
            env: env_,
            isWorkerThread: true,
        }, options?.transferList ?? []);
        const id = (0, ops_1.op_create_worker)({
            // deno-lint-ignore prefer-primordials
            specifier: specifier.toString(),
            hasSourceCode: false,
            sourceCode: "",
            permissions: null,
            name: __classPrivateFieldGet(this, _NodeWorker_name, "f"),
            workerType: "node",
            closeOnIdle: true,
        }, serializedWorkerMetadata);
        __classPrivateFieldSet(this, _NodeWorker_id, id, "f");
        this.threadId = id;
        __classPrivateFieldGet(this, _NodeWorker_pollControl, "f").call(this);
        __classPrivateFieldGet(this, _NodeWorker_pollMessages, "f").call(this);
        node_process_1.default.nextTick(() => node_process_1.default.emit("worker", this));
    }
    [(_NodeWorker_id = new WeakMap(), _NodeWorker_name = new WeakMap(), _NodeWorker_refCount = new WeakMap(), _NodeWorker_messagePromise = new WeakMap(), _NodeWorker_controlPromise = new WeakMap(), _NodeWorker_workerOnline = new WeakMap(), _NodeWorker_exited = new WeakMap(), _NodeWorker_status = new WeakMap(), _NodeWorker_pollControl = new WeakMap(), _NodeWorker_pollMessages = new WeakMap(), _NodeWorker_instances = new WeakSet(), privateWorkerRef)](ref) {
        var _a, _b;
        if (ref) {
            __classPrivateFieldSet(this, _NodeWorker_refCount, (_a = __classPrivateFieldGet(this, _NodeWorker_refCount, "f"), _a++, _a), "f");
        }
        else {
            __classPrivateFieldSet(this, _NodeWorker_refCount, (_b = __classPrivateFieldGet(this, _NodeWorker_refCount, "f"), _b--, _b), "f");
        }
        if (!ref && __classPrivateFieldGet(this, _NodeWorker_refCount, "f") == 0) {
            if (__classPrivateFieldGet(this, _NodeWorker_controlPromise, "f")) {
                mod_js_1.core.unrefOpPromise(__classPrivateFieldGet(this, _NodeWorker_controlPromise, "f"));
            }
            if (__classPrivateFieldGet(this, _NodeWorker_messagePromise, "f")) {
                mod_js_1.core.unrefOpPromise(__classPrivateFieldGet(this, _NodeWorker_messagePromise, "f"));
            }
        }
        else if (ref && __classPrivateFieldGet(this, _NodeWorker_refCount, "f") == 1) {
            if (__classPrivateFieldGet(this, _NodeWorker_controlPromise, "f")) {
                mod_js_1.core.refOpPromise(__classPrivateFieldGet(this, _NodeWorker_controlPromise, "f"));
            }
            if (__classPrivateFieldGet(this, _NodeWorker_messagePromise, "f")) {
                mod_js_1.core.refOpPromise(__classPrivateFieldGet(this, _NodeWorker_messagePromise, "f"));
            }
        }
    }
    postMessage(message, transferOrOptions = { __proto__: null }) {
        const prefix = "Failed to execute 'postMessage' on 'MessagePort'";
        webidl.requiredArguments(arguments.length, 1, prefix);
        message = webidl.converters.any(message);
        let options;
        if (webidl.type(transferOrOptions) === "Object" &&
            transferOrOptions !== undefined &&
            transferOrOptions[SymbolIterator] !== undefined) {
            const transfer = webidl.converters["sequence<object>"](transferOrOptions, prefix, "Argument 2");
            options = { transfer };
        }
        else {
            options = webidl.converters.StructuredSerializeOptions(transferOrOptions, prefix, "Argument 2");
        }
        const { transfer } = options;
        const data = (0, _13_message_port_js_1.serializeJsMessageData)(message, transfer);
        if (__classPrivateFieldGet(this, _NodeWorker_status, "f") === "RUNNING") {
            (0, ops_1.op_host_post_message)(__classPrivateFieldGet(this, _NodeWorker_id, "f"), data);
        }
    }
    // https://nodejs.org/api/worker_threads.html#workerterminate
    terminate() {
        if (__classPrivateFieldGet(this, _NodeWorker_status, "f") === "TERMINATED") {
            return PromiseResolve(0);
        }
        __classPrivateFieldSet(this, _NodeWorker_status, "TERMINATED", "f");
        (0, ops_1.op_host_terminate_worker)(__classPrivateFieldGet(this, _NodeWorker_id, "f"));
        if (!__classPrivateFieldGet(this, _NodeWorker_exited, "f")) {
            __classPrivateFieldSet(this, _NodeWorker_exited, true, "f");
            this.emit("exit", 0);
        }
        return PromiseResolve(0);
    }
    ref() {
        this[privateWorkerRef](true);
    }
    unref() {
        this[privateWorkerRef](false);
    }
}
exports.Worker = NodeWorker;
_NodeWorker_handleError = function _NodeWorker_handleError(err) {
    this.emit("error", err);
};
let threadId = 0;
exports.threadId = threadId;
let workerData = null;
exports.workerData = workerData;
let environmentData = new SafeMap();
// deno-lint-ignore no-explicit-any
let parentPort = null;
exports.parentPort = parentPort;
mod_js_1.internals.__initWorkerThreads = (runningOnMainThread, workerId, maybeWorkerMetadata, moduleSpecifier) => {
    exports.isMainThread = runningOnMainThread;
    defaultExport.isMainThread = exports.isMainThread;
    // fake resourceLimits
    exports.resourceLimits = exports.isMainThread ? {} : {
        maxYoungGenerationSizeMb: 48,
        maxOldGenerationSizeMb: 2048,
        codeRangeSizeMb: 0,
        stackSizeMb: 4,
    };
    defaultExport.resourceLimits = exports.resourceLimits;
    if (!exports.isMainThread) {
        // TODO(bartlomieju): this is a really hacky way to provide
        // require in worker_threads - this should be rewritten to use proper
        // CJS/ESM loading
        if (moduleSpecifier) {
            globalThis.require = (0, node_module_1.createRequire)(StringPrototypeStartsWith(moduleSpecifier, "data:")
                ? `${Deno.cwd()}/[worker eval]`
                : moduleSpecifier);
        }
        const listeners = new SafeWeakMap();
        exports.parentPort = parentPort = globalThis;
        exports.threadId = threadId = workerId;
        let isWorkerThread = false;
        if (maybeWorkerMetadata) {
            const { 0: metadata, 1: _ } = maybeWorkerMetadata;
            exports.workerData = workerData = metadata.workerData;
            environmentData = metadata.environmentData;
            isWorkerThread = metadata.isWorkerThread;
            const env = metadata.env;
            if (env) {
                node_process_1.default.env = env;
            }
        }
        defaultExport.workerData = workerData;
        defaultExport.parentPort = parentPort;
        defaultExport.threadId = threadId;
        patchMessagePortIfFound(workerData);
        parentPort.off = parentPort.removeListener = function (name, listener) {
            this.removeEventListener(name, listeners.get(listener));
            listeners.delete(listener);
            return this;
        };
        parentPort.on = parentPort.addListener = function (name, listener) {
            // deno-lint-ignore no-explicit-any
            const _listener = (ev) => {
                const message = ev.data;
                patchMessagePortIfFound(message);
                return listener(message);
            };
            listeners.set(listener, _listener);
            this.addEventListener(name, _listener);
            return this;
        };
        parentPort.once = function (name, listener) {
            // deno-lint-ignore no-explicit-any
            const _listener = (ev) => {
                const message = ev.data;
                patchMessagePortIfFound(message);
                return listener(message);
            };
            listeners.set(listener, _listener);
            this.addEventListener(name, _listener);
            return this;
        };
        // mocks
        parentPort.setMaxListeners = () => { };
        parentPort.getMaxListeners = () => Infinity;
        parentPort.eventNames = () => [""];
        parentPort.listenerCount = () => 0;
        parentPort.emit = () => (0, _utils_ts_1.notImplemented)("parentPort.emit");
        parentPort.removeAllListeners = () => (0, _utils_ts_1.notImplemented)("parentPort.removeAllListeners");
        parentPort.addEventListener("offline", () => {
            parentPort.emit("close");
        });
        parentPort.unref = () => {
            parentPort[_13_message_port_js_1.unrefParentPort] = true;
        };
        parentPort.ref = () => {
            parentPort[_13_message_port_js_1.unrefParentPort] = false;
        };
        if (isWorkerThread) {
            // Notify the host that the worker is online
            parentPort.postMessage({
                type: "WORKER_ONLINE",
            });
        }
    }
};
function getEnvironmentData(key) {
    return environmentData.get(key);
}
function setEnvironmentData(key, value) {
    if (value === undefined) {
        environmentData.delete(key);
    }
    else {
        environmentData.set(key, value);
    }
}
exports.SHARE_ENV = SymbolFor("nodejs.worker_threads.SHARE_ENV");
function markAsUntransferable() {
    (0, _utils_ts_1.notImplemented)("markAsUntransferable");
}
function moveMessagePortToContext() {
    (0, _utils_ts_1.notImplemented)("moveMessagePortToContext");
}
/**
 * @param { MessagePort } port
 * @returns {object | undefined}
 */
function receiveMessageOnPort(port) {
    if (!(ObjectPrototypeIsPrototypeOf(_13_message_port_js_1.MessagePortPrototype, port))) {
        const err = new TypeError('The "port" argument must be a MessagePort instance');
        err["code"] = "ERR_INVALID_ARG_TYPE";
        throw err;
    }
    port[_13_message_port_js_1.MessagePortReceiveMessageOnPortSymbol] = true;
    const data = (0, ops_1.op_message_port_recv_message_sync)(port[_13_message_port_js_1.MessagePortIdSymbol]);
    if (data === null)
        return undefined;
    const message = (0, _13_message_port_js_1.deserializeJsMessageData)(data)[0];
    patchMessagePortIfFound(message);
    return { message };
}
class NodeMessageChannel {
    constructor() {
        const { port1, port2 } = new _13_message_port_js_1.MessageChannel();
        this.port1 = webMessagePortToNodeMessagePort(port1);
        this.port2 = webMessagePortToNodeMessagePort(port2);
    }
}
exports.MessageChannel = NodeMessageChannel;
const listeners = new SafeWeakMap();
function webMessagePortToNodeMessagePort(port) {
    port.on = port.addListener = function (name, listener) {
        // deno-lint-ignore no-explicit-any
        const _listener = (ev) => {
            patchMessagePortIfFound(ev.data);
            listener(ev.data);
        };
        if (name == "message") {
            if (port.onmessage === null) {
                port.onmessage = _listener;
            }
            else {
                port.addEventListener("message", _listener);
            }
        }
        else if (name == "messageerror") {
            if (port.onmessageerror === null) {
                port.onmessageerror = _listener;
            }
            else {
                port.addEventListener("messageerror", _listener);
            }
        }
        else if (name == "close") {
            port.addEventListener("close", _listener);
        }
        else {
            throw new Error(`Unknown event: "${name}"`);
        }
        listeners.set(listener, _listener);
        return this;
    };
    port.off = port.removeListener = function (name, listener) {
        if (name == "message") {
            port.removeEventListener("message", listeners.get(listener));
        }
        else if (name == "messageerror") {
            port.removeEventListener("messageerror", listeners.get(listener));
        }
        else if (name == "close") {
            port.removeEventListener("close", listeners.get(listener));
        }
        else {
            throw new Error(`Unknown event: "${name}"`);
        }
        listeners.delete(listener);
        return this;
    };
    port[_13_message_port_js_1.nodeWorkerThreadCloseCb] = () => {
        port.dispatchEvent(new Event("close"));
    };
    port.unref = () => {
        port[_13_message_port_js_1.refMessagePort](false);
    };
    port.ref = () => {
        port[_13_message_port_js_1.refMessagePort](true);
    };
    const webPostMessage = port.postMessage;
    port.postMessage = (message, transferList) => {
        for (let i = 0; i < transferList?.length; i++) {
            const item = transferList[i];
            if (item[util_ts_1.untransferableSymbol] === true) {
                throw new DOMException("Value not transferable", "DataCloneError");
            }
        }
        return FunctionPrototypeCall(webPostMessage, port, message, transferList);
    };
    port.once = (name, listener) => {
        const fn = (event) => {
            port.off(name, fn);
            return listener(event);
        };
        port.on(name, fn);
    };
    return port;
}
// TODO(@marvinhagemeister): Recursively iterating over all message
// properties seems slow.
// Maybe there is a way we can patch the prototype of MessagePort _only_
// inside worker_threads? For now correctness is more important than perf.
// deno-lint-ignore no-explicit-any
function patchMessagePortIfFound(data, seen = new SafeSet()) {
    if (data === null || typeof data !== "object" || seen.has(data)) {
        return;
    }
    seen.add(data);
    if (ObjectPrototypeIsPrototypeOf(_13_message_port_js_1.MessagePortPrototype, data)) {
        webMessagePortToNodeMessagePort(data);
    }
    else {
        for (const obj in data) {
            if (ObjectHasOwn(data, obj)) {
                patchMessagePortIfFound(data[obj], seen);
            }
        }
    }
}
const defaultExport = {
    markAsUntransferable,
    moveMessagePortToContext,
    receiveMessageOnPort,
    MessagePort: _13_message_port_js_1.MessagePort,
    MessageChannel: NodeMessageChannel,
    BroadcastChannel: _01_broadcast_channel_js_1.BroadcastChannel,
    Worker: NodeWorker,
    getEnvironmentData,
    setEnvironmentData,
    SHARE_ENV: exports.SHARE_ENV,
    threadId,
    workerData,
    resourceLimits: exports.resourceLimits,
    parentPort,
    isMainThread: exports.isMainThread,
};
exports.default = defaultExport;
