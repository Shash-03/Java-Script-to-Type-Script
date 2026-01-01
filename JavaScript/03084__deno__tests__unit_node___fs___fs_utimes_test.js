"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const assert_1 = require("@std/assert");
const node_fs_1 = require("node:fs");
const randomDate = new Date(Date.now() + 1000);
Deno.test({
    name: "ASYNC: change the file system timestamps of the object referenced by path",
    async fn() {
        const file = Deno.makeTempFileSync();
        await new Promise((resolve, reject) => {
            (0, node_fs_1.utimes)(file, randomDate, randomDate, (err) => {
                if (err !== null)
                    reject();
                else
                    resolve();
            });
        })
            .then(() => {
            const fileInfo = Deno.lstatSync(file);
            (0, assert_1.assertEquals)(fileInfo.mtime, randomDate);
            (0, assert_1.assertEquals)(fileInfo.mtime, randomDate);
        }, () => {
            (0, assert_1.fail)("No error expected");
        })
            .finally(() => Deno.removeSync(file));
    },
});
Deno.test({
    name: "ASYNC: should throw error if atime is infinity",
    fn() {
        (0, assert_1.assertThrows)(() => {
            (0, node_fs_1.utimes)("some/path", Infinity, 0, (_err) => { });
        }, Error, "invalid atime, must not be infinity or NaN");
    },
});
Deno.test({
    name: "ASYNC: should throw error if atime is NaN",
    fn() {
        (0, assert_1.assertThrows)(() => {
            (0, node_fs_1.utimes)("some/path", "some string", 0, (_err) => { });
        }, Error, "invalid atime, must not be infinity or NaN");
    },
});
Deno.test({
    name: "SYNC: change the file system timestamps of the object referenced by path",
    fn() {
        const file = Deno.makeTempFileSync();
        try {
            (0, node_fs_1.utimesSync)(file, randomDate, randomDate);
            const fileInfo = Deno.lstatSync(file);
            (0, assert_1.assertEquals)(fileInfo.mtime, randomDate);
        }
        finally {
            Deno.removeSync(file);
        }
    },
});
Deno.test({
    name: "SYNC: should throw error if atime is NaN",
    fn() {
        (0, assert_1.assertThrows)(() => {
            (0, node_fs_1.utimesSync)("some/path", "some string", 0);
        }, Error, "invalid atime, must not be infinity or NaN");
    },
});
Deno.test({
    name: "SYNC: should throw error if atime is Infinity",
    fn() {
        (0, assert_1.assertThrows)(() => {
            (0, node_fs_1.utimesSync)("some/path", Infinity, 0);
        }, Error, "invalid atime, must not be infinity or NaN");
    },
});
