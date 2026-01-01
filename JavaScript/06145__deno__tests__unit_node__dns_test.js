"use strict";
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
// Copyright 2018-2025 the Deno authors. MIT license.
const assert_1 = require("@std/assert");
const node_dns_1 = __importStar(require("node:dns"));
const promises_1 = __importStar(require("node:dns/promises"));
const address = "8.8.8.8";
const port = 80;
Deno.test("lookupService with callback", async () => {
    // Named import
    const result = await new Promise((resolve, reject) => {
        (0, node_dns_1.lookupService)(address, port, (err, hostname, service) => {
            if (err)
                reject(err);
            resolve({ hostname, service });
        });
    });
    (0, assert_1.assertEquals)(typeof result.hostname, "string");
    (0, assert_1.assertEquals)(typeof result.service, "string");
    // Default import
    const defaultImportResult = await new Promise((resolve, reject) => {
        node_dns_1.default.lookupService(address, port, (err, hostname, service) => {
            if (err)
                reject(err);
            resolve({ hostname, service });
        });
    });
    (0, assert_1.assertEquals)(typeof defaultImportResult.hostname, "string");
    (0, assert_1.assertEquals)(typeof defaultImportResult.service, "string");
});
Deno.test("lookupService promise", async () => {
    // Named import
    const result = await (0, promises_1.lookupService)(address, port);
    (0, assert_1.assertEquals)(typeof result.hostname, "string");
    (0, assert_1.assertEquals)(typeof result.service, "string");
    // Default import
    const defaultImportResult = await promises_1.default.lookupService(address, port);
    (0, assert_1.assertEquals)(typeof defaultImportResult.hostname, "string");
    (0, assert_1.assertEquals)(typeof defaultImportResult.service, "string");
});
Deno.test("lookupService not found", async () => {
    const address = "10.0.0.0";
    // Promise
    try {
        await (0, promises_1.lookupService)(address, port);
        (0, assert_1.fail)();
    }
    catch (err) {
        (0, assert_1.assertEquals)(err.message, "getnameinfo ENOTFOUND 10.0.0.0");
        (0, assert_1.assertEquals)(err.code, "ENOTFOUND");
        (0, assert_1.assertEquals)(err.syscall, "getnameinfo");
    }
    // Callback
    await new Promise((resolve, reject) => {
        node_dns_1.default.lookupService(address, port, (err) => {
            if (err)
                reject(err);
            resolve();
        });
    }).then(() => (0, assert_1.fail)(), (err) => {
        (0, assert_1.assertEquals)(err.message, "getnameinfo ENOTFOUND 10.0.0.0");
        (0, assert_1.assertEquals)(err.code, "ENOTFOUND");
        (0, assert_1.assertEquals)(err.syscall, "getnameinfo");
    });
});
Deno.test("[node/dns] lookup accepts string family values", async () => {
    const ipv4Result = await (0, promises_1.lookup)("localhost", { family: "IPv4" });
    (0, assert_1.assertEquals)(ipv4Result.family, 4);
    const ipv6Result = await (0, promises_1.lookup)("localhost", { family: "IPv6" });
    (0, assert_1.assertEquals)(ipv6Result.family, 6);
});
