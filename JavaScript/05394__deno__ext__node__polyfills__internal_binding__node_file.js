"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
// Copyright Joyent, Inc. and other Node contributors.
//
// Permission is hereby granted, free of charge, to any person obtaining a
// copy of this software and associated documentation files (the
// "Software"), to deal in the Software without restriction, including
// without limitation the rights to use, copy, modify, merge, publish,
// distribute, sublicense, and/or sell copies of the Software, and to permit
// persons to whom the Software is furnished to do so, subject to the
// following conditions:
//
// The above copyright notice and this permission notice shall be included
// in all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
// OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
// NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
// USE OR OTHER DEALINGS IN THE SOFTWARE.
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
exports.writeBuffer = writeBuffer;
// This module ports:
// - https://github.com/nodejs/node/blob/master/src/node_file-inl.h
// - https://github.com/nodejs/node/blob/master/src/node_file.cc
// - https://github.com/nodejs/node/blob/master/src/node_file.h
const asserts_ts_1 = require("ext:deno_node/_util/asserts.ts");
const io = __importStar(require("ext:deno_io/12_io.js"));
const ops_1 = require("ext:core/ops");
const mod_js_1 = require("ext:core/mod.js");
const { ErrorPrototype, ObjectPrototypeIsPrototypeOf, SafeRegExp, StringPrototypeMatch, TypedArrayPrototypeGetByteLength, TypedArrayPrototypeSubarray, } = mod_js_1.primordials;
/**
 * Write to the given file from the given buffer synchronously.
 *
 * Implements sync part of WriteBuffer in src/node_file.cc
 * See: https://github.com/nodejs/node/blob/e9ed113/src/node_file.cc#L1818
 *
 * @param fs file descriptor
 * @param buffer the data to write
 * @param offset where in the buffer to start from
 * @param length how much to write
 * @param position if integer, position to write at in the file. if null, write from the current position
 * @param context context object for passing error number
 */
function writeBuffer(fd, buffer, offset, length, position, ctx) {
    (0, asserts_ts_1.assert)(offset >= 0, "offset should be greater or equal to 0");
    (0, asserts_ts_1.assert)(offset + length <= TypedArrayPrototypeGetByteLength(buffer), `buffer doesn't have enough data: byteLength = ${TypedArrayPrototypeGetByteLength(buffer)}, offset + length = ${offset +
        length}`);
    if (position) {
        (0, ops_1.op_fs_seek_sync)(fd, position, io.SeekMode.Current);
    }
    const subarray = TypedArrayPrototypeSubarray(buffer, offset, offset + length);
    try {
        return io.writeSync(fd, subarray);
    }
    catch (e) {
        ctx.errno = extractOsErrorNumberFromErrorMessage(e);
        return 0;
    }
}
function extractOsErrorNumberFromErrorMessage(e) {
    const match = ObjectPrototypeIsPrototypeOf(ErrorPrototype, e)
        ? StringPrototypeMatch(e.message, new SafeRegExp(/\(os error (\d+)\)/))
        : false;
    if (match) {
        return +match[1];
    }
    return 255; // Unknown error
}
