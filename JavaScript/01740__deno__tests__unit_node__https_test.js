"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_https_1 = __importDefault(require("node:https"));
const test_util_ts_1 = require("../unit/test_util.ts");
Deno.test("[node/https] Server.address() includes family property", async () => {
    const certFile = "tests/testdata/tls/localhost.crt";
    const keyFile = "tests/testdata/tls/localhost.key";
    // Test IPv4
    {
        const { promise, resolve } = Promise.withResolvers();
        const server = node_https_1.default.createServer({
            cert: Deno.readTextFileSync(certFile),
            key: Deno.readTextFileSync(keyFile),
        }, (_req, res) => {
            res.end("ok");
        });
        server.listen(0, "127.0.0.1", () => {
            const addr = server.address();
            (0, test_util_ts_1.assertEquals)(addr.address, "127.0.0.1");
            (0, test_util_ts_1.assertEquals)(addr.family, "IPv4");
            (0, test_util_ts_1.assertEquals)(typeof addr.port, "number");
            server.close(() => resolve());
        });
        await promise;
    }
    // Test IPv6
    {
        const { promise, resolve } = Promise.withResolvers();
        const server = node_https_1.default.createServer({
            cert: Deno.readTextFileSync(certFile),
            key: Deno.readTextFileSync(keyFile),
        }, (_req, res) => {
            res.end("ok");
        });
        server.listen(0, "::1", () => {
            const addr = server.address();
            (0, test_util_ts_1.assertEquals)(addr.address, "::1");
            (0, test_util_ts_1.assertEquals)(addr.family, "IPv6");
            (0, test_util_ts_1.assertEquals)(typeof addr.port, "number");
            server.close(() => resolve());
        });
        await promise;
    }
});
Deno.test({
    name: "request.socket.authorized is true when successfully requested to https server",
    async fn() {
        const server = Deno.serve({
            port: 0,
            cert: Deno.readTextFileSync("tests/testdata/tls/localhost.crt"),
            key: Deno.readTextFileSync("tests/testdata/tls/localhost.key"),
            onListen({ port }) {
                const req = node_https_1.default.request(`https://localhost:${port}`, (res) => {
                    // deno-lint-ignore no-explicit-any
                    (0, test_util_ts_1.assert)(req.socket.authorized);
                    res.destroy();
                    server.shutdown();
                });
            },
        }, () => {
            return new Response("hi");
        });
        await server.finished;
    },
});
