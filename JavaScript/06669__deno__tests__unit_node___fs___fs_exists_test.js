"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const assert_1 = require("@std/assert");
const node_fs_1 = require("node:fs");
const node_util_1 = require("node:util");
const path_1 = require("@std/path");
const promises_1 = require("node:fs/promises");
Deno.test("[std/node/fs] exists", async function () {
    const availableFile = await new Promise((resolve) => {
        const tmpFilePath = Deno.makeTempFileSync();
        (0, node_fs_1.exists)(tmpFilePath, (exists) => {
            Deno.removeSync(tmpFilePath);
            resolve(exists);
        });
    });
    const notAvailableFile = await new Promise((resolve) => {
        (0, node_fs_1.exists)("./notAvailable.txt", (exists) => resolve(exists));
    });
    (0, assert_1.assertEquals)(availableFile, true);
    (0, assert_1.assertEquals)(notAvailableFile, false);
});
Deno.test("[std/node/fs] existsSync", function () {
    const tmpFilePath = Deno.makeTempFileSync();
    (0, assert_1.assertEquals)((0, node_fs_1.existsSync)(tmpFilePath), true);
    Deno.removeSync(tmpFilePath);
    (0, assert_1.assertEquals)((0, node_fs_1.existsSync)("./notAvailable.txt"), false);
});
Deno.test("[std/node/fs] promisify(exists)", async () => {
    const tmpFilePath = await Deno.makeTempFile();
    try {
        const existsPromisified = (0, node_util_1.promisify)(node_fs_1.exists);
        (0, assert_1.assert)(await existsPromisified(tmpFilePath));
        (0, assert_1.assert)(!await existsPromisified("./notAvailable.txt"));
    }
    finally {
        await Deno.remove(tmpFilePath);
    }
});
Deno.test("[std/node/fs] exists callback isn't called twice if error is thrown", async () => {
    // This doesn't use `assertCallbackErrorUncaught()` because `exists()` doesn't return a standard node callback, which is what it expects.
    const tempFile = await Deno.makeTempFile();
    const importUrl = new URL("node:fs", import.meta.url);
    const command = new Deno.Command(Deno.execPath(), {
        args: [
            "eval",
            "--no-check",
            `
      import { exists } from ${JSON.stringify(importUrl)};

      exists(${JSON.stringify(tempFile)}, (exists) => {
        // If the bug is present and the callback is called again with false (meaning an error occurred),
        // don't throw another error, so if the subprocess fails we know it had the correct behaviour.
        if (exists) throw new Error("success");
      });`,
        ],
    });
    const { success, stderr } = await command.output();
    await Deno.remove(tempFile);
    (0, assert_1.assert)(!success);
    (0, assert_1.assertStringIncludes)(new TextDecoder().decode(stderr), "Error: success");
});
Deno.test("[std/node/fs] exists should return false on invalid symlink", async () => {
    const tmpDir = await Deno.makeTempDir();
    const symlinkTarget = (0, path_1.join)(tmpDir, "noop.link");
    const symlinkPath = (0, path_1.join)(tmpDir, "link");
    try {
        await (0, promises_1.symlink)(symlinkTarget, symlinkPath);
        const isExists = await (0, node_util_1.promisify)(node_fs_1.exists)(symlinkPath);
        (0, assert_1.assert)(!isExists);
    }
    finally {
        await Deno.remove(tmpDir, { recursive: true });
    }
});
Deno.test("[std/node/fs] existsSync should return false on invalid symlink", async () => {
    const tmpDir = await Deno.makeTempDir();
    const symlinkTarget = (0, path_1.join)(tmpDir, "noop.link");
    const symlinkPath = (0, path_1.join)(tmpDir, "link");
    try {
        await (0, promises_1.symlink)(symlinkTarget, symlinkPath);
        (0, assert_1.assert)(!(0, node_fs_1.existsSync)(symlinkPath));
    }
    finally {
        await Deno.remove(tmpDir, { recursive: true });
    }
});
