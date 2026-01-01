"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
Object.defineProperty(exports, "__esModule", { value: true });
const test_util_ts_1 = require("./test_util.ts");
Deno.test(function imageDataInitializedWithSourceWidthAndHeight() {
    const imageData = new ImageData(16, 9);
    (0, test_util_ts_1.assertStrictEquals)(imageData.data.constructor, Uint8ClampedArray);
    (0, test_util_ts_1.assertEquals)(imageData.data.length, 16 * 9 * 4); // width * height * 4 (RGBA pixels)
    (0, test_util_ts_1.assertEquals)(imageData.width, 16);
    (0, test_util_ts_1.assertEquals)(imageData.height, 9);
    (0, test_util_ts_1.assertEquals)(imageData.pixelFormat, "rgba-unorm8");
    (0, test_util_ts_1.assertEquals)(imageData.colorSpace, "srgb");
});
Deno.test(function imageDataInitializedWithImageDataAndWidth() {
    const data = new Uint8ClampedArray(16 * 9 * 4);
    const imageData = new ImageData(data, 16);
    (0, test_util_ts_1.assertStrictEquals)(imageData.data, data);
    (0, test_util_ts_1.assertEquals)(imageData.width, 16);
    (0, test_util_ts_1.assertEquals)(imageData.height, 9);
    (0, test_util_ts_1.assertEquals)(imageData.pixelFormat, "rgba-unorm8");
    (0, test_util_ts_1.assertEquals)(imageData.colorSpace, "srgb");
});
Deno.test(function imageDataInitializedWithImageDataAndWidthAndHeightAndColorSpace() {
    const data = new Uint8ClampedArray(16 * 9 * 4);
    const imageData = new ImageData(data, 16, 9, {
        colorSpace: "display-p3",
    });
    (0, test_util_ts_1.assertStrictEquals)(imageData.data, data);
    (0, test_util_ts_1.assertEquals)(imageData.width, 16);
    (0, test_util_ts_1.assertEquals)(imageData.height, 9);
    (0, test_util_ts_1.assertEquals)(imageData.pixelFormat, "rgba-unorm8");
    (0, test_util_ts_1.assertEquals)(imageData.colorSpace, "display-p3");
});
Deno.test(function imageDataInitializedWithWidthAndHeightAndPixelFormatAndColorSpace() {
    const imageData = new ImageData(16, 9, {
        pixelFormat: "rgba-float16",
        colorSpace: "display-p3",
    });
    (0, test_util_ts_1.assertStrictEquals)(imageData.data.constructor, Float16Array);
    (0, test_util_ts_1.assertEquals)(imageData.data.length, 16 * 9 * 4); // width * height * 4 (RGBA pixels)
    (0, test_util_ts_1.assertEquals)(imageData.width, 16);
    (0, test_util_ts_1.assertEquals)(imageData.height, 9);
    (0, test_util_ts_1.assertEquals)(imageData.pixelFormat, "rgba-float16");
    (0, test_util_ts_1.assertEquals)(imageData.colorSpace, "display-p3");
});
Deno.test(function imageDataInitializedWithImageDataAndWidthAndPixelFormat() {
    const data = new Float16Array(16 * 9 * 4);
    const imageData = new ImageData(data, 16, undefined, {
        pixelFormat: "rgba-float16",
    });
    (0, test_util_ts_1.assertStrictEquals)(imageData.data, data);
    (0, test_util_ts_1.assertEquals)(imageData.width, 16);
    (0, test_util_ts_1.assertEquals)(imageData.height, 9);
    (0, test_util_ts_1.assertEquals)(imageData.pixelFormat, "rgba-float16");
    (0, test_util_ts_1.assertEquals)(imageData.colorSpace, "srgb");
});
Deno.test(async function imageDataUsedInWorker() {
    const { promise, resolve } = Promise.withResolvers();
    const url = import.meta.resolve("../testdata/workers/image_data_worker.ts");
    const expectedData = 16;
    const worker = new Worker(url, { type: "module" });
    worker.onmessage = function (e) {
        (0, test_util_ts_1.assertEquals)(expectedData, e.data);
        worker.terminate();
        resolve();
    };
    await promise;
});
