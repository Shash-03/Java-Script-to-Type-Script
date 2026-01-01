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
exports.getBinding = getBinding;
// TODO(petamoriken): enable prefer-primordials for node polyfills
// deno-lint-ignore-file prefer-primordials
const asyncWrap = __importStar(require("ext:deno_node/internal_binding/async_wrap.ts"));
const buffer = __importStar(require("ext:deno_node/internal_binding/buffer.ts"));
const cares_wrap_ts_1 = __importDefault(require("ext:deno_node/internal_binding/cares_wrap.ts"));
const constants = __importStar(require("ext:deno_node/internal_binding/constants.ts"));
const crypto = __importStar(require("ext:deno_node/internal_binding/crypto.ts"));
const pipeWrap = __importStar(require("ext:deno_node/internal_binding/pipe_wrap.ts"));
const streamWrap = __importStar(require("ext:deno_node/internal_binding/stream_wrap.ts"));
const stringDecoder = __importStar(require("ext:deno_node/internal_binding/string_decoder.ts"));
const symbols = __importStar(require("ext:deno_node/internal_binding/symbols.ts"));
const tcpWrap = __importStar(require("ext:deno_node/internal_binding/tcp_wrap.ts"));
const ttyWrap = __importStar(require("ext:deno_node/internal_binding/tty_wrap.ts"));
const types = __importStar(require("ext:deno_node/internal_binding/types.ts"));
const udpWrap = __importStar(require("ext:deno_node/internal_binding/udp_wrap.ts"));
const util = __importStar(require("ext:deno_node/internal_binding/util.ts"));
const uv = __importStar(require("ext:deno_node/internal_binding/uv.ts"));
const httpParser = __importStar(require("ext:deno_node/internal_binding/http_parser.ts"));
const modules = {
    "async_wrap": asyncWrap,
    buffer,
    "cares_wrap": cares_wrap_ts_1.default,
    config: {},
    constants,
    contextify: {},
    credentials: {},
    crypto,
    errors: {},
    fs: {},
    "fs_dir": {},
    "fs_event_wrap": {},
    "heap_utils": {},
    "http_parser": httpParser,
    icu: {},
    inspector: {},
    "js_stream": {},
    messaging: {},
    "module_wrap": {},
    "native_module": {},
    natives: {},
    options: {},
    os: {},
    performance: {},
    "pipe_wrap": pipeWrap,
    "process_methods": {},
    report: {},
    serdes: {},
    "signal_wrap": {},
    "spawn_sync": {},
    "stream_wrap": streamWrap,
    "string_decoder": stringDecoder,
    symbols,
    "task_queue": {},
    "tcp_wrap": tcpWrap,
    timers: {},
    "tls_wrap": {},
    "trace_events": {},
    "tty_wrap": ttyWrap,
    types,
    "udp_wrap": udpWrap,
    url: {},
    util,
    uv,
    v8: {},
    worker: {},
    zlib: {},
};
function getBinding(name) {
    const mod = modules[name];
    if (!mod) {
        throw new Error(`No such module: ${name}`);
    }
    return mod;
}
