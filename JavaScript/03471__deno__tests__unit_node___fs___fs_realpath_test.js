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
Deno.test("realpath", async function () {
    const tempFile = await Deno.makeTempFile();
    const tempFileAlias = tempFile + ".alias";
    await Deno.symlink(tempFile, tempFileAlias);
    const realPath = await new Promise((resolve, reject) => {
        (0, node_fs_1.realpath)(tempFile, (err, path) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(path);
        });
    });
    const realSymLinkPath = await new Promise((resolve, reject) => {
        (0, node_fs_1.realpath)(tempFileAlias, (err, path) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(path);
        });
    });
    (0, assert_1.assertEquals)(realPath, realSymLinkPath);
});
Deno.test("realpathSync", function () {
    const tempFile = Deno.makeTempFileSync();
    const tempFileAlias = tempFile + ".alias";
    Deno.symlinkSync(tempFile, tempFileAlias);
    const realPath = (0, node_fs_1.realpathSync)(tempFile);
    const realSymLinkPath = (0, node_fs_1.realpathSync)(tempFileAlias);
    (0, assert_1.assertEquals)(realPath, realSymLinkPath);
});
Deno.test("[std/node/fs] realpath callback isn't called twice if error is thrown", async () => {
    const tempDir = await Deno.makeTempDir();
    const tempFile = path.join(tempDir, "file.txt");
    const linkFile = path.join(tempDir, "link.txt");
    await Deno.writeTextFile(tempFile, "hello world");
    await Deno.symlink(tempFile, linkFile, { type: "file" });
    const importUrl = new URL("node:fs", import.meta.url);
    await (0, _test_utils_ts_1.assertCallbackErrorUncaught)({
        prelude: `import { realpath } from ${JSON.stringify(importUrl)}`,
        invocation: `realpath(${JSON.stringify(`${tempDir}/link.txt`)}, `,
        async cleanup() {
            await Deno.remove(tempDir, { recursive: true });
        },
    });
});
