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
// NOTE: This test requires building the extension separately (it is excluded
// from the workspace due to incompatible rusqlite feature requirements):
//   cargo build --manifest-path tests/sqlite_extension/Cargo.toml
const node_sqlite_1 = require("node:sqlite");
const assert_1 = require("@std/assert");
const path = __importStar(require("node:path"));
const extensionPath = (() => {
    const isWindows = Deno.build.os === "windows";
    const isMac = Deno.build.os === "darwin";
    const isLinux = Deno.build.os === "linux";
    const currentDir = new URL(".", import.meta.url).pathname;
    const denoDir = path.resolve(currentDir, "../..");
    let libPrefix = "";
    let libSuffix = "";
    if (isWindows) {
        libSuffix = "dll";
    }
    else if (isMac) {
        libPrefix = "lib";
        libSuffix = "dylib";
    }
    else if (isLinux) {
        libPrefix = "lib";
        libSuffix = "so";
    }
    else {
        throw new Error("Unsupported platform");
    }
    const targetDir = path.join(denoDir, "target", "debug");
    return path.join(targetDir, `${libPrefix}test_sqlite_extension.${libSuffix}`);
})();
const extensionExists = (() => {
    try {
        Deno.statSync(extensionPath);
        return true;
    }
    catch {
        return false;
    }
})();
Deno.test({
    name: "[node/sqlite] DatabaseSync loadExtension",
    ignore: !extensionExists,
    permissions: { read: true, write: true, ffi: true },
    fn() {
        const db = new node_sqlite_1.DatabaseSync(":memory:", {
            allowExtension: true,
            readOnly: false,
        });
        db.loadExtension(extensionPath);
        const stmt = db.prepare("SELECT test_func('Hello, World!') AS result");
        const { result } = stmt.get();
        (0, assert_1.assertEquals)(result, "Hello, World!");
        db.close();
    },
});
Deno.test({
    name: "[node/sqlite] DatabaseSync loadExtension with FFI permission denied",
    permissions: { read: true, write: true, ffi: false },
    fn() {
        (0, assert_1.assertThrows)(() => {
            new node_sqlite_1.DatabaseSync(":memory:", {
                allowExtension: true,
                readOnly: false,
            });
        }, Deno.errors.NotCapable);
    },
});
Deno.test({
    name: "[node/sqlite] DatabaseSync loadExtension with invalid path",
    permissions: { read: true, write: true, ffi: true },
    fn() {
        const db = new node_sqlite_1.DatabaseSync(":memory:", {
            allowExtension: true,
            readOnly: false,
        });
        // Loading a non-existent extension should throw
        (0, assert_1.assertThrows)(() => {
            db.loadExtension("/path/to/nonexistent/extension");
        }, Error);
        db.close();
    },
});
