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
// deno-lint-ignore-file no-deprecated-deno-api
// Copyright 2018-2025 the Deno authors. MIT license.
const test_util_ts_1 = require("./test_util.ts");
Deno.test({ permissions: { read: true, run: false } }, function runPermissions() {
    (0, test_util_ts_1.assertThrows)(() => {
        // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
        Deno.run({
            cmd: [Deno.execPath(), "eval", "console.log('hello world')"],
        });
    }, Deno.errors.NotCapable);
});
Deno.test({ permissions: { run: true, read: true } }, async function runSuccess() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        // freeze the array to ensure it's not modified
        cmd: Object.freeze([
            Deno.execPath(),
            "eval",
            "console.log('hello world')",
        ]),
        stdout: "piped",
        stderr: "null",
    });
    const status = await p.status();
    (0, test_util_ts_1.assertEquals)(status.success, true);
    (0, test_util_ts_1.assertEquals)(status.code, 0);
    (0, test_util_ts_1.assertEquals)(status.signal, undefined);
    p.stdout.close();
    p.close();
});
Deno.test({ permissions: { run: true, read: true } }, async function runUrl() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [
            new URL(`file:///${Deno.execPath()}`),
            "eval",
            "console.log('hello world')",
        ],
        stdout: "piped",
        stderr: "null",
    });
    const status = await p.status();
    (0, test_util_ts_1.assertEquals)(status.success, true);
    (0, test_util_ts_1.assertEquals)(status.code, 0);
    (0, test_util_ts_1.assertEquals)(status.signal, undefined);
    p.stdout.close();
    p.close();
});
Deno.test({ permissions: { run: true, read: true } }, async function runStdinRid0() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [Deno.execPath(), "eval", "console.log('hello world')"],
        stdin: 0,
        stdout: "piped",
        stderr: "null",
    });
    const status = await p.status();
    (0, test_util_ts_1.assertEquals)(status.success, true);
    (0, test_util_ts_1.assertEquals)(status.code, 0);
    (0, test_util_ts_1.assertEquals)(status.signal, undefined);
    p.stdout.close();
    p.close();
});
Deno.test({ permissions: { run: true, read: true } }, function runInvalidStdio() {
    (0, test_util_ts_1.assertThrows)(() => 
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    Deno.run({
        cmd: [Deno.execPath(), "eval", "console.log('hello world')"],
        stdin: "a",
    }));
    (0, test_util_ts_1.assertThrows)(() => 
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    Deno.run({
        cmd: [Deno.execPath(), "eval", "console.log('hello world')"],
        stdout: "b",
    }));
    (0, test_util_ts_1.assertThrows)(() => 
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    Deno.run({
        cmd: [Deno.execPath(), "eval", "console.log('hello world')"],
        stderr: "c",
    }));
});
Deno.test({ permissions: { run: true, read: true } }, async function runCommandFailedWithCode() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [Deno.execPath(), "eval", "Deno.exit(41 + 1)"],
    });
    const status = await p.status();
    (0, test_util_ts_1.assertEquals)(status.success, false);
    (0, test_util_ts_1.assertEquals)(status.code, 42);
    (0, test_util_ts_1.assertEquals)(status.signal, undefined);
    p.close();
});
Deno.test({
    permissions: { run: true, read: true },
}, async function runCommandFailedWithSignal() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [
            Deno.execPath(),
            "eval",
            "Deno.kill(Deno.pid, 'SIGKILL')",
        ],
    });
    const status = await p.status();
    (0, test_util_ts_1.assertEquals)(status.success, false);
    if (Deno.build.os === "windows") {
        (0, test_util_ts_1.assertEquals)(status.code, 1);
        (0, test_util_ts_1.assertEquals)(status.signal, undefined);
    }
    else {
        (0, test_util_ts_1.assertEquals)(status.code, 128 + 9);
        (0, test_util_ts_1.assertEquals)(status.signal, 9);
    }
    p.close();
});
Deno.test({ permissions: { run: true } }, function runNotFound() {
    let error;
    try {
        // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
        Deno.run({ cmd: ["this file hopefully doesn't exist"] });
    }
    catch (e) {
        error = e;
    }
    (0, test_util_ts_1.assert)(error !== undefined);
    (0, test_util_ts_1.assert)(error instanceof Deno.errors.NotFound);
});
Deno.test({ permissions: { write: true, run: true, read: true } }, async function runWithCwdIsAsync() {
    const enc = new TextEncoder();
    const cwd = await Deno.makeTempDir({ prefix: "deno_command_test" });
    const exitCodeFile = "deno_was_here";
    const programFile = "poll_exit.ts";
    const program = `
async function tryExit() {
  try {
    const code = parseInt(await Deno.readTextFile("${exitCodeFile}"));
    Deno.exit(code);
  } catch {
    // Retry if we got here before deno wrote the file.
    setTimeout(tryExit, 0.01);
  }
}

tryExit();
`;
    Deno.writeFileSync(`${cwd}/${programFile}`, enc.encode(program));
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cwd,
        cmd: [Deno.execPath(), "run", "--allow-read", programFile],
    });
    // Write the expected exit code *after* starting deno.
    // This is how we verify that `run()` is actually asynchronous.
    const code = 84;
    Deno.writeFileSync(`${cwd}/${exitCodeFile}`, enc.encode(`${code}`));
    const status = await p.status();
    (0, test_util_ts_1.assertEquals)(status.success, false);
    (0, test_util_ts_1.assertEquals)(status.code, code);
    (0, test_util_ts_1.assertEquals)(status.signal, undefined);
    p.close();
});
Deno.test({ permissions: { run: true, read: true } }, async function runStdinPiped() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [
            Deno.execPath(),
            "eval",
            `
        const buffer = new Uint8Array(5);
        await Deno.stdin.read(buffer);
        if (new TextDecoder().decode(buffer) !== "hello") {
          throw new Error('Expected \\'hello\\'')
        }
        `,
        ],
        stdin: "piped",
    });
    (0, test_util_ts_1.assert)(p.stdin);
    (0, test_util_ts_1.assert)(!p.stdout);
    (0, test_util_ts_1.assert)(!p.stderr);
    const msg = new TextEncoder().encode("hello");
    const n = await p.stdin.write(msg);
    (0, test_util_ts_1.assertEquals)(n, msg.byteLength);
    p.stdin.close();
    const status = await p.status();
    (0, test_util_ts_1.assertEquals)(status.success, true);
    (0, test_util_ts_1.assertEquals)(status.code, 0);
    (0, test_util_ts_1.assertEquals)(status.signal, undefined);
    p.close();
});
Deno.test({ permissions: { run: true, read: true } }, async function runStdoutPiped() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [
            Deno.execPath(),
            "eval",
            "await Deno.stdout.write(new TextEncoder().encode('hello'))",
        ],
        stdout: "piped",
    });
    (0, test_util_ts_1.assert)(!p.stdin);
    (0, test_util_ts_1.assert)(!p.stderr);
    const data = new Uint8Array(10);
    let r = await p.stdout.read(data);
    if (r === null) {
        throw new Error("p.stdout.read(...) should not be null");
    }
    (0, test_util_ts_1.assertEquals)(r, 5);
    const s = new TextDecoder().decode(data.subarray(0, r));
    (0, test_util_ts_1.assertEquals)(s, "hello");
    r = await p.stdout.read(data);
    (0, test_util_ts_1.assertEquals)(r, null);
    p.stdout.close();
    const status = await p.status();
    (0, test_util_ts_1.assertEquals)(status.success, true);
    (0, test_util_ts_1.assertEquals)(status.code, 0);
    (0, test_util_ts_1.assertEquals)(status.signal, undefined);
    p.close();
});
Deno.test({ permissions: { run: true, read: true } }, async function runStderrPiped() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [
            Deno.execPath(),
            "eval",
            "await Deno.stderr.write(new TextEncoder().encode('hello'))",
        ],
        stderr: "piped",
    });
    (0, test_util_ts_1.assert)(!p.stdin);
    (0, test_util_ts_1.assert)(!p.stdout);
    const data = new Uint8Array(10);
    let r = await p.stderr.read(data);
    if (r === null) {
        throw new Error("p.stderr.read should not return null here");
    }
    (0, test_util_ts_1.assertEquals)(r, 5);
    const s = new TextDecoder().decode(data.subarray(0, r));
    (0, test_util_ts_1.assertEquals)(s, "hello");
    r = await p.stderr.read(data);
    (0, test_util_ts_1.assertEquals)(r, null);
    p.stderr.close();
    const status = await p.status();
    (0, test_util_ts_1.assertEquals)(status.success, true);
    (0, test_util_ts_1.assertEquals)(status.code, 0);
    (0, test_util_ts_1.assertEquals)(status.signal, undefined);
    p.close();
});
Deno.test({ permissions: { run: true, read: true } }, async function runOutput() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [
            Deno.execPath(),
            "eval",
            "await Deno.stdout.write(new TextEncoder().encode('hello'))",
        ],
        stdout: "piped",
    });
    const output = await p.output();
    const s = new TextDecoder().decode(output);
    (0, test_util_ts_1.assertEquals)(s, "hello");
    p.close();
});
Deno.test({ permissions: { run: true, read: true } }, async function runStderrOutput() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [
            Deno.execPath(),
            "eval",
            "await Deno.stderr.write(new TextEncoder().encode('error'))",
        ],
        stderr: "piped",
    });
    const error = await p.stderrOutput();
    const s = new TextDecoder().decode(error);
    (0, test_util_ts_1.assertEquals)(s, "error");
    p.close();
});
Deno.test({
    permissions: { run: true, write: true, read: true },
}, async function runRedirectStdoutStderr() {
    const env_1 = { stack: [], error: void 0, hasError: false };
    try {
        const tempDir = await Deno.makeTempDir();
        const fileName = tempDir + "/redirected_stdio.txt";
        const file = __addDisposableResource(env_1, await Deno.open(fileName, {
            create: true,
            write: true,
        }), false);
        // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
        const p = Deno.run({
            cmd: [
                Deno.execPath(),
                "eval",
                "Deno.stderr.write(new TextEncoder().encode('error\\n')); Deno.stdout.write(new TextEncoder().encode('output\\n'));",
            ],
            stdout: "piped",
            stderr: "piped",
        });
        await p.stdout.readable.pipeTo(file.writable, { preventClose: true });
        await p.stderr.readable.pipeTo(file.writable);
        await p.status();
        p.close();
        const fileContents = await Deno.readFile(fileName);
        const decoder = new TextDecoder();
        const text = decoder.decode(fileContents);
        (0, test_util_ts_1.assertStringIncludes)(text, "error");
        (0, test_util_ts_1.assertStringIncludes)(text, "output");
        // deno-lint-ignore no-console
        console.log("finished tgis test");
    }
    catch (e_1) {
        env_1.error = e_1;
        env_1.hasError = true;
    }
    finally {
        __disposeResources(env_1);
    }
});
Deno.test({
    permissions: { run: true, write: true, read: true },
}, async function runRedirectStdin() {
    const env_2 = { stack: [], error: void 0, hasError: false };
    try {
        const tempDir = await Deno.makeTempDir();
        const fileName = tempDir + "/redirected_stdio.txt";
        await Deno.writeTextFile(fileName, "hello");
        const file = __addDisposableResource(env_2, await Deno.open(fileName), false);
        // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
        const p = Deno.run({
            cmd: [
                Deno.execPath(),
                "eval",
                `
        const buffer = new Uint8Array(5);
        await Deno.stdin.read(buffer);
        if (new TextDecoder().decode(buffer) !== "hello") {
          throw new Error('Expected \\'hello\\'')
        }
        `,
            ],
            stdin: "piped",
        });
        await file.readable.pipeTo(p.stdin.writable);
        const status = await p.status();
        (0, test_util_ts_1.assertEquals)(status.code, 0);
        p.close();
    }
    catch (e_2) {
        env_2.error = e_2;
        env_2.hasError = true;
    }
    finally {
        __disposeResources(env_2);
    }
});
Deno.test({ permissions: { run: true, read: true } }, async function runEnv() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [
            Deno.execPath(),
            "eval",
            "Deno.stdout.write(new TextEncoder().encode(Deno.env.get('FOO') + Deno.env.get('BAR')))",
        ],
        env: {
            FOO: "0123",
            BAR: "4567",
        },
        stdout: "piped",
    });
    const output = await p.output();
    const s = new TextDecoder().decode(output);
    (0, test_util_ts_1.assertEquals)(s, "01234567");
    p.close();
});
Deno.test({ permissions: { run: true, read: true } }, async function runClose() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [
            Deno.execPath(),
            "eval",
            "setTimeout(() => Deno.stdout.write(new TextEncoder().encode('error')), 10000)",
        ],
        stderr: "piped",
    });
    (0, test_util_ts_1.assert)(!p.stdin);
    (0, test_util_ts_1.assert)(!p.stdout);
    p.close();
    const data = new Uint8Array(10);
    const r = await p.stderr.read(data);
    (0, test_util_ts_1.assertEquals)(r, null);
    p.stderr.close();
});
Deno.test({ permissions: { run: true, read: true } }, async function runKillAfterStatus() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [Deno.execPath(), "eval", 'console.log("hello")'],
    });
    await p.status();
    let error = null;
    try {
        p.kill("SIGTERM");
    }
    catch (e) {
        error = e;
    }
    (0, test_util_ts_1.assert)(error instanceof Deno.errors.NotFound ||
        // On Windows, the underlying Windows API may return
        // `ERROR_ACCESS_DENIED` when the process has exited, but hasn't been
        // completely cleaned up yet and its `pid` is still valid.
        (Deno.build.os === "windows" &&
            error instanceof Deno.errors.PermissionDenied));
    p.close();
});
Deno.test({ permissions: { run: false } }, function killPermissions() {
    (0, test_util_ts_1.assertThrows)(() => {
        // Unlike the other test cases, we don't have permission to spawn a
        // subprocess we can safely kill. Instead we send SIGCONT to the current
        // process - assuming that Deno does not have a special handler set for it
        // and will just continue even if a signal is erroneously sent.
        Deno.kill(Deno.pid, "SIGCONT");
    }, Deno.errors.NotCapable);
});
Deno.test({ ignore: Deno.build.os !== "windows", permissions: { run: true } }, function negativePidInvalidWindows() {
    (0, test_util_ts_1.assertThrows)(() => {
        Deno.kill(-1, "SIGTERM");
    }, TypeError);
});
Deno.test({ ignore: Deno.build.os !== "windows", permissions: { run: true } }, function invalidSignalNameWindows() {
    (0, test_util_ts_1.assertThrows)(() => {
        Deno.kill(Deno.pid, "SIGUSR1");
    }, TypeError);
});
Deno.test({ permissions: { run: true, read: true } }, async function killSuccess() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [Deno.execPath(), "eval", "setTimeout(() => {}, 10000)"],
    });
    try {
        Deno.kill(p.pid, "SIGKILL");
        const status = await p.status();
        (0, test_util_ts_1.assertEquals)(status.success, false);
        if (Deno.build.os === "windows") {
            (0, test_util_ts_1.assertEquals)(status.code, 1);
            (0, test_util_ts_1.assertEquals)(status.signal, undefined);
        }
        else {
            (0, test_util_ts_1.assertEquals)(status.code, 137);
            (0, test_util_ts_1.assertEquals)(status.signal, 9);
        }
    }
    finally {
        p.close();
    }
});
Deno.test({ permissions: { run: true, read: true } }, function killFailed() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [Deno.execPath(), "eval", "setTimeout(() => {}, 10000)"],
    });
    (0, test_util_ts_1.assert)(!p.stdin);
    (0, test_util_ts_1.assert)(!p.stdout);
    (0, test_util_ts_1.assertThrows)(() => {
        // @ts-expect-error testing runtime error of bad signal
        Deno.kill(p.pid, "foobar");
    }, TypeError);
    p.close();
});
Deno.test({
    permissions: { run: true, read: true, write: true },
    ignore: Deno.build.os === "windows",
}, async function nonExistentCwd() {
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [
            Deno.execPath(),
            "eval",
            `const dir = Deno.makeTempDirSync();
        Deno.chdir(dir);
        Deno.removeSync(dir);
        const p = Deno.run({cmd:[Deno.execPath(), "eval", "console.log(1);"]});
        const { code } = await p.status();
        p.close();
        Deno.exit(code);
        `,
        ],
        stdout: "piped",
        stderr: "piped",
    });
    const { code } = await p.status();
    const stderr = new TextDecoder().decode(await p.stderrOutput());
    p.close();
    p.stdout.close();
    (0, test_util_ts_1.assertStrictEquals)(code, 1);
    (0, test_util_ts_1.assertStringIncludes)(stderr, "failed resolving cwd:");
});
Deno.test({
    permissions: { run: true, read: true, write: true },
    ignore: Deno.build.os === "windows",
}, async function runWatchAndSigint() {
    const tempDir = await Deno.makeTempDir();
    const tempFile = `${tempDir}/temp_watch_file.ts`;
    await Deno.writeTextFile(tempFile, "console.log('watch test');");
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [Deno.execPath(), "run", "--watch", tempFile],
        stdout: "piped",
        stderr: "null",
    });
    Deno.kill(p.pid, "SIGINT");
    const data = new Uint8Array(10);
    const out = await p.stdout.read(data);
    (0, test_util_ts_1.assertEquals)(out, null);
    p.stdout.close();
    p.close();
    await Deno.remove(tempFile);
    await Deno.remove(tempDir);
});
Deno.test({
    permissions: { run: true, read: true, write: true },
    ignore: Deno.build.os === "windows",
}, async function runWatchWaitForSigint() {
    const tempDir = await Deno.makeTempDir();
    const tempFile = `${tempDir}/temp_watch_file.ts`;
    await Deno.writeTextFile(tempFile, `Deno.addSignalListener("SIGINT", () => {
  console.log("SIGINT");
  ac.abort();
});

Deno.serve({ signal: ac.signal }, () => new Response("Hello World"));
`);
    // @ts-ignore `Deno.run()` was soft-removed in Deno 2.
    const p = Deno.run({
        cmd: [Deno.execPath(), "run", "--watch", tempFile],
        stdout: "piped",
        stderr: "null",
    });
    Deno.kill(p.pid, "SIGINT");
    const data = new Uint8Array(10);
    const out = await p.stdout.read(data);
    (0, test_util_ts_1.assertEquals)(out, null);
    p.stdout.close();
    p.close();
    await Deno.remove(tempFile);
    await Deno.remove(tempDir);
});
Deno.test({
    name: "process.ppid matches parent process",
    permissions: { run: true, read: true },
    ignore: Deno.build.os === "windows",
    async fn() {
        const command = new Deno.Command(Deno.execPath(), {
            args: [
                "eval",
                "import { ppid } from 'node:process'; console.log(ppid);",
            ],
            stdout: "piped",
        });
        const { stdout } = await command.output();
        const stdoutPpid = parseInt(new TextDecoder().decode(stdout).trim());
        (0, test_util_ts_1.assertEquals)(stdoutPpid, Deno.pid);
    },
});
