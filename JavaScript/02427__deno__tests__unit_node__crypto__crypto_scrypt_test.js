"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const node_crypto_1 = require("node:crypto");
const node_buffer_1 = require("node:buffer");
const assert_1 = require("@std/assert");
Deno.test("scrypt works correctly", async () => {
    const { promise, resolve } = Promise.withResolvers();
    (0, node_crypto_1.scrypt)("password", "salt", 32, (err, key) => {
        if (err)
            throw err;
        (0, assert_1.assertEquals)(key, node_buffer_1.Buffer.from([
            116,
            87,
            49,
            175,
            68,
            132,
            243,
            35,
            150,
            137,
            105,
            237,
            162,
            137,
            174,
            238,
            0,
            91,
            89,
            3,
            172,
            86,
            30,
            100,
            165,
            172,
            161,
            33,
            121,
            123,
            247,
            115,
        ]));
        resolve(true);
    });
    await promise;
});
Deno.test("scrypt works with options", async () => {
    const { promise, resolve } = Promise.withResolvers();
    (0, node_crypto_1.scrypt)("password", "salt", 32, {
        N: 512,
    }, (err, key) => {
        if (err)
            throw err;
        (0, assert_1.assertEquals)(key, node_buffer_1.Buffer.from([
            57,
            134,
            165,
            72,
            236,
            9,
            166,
            182,
            42,
            46,
            138,
            230,
            251,
            154,
            25,
            15,
            214,
            209,
            57,
            208,
            31,
            163,
            203,
            87,
            251,
            42,
            144,
            179,
            98,
            92,
            193,
            71,
        ]));
        resolve(true);
    });
    await promise;
});
Deno.test("scryptSync works correctly", () => {
    const key = (0, node_crypto_1.scryptSync)("password", "salt", 32);
    (0, assert_1.assertEquals)(key, node_buffer_1.Buffer.from([
        116,
        87,
        49,
        175,
        68,
        132,
        243,
        35,
        150,
        137,
        105,
        237,
        162,
        137,
        174,
        238,
        0,
        91,
        89,
        3,
        172,
        86,
        30,
        100,
        165,
        172,
        161,
        33,
        121,
        123,
        247,
        115,
    ]));
});
Deno.test("scryptSync with options works correctly", () => {
    const key = (0, node_crypto_1.scryptSync)("password", "salt", 32, { N: 512 });
    (0, assert_1.assertEquals)(key, node_buffer_1.Buffer.from([
        57,
        134,
        165,
        72,
        236,
        9,
        166,
        182,
        42,
        46,
        138,
        230,
        251,
        154,
        25,
        15,
        214,
        209,
        57,
        208,
        31,
        163,
        203,
        87,
        251,
        42,
        144,
        179,
        98,
        92,
        193,
        71,
    ]));
});
Deno.test("log_n > 64 doesn't panic", async () => {
    const { promise, resolve } = Promise.withResolvers();
    (0, node_crypto_1.scrypt)("password", "salt", 128, () => {
        resolve();
    });
    await promise;
});
