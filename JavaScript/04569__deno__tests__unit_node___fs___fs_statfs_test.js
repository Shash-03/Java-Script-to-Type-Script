"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("node:fs"));
const assert_1 = require("@std/assert");
const path = __importStar(require("@std/path"));
const node_buffer_1 = require("node:buffer");
function assertStatFs(statFs, { bigint = false } = {}) {
    (0, assert_1.assertEquals)(statFs.constructor.name, "StatFs");
    const expectedType = bigint ? "bigint" : "number";
    (0, assert_1.assertEquals)(typeof statFs.type, expectedType);
    (0, assert_1.assertEquals)(typeof statFs.bsize, expectedType);
    (0, assert_1.assertEquals)(typeof statFs.blocks, expectedType);
    (0, assert_1.assertEquals)(typeof statFs.bfree, expectedType);
    (0, assert_1.assertEquals)(typeof statFs.bavail, expectedType);
    (0, assert_1.assertEquals)(typeof statFs.files, expectedType);
    (0, assert_1.assertEquals)(typeof statFs.ffree, expectedType);
    if (Deno.build.os == "windows") {
        (0, assert_1.assertEquals)(statFs.type, bigint ? 0n : 0);
        (0, assert_1.assertEquals)(statFs.files, bigint ? 0n : 0);
        (0, assert_1.assertEquals)(statFs.ffree, bigint ? 0n : 0);
    }
}
const filePath = path.fromFileUrl(import.meta.url);
Deno.test({
    name: "fs.statfs()",
    async fn() {
        await new Promise((resolve, reject) => {
            fs.statfs(filePath, (err, statFs) => {
                if (err)
                    reject(err);
                resolve(statFs);
            });
        }).then((statFs) => assertStatFs(statFs));
    },
});
Deno.test({
    name: "fs.statfs() with Buffer",
    async fn() {
        await new Promise((resolve, reject) => {
            fs.statfs(node_buffer_1.Buffer.from(filePath), (err, statFs) => {
                if (err)
                    reject(err);
                resolve(statFs);
            });
        }).then((statFs) => assertStatFs(statFs));
    },
});
Deno.test({
    name: "fs.statfs() bigint",
    async fn() {
        await new Promise((resolve, reject) => {
            fs.statfs(filePath, { bigint: true }, (err, statFs) => {
                if (err)
                    reject(err);
                resolve(statFs);
            });
        }).then((statFs) => assertStatFs(statFs, { bigint: true }));
    },
});
Deno.test({
    name: "fs.statfsSync()",
    fn() {
        const statFs = fs.statfsSync(filePath);
        assertStatFs(statFs);
    },
});
Deno.test({
    name: "fs.statfsSync() with Buffer",
    fn() {
        const statFs = fs.statfsSync(node_buffer_1.Buffer.from(filePath));
        assertStatFs(statFs);
    },
});
Deno.test({
    name: "fs.statfsSync() bigint",
    fn() {
        const statFs = fs.statfsSync(filePath, { bigint: true });
        assertStatFs(statFs, { bigint: true });
    },
});
Deno.test({
    name: "fs.statfs() non-existent path",
    async fn() {
        const nonExistentPath = path.join(filePath, "../non-existent");
        await (0, assert_1.assertRejects)(async () => await fs.promises.statfs(nonExistentPath), `ENOENT: no such file or directory, statfs '${nonExistentPath}'`);
    },
});
Deno.test({
    name: "fs.statfsSync() non-existent path",
    fn() {
        const nonExistentPath = path.join(filePath, "../non-existent");
        (0, assert_1.assertThrows)(() => fs.statfsSync(nonExistentPath), `ENOENT: no such file or directory, statfs '${nonExistentPath}'`);
    },
});
