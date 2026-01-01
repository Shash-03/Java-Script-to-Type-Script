"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
/// FLAGS
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXPECTATION_PATH = exports.binary = exports.noIgnore = exports.inspectBrk = exports.autoConfig = exports.rest = exports.rebuild = exports.release = exports.quiet = exports.wptreport = exports.json = void 0;
exports.denoBinary = denoBinary;
exports.updateManifest = updateManifest;
exports.getManifest = getManifest;
exports.getExpectation = getExpectation;
exports.saveExpectation = saveExpectation;
exports.getExpectFailForCase = getExpectFailForCase;
exports.assert = assert;
exports.runPy = runPy;
exports.runGitDiff = runGitDiff;
exports.checkPy3Available = checkPy3Available;
exports.cargoBuild = cargoBuild;
exports.escapeLoneSurrogates = escapeLoneSurrogates;
exports.generateRunInfo = generateRunInfo;
const parse_args_1 = require("@std/cli/parse-args");
const util_js_1 = require("../../../tools/util.js");
_a = (0, parse_args_1.parseArgs)(Deno.args, {
    "--": true,
    boolean: ["quiet", "release", "no-interactive", "inspect-brk", "no-ignore"],
    string: ["json", "wptreport", "binary"],
}), exports.json = _a.json, exports.wptreport = _a.wptreport, exports.quiet = _a.quiet, exports.release = _a.release, exports.rebuild = _a.rebuild, exports.rest = _a["--"], exports.autoConfig = _a["auto-config"], exports.inspectBrk = _a["inspect-brk"], exports.noIgnore = _a["no-ignore"], exports.binary = _a.binary;
function denoBinary() {
    if (exports.binary) {
        return (0, util_js_1.resolve)(exports.binary);
    }
    return (0, util_js_1.join)(util_js_1.ROOT_PATH, `./target/${exports.release ? "release" : "debug"}/deno`);
}
const MANIFEST_PATH = (0, util_js_1.join)(util_js_1.ROOT_PATH, "./tests/wpt/runner/manifest.json");
async function updateManifest() {
    const status = await runPy([
        "wpt",
        "manifest",
        "--tests-root",
        ".",
        "-p",
        MANIFEST_PATH,
        ...(exports.rebuild ? ["--rebuild"] : []),
    ], {}).status;
    assert(status.success, "updating wpt manifest should succeed");
}
function getManifest() {
    const manifestText = Deno.readTextFileSync(MANIFEST_PATH);
    return JSON.parse(manifestText);
}
/// WPT TEST EXPECTATIONS
exports.EXPECTATION_PATH = (0, util_js_1.join)(util_js_1.ROOT_PATH, "./tests/wpt/runner/expectation.json");
function getExpectation() {
    const expectationText = Deno.readTextFileSync(exports.EXPECTATION_PATH);
    return JSON.parse(expectationText);
}
function saveExpectation(expectation, path = exports.EXPECTATION_PATH) {
    Deno.writeTextFileSync(path, JSON.stringify(expectation, undefined, "  ") + "\n");
}
function getExpectFailForCase(expectation, caseName) {
    if (exports.noIgnore)
        return false;
    if (typeof expectation === "boolean") {
        return !expectation;
    }
    return expectation.includes(caseName);
}
/// UTILS
class AssertionError extends Error {
    constructor(message) {
        super(message);
        this.name = "AssertionError";
    }
}
function assert(condition, message) {
    if (!condition) {
        throw new AssertionError(message);
    }
}
function runPy(args, options) {
    const cmd = Deno.build.os == "windows" ? "python.exe" : "python3";
    return new Deno.Command(cmd, {
        args,
        stdout: "inherit",
        stderr: "inherit",
        ...options,
        cwd: (0, util_js_1.join)(util_js_1.ROOT_PATH, "./tests/wpt/suite/"),
    }).spawn();
}
async function runGitDiff(args) {
    await new Deno.Command("git", {
        args: ["diff", ...args],
        stdout: "inherit",
        stderr: "inherit",
        cwd: util_js_1.ROOT_PATH,
    }).output();
}
async function checkPy3Available() {
    const { success, stdout } = await runPy(["--version"], {
        stdout: "piped",
    }).output();
    assert(success, "failed to run python --version");
    const output = new TextDecoder().decode(stdout);
    assert(output.includes("Python 3.11"), `The ${Deno.build.os == "windows" ? "python.exe" : "python3"} in your path is not Python 3.11.x. See https://github.com/web-platform-tests/wpt/issues/44427 for more details.`);
}
async function cargoBuild() {
    if (exports.binary)
        return;
    const { success } = await new Deno.Command("cargo", {
        args: ["build", ...(exports.release ? ["--release"] : [])],
        cwd: util_js_1.ROOT_PATH,
        stdout: "inherit",
        stderr: "inherit",
    }).output();
    assert(success, "cargo build failed");
}
function escapeLoneSurrogates(input) {
    if (input === null)
        return null;
    return input.replace(/[\uD800-\uDFFF]/gu, (match) => `U+${match.charCodeAt(0).toString(16)}`);
}
/// WPTREPORT
async function generateRunInfo() {
    const oses = {
        "windows": "win",
        "darwin": "mac",
        "linux": "linux",
        "freebsd": "freebsd",
        "openbsd": "openbsd",
    };
    const proc = await new Deno.Command("git", {
        args: ["rev-parse", "HEAD"],
        cwd: (0, util_js_1.join)(util_js_1.ROOT_PATH, "tests", "wpt", "suite"),
        stderr: "inherit",
    }).output();
    const revision = (new TextDecoder().decode(proc.stdout)).trim();
    const proc2 = await new Deno.Command(denoBinary(), {
        args: ["eval", "console.log(JSON.stringify(Deno.version))"],
        cwd: (0, util_js_1.join)(util_js_1.ROOT_PATH, "tests", "wpt", "suite"),
    }).output();
    const version = JSON.parse(new TextDecoder().decode(proc2.stdout));
    const runInfo = {
        "os": oses[Deno.build.os],
        "processor": Deno.build.arch,
        "version": "unknown",
        "os_version": "unknown",
        "bits": 64,
        "has_sandbox": true,
        "webrender": false,
        "automation": false,
        "linux_distro": "unknown",
        "revision": revision,
        "python_version": 3,
        "product": "deno",
        "debug": false,
        "browser_version": version.deno,
        "browser_channel": version.deno.includes("+") ? "canary" : "stable",
        "verify": false,
        "wasm": false,
        "headless": true,
    };
    return runInfo;
}
