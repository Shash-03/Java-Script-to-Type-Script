"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.opendirPromise = void 0;
exports.opendir = opendir;
exports.opendirSync = opendirSync;
const _fs_dir_ts_1 = __importDefault(require("ext:deno_node/_fs/_fs_dir.ts"));
const node_buffer_1 = require("node:buffer");
const utils_mjs_1 = require("ext:deno_node/internal/fs/utils.mjs");
const errors_ts_1 = require("ext:deno_node/internal/errors.ts");
const validators_mjs_1 = require("ext:deno_node/internal/validators.mjs");
const util_mjs_1 = require("ext:deno_node/internal/util.mjs");
const mod_js_1 = require("ext:core/mod.js");
const { StringPrototypeToString, } = mod_js_1.primordials;
function _validateFunction(callback) {
    (0, validators_mjs_1.validateFunction)(callback, "callback");
}
function getPathString(path) {
    if (node_buffer_1.Buffer.isBuffer(path)) {
        // deno-lint-ignore prefer-primordials
        return path.toString();
    }
    return StringPrototypeToString(path);
}
/** @link https://nodejs.org/api/fs.html#fsopendirsyncpath-options */
function opendir(path, options, callback) {
    callback = typeof options === "function" ? options : callback;
    _validateFunction(callback);
    path = getPathString((0, utils_mjs_1.getValidatedPath)(path));
    let err, dir;
    try {
        const { bufferSize } = (0, utils_mjs_1.getOptions)(options, {
            encoding: "utf8",
            bufferSize: 32,
        });
        (0, validators_mjs_1.validateInteger)(bufferSize, "options.bufferSize", 1, 4294967295);
        /** Throws if path is invalid */
        Deno.readDirSync(path);
        dir = new _fs_dir_ts_1.default(path);
    }
    catch (error) {
        err = (0, errors_ts_1.denoErrorToNodeError)(error, { syscall: "opendir" });
    }
    if (err) {
        callback(err);
    }
    else {
        callback(null, dir);
    }
}
/** @link https://nodejs.org/api/fs.html#fspromisesopendirpath-options */
exports.opendirPromise = (0, util_mjs_1.promisify)(opendir);
function opendirSync(path, options) {
    path = getPathString((0, utils_mjs_1.getValidatedPath)(path));
    const { bufferSize } = (0, utils_mjs_1.getOptions)(options, {
        encoding: "utf8",
        bufferSize: 32,
    });
    (0, validators_mjs_1.validateInteger)(bufferSize, "options.bufferSize", 1, 4294967295);
    try {
        /** Throws if path is invalid */
        Deno.readDirSync(path);
        return new _fs_dir_ts_1.default(path);
    }
    catch (err) {
        throw (0, errors_ts_1.denoErrorToNodeError)(err, { syscall: "opendir" });
    }
}
