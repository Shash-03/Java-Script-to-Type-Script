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
Object.defineProperty(exports, "__esModule", { value: true });
exports.kStateSymbol = void 0;
exports.newHandle = newHandle;
exports._createSocketHandle = _createSocketHandle;
const node_dns_1 = require("node:dns");
const validators_mjs_1 = require("ext:deno_node/internal/validators.mjs");
const errors_ts_1 = require("ext:deno_node/internal/errors.ts");
const udp_wrap_ts_1 = require("ext:deno_node/internal_binding/udp_wrap.ts");
const util_ts_1 = require("ext:deno_node/internal_binding/util.ts");
const uv_ts_1 = require("ext:deno_node/internal_binding/uv.ts");
const mod_js_1 = require("ext:core/mod.js");
const { FunctionPrototypeBind, MapPrototypeGet, Symbol } = mod_js_1.primordials;
exports.kStateSymbol = Symbol("kStateSymbol");
function lookup4(lookup, address, callback) {
    return lookup(address || "127.0.0.1", 4, callback);
}
function lookup6(lookup, address, callback) {
    return lookup(address || "::1", 6, callback);
}
function newHandle(type, lookup) {
    if (lookup === undefined) {
        lookup = node_dns_1.lookup;
    }
    else {
        (0, validators_mjs_1.validateFunction)(lookup, "lookup");
    }
    if (type === "udp4") {
        const handle = new udp_wrap_ts_1.UDP();
        handle.lookup = FunctionPrototypeBind(lookup4, handle, lookup);
        return handle;
    }
    if (type === "udp6") {
        const handle = new udp_wrap_ts_1.UDP();
        handle.lookup = FunctionPrototypeBind(lookup6, handle, lookup);
        handle.bind = handle.bind6;
        handle.connect = handle.connect6;
        handle.send = handle.send6;
        return handle;
    }
    throw new errors_ts_1.ERR_SOCKET_BAD_TYPE();
}
function _createSocketHandle(address, port, addressType, fd, flags) {
    const handle = newHandle(addressType);
    let err;
    if ((0, validators_mjs_1.isInt32)(fd) && fd > 0) {
        const type = (0, util_ts_1.guessHandleType)(fd);
        if (type !== "UDP") {
            err = MapPrototypeGet(uv_ts_1.codeMap, "EINVAL");
        }
        else {
            err = handle.open(fd);
        }
    }
    else if (port || address) {
        // deno-lint-ignore prefer-primordials
        err = handle.bind(address, port || 0, flags);
    }
    if (err) {
        handle.close();
        return err;
    }
    return handle;
}
exports.default = {
    kStateSymbol: exports.kStateSymbol,
    newHandle,
    _createSocketHandle,
};
