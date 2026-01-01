"use strict";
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
// Copyright 2018-2025 the Deno authors. MIT license.
const assert_1 = require("@std/assert");
const node_fs_1 = require("node:fs");
Deno.test({
    name: "ASYNC: flush any pending data operations of the given file stream to disk",
    // TODO(bartlomieju): this test is broken in Deno 2, because `file.rid` is undefined.
    // The fs APIs should be rewritten to use actual FDs, not RIDs
    ignore: true,
    async fn() {
        const env_1 = { stack: [], error: void 0, hasError: false };
        try {
            const filePath = await Deno.makeTempFile();
            const file = __addDisposableResource(env_1, await Deno.open(filePath, {
                read: true,
                write: true,
                create: true,
            }), false);
            const data = new Uint8Array(64);
            await file.write(data);
            await new Promise((resolve, reject) => {
                // @ts-ignore (iuioiua) `file.rid` should no longer be needed once FDs are used
                (0, node_fs_1.fdatasync)(file.rid, (err) => {
                    if (err !== null)
                        reject();
                    else
                        resolve();
                });
            })
                .then(async () => {
                (0, assert_1.assertEquals)(await Deno.readFile(filePath), data);
            }, () => {
                (0, assert_1.fail)("No error expected");
            })
                .finally(async () => {
                await Deno.remove(filePath);
            });
        }
        catch (e_1) {
            env_1.error = e_1;
            env_1.hasError = true;
        }
        finally {
            __disposeResources(env_1);
        }
    },
});
Deno.test({
    name: "SYNC: flush any pending data operations of the given file stream to disk.",
    // TODO(bartlomieju): this test is broken in Deno 2, because `file.rid` is undefined.
    // The fs APIs should be rewritten to use actual FDs, not RIDs
    ignore: true,
    fn() {
        const env_2 = { stack: [], error: void 0, hasError: false };
        try {
            const filePath = Deno.makeTempFileSync();
            const file = __addDisposableResource(env_2, Deno.openSync(filePath, {
                read: true,
                write: true,
                create: true,
            }), false);
            const data = new Uint8Array(64);
            file.writeSync(data);
            try {
                // @ts-ignore (iuioiua) `file.rid` should no longer be needed once FDs are used
                (0, node_fs_1.fdatasyncSync)(file.rid);
                (0, assert_1.assertEquals)(Deno.readFileSync(filePath), data);
            }
            finally {
                Deno.removeSync(filePath);
            }
        }
        catch (e_2) {
            env_2.error = e_2;
            env_2.hasError = true;
        }
        finally {
            __disposeResources(env_2);
        }
    },
});
