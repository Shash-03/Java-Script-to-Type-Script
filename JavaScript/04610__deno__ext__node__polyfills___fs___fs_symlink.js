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
exports.symlinkPromise = void 0;
exports.symlink = symlink;
exports.symlinkSync = symlinkSync;
const mod_js_1 = require("ext:core/mod.js");
const _fs_common_ts_1 = require("ext:deno_node/_fs/_fs_common.ts");
const util_mjs_1 = require("ext:deno_node/internal/util.mjs");
const validators_mjs_1 = require("ext:deno_node/internal/validators.mjs");
const utils_mjs_1 = require("ext:deno_node/internal/fs/utils.mjs");
const pathModule = __importStar(require("node:path"));
const os_ts_1 = require("ext:deno_node/_util/os.ts");
const _fs_stat_ts_1 = require("ext:deno_node/_fs/_fs_stat.ts");
const { PromisePrototypeThen } = mod_js_1.primordials;
function symlink(target, path, linkType, callback) {
    if (callback === undefined) {
        callback = linkType;
        linkType = undefined;
    }
    else {
        (0, validators_mjs_1.validateOneOf)(linkType, "type", [
            "dir",
            "file",
            "junction",
            null,
            undefined,
        ]);
    }
    callback = (0, _fs_common_ts_1.makeCallback)(callback);
    target = (0, utils_mjs_1.getValidatedPathToString)(target, "target");
    path = (0, utils_mjs_1.getValidatedPathToString)(path);
    if (os_ts_1.isWindows && !linkType) {
        let absoluteTarget;
        try {
            // Symlinks targets can be relative to the newly created path.
            // Calculate absolute file name of the symlink target, and check
            // if it is a directory. Ignore resolve error to keep symlink
            // errors consistent between platforms if invalid path is
            // provided.
            absoluteTarget = pathModule.resolve(path, "..", target);
        }
        catch {
            // Continue regardless of error.
        }
        if (absoluteTarget !== undefined) {
            (0, _fs_stat_ts_1.stat)(absoluteTarget, (err, stat) => {
                const resolvedType = !err && stat.isDirectory() ? "dir" : "file";
                PromisePrototypeThen(Deno.symlink(target, path, { type: resolvedType }), () => callback(null), callback);
            });
            return;
        }
    }
    PromisePrototypeThen(Deno.symlink(target, path, { type: linkType ?? "file" }), () => callback(null), callback);
}
exports.symlinkPromise = (0, util_mjs_1.promisify)(symlink);
function symlinkSync(target, path, type) {
    (0, validators_mjs_1.validateOneOf)(type, "type", ["dir", "file", "junction", null, undefined]);
    target = (0, utils_mjs_1.getValidatedPathToString)(target, "target");
    path = (0, utils_mjs_1.getValidatedPathToString)(path);
    if (os_ts_1.isWindows && !type) {
        const absoluteTarget = pathModule.resolve(path, "..", target);
        if ((0, _fs_stat_ts_1.statSync)(absoluteTarget, { bigint: false, throwIfNoEntry: false })
            ?.isDirectory()) {
            type = "dir";
        }
    }
    Deno.symlinkSync(target, path, { type: type ?? "file" });
}
