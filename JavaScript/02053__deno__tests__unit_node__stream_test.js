"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("@std/assert");
const path_1 = require("@std/path");
const promises_1 = require("node:stream/promises");
const node_stream_1 = require("node:stream");
const web_1 = require("node:stream/web");
const node_fs_1 = require("node:fs");
const node_events_1 = require("node:events");
Deno.test("stream/promises pipeline", async () => {
    const filePath = (0, path_1.relative)(Deno.cwd(), (0, path_1.fromFileUrl)(new URL("./testdata/lorem_ipsum.txt", import.meta.url)));
    const input = (0, node_fs_1.createReadStream)(filePath);
    const output = (0, node_fs_1.createWriteStream)("lorem_ipsum.txt.copy");
    await (0, promises_1.pipeline)(input, output);
    const content = Deno.readTextFileSync("lorem_ipsum.txt.copy");
    (0, assert_1.assert)(content.startsWith("Lorem ipsum dolor sit amet"));
    try {
        Deno.removeSync("lorem_ipsum.txt.copy");
    }
    catch {
        // pass
    }
});
Deno.test("stream getDefaultHighWaterMark", () => {
    (0, assert_1.assertEquals)((0, node_stream_1.getDefaultHighWaterMark)(false), Deno.build.os === "windows" ? 16 * 1024 : 64 * 1024);
    (0, assert_1.assertEquals)((0, node_stream_1.getDefaultHighWaterMark)(true), 16);
});
Deno.test("stream is an instance of EventEmitter", () => {
    const stream = new node_stream_1.Stream();
    (0, assert_1.assert)(stream instanceof node_events_1.EventEmitter);
});
Deno.test("finished on web streams", async () => {
    const stream = new ReadableStream({
        start(controller) {
            controller.enqueue("asd");
            controller.close();
        },
    });
    const promise = (0, promises_1.finished)(stream);
    for await (const chunk of stream) {
        (0, assert_1.assertEquals)(chunk, "asd");
    }
    await promise;
});
// https://github.com/denoland/deno/issues/28905
Deno.test("Writable toWeb", async () => {
    const nodeWritable = new node_stream_1.Writable({
        write(_chunk, _encoding, callback) {
            // Simulate the issue by delaying the callback slightly
            setTimeout(() => {
                callback();
            }, 10);
        },
    });
    const webWritable = node_stream_1.Writable.toWeb(nodeWritable);
    const source = ["line1", "line2", "line3"];
    const readable = ReadableStream.from(source);
    await readable
        // @ts-ignore wrong types
        .pipeThrough(new web_1.TextEncoderStream())
        // @ts-ignore wrong types
        .pipeTo(webWritable);
    await (0, promises_1.finished)(nodeWritable);
});
// https://github.com/denoland/deno/issues/30423
Deno.test("exported `promises` from node:stream works", async () => {
    const stream = new ReadableStream({
        start(controller) {
            controller.enqueue("asd");
            controller.close();
        },
    });
    const promise = node_stream_1.promises.finished(stream);
    for await (const chunk of stream) {
        (0, assert_1.assertEquals)(chunk, "asd");
    }
    await promise;
});
