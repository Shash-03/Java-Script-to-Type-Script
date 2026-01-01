"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const node_fs_1 = require("node:fs");
const assert_1 = require("@std/assert");
const _test_utils_ts_1 = require("../_test_utils.ts");
Deno.test({
    name: "ASYNC: get a file Stats (lstat)",
    async fn() {
        const file = Deno.makeTempFileSync();
        await new Promise((resolve, reject) => {
            (0, node_fs_1.lstat)(file, (err, stat) => {
                if (err)
                    reject(err);
                resolve(stat);
            });
        })
            .then((stat) => {
            (0, _test_utils_ts_1.assertStats)(stat, Deno.lstatSync(file));
        }, () => (0, assert_1.fail)())
            .finally(() => {
            Deno.removeSync(file);
        });
    },
});
Deno.test({
    name: "SYNC: get a file Stats (lstat)",
    fn() {
        const file = Deno.makeTempFileSync();
        (0, _test_utils_ts_1.assertStats)((0, node_fs_1.lstatSync)(file), Deno.lstatSync(file));
    },
});
Deno.test({
    name: "ASYNC: get a file BigInt Stats (lstat)",
    async fn() {
        const file = Deno.makeTempFileSync();
        await new Promise((resolve, reject) => {
            (0, node_fs_1.lstat)(file, { bigint: true }, (err, stat) => {
                if (err)
                    reject(err);
                resolve(stat);
            });
        })
            .then((stat) => (0, _test_utils_ts_1.assertStatsBigInt)(stat, Deno.lstatSync(file)), () => (0, assert_1.fail)())
            .finally(() => Deno.removeSync(file));
    },
});
Deno.test({
    name: "SYNC: BigInt Stats (lstat)",
    fn() {
        const file = Deno.makeTempFileSync();
        (0, _test_utils_ts_1.assertStatsBigInt)((0, node_fs_1.lstatSync)(file, { bigint: true }), Deno.lstatSync(file));
    },
});
Deno.test("[std/node/fs] lstat callback isn't called twice if error is thrown", async () => {
    const tempFile = await Deno.makeTempFile();
    const importUrl = new URL("node:fs", import.meta.url);
    await (0, _test_utils_ts_1.assertCallbackErrorUncaught)({
        prelude: `import { lstat } from ${JSON.stringify(importUrl)}`,
        invocation: `lstat(${JSON.stringify(tempFile)}, `,
        async cleanup() {
            await Deno.remove(tempFile);
        },
    });
});
