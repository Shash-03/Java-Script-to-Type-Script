"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const node_crypto_1 = require("node:crypto");
const node_buffer_1 = require("node:buffer");
const node_stream_1 = require("node:stream");
const assert_1 = require("@std/assert");
// https://github.com/denoland/deno/issues/18140
Deno.test({
    name: "[node/crypto] createHmac digest",
    fn() {
        (0, assert_1.assertEquals)((0, node_crypto_1.createHmac)("sha256", "secret").update("hello").digest("hex"), "88aab3ede8d3adf94d26ab90d3bafd4a2083070c3bcce9c014ee04a443847c0b");
    },
});
Deno.test({
    name: "[node/crypto] createHash digest",
    fn() {
        (0, assert_1.assertEquals)((0, node_crypto_1.createHash)("sha256").update("hello").digest("hex"), "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824");
    },
});
Deno.test("[node/crypto.Hash] basic usage - buffer output", () => {
    const d = (0, node_crypto_1.createHash)("sha1").update("abc").update("def").digest();
    (0, assert_1.assertEquals)(d, node_buffer_1.Buffer.from([
        0x1f,
        0x8a,
        0xc1,
        0xf,
        0x23,
        0xc5,
        0xb5,
        0xbc,
        0x11,
        0x67,
        0xbd,
        0xa8,
        0x4b,
        0x83,
        0x3e,
        0x5c,
        0x5,
        0x7a,
        0x77,
        0xd2,
    ]));
});
Deno.test("[node/crypto.Hash] basic usage - hex output", () => {
    const d = (0, node_crypto_1.createHash)("sha1").update("abc").update("def").digest("hex");
    (0, assert_1.assertEquals)(d, "1f8ac10f23c5b5bc1167bda84b833e5c057a77d2");
});
Deno.test("[node/crypto.Hash] basic usage - base64 output", () => {
    const d = (0, node_crypto_1.createHash)("sha1").update("abc").update("def").digest("base64");
    (0, assert_1.assertEquals)(d, "H4rBDyPFtbwRZ72oS4M+XAV6d9I=");
});
Deno.test("[node/crypto.Hash] basic usage - base64url output", () => {
    const d = (0, node_crypto_1.createHash)("sha1").update("abc").update("def").digest("base64url");
    (0, assert_1.assertEquals)(d, "H4rBDyPFtbwRZ72oS4M-XAV6d9I");
});
Deno.test("[node/crypto.Hash] streaming usage", async () => {
    const source = node_stream_1.Readable.from(["abc", "def"]);
    const hash = (0, node_crypto_1.createHash)("sha1");
    const dest = source.pipe(hash);
    const result = await new Promise((resolve, _) => {
        let buffer = node_buffer_1.Buffer.from([]);
        dest.on("data", (data) => {
            buffer = node_buffer_1.Buffer.concat([buffer, data]);
        });
        dest.on("end", () => {
            resolve(buffer);
        });
    });
    (0, assert_1.assertEquals)(result, node_buffer_1.Buffer.from([
        0x1f,
        0x8a,
        0xc1,
        0xf,
        0x23,
        0xc5,
        0xb5,
        0xbc,
        0x11,
        0x67,
        0xbd,
        0xa8,
        0x4b,
        0x83,
        0x3e,
        0x5c,
        0x5,
        0x7a,
        0x77,
        0xd2,
    ]));
});
Deno.test("[node/crypto.getHashes]", () => {
    for (const algorithm of (0, node_crypto_1.getHashes)()) {
        const d = (0, node_crypto_1.createHash)(algorithm).update("abc").digest();
        (0, assert_1.assert)(d instanceof node_buffer_1.Buffer);
        (0, assert_1.assert)(d.length > 0);
    }
});
Deno.test("[node/crypto.hash] supports buffer args", () => {
    const buffer = node_buffer_1.Buffer.from("abc");
    const d = (0, node_crypto_1.createHash)("sha1").update(buffer).digest("hex");
    (0, assert_1.assertEquals)(d, "a9993e364706816aba3e25717850c26c9cd0d89d");
});
Deno.test("[node/crypto.hash] does not leak", () => {
    const hasher = (0, node_crypto_1.createHash)("sha1");
    hasher.update("abc");
});
Deno.test("[node/crypto.hash] oneshot hash API", () => {
    const d = (0, node_crypto_1.hash)("sha1", "Node.js");
    (0, assert_1.assertEquals)(d, "10b3493287f831e81a438811a1ffba01f8cec4b7");
});
Deno.test("[node/crypto.hash] shake-128 alias", () => {
    const d = (0, node_crypto_1.hash)("shake-128", "Node.js", "base64url");
    (0, assert_1.assertEquals)(d, "Nkx9-EgHpFkeXY5OPsL0rg");
});
Deno.test("[node/crypto.hash] shake-256 alias", () => {
    const d = (0, node_crypto_1.hash)("shake-256", "Node.js", "base64url");
    (0, assert_1.assertEquals)(d, "JdelDxiwp92tkk9jYjEFPMlHD0gC8bMbYtHRCIM6TTQ");
});
Deno.test("[node/crypto.createHmac] should not print deprecation warning", async () => {
    const script = 'import crypto from "node:crypto"; crypto.createHmac("SHA256", "foo")';
    const child = new Deno.Command(Deno.execPath(), {
        args: ["eval", script],
        stdout: "piped",
        stderr: "piped",
    }).spawn();
    const { code, stderr } = await child.output();
    (0, assert_1.assertEquals)(code, 0);
    const decodedStderr = new TextDecoder().decode(stderr).trim();
    (0, assert_1.assertEquals)(decodedStderr, "");
});
