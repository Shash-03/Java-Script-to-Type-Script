"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const assert_1 = require("@std/assert");
const node_buffer_1 = require("node:buffer");
const node_fs_1 = require("node:fs");
const node_process_1 = require("node:process");
const node_util_1 = require("node:util");
const path_1 = require("@std/path");
const prefix = Deno.build.os === "windows"
    ? node_process_1.env.TEMP + "\\"
    : (node_process_1.env.TMPDIR || "/tmp") + "/";
const doesNotExists = "/does/not/exists/";
const options = { encoding: "ascii" };
const badOptions = { encoding: "bogus" };
const mkdtempP = (0, node_util_1.promisify)(node_fs_1.mkdtemp);
Deno.test({
    name: "[node/fs] mkdtemp",
    fn: async () => {
        const directory = await mkdtempP(prefix);
        (0, assert_1.assert)((0, node_fs_1.existsSync)(directory));
        Deno.removeSync(directory);
    },
});
Deno.test({
    name: "[node/fs] mkdtemp (does not exists)",
    fn: async () => {
        await (0, assert_1.assertRejects)(() => mkdtempP(doesNotExists));
    },
});
Deno.test({
    name: "[node/fs] mkdtemp (with options)",
    fn: async () => {
        const directory = await mkdtempP(prefix, options);
        (0, assert_1.assert)((0, node_fs_1.existsSync)(directory));
        Deno.removeSync(directory);
    },
});
Deno.test({
    name: "[node/fs] mkdtemp (with bad options)",
    fn: async () => {
        // @ts-expect-error No overload matches this call
        await (0, assert_1.assertRejects)(() => mkdtempP(prefix, badOptions));
    },
});
Deno.test({
    name: "[node/fs] mkdtemp (buffer encoding)",
    fn: async () => {
        const dirBuffer = await mkdtempP(prefix, { encoding: "buffer" });
        (0, assert_1.assert)(dirBuffer instanceof node_buffer_1.Buffer);
        const directory = dirBuffer.toString();
        (0, assert_1.assert)((0, node_fs_1.existsSync)(directory));
        Deno.removeSync(directory);
    },
});
Deno.test({
    name: "[node/fs] mkdtemp assert error",
    fn: async () => {
        const recursiveDir = (0, path_1.join)("noop", prefix);
        try {
            await mkdtempP(recursiveDir);
            (0, assert_1.fail)("mkdtemp should have failed");
        }
        catch (err) {
            // deno-lint-ignore no-explicit-any
            (0, assert_1.assert)(err.code === "ENOENT");
            // deno-lint-ignore no-explicit-any
            (0, assert_1.assert)(err.syscall === "mkdtemp");
            // deno-lint-ignore no-explicit-any
            (0, assert_1.assert)(err.path === recursiveDir + "XXXXXX");
        }
    },
});
Deno.test({
    name: "[node/fs] mkdtempSync",
    fn: () => {
        const directory = (0, node_fs_1.mkdtempSync)(prefix);
        const dirExists = (0, node_fs_1.existsSync)(directory);
        Deno.removeSync(directory);
        (0, assert_1.assert)(dirExists);
    },
});
Deno.test({
    name: "[node/fs] mkdtempSync (does not exists)",
    fn: () => {
        (0, assert_1.assertThrows)(() => (0, node_fs_1.mkdtempSync)(doesNotExists));
    },
});
Deno.test({
    name: "[node/fs] mkdtempSync (with options)",
    fn: () => {
        const directory = (0, node_fs_1.mkdtempSync)(prefix, options);
        const dirExists = (0, node_fs_1.existsSync)(directory);
        Deno.removeSync(directory);
        (0, assert_1.assert)(dirExists);
    },
});
Deno.test({
    name: "[node/fs] mkdtempSync (with bad options)",
    fn: () => {
        // @ts-expect-error No overload matches this call
        (0, assert_1.assertThrows)(() => (0, node_fs_1.mkdtempSync)(prefix, badOptions));
    },
});
Deno.test({
    name: "[node/fs] mkdtempSync (buffer encoding)",
    fn: () => {
        const dirBuffer = (0, node_fs_1.mkdtempSync)(prefix, { encoding: "buffer" });
        (0, assert_1.assert)(dirBuffer instanceof node_buffer_1.Buffer);
        const directory = dirBuffer.toString();
        (0, assert_1.assert)((0, node_fs_1.existsSync)(directory));
        Deno.removeSync(directory);
    },
});
Deno.test({
    name: "[node/fs] mkdtempSync assert error",
    fn: () => {
        const recursiveDir = (0, path_1.join)("noop", prefix);
        try {
            (0, node_fs_1.mkdtempSync)(recursiveDir);
            (0, assert_1.fail)("mkdtemp should have failed");
        }
        catch (err) {
            // deno-lint-ignore no-explicit-any
            (0, assert_1.assert)(err.code === "ENOENT");
            // deno-lint-ignore no-explicit-any
            (0, assert_1.assert)(err.syscall === "mkdtemp");
            // deno-lint-ignore no-explicit-any
            (0, assert_1.assert)(err.path === recursiveDir + "XXXXXX");
        }
    },
});
