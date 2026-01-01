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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.writev = writev;
exports.writevSync = writevSync;
exports.writevPromise = writevPromise;
// TODO(petamoriken): enable prefer-primordials for node polyfills
// deno-lint-ignore-file prefer-primordials
const node_buffer_1 = require("node:buffer");
const node_process_1 = __importDefault(require("node:process"));
const utils_mjs_1 = require("ext:deno_node/internal/fs/utils.mjs");
const utils_mjs_2 = require("ext:deno_node/internal/fs/utils.mjs");
const _fs_common_ts_1 = require("ext:deno_node/_fs/_fs_common.ts");
const io = __importStar(require("ext:deno_io/12_io.js"));
const ops_1 = require("ext:core/ops");
/**
 * Write an array of `ArrayBufferView`s to the file specified by `fd` using`writev()`.
 *
 * `position` is the offset from the beginning of the file where this data
 * should be written. If `typeof position !== 'number'`, the data will be written
 * at the current position.
 *
 * The callback will be given three arguments: `err`, `bytesWritten`, and`buffers`. `bytesWritten` is how many bytes were written from `buffers`.
 *
 * If this method is `util.promisify()` ed, it returns a promise for an`Object` with `bytesWritten` and `buffers` properties.
 *
 * It is unsafe to use `fs.writev()` multiple times on the same file without
 * waiting for the callback. For this scenario, use {@link createWriteStream}.
 *
 * On Linux, positional writes don't work when the file is opened in append mode.
 * The kernel ignores the position argument and always appends the data to
 * the end of the file.
 * @since v12.9.0
 */
function writev(fd, buffers, position, callback) {
    const innerWritev = async (fd, buffers, position) => {
        const chunks = [];
        const offset = 0;
        for (let i = 0; i < buffers.length; i++) {
            if (node_buffer_1.Buffer.isBuffer(buffers[i])) {
                chunks.push(buffers[i]);
            }
            else {
                chunks.push(node_buffer_1.Buffer.from(buffers[i]));
            }
        }
        if (typeof position === "number") {
            await (0, ops_1.op_fs_seek_async)(fd, position, io.SeekMode.Start);
        }
        const buffer = node_buffer_1.Buffer.concat(chunks);
        let currentOffset = 0;
        while (currentOffset < buffer.byteLength) {
            currentOffset += await io.writeSync(fd, buffer.subarray(currentOffset));
        }
        return currentOffset - offset;
    };
    fd = (0, utils_mjs_2.getValidatedFd)(fd);
    (0, utils_mjs_1.validateBufferArray)(buffers);
    callback = (0, _fs_common_ts_1.maybeCallback)(callback || position);
    if (buffers.length === 0) {
        node_process_1.default.nextTick(callback, null, 0, buffers);
        return;
    }
    if (typeof position !== "number")
        position = null;
    innerWritev(fd, buffers, position).then((nwritten) => callback(null, nwritten, buffers), (err) => callback(err));
}
/**
 * For detailed information, see the documentation of the asynchronous version of
 * this API: {@link writev}.
 * @since v12.9.0
 * @return The number of bytes written.
 */
function writevSync(fd, buffers, position) {
    const innerWritev = (fd, buffers, position) => {
        const chunks = [];
        const offset = 0;
        for (let i = 0; i < buffers.length; i++) {
            if (node_buffer_1.Buffer.isBuffer(buffers[i])) {
                chunks.push(buffers[i]);
            }
            else {
                chunks.push(node_buffer_1.Buffer.from(buffers[i]));
            }
        }
        if (typeof position === "number") {
            (0, ops_1.op_fs_seek_sync)(fd, position, io.SeekMode.Start);
        }
        const buffer = node_buffer_1.Buffer.concat(chunks);
        let currentOffset = 0;
        while (currentOffset < buffer.byteLength) {
            currentOffset += io.writeSync(fd, buffer.subarray(currentOffset));
        }
        return currentOffset - offset;
    };
    fd = (0, utils_mjs_2.getValidatedFd)(fd);
    (0, utils_mjs_1.validateBufferArray)(buffers);
    if (buffers.length === 0) {
        return 0;
    }
    if (typeof position !== "number")
        position = null;
    return innerWritev(fd, buffers, position);
}
function writevPromise(fd, buffers, position) {
    return new Promise((resolve, reject) => {
        writev(fd, buffers, position, (err, bytesWritten, buffers) => {
            if (err)
                reject(err);
            else
                resolve({ bytesWritten, buffers });
        });
    });
}
