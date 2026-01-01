"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const node_fs_1 = require("node:fs");
const promises_1 = require("node:fs/promises");
const assert_1 = require("@std/assert");
const mock_1 = require("@std/testing/mock");
function wait(time) {
    return new Promise((resolve) => {
        setTimeout(resolve, time);
    });
}
Deno.test({
    name: "watching a file",
    async fn() {
        const file = Deno.makeTempFileSync();
        const result = [];
        const watcher = (0, node_fs_1.watch)(file, (eventType, filename) => result.push([eventType, filename]));
        await wait(100);
        Deno.writeTextFileSync(file, "something");
        await wait(100);
        watcher.close();
        await wait(100);
        (0, assert_1.assertEquals)(result.length >= 1, true);
    },
});
Deno.test({
    name: "watching a file with options",
    // TODO(bartlomieju): this test is flaky on CI
    ignore: true,
    async fn() {
        const file = Deno.makeTempFileSync();
        const spyFn = (0, mock_1.spy)();
        (0, node_fs_1.watchFile)(file, { interval: 10 }, spyFn);
        await wait(100);
        (0, assert_1.assertEquals)(spyFn.calls.length, 0);
        await Deno.writeTextFile(file, "something");
        await wait(100);
        (0, assert_1.assertEquals)(spyFn.calls.length, 1);
        (0, node_fs_1.unwatchFile)(file);
        await wait(100);
        (0, assert_1.assertEquals)(spyFn.calls.length, 1);
    },
});
Deno.test({
    name: "watch.unref() should work",
    sanitizeOps: false,
    sanitizeResources: false,
    async fn() {
        const file = Deno.makeTempFileSync();
        const watcher = (0, node_fs_1.watch)(file, () => { });
        // Wait for the watcher to be initialized
        await wait(10);
        // @ts-ignore node types are outdated in deno.
        watcher.unref();
    },
});
Deno.test({
    name: "node [fs/promises] watch should return async iterable",
    sanitizeOps: false,
    sanitizeResources: false,
    async fn() {
        const file = Deno.makeTempFileSync();
        Deno.writeTextFileSync(file, "foo");
        const result = [];
        const controller = new AbortController();
        const watcher = (0, promises_1.watch)(file, {
            // Node types resolved by the LSP clash with ours
            // deno-lint-ignore no-explicit-any
            signal: controller.signal,
        });
        const deferred = Promise.withResolvers();
        let stopLength = 0;
        setTimeout(async () => {
            Deno.writeTextFileSync(file, "something");
            controller.abort();
            stopLength = result.length;
            await wait(100);
            Deno.writeTextFileSync(file, "something else");
            await wait(100);
            deferred.resolve();
        }, 100);
        for await (const event of watcher) {
            result.push(event);
        }
        await deferred.promise;
        (0, assert_1.assertEquals)(result.length, stopLength);
        (0, assert_1.assert)(result.every((item) => typeof item.eventType === "string" && typeof item.filename === "string"));
    },
});
