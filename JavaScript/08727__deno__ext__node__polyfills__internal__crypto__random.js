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
exports.randomInt = exports.randomFillSync = exports.randomFill = exports.randomBytes = void 0;
exports.checkPrime = checkPrime;
exports.checkPrimeSync = checkPrimeSync;
exports.generatePrime = generatePrime;
exports.generatePrimeSync = generatePrimeSync;
exports.randomUUID = randomUUID;
// TODO(petamoriken): enable prefer-primordials for node polyfills
// deno-lint-ignore-file prefer-primordials
const mod_js_1 = require("ext:core/mod.js");
const ops_1 = require("ext:core/ops");
const { StringPrototypePadStart, StringPrototypeToString, } = mod_js_1.primordials;
const _utils_ts_1 = require("ext:deno_node/_utils.ts");
const _randomBytes_ts_1 = __importDefault(require("ext:deno_node/internal/crypto/_randomBytes.ts"));
const _randomFill_mjs_1 = __importStar(require("ext:deno_node/internal/crypto/_randomFill.mjs"));
const _randomInt_ts_1 = __importDefault(require("ext:deno_node/internal/crypto/_randomInt.ts"));
const validators_mjs_1 = require("ext:deno_node/internal/validators.mjs");
const types_ts_1 = require("ext:deno_node/internal/util/types.ts");
const errors_ts_1 = require("ext:deno_node/internal/errors.ts");
const node_buffer_1 = require("node:buffer");
var _randomBytes_ts_2 = require("ext:deno_node/internal/crypto/_randomBytes.ts");
Object.defineProperty(exports, "randomBytes", { enumerable: true, get: function () { return __importDefault(_randomBytes_ts_2).default; } });
var _randomFill_mjs_2 = require("ext:deno_node/internal/crypto/_randomFill.mjs");
Object.defineProperty(exports, "randomFill", { enumerable: true, get: function () { return __importDefault(_randomFill_mjs_2).default; } });
Object.defineProperty(exports, "randomFillSync", { enumerable: true, get: function () { return _randomFill_mjs_2.randomFillSync; } });
var _randomInt_ts_2 = require("ext:deno_node/internal/crypto/_randomInt.ts");
Object.defineProperty(exports, "randomInt", { enumerable: true, get: function () { return __importDefault(_randomInt_ts_2).default; } });
function checkPrime(candidate, options = {}, callback) {
    if (typeof options === "function") {
        callback = options;
        options = {};
    }
    (0, validators_mjs_1.validateFunction)(callback, "callback");
    (0, validators_mjs_1.validateObject)(options, "options");
    const { checks = 0, } = options;
    (0, validators_mjs_1.validateInt32)(checks, "options.checks", 0);
    let op = ops_1.op_node_check_prime_bytes_async;
    if (typeof candidate === "bigint") {
        if (candidate < 0) {
            throw new errors_ts_1.ERR_OUT_OF_RANGE("candidate", ">= 0", candidate);
        }
        op = ops_1.op_node_check_prime_async;
    }
    else if (!(0, types_ts_1.isAnyArrayBuffer)(candidate) && !(0, types_ts_1.isArrayBufferView)(candidate)) {
        throw new errors_ts_1.ERR_INVALID_ARG_TYPE("candidate", [
            "ArrayBuffer",
            "TypedArray",
            "Buffer",
            "DataView",
            "bigint",
        ], candidate);
    }
    op(candidate, checks).then((result) => {
        callback?.(null, result);
    }).catch((err) => {
        callback?.(err, false);
    });
}
function checkPrimeSync(candidate, options = {}) {
    (0, validators_mjs_1.validateObject)(options, "options");
    const { checks = 0, } = options;
    (0, validators_mjs_1.validateInt32)(checks, "options.checks", 0);
    if (typeof candidate === "bigint") {
        return (0, ops_1.op_node_check_prime)(candidate, checks);
    }
    else if (!(0, types_ts_1.isAnyArrayBuffer)(candidate) && !(0, types_ts_1.isArrayBufferView)(candidate)) {
        throw new errors_ts_1.ERR_INVALID_ARG_TYPE("candidate", [
            "ArrayBuffer",
            "TypedArray",
            "Buffer",
            "DataView",
            "bigint",
        ], candidate);
    }
    return (0, ops_1.op_node_check_prime_bytes)(candidate, checks);
}
function generatePrime(size, options = {}, callback) {
    (0, validators_mjs_1.validateInt32)(size, "size", 1);
    if (typeof options === "function") {
        callback = options;
        options = {};
    }
    (0, validators_mjs_1.validateFunction)(callback, "callback");
    const { bigint, } = validateRandomPrimeJob(size, options);
    (0, ops_1.op_node_gen_prime_async)(size).then((prime) => bigint ? arrayBufferToUnsignedBigInt(prime.buffer) : prime.buffer).then((prime) => {
        callback?.(null, prime);
    });
}
function generatePrimeSync(size, options = {}) {
    const { bigint, } = validateRandomPrimeJob(size, options);
    const prime = (0, ops_1.op_node_gen_prime)(size);
    if (bigint)
        return arrayBufferToUnsignedBigInt(prime.buffer);
    return prime.buffer;
}
function validateRandomPrimeJob(size, options) {
    (0, validators_mjs_1.validateInt32)(size, "size", 1);
    (0, validators_mjs_1.validateObject)(options, "options");
    let { safe = false, bigint = false, add, rem, } = options;
    (0, validators_mjs_1.validateBoolean)(safe, "options.safe");
    (0, validators_mjs_1.validateBoolean)(bigint, "options.bigint");
    if (add !== undefined) {
        if (typeof add === "bigint") {
            add = unsignedBigIntToBuffer(add, "options.add");
        }
        else if (!(0, types_ts_1.isAnyArrayBuffer)(add) && !(0, types_ts_1.isArrayBufferView)(add)) {
            throw new errors_ts_1.ERR_INVALID_ARG_TYPE("options.add", [
                "ArrayBuffer",
                "TypedArray",
                "Buffer",
                "DataView",
                "bigint",
            ], add);
        }
    }
    if (rem !== undefined) {
        if (typeof rem === "bigint") {
            rem = unsignedBigIntToBuffer(rem, "options.rem");
        }
        else if (!(0, types_ts_1.isAnyArrayBuffer)(rem) && !(0, types_ts_1.isArrayBufferView)(rem)) {
            throw new errors_ts_1.ERR_INVALID_ARG_TYPE("options.rem", [
                "ArrayBuffer",
                "TypedArray",
                "Buffer",
                "DataView",
                "bigint",
            ], rem);
        }
    }
    // TODO(@littledivy): safe, add and rem options are not implemented.
    if (safe || add || rem) {
        (0, _utils_ts_1.notImplemented)("safe, add and rem options are not implemented.");
    }
    return {
        safe,
        bigint,
        add,
        rem,
    };
}
/**
 * 48 is the ASCII code for '0', 97 is the ASCII code for 'a'.
 * @param {number} number An integer between 0 and 15.
 * @returns {number} corresponding to the ASCII code of the hex representation
 *                   of the parameter.
 */
const numberToHexCharCode = (number) => (number < 10 ? 48 : 87) + number;
/**
 * @param {ArrayBuffer} buf An ArrayBuffer.
 * @return {bigint}
 */
function arrayBufferToUnsignedBigInt(buf) {
    const length = buf.byteLength;
    const chars = Array(length * 2);
    const view = new DataView(buf);
    for (let i = 0; i < length; i++) {
        const val = view.getUint8(i);
        chars[2 * i] = numberToHexCharCode(val >> 4);
        chars[2 * i + 1] = numberToHexCharCode(val & 0xf);
    }
    return BigInt(`0x${String.fromCharCode(...chars)}`);
}
function unsignedBigIntToBuffer(bigint, name) {
    if (bigint < 0) {
        throw new errors_ts_1.ERR_OUT_OF_RANGE(name, ">= 0", bigint);
    }
    const hex = StringPrototypeToString(bigint, 16);
    const padded = StringPrototypePadStart(hex, hex.length + (hex.length % 2), 0);
    return node_buffer_1.Buffer.from(padded, "hex");
}
function randomUUID(options) {
    if (options !== undefined) {
        (0, validators_mjs_1.validateObject)(options, "options");
    }
    const { disableEntropyCache = false, } = options || {};
    (0, validators_mjs_1.validateBoolean)(disableEntropyCache, "options.disableEntropyCache");
    return globalThis.crypto.randomUUID();
}
exports.default = {
    checkPrime,
    checkPrimeSync,
    generatePrime,
    generatePrimeSync,
    randomUUID,
    randomInt: _randomInt_ts_1.default,
    randomBytes: _randomBytes_ts_1.default,
    randomFill: _randomFill_mjs_1.default,
    randomFillSync: _randomFill_mjs_1.randomFillSync,
};
