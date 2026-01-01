"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
Object.defineProperty(exports, "__esModule", { value: true });
exports.accessPromise = void 0;
exports.access = access;
exports.accessSync = accessSync;
// TODO(petamoriken): enable prefer-primordials for node polyfills
// deno-lint-ignore-file prefer-primordials
const _fs_common_ts_1 = require("ext:deno_node/_fs/_fs_common.ts");
const constants_ts_1 = require("ext:deno_node/internal_binding/constants.ts");
const uv_ts_1 = require("ext:deno_node/internal_binding/uv.ts");
const utils_mjs_1 = require("ext:deno_node/internal/fs/utils.mjs");
const util_mjs_1 = require("ext:deno_node/internal/util.mjs");
function access(path, mode, callback) {
    if (typeof mode === "function") {
        callback = mode;
        mode = constants_ts_1.fs.F_OK;
    }
    path = (0, utils_mjs_1.getValidatedPath)(path).toString();
    mode = (0, utils_mjs_1.getValidMode)(mode, "access");
    const cb = (0, _fs_common_ts_1.makeCallback)(callback);
    Deno.lstat(path).then((info) => {
        if (info.mode === null) {
            // If the file mode is unavailable, we pretend it has
            // the permission
            cb(null);
            return;
        }
        let m = +mode || 0;
        let fileMode = +info.mode || 0;
        if (Deno.build.os === "windows") {
            m &= ~constants_ts_1.fs.X_OK; // Ignore the X_OK bit on Windows
        }
        else if (info.uid === Deno.uid()) {
            // If the user is the owner of the file, then use the owner bits of
            // the file permission
            fileMode >>= 6;
        }
        // TODO(kt3k): Also check the case when the user belong to the group
        // of the file
        if ((m & fileMode) === m) {
            // all required flags exist
            cb(null);
        }
        else {
            // some required flags don't
            // deno-lint-ignore no-explicit-any
            const e = new Error(`EACCES: permission denied, access '${path}'`);
            e.path = path;
            e.syscall = "access";
            e.errno = uv_ts_1.codeMap.get("EACCES");
            e.code = "EACCES";
            cb(e);
        }
    }, (err) => {
        if (err instanceof Deno.errors.NotFound) {
            // deno-lint-ignore no-explicit-any
            const e = new Error(`ENOENT: no such file or directory, access '${path}'`);
            e.path = path;
            e.syscall = "access";
            e.errno = uv_ts_1.codeMap.get("ENOENT");
            e.code = "ENOENT";
            cb(e);
        }
        else {
            cb(err);
        }
    });
}
exports.accessPromise = (0, util_mjs_1.promisify)(access);
function accessSync(path, mode) {
    path = (0, utils_mjs_1.getValidatedPath)(path).toString();
    mode = (0, utils_mjs_1.getValidMode)(mode, "access");
    try {
        const info = Deno.lstatSync(path.toString());
        if (info.mode === null) {
            // If the file mode is unavailable, we pretend it has
            // the permission
            return;
        }
        let m = +mode || 0;
        let fileMode = +info.mode || 0;
        if (Deno.build.os === "windows") {
            m &= ~constants_ts_1.fs.X_OK; // Ignore the X_OK bit on Windows
        }
        else if (info.uid === Deno.uid()) {
            // If the user is the owner of the file, then use the owner bits of
            // the file permission
            fileMode >>= 6;
        }
        // TODO(kt3k): Also check the case when the user belong to the group
        // of the file
        if ((m & fileMode) === m) {
            // all required flags exist
        }
        else {
            // some required flags don't
            // deno-lint-ignore no-explicit-any
            const e = new Error(`EACCES: permission denied, access '${path}'`);
            e.path = path;
            e.syscall = "access";
            e.errno = uv_ts_1.codeMap.get("EACCES");
            e.code = "EACCES";
            throw e;
        }
    }
    catch (err) {
        if (err instanceof Deno.errors.NotFound) {
            // deno-lint-ignore no-explicit-any
            const e = new Error(`ENOENT: no such file or directory, access '${path}'`);
            e.path = path;
            e.syscall = "access";
            e.errno = uv_ts_1.codeMap.get("ENOENT");
            e.code = "ENOENT";
            throw e;
        }
        else {
            throw err;
        }
    }
}
