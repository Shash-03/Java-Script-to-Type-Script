"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
var __addDisposableResource = (this && this.__addDisposableResource) || function (env, value, async) {
    if (value !== null && value !== void 0) {
        if (typeof value !== "object" && typeof value !== "function") throw new TypeError("Object expected.");
        var dispose, inner;
        if (async) {
            if (!Symbol.asyncDispose) throw new TypeError("Symbol.asyncDispose is not defined.");
            dispose = value[Symbol.asyncDispose];
        }
        if (dispose === void 0) {
            if (!Symbol.dispose) throw new TypeError("Symbol.dispose is not defined.");
            dispose = value[Symbol.dispose];
            if (async) inner = dispose;
        }
        if (typeof dispose !== "function") throw new TypeError("Object not disposable.");
        if (inner) dispose = function() { try { inner.call(this); } catch (e) { return Promise.reject(e); } };
        env.stack.push({ value: value, dispose: dispose, async: async });
    }
    else if (async) {
        env.stack.push({ async: true });
    }
    return value;
};
var __disposeResources = (this && this.__disposeResources) || (function (SuppressedError) {
    return function (env) {
        function fail(e) {
            env.error = env.hasError ? new SuppressedError(e, env.error, "An error was suppressed during disposal.") : e;
            env.hasError = true;
        }
        var r, s = 0;
        function next() {
            while (r = env.stack.pop()) {
                try {
                    if (!r.async && s === 1) return s = 0, env.stack.push(r), Promise.resolve().then(next);
                    if (r.dispose) {
                        var result = r.dispose.call(r.value);
                        if (r.async) return s |= 2, Promise.resolve(result).then(next, function(e) { fail(e); return next(); });
                    }
                    else s |= 1;
                }
                catch (e) {
                    fail(e);
                }
            }
            if (s === 1) return env.hasError ? Promise.reject(env.error) : Promise.resolve();
            if (env.hasError) throw env.error;
        }
        return next();
    };
})(typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
});
Object.defineProperty(exports, "__esModule", { value: true });
// deno-lint-ignore-file no-console
const test_util_ts_1 = require("./test_util.ts");
const servePort = 4248;
const serveUrl = `ws://localhost:${servePort}/`;
Deno.test({ permissions: "none" }, function websocketPermissionless() {
    (0, test_util_ts_1.assertThrows)(() => new WebSocket("ws://localhost"), Deno.errors.NotCapable);
});
Deno.test(async function websocketConstructorTakeURLObjectAsParameter() {
    const { promise, resolve, reject } = Promise.withResolvers();
    const ws = new WebSocket(new URL("ws://localhost:4242/"));
    (0, test_util_ts_1.assertEquals)(ws.url, "ws://localhost:4242/");
    ws.onerror = (e) => reject(e);
    ws.onopen = () => ws.close();
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test(async function websocketH2SendSmallPacket() {
    const { promise, resolve, reject } = Promise.withResolvers();
    const ws = new WebSocket(new URL("wss://localhost:4249/"));
    (0, test_util_ts_1.assertEquals)(ws.url, "wss://localhost:4249/");
    let messageCount = 0;
    ws.onerror = (e) => reject(e);
    ws.onopen = () => {
        ws.send("a".repeat(16));
        ws.send("a".repeat(16));
        ws.send("a".repeat(16));
    };
    ws.onmessage = () => {
        if (++messageCount == 3) {
            ws.close();
        }
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test(async function websocketH2SendLargePacket() {
    const { promise, resolve, reject } = Promise.withResolvers();
    const ws = new WebSocket(new URL("wss://localhost:4249/"));
    (0, test_util_ts_1.assertEquals)(ws.url, "wss://localhost:4249/");
    let messageCount = 0;
    ws.onerror = (e) => reject(e);
    ws.onopen = () => {
        ws.send("a".repeat(65000));
        ws.send("a".repeat(65000));
        ws.send("a".repeat(65000));
    };
    ws.onmessage = () => {
        if (++messageCount == 3) {
            ws.close();
        }
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test(async function websocketSendLargePacket() {
    const { promise, resolve, reject } = Promise.withResolvers();
    const ws = new WebSocket(new URL("wss://localhost:4243/"));
    (0, test_util_ts_1.assertEquals)(ws.url, "wss://localhost:4243/");
    ws.onerror = (e) => reject(e);
    ws.onopen = () => {
        ws.send("a".repeat(65000));
    };
    ws.onmessage = () => {
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test(async function websocketSendLargeBinaryPacket() {
    const { promise, resolve, reject } = Promise.withResolvers();
    const ws = new WebSocket(new URL("wss://localhost:4243/"));
    ws.binaryType = "arraybuffer";
    (0, test_util_ts_1.assertEquals)(ws.url, "wss://localhost:4243/");
    ws.onerror = (e) => reject(e);
    ws.onopen = () => {
        ws.send(new Uint8Array(65000));
    };
    ws.onmessage = (msg) => {
        (0, test_util_ts_1.assertEquals)(msg.data.byteLength, 65000);
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test(async function websocketSendLargeBlobPacket() {
    const { promise, resolve, reject } = Promise.withResolvers();
    const ws = new WebSocket(new URL("wss://localhost:4243/"));
    ws.binaryType = "arraybuffer";
    (0, test_util_ts_1.assertEquals)(ws.url, "wss://localhost:4243/");
    ws.onerror = (e) => reject(e);
    ws.onopen = () => {
        ws.send(new Blob(["a".repeat(65000)]));
    };
    ws.onmessage = (msg) => {
        (0, test_util_ts_1.assertEquals)(msg.data.byteLength, 65000);
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
// https://github.com/denoland/deno/pull/17762
// https://github.com/denoland/deno/issues/17761
Deno.test(async function websocketPingPong() {
    const { promise, resolve, reject } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4245/");
    (0, test_util_ts_1.assertEquals)(ws.url, "ws://localhost:4245/");
    ws.onerror = (e) => reject(e);
    ws.onmessage = (e) => {
        ws.send(e.data);
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
    ws.close();
});
// TODO(mmastrac): This requires us to ignore bad certs
// Deno.test(async function websocketSecureConnect() {
//   const { promise, resolve } = Promise.withResolvers<void>();
//   const ws = new WebSocket("wss://localhost:4243/");
//   assertEquals(ws.url, "wss://localhost:4243/");
//   ws.onerror = (error) => {
//     console.log(error);
//     fail();
//   };
//   ws.onopen = () => ws.close();
//   ws.onclose = () => {
//     resolve();
//   };
//   await promise;
// });
// https://github.com/denoland/deno/issues/18700
Deno.test({ sanitizeOps: false, sanitizeResources: false }, async function websocketWriteLock() {
    const ac = new AbortController();
    const listeningDeferred = Promise.withResolvers();
    const server = Deno.serve({
        handler: (req) => {
            const { socket, response } = Deno.upgradeWebSocket(req);
            socket.onopen = function () {
                setTimeout(() => socket.send("Hello"), 500);
            };
            socket.onmessage = function (e) {
                (0, test_util_ts_1.assertEquals)(e.data, "Hello");
                ac.abort();
            };
            return response;
        },
        signal: ac.signal,
        onListen: () => listeningDeferred.resolve(),
        hostname: "localhost",
        port: servePort,
    });
    await listeningDeferred.promise;
    const deferred = Promise.withResolvers();
    const ws = new WebSocket(serveUrl);
    (0, test_util_ts_1.assertEquals)(ws.url, serveUrl);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onmessage = (e) => {
        (0, test_util_ts_1.assertEquals)(e.data, "Hello");
        setTimeout(() => {
            ws.send(e.data);
        }, 1000);
        deferred.resolve();
    };
    ws.onclose = () => {
        deferred.resolve();
    };
    await Promise.all([deferred.promise, server.finished]);
    ws.close();
});
// https://github.com/denoland/deno/issues/18775
Deno.test({
    sanitizeOps: false,
    sanitizeResources: false,
}, async function websocketDoubleClose() {
    const deferred = Promise.withResolvers();
    const ac = new AbortController();
    const listeningDeferred = Promise.withResolvers();
    const server = Deno.serve({
        handler: (req) => {
            const { response, socket } = Deno.upgradeWebSocket(req);
            let called = false;
            socket.onopen = () => socket.send("Hello");
            socket.onmessage = () => {
                (0, test_util_ts_1.assert)(!called);
                called = true;
                socket.send("bye");
                socket.close();
            };
            socket.onclose = () => ac.abort();
            socket.onerror = () => (0, test_util_ts_1.fail)();
            return response;
        },
        signal: ac.signal,
        onListen: () => listeningDeferred.resolve(),
        hostname: "localhost",
        port: servePort,
    });
    await listeningDeferred.promise;
    const ws = new WebSocket(serveUrl);
    (0, test_util_ts_1.assertEquals)(ws.url, serveUrl);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onmessage = (m) => {
        if (m.data == "Hello")
            ws.send("bye");
    };
    ws.onclose = () => {
        deferred.resolve();
    };
    await Promise.all([deferred.promise, server.finished]);
});
// https://github.com/denoland/deno/issues/19483
Deno.test({
    sanitizeOps: false,
    sanitizeResources: false,
}, async function websocketCloseFlushes() {
    const deferred = Promise.withResolvers();
    const ac = new AbortController();
    const listeningDeferred = Promise.withResolvers();
    const server = Deno.serve({
        handler: (req) => {
            const { response, socket } = Deno.upgradeWebSocket(req);
            socket.onopen = () => socket.send("Hello");
            socket.onmessage = () => {
                socket.send("Bye");
                socket.close(1000);
            };
            socket.onclose = () => ac.abort();
            socket.onerror = () => (0, test_util_ts_1.fail)();
            return response;
        },
        signal: ac.signal,
        onListen: () => listeningDeferred.resolve(),
        hostname: "localhost",
        port: servePort,
    });
    await listeningDeferred.promise;
    const ws = new WebSocket(serveUrl);
    (0, test_util_ts_1.assertEquals)(ws.url, serveUrl);
    let seenBye = false;
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onmessage = ({ data }) => {
        if (data == "Hello") {
            ws.send("Hello!");
        }
        else {
            (0, test_util_ts_1.assertEquals)(data, "Bye");
            seenBye = true;
        }
    };
    ws.onclose = (e) => {
        (0, test_util_ts_1.assertEquals)(e.code, 1000);
        deferred.resolve();
    };
    await Promise.all([deferred.promise, server.finished]);
    (0, test_util_ts_1.assert)(seenBye);
});
Deno.test({ sanitizeOps: false }, function websocketConstructorWithPrototypePollution() {
    const originalSymbolIterator = Array.prototype[Symbol.iterator];
    try {
        Array.prototype[Symbol.iterator] = () => {
            throw Error("unreachable");
        };
        (0, test_util_ts_1.assertThrows)(() => {
            new WebSocket(new URL("ws://localhost:4242/"), 
            // Allow `Symbol.iterator` to be called in WebIDL conversion to `sequence<DOMString>`
            // deno-lint-ignore no-explicit-any
            ["soap", "soap"].values());
        }, DOMException);
    }
    finally {
        Array.prototype[Symbol.iterator] = originalSymbolIterator;
    }
});
Deno.test(async function websocketTlsSocketWorks() {
    const cert = await Deno.readTextFile("tests/testdata/tls/localhost.crt");
    const key = await Deno.readTextFile("tests/testdata/tls/localhost.key");
    const messages = [], errors = [];
    const promise = new Promise((okay, nope) => {
        const ac = new AbortController();
        const server = Deno.serve({
            handler: (req) => {
                const { response, socket } = Deno.upgradeWebSocket(req);
                socket.onopen = () => socket.send("ping");
                socket.onmessage = (e) => {
                    messages.push(e.data);
                    socket.close();
                };
                socket.onerror = (e) => errors.push({ server: e });
                socket.onclose = () => ac.abort();
                return response;
            },
            signal: ac.signal,
            hostname: "localhost",
            port: servePort,
            cert,
            key,
        });
        setTimeout(() => {
            const ws = new WebSocket(`wss://localhost:${servePort}`);
            ws.onmessage = (e) => {
                messages.push(e.data);
                ws.send("pong");
            };
            ws.onerror = (e) => {
                errors.push({ client: e });
                nope();
            };
            ws.onclose = () => okay(server.finished);
        }, 1000);
    });
    const finished = await promise;
    (0, test_util_ts_1.assertEquals)(errors, []);
    (0, test_util_ts_1.assertEquals)(messages, ["ping", "pong"]);
    await finished;
});
// https://github.com/denoland/deno/issues/15340
Deno.test(async function websocketServerFieldInit() {
    const ac = new AbortController();
    const listeningDeferred = Promise.withResolvers();
    const server = Deno.serve({
        handler: (req) => {
            const { socket, response } = Deno.upgradeWebSocket(req, {
                idleTimeout: 0,
            });
            socket.onopen = function () {
                (0, test_util_ts_1.assert)(typeof socket.url == "string");
                (0, test_util_ts_1.assert)(socket.readyState == WebSocket.OPEN);
                (0, test_util_ts_1.assert)(socket.protocol == "");
                (0, test_util_ts_1.assert)(socket.binaryType == "arraybuffer");
                socket.close();
            };
            socket.onclose = () => ac.abort();
            return response;
        },
        signal: ac.signal,
        onListen: () => listeningDeferred.resolve(),
        hostname: "localhost",
        port: servePort,
    });
    await listeningDeferred.promise;
    const deferred = Promise.withResolvers();
    const ws = new WebSocket(serveUrl);
    (0, test_util_ts_1.assertEquals)(ws.url, serveUrl);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onclose = () => {
        deferred.resolve();
    };
    await Promise.all([deferred.promise, server.finished]);
});
Deno.test({ sanitizeOps: false }, async function websocketServerGetsGhosted() {
    const ac = new AbortController();
    const listeningDeferred = Promise.withResolvers();
    const server = Deno.serve({
        handler: (req) => {
            const { socket, response } = Deno.upgradeWebSocket(req, {
                idleTimeout: 2,
            });
            socket.onerror = () => socket.close();
            socket.onclose = () => ac.abort();
            return response;
        },
        signal: ac.signal,
        onListen: () => listeningDeferred.resolve(),
        hostname: "localhost",
        port: servePort,
    });
    await listeningDeferred.promise;
    const r = await fetch("http://localhost:4545/ghost_ws_client");
    (0, test_util_ts_1.assertEquals)(r.status, 200);
    await r.body?.cancel();
    await server.finished;
});
Deno.test("invalid scheme", () => {
    (0, test_util_ts_1.assertThrows)(() => new WebSocket("foo://localhost:4242"));
});
Deno.test("fragment", () => {
    (0, test_util_ts_1.assertThrows)(() => new WebSocket("ws://localhost:4242/#"));
    (0, test_util_ts_1.assertThrows)(() => new WebSocket("ws://localhost:4242/#foo"));
});
Deno.test("duplicate protocols", () => {
    (0, test_util_ts_1.assertThrows)(() => new WebSocket("ws://localhost:4242", ["foo", "foo"]));
});
Deno.test("invalid server", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:2121");
    let err = false;
    ws.onerror = (e) => {
        (0, test_util_ts_1.assert)("error" in e);
        err = true;
    };
    ws.onclose = () => {
        if (err) {
            resolve();
        }
        else {
            (0, test_util_ts_1.fail)();
        }
    };
    ws.onopen = () => (0, test_util_ts_1.fail)();
    await promise;
});
Deno.test("connect & close", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => {
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("connect & abort", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.close();
    let err = false;
    ws.onerror = () => {
        err = true;
    };
    ws.onclose = () => {
        if (err) {
            resolve();
        }
        else {
            (0, test_util_ts_1.fail)();
        }
    };
    ws.onopen = () => (0, test_util_ts_1.fail)();
    await promise;
});
Deno.test("connect & close custom valid code", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => ws.close(1000);
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("connect & close custom invalid code", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => {
        (0, test_util_ts_1.assertThrows)(() => ws.close(1001));
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("connect & close custom valid reason", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => ws.close(1000, "foo");
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("connect & close custom invalid reason", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => {
        (0, test_util_ts_1.assertThrows)(() => ws.close(1000, "".padEnd(124, "o")));
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("echo string", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => ws.send("foo");
    ws.onmessage = (e) => {
        (0, test_util_ts_1.assertEquals)(e.data, "foo");
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("echo string tls", async () => {
    const deferred1 = Promise.withResolvers();
    const deferred2 = Promise.withResolvers();
    const ws = new WebSocket("wss://localhost:4243");
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => ws.send("foo");
    ws.onmessage = (e) => {
        (0, test_util_ts_1.assertEquals)(e.data, "foo");
        ws.close();
        deferred1.resolve();
    };
    ws.onclose = () => {
        deferred2.resolve();
    };
    await deferred1.promise;
    await deferred2.promise;
});
Deno.test("websocket error", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("wss://localhost:4242");
    ws.onopen = () => (0, test_util_ts_1.fail)();
    ws.onerror = (err) => {
        (0, test_util_ts_1.assert)(err instanceof ErrorEvent);
        (0, test_util_ts_1.assertEquals)(err.message, "NetworkError: failed to connect to WebSocket: received corrupt message of type InvalidContentType");
        resolve();
    };
    await promise;
});
Deno.test("echo blob with binaryType blob", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    const blob = new Blob(["foo"]);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => ws.send(blob);
    ws.onmessage = (e) => {
        e.data.text().then((actual) => {
            blob.text().then((expected) => {
                (0, test_util_ts_1.assertEquals)(actual, expected);
            });
        });
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("echo blob with binaryType arraybuffer", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.binaryType = "arraybuffer";
    const blob = new Blob(["foo"]);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => ws.send(blob);
    ws.onmessage = (e) => {
        blob.arrayBuffer().then((expected) => {
            (0, test_util_ts_1.assertEquals)(e.data, expected);
        });
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("echo uint8array with binaryType blob", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    const uint = new Uint8Array([102, 111, 111]);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => ws.send(uint);
    ws.onmessage = (e) => {
        e.data.arrayBuffer().then((actual) => {
            (0, test_util_ts_1.assertEquals)(actual, uint.buffer);
        });
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("echo uint8array with binaryType arraybuffer", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.binaryType = "arraybuffer";
    const uint = new Uint8Array([102, 111, 111]);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => ws.send(uint);
    ws.onmessage = (e) => {
        (0, test_util_ts_1.assertEquals)(e.data, uint.buffer);
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("echo arraybuffer with binaryType blob", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    const buffer = new ArrayBuffer(3);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => ws.send(buffer);
    ws.onmessage = (e) => {
        e.data.arrayBuffer().then((actual) => {
            (0, test_util_ts_1.assertEquals)(actual, buffer);
        });
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("echo arraybuffer with binaryType arraybuffer", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.binaryType = "arraybuffer";
    const buffer = new ArrayBuffer(3);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => ws.send(buffer);
    ws.onmessage = (e) => {
        (0, test_util_ts_1.assertEquals)(e.data, buffer);
        ws.close();
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("echo blob mixed with string", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    ws.binaryType = "arraybuffer";
    const blob = new Blob(["foo"]);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => {
        ws.send(blob);
        ws.send("bar");
    };
    const messages = [];
    ws.onmessage = (e) => {
        messages.push(e.data);
        if (messages.length === 2) {
            (0, test_util_ts_1.assertEquals)(messages[0], new Uint8Array([102, 111, 111]).buffer);
            (0, test_util_ts_1.assertEquals)(messages[1], "bar");
            ws.close();
        }
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("Event Handlers order", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    const arr = [];
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.addEventListener("message", () => arr.push(1));
    ws.onmessage = () => (0, test_util_ts_1.fail)();
    ws.addEventListener("message", () => {
        arr.push(3);
        ws.close();
        (0, test_util_ts_1.assertEquals)(arr, [1, 2, 3]);
    });
    ws.onmessage = () => arr.push(2);
    ws.onopen = () => ws.send("Echo");
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
Deno.test("Close without frame", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4244");
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onclose = (e) => {
        (0, test_util_ts_1.assertEquals)(e.code, 1005);
        resolve();
    };
    await promise;
});
Deno.test("Close connection", async () => {
    const ac = new AbortController();
    const listeningDeferred = Promise.withResolvers();
    const server = Deno.serve({
        handler: (req) => {
            const { socket, response } = Deno.upgradeWebSocket(req);
            socket.onmessage = function (e) {
                socket.close(1008);
                (0, test_util_ts_1.assertEquals)(e.data, "Hello");
            };
            socket.onclose = () => {
                ac.abort();
            };
            socket.onerror = () => (0, test_util_ts_1.fail)();
            return response;
        },
        signal: ac.signal,
        onListen: () => listeningDeferred.resolve(),
        hostname: "localhost",
        port: servePort,
    });
    await listeningDeferred.promise;
    const conn = await Deno.connect({ port: servePort, hostname: "localhost" });
    await conn.write(new TextEncoder().encode("GET / HTTP/1.1\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n"));
    // Write a 2 text frame saying "Hello"
    await conn.write(new Uint8Array([0x81, 0x05]));
    await conn.write(new TextEncoder().encode("Hello"));
    // We are a bad client so we won't acknowledge the close frame
    await conn.write(new Uint8Array([0x81, 0x05]));
    await conn.write(new TextEncoder().encode("Hello"));
    await server.finished;
    conn.close();
});
Deno.test("send to a closed socket", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const ws = new WebSocket("ws://localhost:4242");
    const blob = new Blob(["foo"]);
    ws.onerror = () => (0, test_util_ts_1.fail)();
    ws.onopen = () => {
        ws.close();
        ws.send(blob);
    };
    ws.onclose = () => {
        resolve();
    };
    await promise;
});
// https://github.com/denoland/deno/issues/25126
Deno.test("websocket close ongoing handshake", async () => {
    // First try to close without any delay
    {
        const { promise, resolve } = Promise.withResolvers();
        let gotError1 = false;
        const ws = new WebSocket("ws://localhost:4264");
        ws.onopen = () => (0, test_util_ts_1.fail)();
        ws.onerror = (e) => {
            (0, test_util_ts_1.assertEquals)(e.error.code, "EINTR");
            gotError1 = true;
        };
        ws.onclose = () => resolve();
        ws.close();
        await promise;
        (0, test_util_ts_1.assert)(gotError1);
    }
    await (0, test_util_ts_1.delay)(50); // Wait a bit before trying again.
    {
        const { promise: promise2, resolve: resolve2 } = Promise.withResolvers();
        const ws2 = new WebSocket("ws://localhost:4264");
        ws2.onopen = () => (0, test_util_ts_1.fail)();
        let gotError2 = false;
        ws2.onerror = (e) => {
            (0, test_util_ts_1.assertEquals)(e.error.code, "EINTR");
            gotError2 = true;
        };
        ws2.onclose = () => resolve2();
        await (0, test_util_ts_1.delay)(50); // wait a bit this time before calling close
        ws2.close();
        await promise2;
        (0, test_util_ts_1.assert)(gotError2);
    }
});
function createOnErrorCb(ac) {
    return (err) => {
        console.error(err);
        ac.abort();
        return new Response("Internal server error", { status: 500 });
    };
}
function onListen(resolve) {
    return () => {
        resolve();
    };
}
Deno.test("WebSocket headers", async () => {
    const env_1 = { stack: [], error: void 0, hasError: false };
    try {
        const ac = new AbortController();
        const listeningDeferred = Promise.withResolvers();
        const doneDeferred = Promise.withResolvers();
        const server = __addDisposableResource(env_1, Deno.serve({
            handler: (request) => {
                (0, test_util_ts_1.assertEquals)(request.headers.get("Authorization"), "Bearer foo");
                const { response, socket, } = Deno.upgradeWebSocket(request);
                socket.onerror = (e) => {
                    console.error(e);
                    (0, test_util_ts_1.fail)();
                };
                socket.onmessage = (m) => {
                    socket.send(m.data);
                    socket.close(1001);
                };
                socket.onclose = () => doneDeferred.resolve();
                return response;
            },
            port: servePort,
            signal: ac.signal,
            onListen: onListen(listeningDeferred.resolve),
            onError: createOnErrorCb(ac),
        }), true);
        await listeningDeferred.promise;
        const def = Promise.withResolvers();
        const ws = new WebSocket(`ws://localhost:${servePort}`, {
            headers: {
                "Authorization": "Bearer foo",
            },
        });
        ws.onmessage = (m) => (0, test_util_ts_1.assertEquals)(m.data, "foo");
        ws.onerror = (e) => {
            console.error(e);
            (0, test_util_ts_1.fail)();
        };
        ws.onclose = () => def.resolve();
        ws.onopen = () => ws.send("foo");
        await def.promise;
        await doneDeferred.promise;
        ac.abort();
        await server.finished;
    }
    catch (e_1) {
        env_1.error = e_1;
        env_1.hasError = true;
    }
    finally {
        const result_1 = __disposeResources(env_1);
        if (result_1)
            await result_1;
    }
});
Deno.test("WebSocket with custom http client with unix proxy", {
    ignore: Deno.build.os === "windows",
}, async () => {
    const env_2 = { stack: [], error: void 0, hasError: false };
    try {
        const socketPath = Deno.makeTempFileSync();
        Deno.removeSync(socketPath);
        const ac = new AbortController();
        const listeningDeferred = Promise.withResolvers();
        const doneDeferred = Promise.withResolvers();
        const server = __addDisposableResource(env_2, Deno.serve({
            handler: (request) => {
                const { response, socket } = Deno.upgradeWebSocket(request);
                socket.onerror = (e) => {
                    console.error(e);
                    (0, test_util_ts_1.fail)();
                };
                socket.onmessage = (m) => {
                    socket.send(m.data);
                    socket.close(1001);
                };
                socket.onclose = () => doneDeferred.resolve();
                return response;
            },
            signal: ac.signal,
            onListen: onListen(listeningDeferred.resolve),
            onError: createOnErrorCb(ac),
            transport: "unix",
            path: socketPath,
        }), true);
        await listeningDeferred.promise;
        const def = Promise.withResolvers();
        const client = __addDisposableResource(env_2, Deno.createHttpClient({
            proxy: {
                transport: "unix",
                path: socketPath,
            },
        }), false);
        const ws = new WebSocket(`ws://localhost:8000/`, { client });
        ws.onmessage = (m) => (0, test_util_ts_1.assertEquals)(m.data, "foo");
        ws.onerror = (e) => {
            console.error(e);
            (0, test_util_ts_1.fail)();
        };
        ws.onclose = () => def.resolve();
        ws.onopen = () => ws.send("foo");
        await def.promise;
        await doneDeferred.promise;
        ac.abort();
        await server.finished;
    }
    catch (e_2) {
        env_2.error = e_2;
        env_2.hasError = true;
    }
    finally {
        const result_2 = __disposeResources(env_2);
        if (result_2)
            await result_2;
    }
});
Deno.test("WebSocket with custom http client with vsock proxy", {
    ignore: Deno.build.os !== "linux",
}, async () => {
    const env_3 = { stack: [], error: void 0, hasError: false };
    try {
        const socketPath = Deno.makeTempFileSync();
        Deno.removeSync(socketPath);
        const ac = new AbortController();
        const listeningDeferred = Promise.withResolvers();
        const doneDeferred = Promise.withResolvers();
        const server = __addDisposableResource(env_3, Deno.serve({
            handler: (request) => {
                const { response, socket } = Deno.upgradeWebSocket(request);
                socket.onerror = (e) => {
                    console.error(e);
                    (0, test_util_ts_1.fail)();
                };
                socket.onmessage = (m) => {
                    socket.send(m.data);
                    socket.close(1001);
                };
                socket.onclose = () => doneDeferred.resolve();
                return response;
            },
            signal: ac.signal,
            onListen: onListen(listeningDeferred.resolve),
            onError: createOnErrorCb(ac),
            transport: "vsock",
            cid: -1,
            port: 4242,
        }), true);
        await listeningDeferred.promise;
        const def = Promise.withResolvers();
        const client = __addDisposableResource(env_3, Deno.createHttpClient({
            proxy: {
                transport: "vsock",
                cid: 1,
                port: 4242,
            },
        }), false);
        const ws = new WebSocket(`ws://localhost:8000/`, { client });
        ws.onmessage = (m) => (0, test_util_ts_1.assertEquals)(m.data, "foo");
        ws.onerror = (e) => {
            console.error(e);
            (0, test_util_ts_1.fail)();
        };
        ws.onclose = () => def.resolve();
        ws.onopen = () => ws.send("foo");
        await def.promise;
        await doneDeferred.promise;
        ac.abort();
        await server.finished;
    }
    catch (e_3) {
        env_3.error = e_3;
        env_3.hasError = true;
    }
    finally {
        const result_3 = __disposeResources(env_3);
        if (result_3)
            await result_3;
    }
});
Deno.test("WebSocket custom host header", async () => {
    const env_4 = { stack: [], error: void 0, hasError: false };
    try {
        const ac = new AbortController();
        const listeningDeferred = Promise.withResolvers();
        const doneDeferred = Promise.withResolvers();
        const server = __addDisposableResource(env_4, Deno.serve({
            handler: (request) => {
                (0, test_util_ts_1.assertEquals)(request.headers.get("host"), "example.com");
                (0, test_util_ts_1.assertEquals)(request.url, "http://example.com/");
                const { response, socket, } = Deno.upgradeWebSocket(request);
                socket.onerror = (e) => {
                    console.error(e);
                    (0, test_util_ts_1.fail)();
                };
                socket.onmessage = (m) => {
                    socket.send(m.data);
                    socket.close(1001);
                };
                socket.onclose = () => doneDeferred.resolve();
                return response;
            },
            port: servePort,
            signal: ac.signal,
            onListen: onListen(listeningDeferred.resolve),
            onError: createOnErrorCb(ac),
        }), true);
        await listeningDeferred.promise;
        const def = Promise.withResolvers();
        const client = __addDisposableResource(env_4, Deno.createHttpClient({ allowHost: true }), false);
        const ws = new WebSocket(`ws://localhost:${servePort}`, {
            headers: {
                "Host": "example.com",
            },
            client,
        });
        ws.onmessage = (m) => (0, test_util_ts_1.assertEquals)(m.data, "foo");
        ws.onerror = (e) => {
            console.error(e);
            (0, test_util_ts_1.fail)();
        };
        ws.onclose = () => def.resolve();
        ws.onopen = () => ws.send("foo");
        await def.promise;
        await doneDeferred.promise;
        ac.abort();
        await server.finished;
    }
    catch (e_4) {
        env_4.error = e_4;
        env_4.hasError = true;
    }
    finally {
        const result_4 = __disposeResources(env_4);
        if (result_4)
            await result_4;
    }
});
