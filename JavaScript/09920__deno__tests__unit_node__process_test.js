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
// deno-lint-ignore-file no-undef no-console
const node_process_1 = __importStar(require("node:process"));
const node_stream_1 = require("node:stream");
const node_events_1 = require("node:events");
const assert_1 = require("@std/assert");
const colors_1 = require("@std/fmt/colors");
const path = __importStar(require("@std/path"));
const delay_1 = require("@std/async/delay");
const mock_1 = require("@std/testing/mock");
const node_child_process_1 = require("node:child_process");
const testDir = new URL(".", import.meta.url);
function getGroupNameFromSystem(gid) {
    const stdout = (0, node_child_process_1.execSync)(`grep ":${gid}:" /etc/group`).toString();
    const groupInfo = stdout.trim().split(":")[0];
    return groupInfo;
}
function getUserNameFromSystem(uid) {
    const stdout = (0, node_child_process_1.execSync)(`id -un ${uid}`).toString();
    const name = stdout.trim();
    return name;
}
Deno.test({
    name: "process.cwd and process.chdir success",
    fn() {
        (0, assert_1.assertEquals)(node_process_1.default.cwd(), Deno.cwd());
        const currentDir = Deno.cwd();
        const tempDir = Deno.makeTempDirSync();
        node_process_1.default.chdir(tempDir);
        (0, assert_1.assertEquals)(Deno.realPathSync(node_process_1.default.cwd()), Deno.realPathSync(tempDir));
        node_process_1.default.chdir(currentDir);
    },
});
Deno.test({
    name: "process.chdir failure",
    fn() {
        (0, assert_1.assertThrows)(() => {
            node_process_1.default.chdir("non-existent-directory-name");
        }, Deno.errors.NotFound, "file");
    },
});
Deno.test({
    name: "process.version",
    fn() {
        (0, assert_1.assertEquals)(typeof node_process_1.default, "object");
        (0, assert_1.assertEquals)(typeof node_process_1.default.version, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions, "object");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.node, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.v8, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.uv, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.zlib, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.brotli, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.ares, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.modules, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.nghttp2, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.napi, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.llhttp, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.openssl, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.cldr, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.icu, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.tz, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.unicode, "string");
        // These two are not present in `process.versions` in Node, but we
        // add them anyway
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.deno, "string");
        (0, assert_1.assertEquals)(typeof node_process_1.default.versions.typescript, "string");
    },
});
Deno.test({
    name: "process.platform",
    fn() {
        const expectedOs = Deno.build.os == "windows" ? "win32" : Deno.build.os;
        (0, assert_1.assertEquals)(typeof node_process_1.default.platform, "string");
        (0, assert_1.assertEquals)(node_process_1.default.platform, expectedOs);
        (0, assert_1.assertEquals)(typeof node_process_1.platform, "string");
        (0, assert_1.assertEquals)(node_process_1.platform, expectedOs);
    },
});
Deno.test({
    name: "process.mainModule",
    fn() {
        (0, assert_1.assertEquals)(node_process_1.default.mainModule, undefined);
        // Check that it is writable
        // @ts-ignore these are deprecated now
        node_process_1.default.mainModule = "foo";
        // @ts-ignore these are deprecated now
        (0, assert_1.assertEquals)(node_process_1.default.mainModule, "foo");
    },
});
Deno.test({
    name: "process.arch",
    fn() {
        function testValue(arch) {
            if (Deno.build.arch == "x86_64") {
                (0, assert_1.assertEquals)(arch, "x64");
            }
            else if (Deno.build.arch == "aarch64") {
                (0, assert_1.assertEquals)(arch, "arm64");
            }
            else {
                throw new Error("unreachable");
            }
        }
        (0, assert_1.assertEquals)(typeof node_process_1.default.arch, "string");
        testValue(node_process_1.default.arch);
        (0, assert_1.assertEquals)(typeof node_process_1.arch, "string");
        testValue(node_process_1.arch);
    },
});
Deno.test({
    name: "process.pid",
    fn() {
        (0, assert_1.assertEquals)(typeof node_process_1.default.pid, "number");
        (0, assert_1.assertEquals)(node_process_1.default.pid, Deno.pid);
        (0, assert_1.assertEquals)(typeof node_process_1.pid, "number");
        (0, assert_1.assertEquals)(node_process_1.pid, Deno.pid);
    },
});
Deno.test({
    name: "process.ppid",
    fn() {
        (0, assert_1.assertEquals)(typeof node_process_1.default.ppid, "number");
        (0, assert_1.assertEquals)(node_process_1.default.ppid, Deno.ppid);
    },
});
Deno.test({
    name: "process.on",
    async fn() {
        (0, assert_1.assertEquals)(typeof node_process_1.default.on, "function");
        let triggered = false;
        node_process_1.default.on("exit", () => {
            triggered = true;
        });
        // @ts-ignore fix the type here
        node_process_1.default.emit("exit");
        (0, assert_1.assert)(triggered);
        const cwd = path.dirname(path.fromFileUrl(import.meta.url));
        const command = new Deno.Command(Deno.execPath(), {
            args: [
                "run",
                "--quiet",
                "./testdata/process_exit.ts",
            ],
            cwd,
        });
        const { stdout } = await command.output();
        const decoder = new TextDecoder();
        (0, assert_1.assertEquals)((0, colors_1.stripAnsiCode)(decoder.decode(stdout).trim()), "1\n2");
    },
});
Deno.test({
    name: "process.on signal",
    ignore: Deno.build.os == "windows",
    async fn() {
        let wait = "";
        const testTimeout = setTimeout(() => (0, assert_1.fail)("Test timed out waiting for " + wait), 10000);
        try {
            const process = new Deno.Command(Deno.execPath(), {
                args: [
                    "eval",
                    `
          import process from "node:process";
          setInterval(() => {}, 1000);
          process.on("SIGINT", () => {
            console.log("foo");
          });
          console.log("ready");
          `,
                ],
                stdout: "piped",
                stderr: "null",
            }).spawn();
            let output = "";
            process.stdout.pipeThrough(new TextDecoderStream()).pipeTo(new WritableStream({
                write(chunk) {
                    console.log("chunk:", chunk);
                    output += chunk;
                },
            }));
            wait = "ready";
            while (!output.includes("ready\n")) {
                await (0, delay_1.delay)(10);
            }
            for (let i = 0; i < 3; i++) {
                output = "";
                process.kill("SIGINT");
                wait = "foo " + i;
                while (!output.includes("foo\n")) {
                    await (0, delay_1.delay)(10);
                }
            }
            process.kill("SIGTERM");
            await process.status;
        }
        finally {
            clearTimeout(testTimeout);
        }
    },
});
Deno.test({ permissions: { run: true, read: true } }, async function processKill() {
    const p = new Deno.Command(Deno.execPath(), {
        args: ["eval", "setTimeout(() => {}, 10000)"],
    }).spawn();
    // kill with signal 0 should keep the process alive in linux (true means no error happened)
    // windows ignore signals
    (0, assert_1.assertEquals)(node_process_1.default.kill(p.pid, 0), true);
    node_process_1.default.kill(p.pid);
    await p.status;
});
Deno.test({
    name: "process.off signal",
    ignore: Deno.build.os == "windows",
    async fn() {
        const testTimeout = setTimeout(() => (0, assert_1.fail)("Test timed out"), 10000);
        try {
            const process = new Deno.Command(Deno.execPath(), {
                args: [
                    "eval",
                    `
          import process from "node:process";
          setInterval(() => {}, 1000);
          const listener = () => {
            process.off("SIGINT", listener);
            console.log("foo");
          };
          process.on("SIGINT", listener);
          console.log("ready");
          `,
                ],
                stdout: "piped",
                stderr: "null",
            }).spawn();
            let output = "";
            process.stdout.pipeThrough(new TextDecoderStream()).pipeTo(new WritableStream({
                write(chunk) {
                    console.log("chunk:", chunk);
                    output += chunk;
                },
            }));
            while (!output.includes("ready\n")) {
                await (0, delay_1.delay)(10);
            }
            output = "";
            process.kill("SIGINT");
            while (!output.includes("foo\n")) {
                await (0, delay_1.delay)(10);
            }
            process.kill("SIGINT");
            await process.status;
        }
        finally {
            clearTimeout(testTimeout);
        }
    },
});
// Only supported on Windows (but won't throw anywhere)
Deno.test({
    name: "process.on SIGBREAK doesn't throw",
    fn() {
        const listener = () => { };
        node_process_1.default.on("SIGBREAK", listener);
        node_process_1.default.off("SIGBREAK", listener);
    },
});
// Not supported on Windows (but won't throw anywhere)
Deno.test({
    name: "process.on SIGTERM doesn't throw",
    fn() {
        const listener = () => { };
        node_process_1.default.on("SIGTERM", listener);
        node_process_1.default.off("SIGTERM", listener);
    },
});
Deno.test({
    name: "process.argv",
    fn() {
        (0, assert_1.assert)(Array.isArray(node_process_1.argv));
        (0, assert_1.assert)(Array.isArray(node_process_1.default.argv));
        (0, assert_1.assert)(node_process_1.default.argv[0].match(/[^/\\]*deno[^/\\]*$/), "deno included in the file name of argv[0]");
        (0, assert_1.assertEquals)(node_process_1.default.argv[1], path.fromFileUrl(Deno.mainModule));
        // argv supports array methods.
        (0, assert_1.assert)(Array.isArray(node_process_1.default.argv.slice(2)));
        (0, assert_1.assertEquals)(node_process_1.default.argv.indexOf(Deno.execPath()), 0);
        (0, assert_1.assertEquals)(node_process_1.default.argv.indexOf(path.fromFileUrl(Deno.mainModule)), 1);
    },
});
Deno.test({
    name: "process.argv0",
    async fn() {
        const { stdout } = await new Deno.Command(Deno.execPath(), {
            args: [
                "eval",
                `import process from "node:process";console.log(process.argv0);`,
            ],
            stdout: "piped",
            stderr: "null",
        }).output();
        (0, assert_1.assertEquals)(new TextDecoder().decode(stdout).trim(), Deno.execPath());
        (0, assert_1.assertEquals)(typeof node_process_1.default.argv0, "string");
        (0, assert_1.assert)(node_process_1.default.argv0.match(/[^/\\]*deno[^/\\]*$/), "deno included in the file name of argv[0]");
        (0, assert_1.assertEquals)(typeof node_process_1.argv0, "string");
        (0, assert_1.assert)(node_process_1.argv0.match(/[^/\\]*deno[^/\\]*$/), "deno included in the file name of argv[0]");
        // Setting should be a noop
        node_process_1.default.argv0 = "foobar";
        (0, assert_1.assert)(node_process_1.default.argv0.match(/[^/\\]*deno[^/\\]*$/), "deno included in the file name of argv[0]");
    },
});
Deno.test({
    name: "process.execArgv",
    fn() {
        (0, assert_1.assert)(Array.isArray(node_process_1.default.execArgv));
        (0, assert_1.assert)(node_process_1.default.execArgv.length == 0);
        // execArgv supports array methods.
        (0, assert_1.assert)(Array.isArray(node_process_1.default.argv.slice(0)));
        (0, assert_1.assertEquals)(node_process_1.default.argv.indexOf("foo"), -1);
    },
});
Deno.test({
    name: "process.env",
    fn() {
        (0, assert_1.assert)(Object.prototype.hasOwnProperty.call(node_process_1.default, "env"));
        Deno.env.set("HELLO", "WORLD");
        (0, assert_1.assertObjectMatch)(node_process_1.default.env, Deno.env.toObject());
        (0, assert_1.assertEquals)(typeof (node_process_1.default.env.HELLO), "string");
        (0, assert_1.assertEquals)(node_process_1.default.env.HELLO, "WORLD");
        (0, assert_1.assertEquals)(typeof node_process_1.env.HELLO, "string");
        (0, assert_1.assertEquals)(node_process_1.env.HELLO, "WORLD");
        (0, assert_1.assert)(Object.getOwnPropertyNames(node_process_1.default.env).includes("HELLO"));
        (0, assert_1.assert)(Object.keys(node_process_1.default.env).includes("HELLO"));
        (0, assert_1.assert)(Object.prototype.hasOwnProperty.call(node_process_1.default.env, "HELLO"));
        (0, assert_1.assert)(!Object.prototype.hasOwnProperty.call(node_process_1.default.env, "SURELY_NON_EXISTENT_VAR"));
        Object.defineProperty(node_process_1.default.env, "HELLO", {
            value: "OTHER_WORLD",
            configurable: true,
            writable: true,
            enumerable: true,
        });
        (0, assert_1.assertEquals)(node_process_1.default.env.HELLO, "OTHER_WORLD");
        // deno-lint-ignore no-prototype-builtins
        (0, assert_1.assert)(node_process_1.default.env.hasOwnProperty("HELLO"));
        (0, assert_1.assert)("HELLO" in node_process_1.default.env);
        (0, assert_1.assert)(Object.keys(node_process_1.default.env.valueOf()).includes("HELLO"));
        (0, assert_1.assertEquals)(node_process_1.default.env.toString(), "[object Object]");
        (0, assert_1.assertEquals)(node_process_1.default.env.toLocaleString(), "[object Object]");
        // should not error when assigning false to an env var
        node_process_1.default.env.HELLO = false;
        (0, assert_1.assertEquals)(node_process_1.default.env.HELLO, "false");
        node_process_1.default.env.HELLO = "WORLD";
        (0, assert_1.assertEquals)(node_process_1.default.env.HELLO, "WORLD");
        delete node_process_1.default.env.HELLO;
        (0, assert_1.assertEquals)(node_process_1.default.env.HELLO, undefined);
    },
});
// #30701
Deno.test({
    name: "process.env handles falsy values correctly",
    fn() {
        const key = "TEST_ENV_VAR_EMPTY_STRING";
        Deno.env.set(key, "");
        (0, assert_1.assertEquals)(node_process_1.default.env[key], "");
        (0, assert_1.assertEquals)(Object.keys(node_process_1.default.env).includes(key), true);
        (0, assert_1.assert)(key in node_process_1.default.env);
        (0, assert_1.assert)(Object.hasOwn(node_process_1.default.env, key));
    },
});
Deno.test({
    name: "process.env requires scoped env permission",
    permissions: { env: ["FOO"] },
    fn() {
        Deno.env.set("FOO", "1");
        (0, assert_1.assert)("FOO" in node_process_1.default.env);
        (0, assert_1.assertThrows)(() => {
            node_process_1.default.env.BAR;
        }, Deno.errors.NotCapable);
        (0, assert_1.assert)(Object.hasOwn(node_process_1.default.env, "FOO"));
    },
});
Deno.test({
    name: "process.env doesn't throw with invalid env var names",
    fn() {
        (0, assert_1.assertEquals)(node_process_1.default.env[""], undefined);
        (0, assert_1.assertEquals)(node_process_1.default.env["\0"], undefined);
        (0, assert_1.assertEquals)(node_process_1.default.env["=c:"], undefined);
        (0, assert_1.assertFalse)(Object.hasOwn(node_process_1.default.env, ""));
        (0, assert_1.assertFalse)(Object.hasOwn(node_process_1.default.env, "\0"));
        (0, assert_1.assertFalse)(Object.hasOwn(node_process_1.default.env, "=c:"));
        (0, assert_1.assertFalse)("" in node_process_1.default.env);
        (0, assert_1.assertFalse)("\0" in node_process_1.default.env);
        (0, assert_1.assertFalse)("=c:" in node_process_1.default.env);
    },
});
Deno.test({
    "name": "process.env: checking symbol in env should not require permission",
    permissions: "none",
    fn() {
        const symbol = Symbol.for("67");
        Reflect.has(globalThis.process.env, symbol);
    },
});
Deno.test({
    // NB(Tango992): Node.js does not support using symbols as env keys,
    // thus this test should be omitted once we align with Node.js behavior.
    name: "process.env: setting and getting a symbol key",
    fn() {
        const symbol = Symbol.for("foo");
        // @ts-expect-error setting a symbol key
        node_process_1.default.env[symbol] = "foo";
        // @ts-expect-error getting a symbol key
        (0, assert_1.assertEquals)(node_process_1.default.env[symbol], "foo");
        (0, assert_1.assert)(Reflect.has(node_process_1.default.env, symbol));
        // @ts-expect-error deleting a symbol key
        delete node_process_1.default.env[symbol];
        (0, assert_1.assertFalse)(Reflect.has(node_process_1.default.env, symbol));
        Object.defineProperty(node_process_1.default.env, symbol, {
            value: "bar",
            configurable: true,
            writable: true,
            enumerable: true,
        });
        // @ts-expect-error getting a symbol key
        (0, assert_1.assertEquals)(node_process_1.default.env[symbol], "bar");
    },
});
Deno.test({
    name: "process.stdin",
    fn() {
        // @ts-ignore `Deno.stdin.rid` was soft-removed in Deno 2.
        (0, assert_1.assertEquals)(node_process_1.default.stdin.fd, Deno.stdin.rid);
        const isTTY = Deno.stdin.isTerminal();
        (0, assert_1.assertEquals)(node_process_1.default.stdin.isTTY, isTTY);
        // Allows overwriting `process.stdin.isTTY` (mirrors stdout/stderr from #26130)
        const original = node_process_1.default.stdin.isTTY;
        try {
            // @ts-ignore isTTY is defined as readonly in types but we allow setting it
            node_process_1.default.stdin.isTTY = !isTTY;
            (0, assert_1.assertEquals)(node_process_1.default.stdin.isTTY, !isTTY);
        }
        finally {
            // @ts-ignore isTTY is defined as readonly in types but we allow setting it
            node_process_1.default.stdin.isTTY = original;
        }
    },
});
Deno.test({
    name: "process.stdin readable with a TTY",
    // TODO(PolarETech): Run this test even in non tty environment
    ignore: !Deno.stdin.isTerminal(),
    // stdin resource is present before the test starts.
    sanitizeResources: false,
    async fn() {
        const { promise, resolve } = Promise.withResolvers();
        const expected = ["foo", "bar", null, "end"];
        const data = [];
        node_process_1.default.stdin.setEncoding("utf8");
        node_process_1.default.stdin.on("readable", () => {
            data.push(node_process_1.default.stdin.read());
        });
        node_process_1.default.stdin.on("end", () => {
            data.push("end");
        });
        node_process_1.default.stdin.push("foo");
        node_process_1.default.nextTick(() => {
            node_process_1.default.stdin.push("bar");
            node_process_1.default.nextTick(() => {
                node_process_1.default.stdin.push(null);
                resolve();
            });
        });
        await promise;
        (0, assert_1.assertEquals)(node_process_1.default.stdin.readableHighWaterMark, 0);
        (0, assert_1.assertEquals)(data, expected);
    },
});
Deno.test({
    name: "process.stdin readable with piping a file",
    async fn() {
        const expected = ["65536", "foo", "bar", "null", "end"];
        const scriptPath = "./testdata/process_stdin.ts";
        const filePath = "./testdata/process_stdin_dummy.txt";
        const shell = Deno.build.os === "windows" ? "cmd.exe" : "/bin/sh";
        const cmd = `"${Deno.execPath()}" run ${scriptPath} < ${filePath}`;
        const args = Deno.build.os === "windows" ? ["/d", "/c", cmd] : ["-c", cmd];
        const p = new Deno.Command(shell, {
            args,
            stdin: "null",
            stdout: "piped",
            stderr: "null",
            windowsRawArguments: true,
            cwd: testDir,
        });
        const { stdout } = await p.output();
        const data = new TextDecoder().decode(stdout).trim().split("\n");
        (0, assert_1.assertEquals)(data, expected);
    },
});
Deno.test({
    name: "process.stdin readable with piping a stream",
    async fn() {
        const expected = [
            Deno.build.os == "windows" ? "16384" : "65536",
            "foo",
            "bar",
            "null",
            "end",
        ];
        const scriptPath = "./testdata/process_stdin.ts";
        const command = new Deno.Command(Deno.execPath(), {
            args: ["run", scriptPath],
            stdin: "piped",
            stdout: "piped",
            stderr: "null",
            cwd: testDir,
        });
        const child = command.spawn();
        const writer = await child.stdin.getWriter();
        writer.ready
            .then(() => writer.write(new TextEncoder().encode("foo\nbar")))
            .then(() => writer.releaseLock())
            .then(() => child.stdin.close());
        const { stdout } = await child.output();
        const data = new TextDecoder().decode(stdout).trim().split("\n");
        (0, assert_1.assertEquals)(data, expected);
    },
});
Deno.test({
    name: "process.stdin readable with piping a socket",
    ignore: Deno.build.os === "windows",
    async fn() {
        const expected = ["65536", "foo", "bar", "null", "end"];
        const scriptPath = "./testdata/process_stdin.ts";
        const listener = Deno.listen({ hostname: "127.0.0.1", port: 9000 });
        listener.accept().then(async (conn) => {
            await conn.write(new TextEncoder().encode("foo\nbar"));
            conn.close();
            listener.close();
        });
        const shell = "/bin/bash";
        const cmd = `"${Deno.execPath()}" run ${scriptPath} < /dev/tcp/127.0.0.1/9000`;
        const args = ["-c", cmd];
        const p = new Deno.Command(shell, {
            args,
            stdin: "null",
            stdout: "piped",
            stderr: "null",
            cwd: testDir,
        });
        const { stdout } = await p.output();
        const data = new TextDecoder().decode(stdout).trim().split("\n");
        (0, assert_1.assertEquals)(data, expected);
    },
});
Deno.test({
    name: "process.stdin readable with null",
    async fn() {
        const expected = ["65536", "null", "end"];
        const scriptPath = "./testdata/process_stdin.ts";
        const command = new Deno.Command(Deno.execPath(), {
            args: ["run", scriptPath],
            stdin: "null",
            stdout: "piped",
            stderr: "null",
            cwd: testDir,
        });
        const { stdout } = await command.output();
        const data = new TextDecoder().decode(stdout).trim().split("\n");
        (0, assert_1.assertEquals)(data, expected);
    },
});
// TODO(kt3k): Enable this test case. 'readable' event handler in
// `process_stdin.ts` doesn't work now
Deno.test({
    name: "process.stdin readable with unsuitable stdin",
    ignore: true,
    // // TODO(PolarETech): Prepare a similar test that can be run on Windows
    // ignore: Deno.build.os === "windows",
    async fn() {
        const expected = ["65536", "null", "end"];
        const scriptPath = "./testdata/process_stdin.ts";
        const directoryPath = "./testdata/";
        const shell = "/bin/bash";
        const cmd = `"${Deno.execPath()}" run ${scriptPath} < ${directoryPath}`;
        const args = ["-c", cmd];
        const p = new Deno.Command(shell, {
            args,
            stdin: "null",
            stdout: "piped",
            stderr: "null",
            windowsRawArguments: true,
            cwd: testDir,
        });
        const { stdout } = await p.output();
        const data = new TextDecoder().decode(stdout).trim().split("\n");
        (0, assert_1.assertEquals)(data, expected);
    },
});
Deno.test({
    name: "process.stdout",
    fn() {
        // @ts-ignore `Deno.stdout.rid` was soft-removed in Deno 2.
        (0, assert_1.assertEquals)(node_process_1.default.stdout.fd, Deno.stdout.rid);
        const isTTY = Deno.stdout.isTerminal();
        (0, assert_1.assertEquals)(node_process_1.default.stdout.isTTY, isTTY);
        const consoleSize = isTTY ? Deno.consoleSize() : undefined;
        (0, assert_1.assertEquals)(node_process_1.default.stdout.columns, consoleSize?.columns);
        (0, assert_1.assertEquals)(node_process_1.default.stdout.rows, consoleSize?.rows);
        (0, assert_1.assert)([1, 4, 8, 24].includes(node_process_1.default.stdout.getColorDepth()));
        (0, assert_1.assertEquals)(`${node_process_1.default.stdout.getWindowSize()}`, `${consoleSize && [consoleSize.columns, consoleSize.rows]}`);
        if (isTTY) {
            (0, assert_1.assertStrictEquals)(node_process_1.default.stdout.cursorTo(1, 2, () => { }), true);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stdout.moveCursor(3, 4, () => { }), true);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stdout.clearLine(1, () => { }), true);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stdout.clearScreenDown(() => { }), true);
        }
        else {
            (0, assert_1.assertStrictEquals)(node_process_1.default.stdout.cursorTo, undefined);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stdout.moveCursor, undefined);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stdout.clearLine, undefined);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stdout.clearScreenDown, undefined);
        }
        // Allows overwriting `process.stdout.isTTY`
        // https://github.com/denoland/deno/issues/26123
        const original = node_process_1.default.stdout.isTTY;
        try {
            node_process_1.default.stdout.isTTY = !isTTY;
            (0, assert_1.assertEquals)(node_process_1.default.stdout.isTTY, !isTTY);
        }
        finally {
            node_process_1.default.stdout.isTTY = original;
        }
    },
});
Deno.test({
    name: "process.stderr",
    fn() {
        // @ts-ignore `Deno.stderr.rid` was soft-removed in Deno 2.
        (0, assert_1.assertEquals)(node_process_1.default.stderr.fd, Deno.stderr.rid);
        const isTTY = Deno.stderr.isTerminal();
        (0, assert_1.assertEquals)(node_process_1.default.stderr.isTTY, isTTY);
        const consoleSize = isTTY ? Deno.consoleSize() : undefined;
        (0, assert_1.assertEquals)(node_process_1.default.stderr.columns, consoleSize?.columns);
        (0, assert_1.assertEquals)(node_process_1.default.stderr.rows, consoleSize?.rows);
        (0, assert_1.assertEquals)(`${node_process_1.default.stderr.getWindowSize()}`, `${consoleSize && [consoleSize.columns, consoleSize.rows]}`);
        if (isTTY) {
            (0, assert_1.assertStrictEquals)(node_process_1.default.stderr.cursorTo(1, 2, () => { }), true);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stderr.moveCursor(3, 4, () => { }), true);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stderr.clearLine(1, () => { }), true);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stderr.clearScreenDown(() => { }), true);
        }
        else {
            (0, assert_1.assertStrictEquals)(node_process_1.default.stderr.cursorTo, undefined);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stderr.moveCursor, undefined);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stderr.clearLine, undefined);
            (0, assert_1.assertStrictEquals)(node_process_1.default.stderr.clearScreenDown, undefined);
        }
    },
});
Deno.test({
    name: "process.nextTick",
    async fn() {
        let withoutArguments = false;
        node_process_1.default.nextTick(() => {
            withoutArguments = true;
        });
        const expected = 12;
        let result;
        node_process_1.default.nextTick((x) => {
            result = x;
        }, 12);
        await (0, delay_1.delay)(10);
        (0, assert_1.assert)(withoutArguments);
        (0, assert_1.assertEquals)(result, expected);
    },
});
Deno.test({
    name: "process.hrtime",
    // TODO(kt3k): Enable this test
    ignore: true,
    fn() {
        const [sec0, nano0] = node_process_1.default.hrtime();
        // seconds and nano seconds are positive integers.
        (0, assert_1.assert)(sec0 > 0);
        (0, assert_1.assert)(Number.isInteger(sec0));
        (0, assert_1.assert)(nano0 > 0);
        (0, assert_1.assert)(Number.isInteger(nano0));
        const [sec1, nano1] = node_process_1.default.hrtime();
        // the later call returns bigger value
        (0, assert_1.assert)(sec1 >= sec0);
        (0, assert_1.assert)(nano1 > nano0);
        const [sec2, nano2] = node_process_1.default.hrtime([sec1, nano1]);
        // the difference of the 2 calls is a small positive value.
        (0, assert_1.assertEquals)(sec2, 0);
        (0, assert_1.assert)(nano2 > 0);
    },
});
Deno.test({
    name: "process.hrtime.bigint",
    fn() {
        const time = node_process_1.default.hrtime.bigint();
        (0, assert_1.assertEquals)(typeof time, "bigint");
        (0, assert_1.assert)(time > 0n);
    },
});
Deno.test("process.on, process.off, process.removeListener doesn't throw on unimplemented events", () => {
    const events = [
        "beforeExit",
        "disconnect",
        "message",
        "multipleResolves",
        "rejectionHandled",
        "uncaughtException",
        "uncaughtExceptionMonitor",
        "unhandledRejection",
        "worker",
    ];
    const handler = () => { };
    events.forEach((ev) => {
        node_process_1.default.on(ev, handler);
        (0, assert_1.assertEquals)(node_process_1.default.listenerCount(ev), 1);
        node_process_1.default.off(ev, handler);
        (0, assert_1.assertEquals)(node_process_1.default.listenerCount(ev), 0);
        node_process_1.default.on(ev, handler);
        (0, assert_1.assertEquals)(node_process_1.default.listenerCount(ev), 1);
        node_process_1.default.removeListener(ev, handler);
        (0, assert_1.assertEquals)(node_process_1.default.listenerCount(ev), 0);
    });
});
Deno.test("process.memoryUsage()", () => {
    const mem = node_process_1.default.memoryUsage();
    (0, assert_1.assert)(typeof mem.rss === "number");
    (0, assert_1.assert)(typeof mem.heapTotal === "number");
    (0, assert_1.assert)(typeof mem.heapUsed === "number");
    (0, assert_1.assert)(typeof mem.external === "number");
    (0, assert_1.assert)(typeof mem.arrayBuffers === "number");
    (0, assert_1.assertEquals)(mem.arrayBuffers, 0);
});
Deno.test("process.memoryUsage.rss()", () => {
    const rss = node_process_1.default.memoryUsage.rss();
    (0, assert_1.assert)(typeof rss === "number");
});
Deno.test("process.exitCode", () => {
    (0, assert_1.assertEquals)(node_process_1.default.exitCode, undefined);
    node_process_1.default.exitCode = 127;
    (0, assert_1.assertEquals)(node_process_1.default.exitCode, 127);
    (0, assert_1.assertThrows)(() => {
        // deno-lint-ignore no-explicit-any
        node_process_1.default.exitCode = "asdf";
    });
    // deno-lint-ignore no-explicit-any
    node_process_1.default.exitCode = "10";
    node_process_1.default.exitCode = undefined; // reset
});
async function exitCodeTest(codeText, expectedExitCode) {
    const command = new Deno.Command(Deno.execPath(), {
        args: [
            "eval",
            codeText,
        ],
        cwd: testDir,
    });
    const { code } = await command.output();
    (0, assert_1.assertEquals)(code, expectedExitCode);
}
Deno.test("process.exitCode in should change exit code", async () => {
    await exitCodeTest("import process from 'node:process'; process.exitCode = 127;", 127);
    await exitCodeTest("import process from 'node:process'; process.exitCode = '10';", 10);
    await exitCodeTest("import process from 'node:process'; process.exitCode = '0x10';", 16);
});
Deno.test("Deno.exit should override process exit", async () => {
    await exitCodeTest("import process from 'node:process'; process.exitCode = 10; Deno.exit(12);", 12);
});
Deno.test("process.config", () => {
    (0, assert_1.assert)(node_process_1.default.config !== undefined);
    (0, assert_1.assert)(node_process_1.default.config.target_defaults !== undefined);
    (0, assert_1.assert)(node_process_1.default.config.variables !== undefined);
});
Deno.test("process._exiting", () => {
    // @ts-ignore fix the type here
    (0, assert_1.assert)(node_process_1.default._exiting === false);
});
Deno.test("process.execPath", () => {
    (0, assert_1.assertEquals)(node_process_1.default.execPath, node_process_1.default.argv[0]);
});
Deno.test("process.execPath is writable", () => {
    // pnpm writes to process.execPath
    // https://github.com/pnpm/pnpm/blob/67d8b65d2e8da1df3725034b8c5b1fcf3af4ad81/packages/config/src/index.ts#L175
    const originalExecPath = node_process_1.default.execPath;
    try {
        node_process_1.default.execPath = "/path/to/node";
        (0, assert_1.assertEquals)(node_process_1.default.execPath, "/path/to/node");
    }
    finally {
        node_process_1.default.execPath = originalExecPath;
    }
});
Deno.test("process.getgid", () => {
    if (Deno.build.os === "windows") {
        (0, assert_1.assertEquals)(node_process_1.default.getgid, undefined);
    }
    else {
        (0, assert_1.assertEquals)(node_process_1.default.getgid?.(), Deno.gid());
    }
});
Deno.test("process.getuid", () => {
    if (Deno.build.os === "windows") {
        (0, assert_1.assertEquals)(node_process_1.default.getuid, undefined);
    }
    else {
        (0, assert_1.assertEquals)(node_process_1.default.getuid?.(), Deno.uid());
    }
});
Deno.test("process.geteuid", () => {
    if (Deno.build.os === "windows") {
        (0, assert_1.assertEquals)(node_process_1.default.geteuid, undefined);
    }
    else {
        (0, assert_1.assert)(node_process_1.geteuid);
        (0, assert_1.assert)(typeof node_process_1.default.geteuid?.() === "number");
    }
});
Deno.test({
    name: "process.exit",
    async fn() {
        const command = new Deno.Command(Deno.execPath(), {
            args: [
                "run",
                "--quiet",
                "./testdata/process_exit2.ts",
            ],
            cwd: testDir,
        });
        const { stdout } = await command.output();
        const decoder = new TextDecoder();
        (0, assert_1.assertEquals)((0, colors_1.stripAnsiCode)(decoder.decode(stdout).trim()), "exit");
    },
});
Deno.test({
    name: "process.reallyExit",
    async fn() {
        const command = new Deno.Command(Deno.execPath(), {
            args: [
                "run",
                "--quiet",
                "./testdata/process_really_exit.ts",
            ],
            cwd: testDir,
        });
        const { stdout } = await command.output();
        const decoder = new TextDecoder();
        (0, assert_1.assertEquals)((0, colors_1.stripAnsiCode)(decoder.decode(stdout).trim()), "really exited");
    },
});
Deno.test({
    name: "process._rawDebug",
    async fn() {
        const command = new Deno.Command(Deno.execPath(), {
            args: [
                "run",
                "--quiet",
                "./testdata/process_raw_debug.ts",
            ],
            cwd: testDir,
        });
        const { stdout, stderr } = await command.output();
        (0, assert_1.assertEquals)(stdout.length, 0);
        const decoder = new TextDecoder();
        (0, assert_1.assertEquals)((0, colors_1.stripAnsiCode)(decoder.decode(stderr).trim()), "this should go to stderr { a: 1, b: [ 'a', 2 ] }");
    },
});
Deno.test({
    name: "process.stdout isn't closed when source stream ended",
    async fn() {
        const source = node_stream_1.Readable.from(["foo", "bar"]);
        source.pipe(node_process_1.default.stdout);
        await (0, node_events_1.once)(source, "end");
        // Wait a bit to ensure that streaming is completely finished.
        await (0, delay_1.delay)(10);
        // This checks if the rid 1 is still valid.
        (0, assert_1.assert)(typeof node_process_1.default.stdout.isTTY === "boolean");
    },
});
Deno.test({
    name: "process.title",
    fn() {
        (0, assert_1.assertEquals)(node_process_1.default.title, "deno");
        // Verify that setting the value has no effect.
        node_process_1.default.title = "foo";
        (0, assert_1.assertEquals)(node_process_1.default.title, "deno");
    },
});
Deno.test({
    name: "process.argv[1] in Worker",
    async fn() {
        const worker = new Worker(`data:text/javascript,import process from "node:process";console.log(process.argv[1]);`, { type: "module" });
        await (0, delay_1.delay)(10);
        worker.terminate();
    },
});
Deno.test({
    name: "process.binding('uv').errname",
    ignore: Deno.build.os === "windows",
    fn() {
        // @ts-ignore: untyped internal binding, not actually supposed to be
        // used by userland modules in Node.js
        const uv = node_process_1.default.binding("uv");
        (0, assert_1.assert)(uv.errname);
        (0, assert_1.assert)(typeof uv.errname === "function");
        (0, assert_1.assertEquals)(uv.errname(-1), "EPERM");
    },
});
Deno.test({
    name: "process.binding('uv').getErrorMessage",
    ignore: Deno.build.os === "windows",
    fn() {
        // @ts-ignore: untyped internal binding, not actually supposed to be
        // used by userland modules in Node.js
        const uv = node_process_1.default.binding("uv");
        (0, assert_1.assert)(uv.getErrorMessage);
        (0, assert_1.assert)(typeof uv.getErrorMessage === "function");
        (0, assert_1.assertEquals)(uv.getErrorMessage(-1), "operation not permitted");
    },
});
Deno.test({
    name: "process.binding('uv').getErrorMap",
    ignore: Deno.build.os === "windows",
    fn() {
        // @ts-ignore: untyped internal binding, not actually supposed to be
        // used by userland modules in Node.js
        const uv = node_process_1.default.binding("uv");
        (0, assert_1.assert)(uv.getErrorMap);
        (0, assert_1.assert)(typeof uv.getErrorMap === "function");
        const errorMap = uv.getErrorMap();
        (0, assert_1.assert)(errorMap instanceof Map);
        // errorMap maps error code (number) to [name, message]
        (0, assert_1.assertEquals)(errorMap.get(-1), ["EPERM", "operation not permitted"]);
    },
});
Deno.test({
    name: "process.binding('uv').getCodeMap",
    ignore: Deno.build.os === "windows",
    fn() {
        // @ts-ignore: untyped internal binding, not actually supposed to be
        // used by userland modules in Node.js
        const uv = node_process_1.default.binding("uv");
        (0, assert_1.assert)(uv.getCodeMap);
        (0, assert_1.assert)(typeof uv.getCodeMap === "function");
        const codeMap = uv.getCodeMap();
        (0, assert_1.assert)(codeMap instanceof Map);
        // codeMap maps error name (string) to error code (number)
        (0, assert_1.assertEquals)(codeMap.get("EPERM"), -1);
    },
});
Deno.test({
    name: "process.report",
    fn() {
        // The process.report is marked as possibly undefined in node 18 typings
        if (!node_process_1.default.report)
            throw "No process report";
        (0, assert_1.assert)(typeof node_process_1.default.report.directory === "string");
        (0, assert_1.assert)(typeof node_process_1.default.report.filename === "string");
        (0, assert_1.assert)(typeof node_process_1.default.report.getReport === "function");
        (0, assert_1.assert)(typeof node_process_1.default.report.reportOnFatalError === "boolean");
        (0, assert_1.assert)(typeof node_process_1.default.report.reportOnSignal === "boolean");
        (0, assert_1.assert)(typeof node_process_1.default.report.reportOnUncaughtException === "boolean");
        (0, assert_1.assert)(typeof node_process_1.default.report.signal === "string");
        (0, assert_1.assert)(typeof node_process_1.default.report.writeReport === "function");
    },
});
Deno.test({
    name: "process.report.writeReport unimplemented result",
    fn() {
        // The process.report is marked as possibly undefined in node 18 typings
        if (!node_process_1.default.report)
            throw "No process report";
        (0, assert_1.assertEquals)(node_process_1.default.report.writeReport(), "");
    },
});
Deno.test({
    name: "process.report.getReport result",
    fn() {
        // The process.report is marked as possibly undefined in node 18 typings
        if (!node_process_1.default.report)
            throw "No process report";
        // deno-lint-ignore no-explicit-any
        const result = node_process_1.default.report.getReport();
        // test and remove dynamic parts
        (0, assert_1.assert)(typeof result.header.filename === "string");
        delete result.header.filename;
        (0, assert_1.assert)(typeof result.header.dumpEventTime === "object");
        delete result.header.dumpEventTime;
        (0, assert_1.assert)(typeof result.header.dumpEventTimeStamp === "number");
        delete result.header.dumpEventTimeStamp;
        (0, assert_1.assert)(typeof result.header.processId === "number");
        delete result.header.processId;
        (0, assert_1.assert)(typeof result.header.cwd === "string");
        delete result.header.cwd;
        (0, assert_1.assert)(typeof result.header.nodejsVersion === "string");
        (0, assert_1.assert)(result.header.nodejsVersion.startsWith("v"));
        delete result.header.nodejsVersion;
        (0, assert_1.assert)(typeof result.header.arch === "string");
        delete result.header.arch;
        (0, assert_1.assert)(typeof result.header.platform === "string");
        delete result.header.platform;
        (0, assert_1.assert)(typeof result.header.componentVersions === "object");
        delete result.header.componentVersions;
        (0, assert_1.assert)(typeof result.header.osName === "string");
        delete result.header.osName;
        (0, assert_1.assert)(typeof result.header.osMachine === "string");
        delete result.header.osMachine;
        (0, assert_1.assert)(Array.isArray(result.header.cpus));
        delete result.header.cpus;
        (0, assert_1.assert)(typeof result.header.networkInterfaces === "object");
        delete result.header.networkInterfaces;
        (0, assert_1.assert)(typeof result.header.host === "string");
        delete result.header.host;
        // test hardcoded part
        (0, assert_1.assertEquals)(result, {
            header: {
                reportVersion: 3,
                event: "JavaScript API",
                trigger: "GetReport",
                threadId: 0,
                commandLine: ["node"],
                glibcVersionRuntime: "2.38",
                glibcVersionCompiler: "2.38",
                wordSize: 64,
                release: {
                    name: "node",
                    headersUrl: "https://nodejs.org/download/release/v21.2.0/node-v21.2.0-headers.tar.gz",
                    sourceUrl: "https://nodejs.org/download/release/v21.2.0/node-v21.2.0.tar.gz",
                },
                osRelease: undefined,
                osVersion: undefined,
            },
            javascriptStack: undefined,
            javascriptHeap: undefined,
            nativeStack: undefined,
            resourceUsage: undefined,
            uvthreadResourceUsage: undefined,
            libuv: undefined,
            workers: [],
            environmentVariables: undefined,
            userLimits: undefined,
            sharedObjects: undefined,
        });
    },
});
Deno.test({
    name: "process.setSourceMapsEnabled",
    fn() {
        // @ts-ignore: setSourceMapsEnabled is not available in the types yet.
        node_process_1.default.setSourceMapsEnabled(false); // noop
        // @ts-ignore: setSourceMapsEnabled is not available in the types yet.
        node_process_1.default.setSourceMapsEnabled(true); // noop
    },
});
Deno.test({
    name: "process.sourceMapsEnabled",
    fn() {
        // @ts-ignore: not available in the types yet.
        (0, assert_1.assertEquals)(node_process_1.default.sourceMapsEnabled, true);
    },
});
// Regression test for https://github.com/denoland/deno/issues/23761
Deno.test({
    name: "process.uptime without this",
    fn() {
        const v = (0, node_process_1.default.uptime)();
        (0, assert_1.assert)(v >= 0);
    },
});
// Test for https://github.com/denoland/deno/issues/23863
Deno.test({
    name: "instantiate process constructor without 'new' keyword",
    fn() {
        // This would throw
        node_process_1.default.constructor.call({});
    },
});
// Test for https://github.com/denoland/deno/issues/22892
Deno.test("process.listeners - include SIG* events", () => {
    const listener = () => console.log("SIGINT");
    node_process_1.default.on("SIGINT", listener);
    (0, assert_1.assertEquals)(node_process_1.default.listeners("SIGINT").length, 1);
    const listener2 = () => console.log("SIGINT");
    node_process_1.default.prependListener("SIGINT", listener2);
    (0, assert_1.assertEquals)(node_process_1.default.listeners("SIGINT").length, 2);
    node_process_1.default.off("SIGINT", listener);
    (0, assert_1.assertEquals)(node_process_1.default.listeners("SIGINT").length, 1);
    node_process_1.default.off("SIGINT", listener2);
    (0, assert_1.assertEquals)(node_process_1.default.listeners("SIGINT").length, 0);
});
Deno.test(function processVersionsOwnProperty() {
    (0, assert_1.assert)(Object.prototype.hasOwnProperty.call(node_process_1.default, "versions"));
});
Deno.test(function importedExecArgvTest() {
    (0, assert_1.assert)(Array.isArray(node_process_1.execArgv));
});
Deno.test(function importedExecPathTest() {
    (0, assert_1.assertEquals)(node_process_1.execPath, Deno.execPath());
});
Deno.test("process.cpuUsage()", () => {
    (0, assert_1.assert)(node_process_1.default.cpuUsage.length === 1);
    const cpuUsage = node_process_1.default.cpuUsage();
    (0, assert_1.assert)(typeof cpuUsage.user === "number");
    (0, assert_1.assert)(typeof cpuUsage.system === "number");
    const a = node_process_1.default.cpuUsage();
    const b = node_process_1.default.cpuUsage(a);
    (0, assert_1.assert)(a.user > b.user);
    (0, assert_1.assert)(a.system > b.system);
    (0, assert_1.assertThrows)(() => {
        // @ts-ignore TS2322
        node_process_1.default.cpuUsage({});
    }, TypeError);
    (0, assert_1.assertThrows)(() => {
        // @ts-ignore TS2322
        node_process_1.default.cpuUsage({ user: "1", system: 2 });
    }, TypeError);
    (0, assert_1.assertThrows)(() => {
        // @ts-ignore TS2322
        node_process_1.default.cpuUsage({ user: 1, system: "2" });
    }, TypeError);
    for (const invalidNumber of [-1, -Infinity, Infinity, NaN]) {
        (0, assert_1.assertThrows)(() => {
            node_process_1.default.cpuUsage({ user: invalidNumber, system: 2 });
        }, RangeError);
        (0, assert_1.assertThrows)(() => {
            node_process_1.default.cpuUsage({ user: 2, system: invalidNumber });
        }, RangeError);
    }
});
Deno.test("importedCpuUsage", () => {
    (0, assert_1.assert)(node_process_1.cpuUsage === node_process_1.default.cpuUsage);
});
Deno.test("process.stdout.columns writable", () => {
    node_process_1.default.stdout.columns = 80;
    (0, assert_1.assertEquals)(node_process_1.default.stdout.columns, 80);
});
Deno.test("getBuiltinModule", () => {
    (0, assert_1.assert)(node_process_1.default.getBuiltinModule("fs"));
    (0, assert_1.assert)(node_process_1.default.getBuiltinModule("node:fs"));
    (0, assert_1.assertEquals)(node_process_1.default.getBuiltinModule("something"), undefined);
});
Deno.test("process.emitWarning() prints to stderr", async () => {
    const env_1 = { stack: [], error: void 0, hasError: false };
    try {
        const writeStub = __addDisposableResource(env_1, (0, mock_1.stub)(node_process_1.default.stderr, "write", () => true), false);
        const { promise, resolve } = Promise.withResolvers();
        node_process_1.default.on("warning", () => resolve());
        node_process_1.default.emitWarning("This is a warning", {
            code: "TEST0001",
            detail: "This is some additional information",
        });
        await promise;
        const arg = writeStub.calls[0].args[0];
        (0, assert_1.assert)(typeof arg === "string");
        (0, assert_1.assertMatch)(arg, /\(node:\d+\) \[TEST0001\] Warning: This is a warning\nThis is some additional information\n/);
    }
    catch (e_1) {
        env_1.error = e_1;
        env_1.hasError = true;
    }
    finally {
        __disposeResources(env_1);
    }
});
Deno.test("process.emitWarning() does not print to stderr when it is deprecation warning and noDeprecation is set to true", async () => {
    const env_2 = { stack: [], error: void 0, hasError: false };
    try {
        const writeStub = __addDisposableResource(env_2, (0, mock_1.stub)(node_process_1.default.stderr, "write", () => true), false);
        // deno-lint-ignore no-explicit-any
        node_process_1.default.noDeprecation = true; // Set noDeprecation to true
        node_process_1.default.emitWarning("This is a deprecation warning", {
            code: "TEST0002",
            detail: "This is some additional information",
            type: "DeprecationWarning",
        });
        await (0, delay_1.delay)(10);
        (0, assert_1.assertEquals)(writeStub.calls.length, 0);
        // deno-lint-ignore no-explicit-any
        node_process_1.default.noDeprecation = false; // Reset noDeprecation
    }
    catch (e_2) {
        env_2.error = e_2;
        env_2.hasError = true;
    }
    finally {
        __disposeResources(env_2);
    }
});
Deno.test("process.moduleLoadList", () => {
    // deno-lint-ignore no-explicit-any
    const moduleLoadList = node_process_1.default.moduleLoadList;
    (0, assert_1.assert)(Array.isArray(moduleLoadList));
    (0, assert_1.assertEquals)(moduleLoadList.length, 0);
});
Deno.test({
    name: "process.setegid()",
    ignore: Deno.build.os === "windows" || Deno.build.os === "android",
    fn() {
        const originalEgid = node_process_1.getegid();
        const groupName = getGroupNameFromSystem(originalEgid);
        // only assert that it doesn't throw
        node_process_1.setegid(originalEgid);
        node_process_1.setegid(groupName);
    },
});
Deno.test({
    name: "process.setegid() throws on invalid group",
    ignore: Deno.build.os === "windows" || Deno.build.os === "android",
    fn() {
        (0, assert_1.assertThrows)(() => {
            node_process_1.setegid("67?!");
        }, "Group identifier does not exist: 67?!");
    },
});
Deno.test({
    name: "process.setegid() should be undefined on unsupported platforms",
    ignore: Deno.build.os !== "windows" && Deno.build.os !== "android",
    fn() {
        (0, assert_1.assertEquals)(node_process_1.default.setegid, undefined);
    },
});
Deno.test({
    name: "process.seteuid()",
    ignore: Deno.build.os === "windows" || Deno.build.os === "android",
    fn() {
        const originalEuid = node_process_1.geteuid();
        const userName = getUserNameFromSystem(originalEuid);
        // calling with original euid to ensure it doesn't throw
        node_process_1.seteuid(originalEuid);
        node_process_1.seteuid(userName);
    },
});
Deno.test({
    name: "process.seteuid() throws on invalid user",
    ignore: Deno.build.os === "windows" || Deno.build.os === "android",
    fn() {
        (0, assert_1.assertThrows)(() => {
            node_process_1.seteuid("67?!");
        }, "User identifier does not exist: 67?!");
    },
});
Deno.test({
    name: "process.seteuid() should be undefined on unsupported platforms",
    ignore: Deno.build.os !== "windows" && Deno.build.os !== "android",
    fn() {
        (0, assert_1.assertEquals)(node_process_1.default.seteuid, undefined);
    },
});
Deno.test({
    name: "process.setgid()",
    ignore: Deno.build.os === "windows" || Deno.build.os === "android",
    fn() {
        const originalGid = node_process_1.getgid();
        const groupName = getGroupNameFromSystem(originalGid);
        // Calling with original gid to ensure it doesn't throw
        node_process_1.setgid(originalGid);
        node_process_1.setgid(groupName);
    },
});
Deno.test({
    name: "process.setgid() throws on invalid group",
    ignore: Deno.build.os === "windows" || Deno.build.os === "android",
    fn() {
        (0, assert_1.assertThrows)(() => {
            node_process_1.setgid("67?!");
        }, "Group identifier does not exist: 67?!");
    },
});
Deno.test({
    name: "process.setgid() should be undefined on unsupported platforms",
    ignore: Deno.build.os !== "windows" && Deno.build.os !== "android",
    fn() {
        (0, assert_1.assertEquals)(node_process_1.default.setgid, undefined);
    },
});
Deno.test({
    name: "process.setuid()",
    ignore: Deno.build.os === "windows" || Deno.build.os === "android",
    fn() {
        const originalUid = node_process_1.getuid();
        const userName = getUserNameFromSystem(originalUid);
        // Calling with original uid to ensure it doesn't throw
        node_process_1.setuid(originalUid);
        node_process_1.setuid(userName);
    },
});
Deno.test({
    name: "process.setuid() throws on invalid user",
    ignore: Deno.build.os === "windows" || Deno.build.os === "android",
    fn() {
        (0, assert_1.assertThrows)(() => {
            node_process_1.setuid("67?!");
        }, "User identifier does not exist: 67?!");
    },
});
Deno.test({
    name: "process.setuid() should be undefined on unsupported platforms",
    ignore: Deno.build.os !== "windows" && Deno.build.os !== "android",
    fn() {
        (0, assert_1.assertEquals)(node_process_1.default.setuid, undefined);
    },
});
