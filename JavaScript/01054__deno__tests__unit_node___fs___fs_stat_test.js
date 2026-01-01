"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const _test_utils_ts_1 = require("../_test_utils.ts");
const node_fs_1 = require("node:fs");
const assert_1 = require("@std/assert");
Deno.test({
    name: "ASYNC: get a file Stats",
    async fn() {
        const file = Deno.makeTempFileSync();
        await new Promise((resolve, reject) => {
            (0, node_fs_1.stat)(file, (err, stat) => {
                if (err)
                    reject(err);
                resolve(stat);
            });
        })
            .then((stat) => (0, _test_utils_ts_1.assertStats)(stat, Deno.statSync(file)), () => (0, assert_1.fail)())
            .finally(() => Deno.removeSync(file));
    },
});
Deno.test({
    name: "SYNC: get a file Stats",
    fn() {
        const file = Deno.makeTempFileSync();
        (0, _test_utils_ts_1.assertStats)((0, node_fs_1.statSync)(file), Deno.statSync(file));
    },
});
Deno.test({
    name: "ASYNC: get a file BigInt Stats",
    async fn() {
        const file = Deno.makeTempFileSync();
        await new Promise((resolve, reject) => {
            (0, node_fs_1.stat)(file, { bigint: true }, (err, stat) => {
                if (err)
                    reject(err);
                resolve(stat);
            });
        })
            .then((stat) => (0, _test_utils_ts_1.assertStatsBigInt)(stat, Deno.statSync(file)), () => (0, assert_1.fail)())
            .finally(() => Deno.removeSync(file));
    },
});
Deno.test({
    name: "SYNC: get a file BigInt Stats",
    fn() {
        const file = Deno.makeTempFileSync();
        (0, _test_utils_ts_1.assertStatsBigInt)((0, node_fs_1.statSync)(file, { bigint: true }), Deno.statSync(file));
    },
});
Deno.test("[std/node/fs] stat callback isn't called twice if error is thrown", async () => {
    const tempFile = await Deno.makeTempFile();
    const importUrl = new URL("node:fs", import.meta.url);
    await (0, _test_utils_ts_1.assertCallbackErrorUncaught)({
        prelude: `import { stat } from ${JSON.stringify(importUrl)}`,
        invocation: `stat(${JSON.stringify(tempFile)}, `,
        async cleanup() {
            await Deno.remove(tempFile);
        },
    });
});
Deno.test({
    name: "[std/node/fs] stat default methods",
    fn() {
        // stats ctor is private
        // deno-lint-ignore no-explicit-any
        const stats = new node_fs_1.Stats();
        (0, assert_1.assertEquals)(stats.isFile(), false);
        (0, assert_1.assertEquals)(stats.isDirectory(), false);
        (0, assert_1.assertEquals)(stats.isBlockDevice(), false);
        (0, assert_1.assertEquals)(stats.isCharacterDevice(), false);
        (0, assert_1.assertEquals)(stats.isSymbolicLink(), false);
        (0, assert_1.assertEquals)(stats.isFIFO(), false);
        (0, assert_1.assertEquals)(stats.isSocket(), false);
    },
});
Deno.test({
    name: "[node/fs] stat invalid path error",
    async fn() {
        try {
            await new Promise((resolve, reject) => {
                (0, node_fs_1.stat)(
                // deno-lint-ignore no-explicit-any
                undefined, (err, stats) => err ? reject(err) : resolve(stats));
            });
            (0, assert_1.fail)();
        }
        catch (err) {
            (0, assert_1.assert)(err instanceof TypeError);
            // deno-lint-ignore no-explicit-any
            (0, assert_1.assertEquals)(err.code, "ERR_INVALID_ARG_TYPE");
        }
    },
});
Deno.test({
    name: "[node/fs] statSync invalid path error",
    fn() {
        try {
            // deno-lint-ignore no-explicit-any
            (0, node_fs_1.statSync)(undefined);
            (0, assert_1.fail)();
        }
        catch (err) {
            (0, assert_1.assert)(err instanceof TypeError);
            // deno-lint-ignore no-explicit-any
            (0, assert_1.assertEquals)(err.code, "ERR_INVALID_ARG_TYPE");
        }
    },
});
