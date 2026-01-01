"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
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
const fs = __importStar(require("fs"));
const graceful_fs_1 = require("graceful-fs");
const cp = __importStar(require("child_process"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const minimist_1 = __importDefault(require("minimist"));
const vscodetest = __importStar(require("@vscode/test-electron"));
const node_fetch_1 = __importDefault(require("node-fetch"));
const automation_1 = require("../../automation");
const utils_1 = require("./utils");
const data_loss_test_1 = require("./areas/workbench/data-loss.test");
const preferences_test_1 = require("./areas/preferences/preferences.test");
const search_test_1 = require("./areas/search/search.test");
const notebook_test_1 = require("./areas/notebook/notebook.test");
const languages_test_1 = require("./areas/languages/languages.test");
const statusbar_test_1 = require("./areas/statusbar/statusbar.test");
const extensions_test_1 = require("./areas/extensions/extensions.test");
const multiroot_test_1 = require("./areas/multiroot/multiroot.test");
const localization_test_1 = require("./areas/workbench/localization.test");
const launch_test_1 = require("./areas/workbench/launch.test");
const terminal_test_1 = require("./areas/terminal/terminal.test");
const task_test_1 = require("./areas/task/task.test");
const chat_test_1 = require("./areas/chat/chat.test");
const rootPath = path.join(__dirname, '..', '..', '..');
const [, , ...args] = process.argv;
const opts = (0, minimist_1.default)(args, {
    string: [
        'browser',
        'build',
        'stable-build',
        'wait-time',
        'test-repo',
        'electronArgs'
    ],
    boolean: [
        'verbose',
        'remote',
        'web',
        'headless',
        'tracing'
    ],
    default: {
        verbose: false
    }
});
const logsRootPath = (() => {
    const logsParentPath = path.join(rootPath, '.build', 'logs');
    let logsName;
    if (opts.web) {
        logsName = 'smoke-tests-browser';
    }
    else if (opts.remote) {
        logsName = 'smoke-tests-remote';
    }
    else {
        logsName = 'smoke-tests-electron';
    }
    return path.join(logsParentPath, logsName);
})();
const crashesRootPath = (() => {
    const crashesParentPath = path.join(rootPath, '.build', 'crashes');
    let crashesName;
    if (opts.web) {
        crashesName = 'smoke-tests-browser';
    }
    else if (opts.remote) {
        crashesName = 'smoke-tests-remote';
    }
    else {
        crashesName = 'smoke-tests-electron';
    }
    return path.join(crashesParentPath, crashesName);
})();
const logger = createLogger();
function createLogger() {
    const loggers = [];
    // Log to console if verbose
    if (opts.verbose) {
        loggers.push(new automation_1.ConsoleLogger());
    }
    // Prepare logs rot path
    fs.rmSync(logsRootPath, { recursive: true, force: true, maxRetries: 10, retryDelay: 1000 });
    fs.mkdirSync(logsRootPath, { recursive: true });
    // Always log to log file
    loggers.push(new automation_1.FileLogger(path.join(logsRootPath, 'smoke-test-runner.log')));
    return new automation_1.MultiLogger(loggers);
}
try {
    (0, graceful_fs_1.gracefulify)(fs);
}
catch (error) {
    logger.log(`Error enabling graceful-fs: ${error}`);
}
function getTestTypeSuffix() {
    if (opts.web) {
        return 'browser';
    }
    else if (opts.remote) {
        return 'remote';
    }
    else {
        return 'electron';
    }
}
const testDataPath = path.join(os.tmpdir(), `vscsmoke-${getTestTypeSuffix()}`);
if (fs.existsSync(testDataPath)) {
    fs.rmSync(testDataPath, { recursive: true, force: true, maxRetries: 10, retryDelay: 1000 });
}
fs.mkdirSync(testDataPath, { recursive: true });
process.once('exit', () => {
    try {
        fs.rmSync(testDataPath, { recursive: true, force: true, maxRetries: 10, retryDelay: 1000 });
    }
    catch {
        // noop
    }
});
const testRepoUrl = 'https://github.com/microsoft/vscode-smoketest-express';
const workspacePath = path.join(testDataPath, `vscode-smoketest-express`);
const extensionsPath = path.join(testDataPath, 'extensions-dir');
fs.mkdirSync(extensionsPath, { recursive: true });
function fail(errorMessage) {
    logger.log(errorMessage);
    if (!opts.verbose) {
        console.error(errorMessage);
    }
    process.exit(1);
}
let quality;
let version;
function parseVersion(version) {
    const [, major, minor, patch] = /^(\d+)\.(\d+)\.(\d+)/.exec(version);
    return { major: parseInt(major), minor: parseInt(minor), patch: parseInt(patch) };
}
function parseQuality() {
    if (process.env.VSCODE_DEV === '1') {
        return automation_1.Quality.Dev;
    }
    const quality = process.env.VSCODE_QUALITY ?? '';
    switch (quality) {
        case 'stable':
            return automation_1.Quality.Stable;
        case 'insider':
            return automation_1.Quality.Insiders;
        case 'exploration':
            return automation_1.Quality.Exploration;
        case 'oss':
            return automation_1.Quality.OSS;
        default:
            return automation_1.Quality.Dev;
    }
}
//
// #### Electron Smoke Tests ####
//
if (!opts.web) {
    let testCodePath = opts.build;
    let electronPath;
    if (testCodePath) {
        electronPath = (0, automation_1.getBuildElectronPath)(testCodePath);
        version = (0, automation_1.getBuildVersion)(testCodePath);
    }
    else {
        testCodePath = (0, automation_1.getDevElectronPath)();
        electronPath = testCodePath;
        process.env.VSCODE_REPOSITORY = rootPath;
        process.env.VSCODE_DEV = '1';
        process.env.VSCODE_CLI = '1';
    }
    if (!fs.existsSync(electronPath || '')) {
        fail(`Cannot find VSCode at ${electronPath}. Please run VSCode once first (scripts/code.sh, scripts\\code.bat) and try again.`);
    }
    quality = parseQuality();
    if (opts.remote) {
        logger.log(`Running desktop remote smoke tests against ${electronPath}`);
    }
    else {
        logger.log(`Running desktop smoke tests against ${electronPath}`);
    }
}
//
// #### Web Smoke Tests ####
//
else {
    const testCodeServerPath = opts.build || process.env.VSCODE_REMOTE_SERVER_PATH;
    if (typeof testCodeServerPath === 'string') {
        if (!fs.existsSync(testCodeServerPath)) {
            fail(`Cannot find Code server at ${testCodeServerPath}.`);
        }
        else {
            logger.log(`Running web smoke tests against ${testCodeServerPath}`);
        }
    }
    if (!testCodeServerPath) {
        process.env.VSCODE_REPOSITORY = rootPath;
        process.env.VSCODE_DEV = '1';
        process.env.VSCODE_CLI = '1';
        logger.log(`Running web smoke out of sources`);
    }
    quality = parseQuality();
}
logger.log(`VS Code product quality: ${quality}.`);
const userDataDir = path.join(testDataPath, 'd');
async function setupRepository() {
    if (opts['test-repo']) {
        logger.log('Copying test project repository:', opts['test-repo']);
        fs.rmSync(workspacePath, { recursive: true, force: true, maxRetries: 10, retryDelay: 1000 });
        // not platform friendly
        if (process.platform === 'win32') {
            cp.execSync(`xcopy /E "${opts['test-repo']}" "${workspacePath}"\\*`);
        }
        else {
            cp.execSync(`cp -R "${opts['test-repo']}" "${workspacePath}"`);
        }
    }
    else {
        if (!fs.existsSync(workspacePath)) {
            logger.log('Cloning test project repository...');
            const res = cp.spawnSync('git', ['clone', testRepoUrl, workspacePath], { stdio: 'inherit' });
            if (!fs.existsSync(workspacePath)) {
                throw new Error(`Clone operation failed: ${res.stderr.toString()}`);
            }
        }
        else {
            logger.log('Cleaning test project repository...');
            cp.spawnSync('git', ['fetch'], { cwd: workspacePath, stdio: 'inherit' });
            cp.spawnSync('git', ['reset', '--hard', 'FETCH_HEAD'], { cwd: workspacePath, stdio: 'inherit' });
            cp.spawnSync('git', ['clean', '-xdf'], { cwd: workspacePath, stdio: 'inherit' });
        }
    }
}
async function ensureStableCode() {
    let stableCodePath = opts['stable-build'];
    if (!stableCodePath) {
        const current = parseVersion(version);
        const versionsReq = await (0, utils_1.retry)(() => (0, automation_1.measureAndLog)(() => (0, node_fetch_1.default)('https://update.code.visualstudio.com/api/releases/stable'), 'versionReq', logger), 1000, 20);
        if (!versionsReq.ok) {
            throw new Error('Could not fetch releases from update server');
        }
        const versions = await (0, automation_1.measureAndLog)(() => versionsReq.json(), 'versionReq.json()', logger);
        const stableVersion = versions.find(raw => {
            const version = parseVersion(raw);
            return version.major < current.major || (version.major === current.major && version.minor < current.minor);
        });
        if (!stableVersion) {
            throw new Error(`Could not find suitable stable version for ${version}`);
        }
        logger.log(`Found VS Code v${version}, downloading previous VS Code version ${stableVersion}...`);
        let lastProgressMessage = undefined;
        let lastProgressReportedAt = 0;
        const stableCodeDestination = path.join(testDataPath, 's');
        const stableCodeExecutable = await (0, utils_1.retry)(() => (0, automation_1.measureAndLog)(() => vscodetest.download({
            cachePath: stableCodeDestination,
            version: stableVersion,
            extractSync: true,
            reporter: {
                report: report => {
                    let progressMessage = `download stable code progress: ${report.stage}`;
                    const now = Date.now();
                    if (progressMessage !== lastProgressMessage || now - lastProgressReportedAt > 10000) {
                        lastProgressMessage = progressMessage;
                        lastProgressReportedAt = now;
                        if (report.stage === 'downloading') {
                            progressMessage += ` (${report.bytesSoFar}/${report.totalBytes})`;
                        }
                        logger.log(progressMessage);
                    }
                },
                error: error => logger.log(`download stable code error: ${error}`)
            }
        }), 'download stable code', logger), 1000, 3, async () => {
            fs.rmSync(stableCodeDestination, { recursive: true, force: true, maxRetries: 10, retryDelay: 1000 });
        });
        if (process.platform === 'darwin') {
            // Visual Studio Code.app/Contents/MacOS/Electron
            stableCodePath = path.dirname(path.dirname(path.dirname(stableCodeExecutable)));
        }
        else {
            // VSCode/Code.exe (Windows) | VSCode/code (Linux)
            stableCodePath = path.dirname(stableCodeExecutable);
        }
        opts['stable-version'] = parseVersion(stableVersion);
    }
    if (!fs.existsSync(stableCodePath)) {
        throw new Error(`Cannot find Stable VSCode at ${stableCodePath}.`);
    }
    logger.log(`Using stable build ${stableCodePath} for migration tests`);
    opts['stable-build'] = stableCodePath;
}
async function setup() {
    logger.log('Test data path:', testDataPath);
    logger.log('Preparing smoketest setup...');
    if (!opts.web && !opts.remote && opts.build) {
        // only enabled when running with --build and not in web or remote
        await (0, automation_1.measureAndLog)(() => ensureStableCode(), 'ensureStableCode', logger);
    }
    await (0, automation_1.measureAndLog)(() => setupRepository(), 'setupRepository', logger);
    logger.log('Smoketest setup done!\n');
}
// Before all tests run setup
before(async function () {
    this.timeout(5 * 60 * 1000); // increase since we download VSCode
    const options = {
        quality,
        version: parseVersion(version ?? '0.0.0'),
        codePath: opts.build,
        workspacePath,
        userDataDir,
        useInMemorySecretStorage: true,
        extensionsPath,
        logger,
        logsPath: path.join(logsRootPath, 'suite_unknown'),
        crashesPath: path.join(crashesRootPath, 'suite_unknown'),
        verbose: opts.verbose,
        remote: opts.remote,
        web: opts.web,
        tracing: opts.tracing || !!process.env.BUILD_ARTIFACTSTAGINGDIRECTORY || !!process.env.GITHUB_WORKSPACE,
        headless: opts.headless,
        browser: opts.browser,
        extraArgs: (opts.electronArgs || '').split(' ').map(arg => arg.trim()).filter(arg => !!arg)
    };
    this.defaultOptions = options;
    await setup();
});
// After main suite (after all tests)
after(async function () {
    try {
        await (0, automation_1.measureAndLog)(async () => {
            fs.rmSync(testDataPath, { recursive: true, force: true, maxRetries: 10, retryDelay: 1000 });
        }, 'rimraf(testDataPath)', logger);
    }
    catch (error) {
        logger.log(`Unable to delete smoke test workspace: ${error}. This indicates some process is locking the workspace folder.`);
    }
});
describe(`VSCode Smoke Tests (${opts.web ? 'Web' : 'Electron'})`, () => {
    if (!opts.web) {
        (0, data_loss_test_1.setup)(() => { return { stableCodePath: opts['stable-build'], stableCodeVersion: opts['stable-version'] } /* Do not change, deferred for a reason! */; }, logger);
    }
    (0, preferences_test_1.setup)(logger);
    (0, search_test_1.setup)(logger);
    if (!opts.web) {
        (0, notebook_test_1.setup)(logger);
    }
    (0, languages_test_1.setup)(logger);
    (0, terminal_test_1.setup)(logger);
    (0, task_test_1.setup)(logger);
    (0, statusbar_test_1.setup)(logger);
    if (quality !== automation_1.Quality.Dev && quality !== automation_1.Quality.OSS) {
        (0, extensions_test_1.setup)(logger);
    }
    (0, multiroot_test_1.setup)(logger);
    if (!opts.web && !opts.remote && quality !== automation_1.Quality.Dev && quality !== automation_1.Quality.OSS) {
        (0, localization_test_1.setup)(logger);
    }
    if (!opts.web && !opts.remote) {
        (0, launch_test_1.setup)(logger);
    }
    if (!opts.web) {
        (0, chat_test_1.setup)(logger);
    }
});
