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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractNpmEnv = extractNpmEnv;
exports.extractCIAndInfraEnv = extractCIAndInfraEnv;
exports.waitForAnyProcessOutputToMatch = waitForAnyProcessOutputToMatch;
exports.killAllProcesses = killAllProcesses;
exports.exec = exec;
exports.silentExec = silentExec;
exports.execWithEnv = execWithEnv;
exports.execAndCaptureError = execAndCaptureError;
exports.execAndWaitForOutputToMatch = execAndWaitForOutputToMatch;
exports.ng = ng;
exports.noSilentNg = noSilentNg;
exports.silentNg = silentNg;
exports.silentNpm = silentNpm;
exports.silentYarn = silentYarn;
exports.silentPnpm = silentPnpm;
exports.silentBun = silentBun;
exports.globalNpm = globalNpm;
exports.node = node;
exports.git = git;
exports.silentGit = silentGit;
exports.launchTestProcess = launchTestProcess;
const node_child_process_1 = require("node:child_process");
const child_process = __importStar(require("node:child_process"));
const env_1 = require("./env");
const tree_kill_1 = __importDefault(require("tree-kill"));
const node_path_1 = require("node:path");
const node_util_1 = require("node:util");
/**
 * While `NPM_CONFIG_` and `YARN_` are case insensitive we filter based on case.
 * This is because when invoking a command using `yarn` it will add a bunch of these variables in lower case.
 * This causes problems when we try to update the variables during the test setup.
 */
const NPM_CONFIG_RE = /^(NPM_CONFIG_|YARN_|NO_UPDATE_NOTIFIER)/;
let _processes = [];
function _exec(options, cmd, args) {
    const cwd = options.cwd ?? process.cwd();
    const env = options.env ?? process.env;
    console.log(`==========================================================================================`);
    // Ensure the custom npm and yarn global bin is on the PATH
    // https://docs.npmjs.com/cli/v8/configuring-npm/folders#executables
    const paths = [
        (0, node_path_1.join)((0, env_1.getGlobalVariable)('yarn-global'), 'bin'),
        (0, node_path_1.join)((0, env_1.getGlobalVariable)('npm-global'), process.platform.startsWith('win') ? '' : 'bin'),
        env.PATH || process.env['PATH'],
    ].join(node_path_1.delimiter);
    args = args.filter((x) => x !== undefined);
    const flags = [
        options.silent && 'silent',
        options.waitForMatch && `matching(${options.waitForMatch})`,
    ]
        .filter((x) => !!x) // Remove false and undefined.
        .join(', ')
        .replace(/^(.+)$/, ' [$1]'); // Proper formatting.
    console.log((0, node_util_1.styleText)(['blue'], `Running \`${cmd} ${args.map((x) => `"${x}"`).join(' ')}\`${flags}...`));
    console.log((0, node_util_1.styleText)(['blue'], `CWD: ${cwd}`));
    const spawnOptions = {
        cwd,
        env: { ...env, PATH: paths },
    };
    if (process.platform.startsWith('win')) {
        args.unshift('/c', cmd);
        cmd = 'cmd.exe';
        spawnOptions['stdio'] = 'pipe';
    }
    const childProcess = child_process.spawn(cmd, args, spawnOptions);
    _processes.push(childProcess);
    // Create the error here so the stack shows who called this function.
    const error = new Error();
    const processPromise = new Promise((resolve, reject) => {
        let stdout = '';
        let stderr = '';
        let matched = false;
        // Return log info about the current process status
        function envDump() {
            return `STDOUT:\n${stdout}\n\nSTDERR:\n${stderr}`;
        }
        childProcess.stdout.on('data', (data) => {
            stdout += data.toString('utf-8');
            if (options.waitForMatch && stdout.match(options.waitForMatch)) {
                resolve({ stdout, stderr });
                matched = true;
            }
            if (options.silent) {
                return;
            }
            data
                .toString('utf-8')
                .split(/[\n\r]+/)
                .filter((line) => line !== '')
                .forEach((line) => console.log('  ' + line));
        });
        childProcess.stderr.on('data', (data) => {
            stderr += data.toString('utf-8');
            if (options.waitForMatch && stderr.match(options.waitForMatch)) {
                resolve({ stdout, stderr });
                matched = true;
            }
            if (options.silent) {
                return;
            }
            data
                .toString('utf-8')
                .split(/[\n\r]+/)
                .filter((line) => line !== '')
                .forEach((line) => console.error((0, node_util_1.styleText)(['yellow'], '  ' + line)));
        });
        childProcess.on('close', (code) => {
            _processes = _processes.filter((p) => p !== childProcess);
            if (options.waitForMatch && !matched) {
                reject(`Process output didn't match - "${cmd} ${args.join(' ')}": '${options.waitForMatch}': ${code}...\n\n${envDump()}\n`);
                return;
            }
            if (!code) {
                resolve({ stdout, stderr });
                return;
            }
            reject(`Process exit error - "${cmd} ${args.join(' ')}": ${code}...\n\n${envDump()}\n`);
        });
        childProcess.on('error', (err) => {
            reject(`Process error - "${cmd} ${args.join(' ')}": ${err}...\n\n${envDump()}\n`);
        });
        // Provide input to stdin if given.
        if (options.stdin) {
            childProcess.stdin.write(options.stdin);
            childProcess.stdin.end();
        }
    }).catch((err) => {
        error.message = err.toString();
        return Promise.reject(error);
    });
    if (!options.waitForMatch) {
        return processPromise;
    }
    let timeout;
    const timeoutPromise = new Promise((_resolve, reject) => {
        // Wait for 60 seconds and timeout.
        const duration = 60000;
        timeout = setTimeout(() => {
            reject(new Error(`Waiting for ${options.waitForMatch} timed out (timeout: ${duration}msec)...`));
        }, duration);
    });
    return Promise.race([timeoutPromise, processPromise]).finally(() => timeout && clearTimeout(timeout));
}
function extractNpmEnv() {
    return Object.keys(process.env)
        .filter((v) => NPM_CONFIG_RE.test(v))
        .reduce((vars, n) => {
        vars[n] = process.env[n];
        return vars;
    }, {});
}
function extractCIAndInfraEnv() {
    return Object.keys(process.env)
        .filter((v) => v.startsWith('SAUCE_') ||
        v === 'CI' ||
        v === 'CHROME_BIN' ||
        v === 'CHROME_PATH' ||
        v === 'CHROMEDRIVER_BIN' ||
        v.startsWith('JS_BINARY__'))
        .reduce((vars, n) => {
        vars[n] = process.env[n];
        return vars;
    }, {});
}
function extractNgEnv() {
    return Object.keys(process.env)
        .filter((v) => v.startsWith('NG_'))
        .reduce((vars, n) => {
        vars[n] = process.env[n];
        return vars;
    }, {});
}
async function waitForAnyProcessOutputToMatch(match, timeout = 30000) {
    let timeoutId = null;
    // Race between _all_ processes, and the timeout. First one to resolve/reject wins.
    const timeoutPromise = new Promise((_resolve, reject) => {
        // Wait for 30 seconds and timeout.
        timeoutId = setTimeout(() => {
            reject(new Error(`Waiting for ${match} timed out (timeout: ${timeout}msec)...`));
        }, timeout);
    });
    const matchPromises = _processes.map((childProcess) => new Promise((resolve) => {
        let stdout = '';
        let stderr = '';
        childProcess.stdout.on('data', (data) => {
            stdout += data.toString();
            if ((0, node_util_1.stripVTControlCharacters)(stdout).match(match)) {
                resolve({ stdout, stderr });
            }
        });
        childProcess.stderr.on('data', (data) => {
            stderr += data.toString();
            if ((0, node_util_1.stripVTControlCharacters)(stderr).match(match)) {
                resolve({ stdout, stderr });
            }
        });
    }));
    const matchingProcess = await Promise.race(matchPromises.concat([timeoutPromise]));
    if (timeoutId !== null) {
        clearTimeout(timeoutId);
    }
    return matchingProcess;
}
async function killAllProcesses(signal = 'SIGTERM') {
    const processesToKill = [];
    while (_processes.length) {
        const childProc = _processes.pop();
        if (!childProc || childProc.pid === undefined) {
            continue;
        }
        processesToKill.push(new Promise((resolve) => {
            (0, tree_kill_1.default)(childProc.pid, signal, () => {
                // Ignore all errors.
                // This is due to a race condition with the `waitForMatch` logic.
                // where promises are resolved on matches and not when the process terminates.
                // Also in some cases in windows we get `The operation attempted is not supported`.
                resolve();
            });
        }));
    }
    await Promise.all(processesToKill);
}
function exec(cmd, ...args) {
    return _exec({}, cmd, args);
}
function silentExec(cmd, ...args) {
    return _exec({ silent: true }, cmd, args);
}
function execWithEnv(cmd, args, env, stdin) {
    return _exec({ env, stdin }, cmd, args);
}
async function execAndCaptureError(cmd, args, env, stdin) {
    try {
        await _exec({ env, stdin }, cmd, args);
        throw new Error('Tried to capture subprocess exception, but it completed successfully.');
    }
    catch (err) {
        if (err instanceof Error) {
            return err;
        }
        throw new Error('Subprocess exception was not an Error instance');
    }
}
async function execAndWaitForOutputToMatch(cmd, args, match, env) {
    if (cmd === 'ng' && args[0] === 'serve') {
        // Accept matches up to 20 times after the initial match.
        // Useful because the Webpack watcher can rebuild a few times due to files changes that
        // happened just before the build (e.g. `git clean`).
        // This seems to be due to host file system differences, see
        // https://nodejs.org/docs/latest/api/fs.html#fs_caveats
        const maxRetries = 20;
        let lastResult = await _exec({ waitForMatch: match, env }, cmd, args);
        for (let i = 0; i < maxRetries; i++) {
            try {
                lastResult = await waitForAnyProcessOutputToMatch(match, 2500);
            }
            catch {
                // If we timeout (no new match found), we assume the process is stable.
                break;
            }
        }
        return lastResult;
    }
    else {
        return _exec({ waitForMatch: match, env }, cmd, args);
    }
}
function ng(...args) {
    const argv = (0, env_1.getGlobalVariable)('argv');
    const maybeSilentNg = argv['nosilent'] ? noSilentNg : silentNg;
    if (['build', 'serve', 'test', 'e2e', 'extract-i18n'].indexOf(args[0]) != -1) {
        if (args[0] == 'e2e') {
            // Wait 1 second before running any end-to-end test.
            return new Promise((resolve) => setTimeout(resolve, 1000)).then(() => maybeSilentNg(...args));
        }
        return maybeSilentNg(...args);
    }
    else {
        return noSilentNg(...args);
    }
}
function noSilentNg(...args) {
    return _exec({}, 'ng', args);
}
function silentNg(...args) {
    return _exec({ silent: true }, 'ng', args);
}
function silentNpm(...args) {
    if (Array.isArray(args[0])) {
        const [params, options] = args;
        return _exec({
            silent: true,
            cwd: options?.cwd,
        }, 'npm', params);
    }
    else {
        return _exec({ silent: true }, 'npm', args);
    }
}
function silentYarn(...args) {
    return _exec({ silent: true }, 'yarn', args);
}
function silentPnpm(...args) {
    return _exec({ silent: true }, 'pnpm', args);
}
function silentBun(...args) {
    return _exec({ silent: true }, 'bun', args);
}
function globalNpm(args, env) {
    if (!process.env.LEGACY_CLI_RUNNER) {
        throw new Error('The global npm cli should only be executed from the primary e2e runner process');
    }
    return _exec({ silent: true, env }, 'npm', args);
}
function node(...args) {
    return _exec({}, process.execPath, args);
}
function git(...args) {
    return _exec({}, process.env.GIT_BIN || 'git', args);
}
function silentGit(...args) {
    return _exec({ silent: true }, process.env.GIT_BIN || 'git', args);
}
/**
 * Launch the given entry in an child process isolated to the test environment.
 *
 * The test environment includes the local NPM registry, isolated NPM globals,
 * the PATH variable only referencing the local node_modules and local NPM
 * registry (not the test runner or standard global node_modules).
 */
async function launchTestProcess(entry, ...args) {
    // NOTE: do NOT use the bazel TEST_TMPDIR. When sandboxing is not enabled the
    // TEST_TMPDIR is not sandboxed and has symlinks into the src dir in a
    // parent directory. Symlinks into the src dir will include package.json,
    // .git and other files/folders that may effect e2e tests.
    const tempRoot = (0, env_1.getGlobalVariable)('tmp-root');
    const TEMP = process.env.TEMP ?? process.env.TMPDIR ?? tempRoot;
    // Extract explicit environment variables for the test process.
    const env = {
        TEMP,
        TMPDIR: TEMP,
        HOME: TEMP,
        // Use BAZEL_TARGET as a metadata variable to show it is a
        // process managed by bazel
        BAZEL_TARGET: process.env.BAZEL_TARGET,
        ...extractNpmEnv(),
        ...extractCIAndInfraEnv(),
        ...extractNgEnv(),
        ...(0, env_1.getGlobalVariablesEnv)(),
    };
    // Only include paths within the sandboxed test environment or external
    // non angular-cli paths such as /usr/bin for generic commands.
    env.PATH = process.env
        .PATH.split(node_path_1.delimiter)
        .filter((p) => p.startsWith(tempRoot) || p.startsWith(TEMP) || !p.includes('angular-cli'))
        .join(node_path_1.delimiter);
    const testProcessArgs = [
        // Note: `__dirname` is the bundle directory here.
        (0, node_path_1.resolve)(__dirname, 'e2e/utils/test_process.js'),
        entry,
        ...args,
    ];
    return new Promise((resolve, reject) => {
        (0, node_child_process_1.spawn)(process.execPath, testProcessArgs, {
            stdio: 'inherit',
            env,
        })
            .on('close', (code) => {
            if (!code) {
                resolve();
                return;
            }
            reject(`Process error - "${testProcessArgs}`);
        })
            .on('error', (err) => {
            reject(`Process exit error - "${testProcessArgs}]\n\n${err}`);
        });
    });
}
