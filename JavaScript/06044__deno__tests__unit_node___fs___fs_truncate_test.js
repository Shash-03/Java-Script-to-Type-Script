"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const assert_1 = require("@std/assert");
const node_fs_1 = require("node:fs");
Deno.test({
    name: "ASYNC: no callback function results in Error",
    fn() {
        (0, assert_1.assertThrows)(() => {
            // @ts-expect-error Argument of type 'number' is not assignable to parameter of type 'NoParamCallback'
            (0, node_fs_1.truncate)("some/path", 0);
        }, Error, "No callback function supplied");
    },
});
Deno.test({
    name: "ASYNC: truncate entire file contents",
    async fn() {
        const file = Deno.makeTempFileSync();
        await Deno.writeTextFile(file, "hello world");
        await new Promise((resolve, reject) => {
            (0, node_fs_1.truncate)(file, (err) => {
                if (err !== null)
                    reject();
                else
                    resolve();
            });
        })
            .then(() => {
            const fileInfo = Deno.lstatSync(file);
            (0, assert_1.assertEquals)(fileInfo.size, 0);
        }, () => {
            (0, assert_1.fail)("No error expected");
        })
            .finally(() => Deno.removeSync(file));
    },
});
Deno.test({
    name: "ASYNC: truncate file to a size of precisely len bytes",
    async fn() {
        const file = Deno.makeTempFileSync();
        await Deno.writeTextFile(file, "hello world");
        await new Promise((resolve, reject) => {
            (0, node_fs_1.truncate)(file, 3, (err) => {
                if (err !== null)
                    reject();
                else
                    resolve();
            });
        })
            .then(() => {
            const fileInfo = Deno.lstatSync(file);
            (0, assert_1.assertEquals)(fileInfo.size, 3);
        }, () => {
            (0, assert_1.fail)("No error expected");
        })
            .finally(() => Deno.removeSync(file));
    },
});
Deno.test({
    name: "SYNC: truncate entire file contents",
    fn() {
        const file = Deno.makeTempFileSync();
        try {
            (0, node_fs_1.truncateSync)(file);
            const fileInfo = Deno.lstatSync(file);
            (0, assert_1.assertEquals)(fileInfo.size, 0);
        }
        finally {
            Deno.removeSync(file);
        }
    },
});
Deno.test({
    name: "SYNC: truncate file to a size of precisely len bytes",
    fn() {
        const file = Deno.makeTempFileSync();
        try {
            (0, node_fs_1.truncateSync)(file, 3);
            const fileInfo = Deno.lstatSync(file);
            (0, assert_1.assertEquals)(fileInfo.size, 3);
        }
        finally {
            Deno.removeSync(file);
        }
    },
});
