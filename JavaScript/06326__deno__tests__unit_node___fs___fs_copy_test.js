"use strict";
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
// Copyright 2018-2025 the Deno authors. MIT license.
const path = __importStar(require("@std/path"));
const assert_1 = require("@std/assert");
const _test_utils_ts_1 = require("../_test_utils.ts");
const node_fs_1 = require("node:fs");
const destFile = "./destination.txt";
Deno.test({
    name: "[std/node/fs] copy file",
    fn: async () => {
        const sourceFile = Deno.makeTempFileSync();
        const err = await new Promise((resolve) => {
            (0, node_fs_1.copyFile)(sourceFile, destFile, (err) => resolve(err));
        });
        (0, assert_1.assert)(!err);
        (0, assert_1.assert)((0, node_fs_1.existsSync)(destFile));
        Deno.removeSync(sourceFile);
        Deno.removeSync(destFile);
    },
});
Deno.test({
    name: "[std/node/fs] copy file sync",
    fn: () => {
        const sourceFile = Deno.makeTempFileSync();
        (0, node_fs_1.copyFileSync)(sourceFile, destFile);
        (0, assert_1.assert)((0, node_fs_1.existsSync)(destFile));
        Deno.removeSync(sourceFile);
        Deno.removeSync(destFile);
    },
});
Deno.test("[std/node/fs] copyFile callback isn't called twice if error is thrown", async () => {
    // The correct behaviour is not to catch any errors thrown,
    // but that means there'll be an uncaught error and the test will fail.
    // So the only way to test this is to spawn a subprocess, and succeed if it has a non-zero exit code.
    // (assertRejects won't work because there's no way to catch the error.)
    const tempDir = await Deno.makeTempDir();
    const tempFile1 = path.join(tempDir, "file1.txt");
    const tempFile2 = path.join(tempDir, "file2.txt");
    await Deno.writeTextFile(tempFile1, "hello world");
    const importUrl = new URL("node:fs", import.meta.url);
    await (0, _test_utils_ts_1.assertCallbackErrorUncaught)({
        prelude: `import { copyFile } from ${JSON.stringify(importUrl)}`,
        invocation: `copyFile(${JSON.stringify(tempFile1)},
                          ${JSON.stringify(tempFile2)}, `,
        async cleanup() {
            await Deno.remove(tempDir, { recursive: true });
        },
    });
});
Deno.test("[std/node/fs] cp creates destination directory", async () => {
    const tempDir = await Deno.makeTempDir();
    const tempFile1 = path.join(tempDir, "file1.txt");
    const tempFile2 = path.join(tempDir, "dir", "file2.txt");
    await Deno.writeTextFile(tempFile1, "hello world");
    (0, node_fs_1.cpSync)(tempFile1, tempFile2);
    (0, assert_1.assert)((0, node_fs_1.existsSync)(tempFile2));
    await Deno.remove(tempDir, { recursive: true });
});
