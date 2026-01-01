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
const node_inspector_1 = __importStar(require("node:inspector"));
const promises_1 = __importStar(require("node:inspector/promises"));
const assert_1 = require("@std/assert");
Deno.test("[node/inspector] - importing inspector works", () => {
    (0, assert_1.assertEquals)(typeof node_inspector_1.default.open, "function");
});
Deno.test("[node/inspector] - Session constructor should not throw", () => {
    new node_inspector_1.Session();
});
Deno.test("[node/inspector/promises] - importing inspector works", () => {
    (0, assert_1.assertEquals)(typeof promises_1.default.open, "function");
});
Deno.test("[node/inspector/promises] - Session constructor should not throw", () => {
    new promises_1.Session();
});
// Regression test for: https://github.com/denoland/deno/issues/31020
Deno.test({
    name: "[node/inspector] - deeply nested session.post() calls",
    fn: async () => {
        const session = new node_inspector_1.Session();
        session.connect();
        const results = [];
        await new Promise((resolve) => {
            session.post("Profiler.enable", () => {
                results.push(1);
                session.post("Profiler.start", () => {
                    results.push(2);
                    session.post("Profiler.stop", () => {
                        results.push(3);
                        session.post("Profiler.disable", () => {
                            results.push(4);
                            session.disconnect();
                            resolve();
                        });
                    });
                });
            });
        });
        (0, assert_1.assertEquals)(results, [1, 2, 3, 4]);
    },
});
Deno.test({
    name: "[node/inspector] - multiple session.post() calls in same callback are queued",
    fn: async () => {
        const session = new node_inspector_1.Session();
        session.connect();
        const results = [];
        await new Promise((resolve) => {
            session.post("Profiler.enable", () => {
                results.push("enable-callback-start");
                // Make multiple session.post() calls in the same callback
                // These should be queued and processed in order
                session.post("Profiler.start", () => {
                    results.push("start-callback");
                });
                session.post("Profiler.stop", () => {
                    results.push("stop-callback");
                });
                session.post("Profiler.disable", () => {
                    results.push("disable-callback");
                    session.disconnect();
                    resolve();
                });
                results.push("enable-callback-end");
            });
        });
        // Verify the outer callback completes first, then queued messages are processed
        (0, assert_1.assertEquals)(results, [
            "enable-callback-start",
            "enable-callback-end",
            "start-callback",
            "stop-callback",
            "disable-callback",
        ]);
    },
});
Deno.test("[node/inspector] - url() requires sys permission", {
    permissions: { sys: false },
}, () => {
    (0, assert_1.assertThrows)(() => node_inspector_1.default.url(), Deno.errors.NotCapable);
});
Deno.test("[node/inspector] - url() returns undefined when no --inspect flag", {
    permissions: { sys: true },
}, () => {
    const url = node_inspector_1.default.url();
    (0, assert_1.assertEquals)(url, undefined);
});
