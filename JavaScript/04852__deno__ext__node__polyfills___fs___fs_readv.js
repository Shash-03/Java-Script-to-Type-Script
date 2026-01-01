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
exports.readv = readv;
exports.readvSync = readvSync;
const errors_ts_1 = require("ext:deno_node/internal/errors.ts");
const utils_mjs_1 = require("ext:deno_node/internal/fs/utils.mjs");
const _fs_common_ts_1 = require("ext:deno_node/_fs/_fs_common.ts");
const validators_mjs_1 = require("ext:deno_node/internal/validators.mjs");
const io = __importStar(require("ext:deno_io/12_io.js"));
const ops_1 = require("ext:core/ops");
const node_process_1 = __importDefault(require("node:process"));
const mod_js_1 = require("ext:core/mod.js");
const util_mjs_1 = require("ext:deno_node/internal/util.mjs");
const { ObjectDefineProperty, PromisePrototypeThen, TypedArrayPrototypeGetByteLength, } = mod_js_1.primordials;
function readv(fd, buffers, position, callback) {
    if (typeof fd !== "number") {
        throw new errors_ts_1.ERR_INVALID_ARG_TYPE("fd", "number", fd);
    }
    fd = (0, utils_mjs_1.getValidatedFd)(fd);
    (0, utils_mjs_1.validateBufferArray)(buffers);
    const cb = (0, _fs_common_ts_1.maybeCallback)(callback || position);
    let pos = null;
    if (typeof position === "number") {
        (0, validators_mjs_1.validateInteger)(position, "position", 0);
        pos = position;
    }
    if (buffers.length === 0) {
        node_process_1.default.nextTick(cb, null, 0, buffers);
        return;
    }
    const innerReadv = async (fd, buffers, position) => {
        if (typeof position === "number") {
            await (0, ops_1.op_fs_seek_async)(fd, position, io.SeekMode.Start);
        }
        let readTotal = 0;
        let readInBuf = 0;
        let bufIdx = 0;
        let buf = buffers[bufIdx];
        while (bufIdx < buffers.length) {
            const nread = await io.read(fd, buf);
            if (nread === null) {
                break;
            }
            readInBuf += nread;
            if (readInBuf === TypedArrayPrototypeGetByteLength(buf)) {
                readTotal += readInBuf;
                readInBuf = 0;
                bufIdx += 1;
                buf = buffers[bufIdx];
            }
        }
        readTotal += readInBuf;
        return readTotal;
    };
    PromisePrototypeThen(innerReadv(fd, buffers, pos), (numRead) => {
        cb(null, numRead, buffers);
    }, (err) => cb(err, -1, buffers));
}
ObjectDefineProperty(readv, util_mjs_1.customPromisifyArgs, {
    __proto__: null,
    value: ["bytesRead", "buffers"],
    enumerable: false,
});
function readvSync(fd, buffers, position = null) {
    if (typeof fd !== "number") {
        throw new errors_ts_1.ERR_INVALID_ARG_TYPE("fd", "number", fd);
    }
    fd = (0, utils_mjs_1.getValidatedFd)(fd);
    (0, utils_mjs_1.validateBufferArray)(buffers);
    if (buffers.length === 0) {
        return 0;
    }
    if (typeof position === "number") {
        (0, validators_mjs_1.validateInteger)(position, "position", 0);
        (0, ops_1.op_fs_seek_sync)(fd, position, io.SeekMode.Start);
    }
    let readTotal = 0;
    let readInBuf = 0;
    let bufIdx = 0;
    let buf = buffers[bufIdx];
    while (bufIdx < buffers.length) {
        const nread = io.readSync(fd, buf);
        if (nread === null) {
            break;
        }
        readInBuf += nread;
        if (readInBuf === TypedArrayPrototypeGetByteLength(buf)) {
            readTotal += readInBuf;
            readInBuf = 0;
            bufIdx += 1;
            buf = buffers[bufIdx];
        }
    }
    readTotal += readInBuf;
    return readTotal;
}
