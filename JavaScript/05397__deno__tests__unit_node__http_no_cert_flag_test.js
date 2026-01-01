"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_https_1 = __importDefault(require("node:https"));
const assert_1 = require("@std/assert");
Deno.test({
    name: "[node/https] request directly with key and cert as arguments",
    sanitizeResources: false,
    async fn() {
        let body = "";
        const deferred1 = Promise.withResolvers();
        const deferred2 = Promise.withResolvers();
        const server = node_https_1.default.createServer({
            cert: Deno.readTextFileSync("tests/testdata/tls/localhost.crt"),
            key: Deno.readTextFileSync("tests/testdata/tls/localhost.key"),
        }, (req, res) => {
            // @ts-ignore: It exists on TLSSocket
            (0, assert_1.assert)(req.socket.encrypted);
            res.end("success!");
        });
        server.listen(() => {
            const req = node_https_1.default.request({
                method: "GET",
                hostname: "localhost",
                port: server.address().port,
                key: Deno.readTextFileSync("tests/testdata/tls/localhost.key"),
                cert: Deno.readTextFileSync("tests/testdata/tls/localhost.crt"),
                ca: Deno.readTextFileSync("tests/testdata/tls/RootCA.pem"),
            }, (resp) => {
                resp.on("data", (chunk) => {
                    body += chunk;
                });
                resp.on("end", () => {
                    deferred2.resolve();
                    server.close();
                });
            });
            req.on("error", (e) => deferred2.reject(e));
            req.end();
        });
        server.on("close", () => deferred1.resolve());
        server.on("error", (e) => deferred1.reject(e));
        await deferred1.promise;
        await deferred2.promise;
        (0, assert_1.assertEquals)(body, "success!");
    },
});
Deno.test("[node/https] request directly with key and cert as agent", async () => {
    let body = "";
    const deferred1 = Promise.withResolvers();
    const deferred2 = Promise.withResolvers();
    const server = node_https_1.default.createServer({
        cert: Deno.readTextFileSync("tests/testdata/tls/localhost.crt"),
        key: Deno.readTextFileSync("tests/testdata/tls/localhost.key"),
    }, (req, res) => {
        // @ts-ignore: It exists on TLSSocket
        (0, assert_1.assert)(req.socket.encrypted);
        res.end("success!");
    });
    server.listen(() => {
        const req = node_https_1.default.request({
            method: "GET",
            hostname: "localhost",
            port: server.address().port,
            agent: new node_https_1.default.Agent({
                key: Deno.readTextFileSync("tests/testdata/tls/localhost.key"),
                cert: Deno.readTextFileSync("tests/testdata/tls/localhost.crt"),
                ca: Deno.readTextFileSync("tests/testdata/tls/RootCA.pem"),
            }),
        }, (resp) => {
            resp.on("data", (chunk) => {
                body += chunk;
            });
            resp.on("end", () => {
                deferred2.resolve();
                server.close();
            });
        });
        req.on("error", (e) => deferred2.reject(e));
        req.end();
    });
    server.on("close", () => deferred1.resolve());
    server.on("error", (e) => deferred1.reject(e));
    await deferred1.promise;
    await deferred2.promise;
    (0, assert_1.assertEquals)(body, "success!");
});
