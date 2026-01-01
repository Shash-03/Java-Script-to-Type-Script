"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NEXT_DIR = exports.glob = void 0;
exports.exec = exec;
exports.execAsyncWithOutput = execAsyncWithOutput;
exports.execFn = execFn;
exports.logCommand = logCommand;
exports.packageFiles = packageFiles;
const child_process_1 = require("child_process");
const fs_1 = require("fs");
const glob_1 = __importDefault(require("glob"));
const path_1 = require("path");
const util_1 = require("util");
exports.glob = (0, util_1.promisify)(glob_1.default);
exports.NEXT_DIR = (0, path_1.join)(__dirname, '..');
/**
 * @param {string} title
 * @param {string | string[]} command
 * @param {ExecSyncOptions} [opts]
 * @returns {string}
 */
function exec(title, command, opts) {
    if (Array.isArray(command)) {
        logCommand(title, command);
        return (0, child_process_1.execFileSync)(command[0], command.slice(1), {
            stdio: 'inherit',
            cwd: exports.NEXT_DIR,
            ...opts,
        });
    }
    else {
        logCommand(title, command);
        return (0, child_process_1.execSync)(command, {
            stdio: 'inherit',
            cwd: exports.NEXT_DIR,
            ...opts,
        });
    }
}
class ExecError extends Error {
}
/**
 * @param {string} title
 * @param {string | string[]} command
 * @param {SpawnOptions} [opts]
 */
function execAsyncWithOutput(title, command, opts) {
    logCommand(title, command);
    const proc = (0, child_process_1.spawn)(command[0], command.slice(1), {
        encoding: 'utf8',
        stdio: ['inherit', 'pipe', 'pipe'],
        cwd: exports.NEXT_DIR,
        ...opts,
    });
    if (!proc || !proc.stdout || !proc.stderr) {
        throw new Error(`Failed to spawn: ${title}`);
    }
    const stdout = [];
    proc.stdout.on('data', (data) => {
        process.stdout.write(data);
        stdout.push(data);
    });
    const stderr = [];
    proc.stderr.on('data', (data) => {
        process.stderr.write(data);
        stderr.push(data);
    });
    return new Promise((resolve, reject) => {
        proc.on('exit', (code) => {
            if (code === 0) {
                return resolve({
                    stdout: Buffer.concat(stdout),
                    stderr: Buffer.concat(stderr),
                });
            }
            const err = new ExecError(`Command failed with exit code ${code}: ${prettyCommand(command)}`);
            err.code = code;
            err.stdout = Buffer.concat(stdout);
            err.stderr = Buffer.concat(stderr);
            reject(err);
        });
    });
}
/**
 * @template T
 * @param {string} title
 * @param {() => T} fn
 * @returns {T}
 */
function execFn(title, fn) {
    logCommand(title, fn.toString());
    return fn();
}
/**
 * @param {string | string[]} command
 */
function prettyCommand(command) {
    if (Array.isArray(command))
        command = command.join(' ');
    return command.replace(/ -- .*/, ' -- …');
}
/**
 * @param {string} title
 * @param {string | string[]} [command]
 */
function logCommand(title, command) {
    if (command) {
        const pretty = prettyCommand(command);
        console.log(`\n\x1b[1;4m${title}\x1b[0m\n> \x1b[1m${pretty}\x1b[0m\n`);
    }
    else {
        console.log(`\n\x1b[1;4m${title}\x1b[0m\n`);
    }
}
const DEFAULT_GLOBS = ['**', '!target', '!node_modules', '!crates', '!.turbo'];
const FORCED_GLOBS = ['package.json', 'README*', 'LICENSE*', 'LICENCE*'];
/**
 * @param {string} path
 * @returns {Promise<string[]>}
 */
async function packageFiles(path) {
    const { files = DEFAULT_GLOBS, main, bin } = require(`${path}/package.json`);
    const allFiles = files.concat(FORCED_GLOBS, main ?? [], Object.values(bin ?? {}));
    const isGlob = (f) => f.includes('*') || f.startsWith('!');
    const simpleFiles = allFiles
        .filter((f) => !isGlob(f) && (0, fs_1.existsSync)((0, path_1.join)(path, f)))
        .map((f) => f.replace(/^\.\//, ''));
    const globFiles = allFiles.filter(isGlob);
    const globbedFiles = await (0, exports.glob)(`+(${globFiles.filter((f) => !f.startsWith('!')).join('|')})`, {
        cwd: path,
        ignore: `+(${globFiles
            .filter((f) => f.startsWith('!'))
            .map((f) => f.slice(1))
            .join('|')})`,
    });
    const packageFiles = [...globbedFiles, ...simpleFiles].sort();
    const set = new Set();
    return packageFiles.filter((f) => {
        if (set.has(f))
            return false;
        // We add the full path, but check for parent directories too.
        // This catches the case where the whole directory is added and then a single file from the directory.
        // The sorting before ensures that the directory comes before the files inside of the directory.
        set.add(f);
        while (f.includes('/')) {
            f = f.replace(/\/[^/]+$/, '');
            if (set.has(f))
                return false;
        }
        return true;
    });
}
