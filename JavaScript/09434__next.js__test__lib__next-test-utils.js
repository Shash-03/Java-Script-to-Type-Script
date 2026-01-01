"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkLink = exports.checkMetaNameContentPair = exports.getTitle = exports.File = exports.debugPrint = exports.pkg = exports.nextServer = exports.shouldUseTurbopack = void 0;
exports.initNextServerScript = initNextServerScript;
exports.getFullUrl = getFullUrl;
exports.withQuery = withQuery;
exports.getFetchUrl = getFetchUrl;
exports.fetchViaHTTP = fetchViaHTTP;
exports.renderViaHTTP = renderViaHTTP;
exports.findPort = findPort;
exports.runNextCommand = runNextCommand;
exports.runNextCommandDev = runNextCommandDev;
exports.launchApp = launchApp;
exports.nextBuild = nextBuild;
exports.nextTest = nextTest;
exports.nextStart = nextStart;
exports.buildTS = buildTS;
exports.killProcess = killProcess;
exports.killApp = killApp;
exports.startApp = startApp;
exports.stopApp = stopApp;
exports.waitFor = waitFor;
exports.startStaticServer = startStaticServer;
exports.startCleanStaticServer = startCleanStaticServer;
exports.check = check;
exports.retry = retry;
exports.waitForRedbox = waitForRedbox;
exports.waitForNoRedbox = waitForNoRedbox;
exports.waitForNoErrorToast = waitForNoErrorToast;
exports.hasErrorToast = hasErrorToast;
exports.getToastErrorCount = getToastErrorCount;
exports.openRedbox = openRedbox;
exports.toggleDevToolsIndicatorPopover = toggleDevToolsIndicatorPopover;
exports.getSegmentExplorerRoute = getSegmentExplorerRoute;
exports.getSegmentExplorerContent = getSegmentExplorerContent;
exports.hasDevToolsPanel = hasDevToolsPanel;
exports.waitForDevToolsIndicator = waitForDevToolsIndicator;
exports.assertNoDevToolsIndicator = assertNoDevToolsIndicator;
exports.waitForStaticIndicator = waitForStaticIndicator;
exports.getRedboxHeader = getRedboxHeader;
exports.getRedboxTotalErrorCount = getRedboxTotalErrorCount;
exports.getRedboxSource = getRedboxSource;
exports.getRedboxTitle = getRedboxTitle;
exports.getRedboxLabel = getRedboxLabel;
exports.getRedboxEnvironmentLabel = getRedboxEnvironmentLabel;
exports.getRedboxDescription = getRedboxDescription;
exports.getRedboxDescriptionWarning = getRedboxDescriptionWarning;
exports.getRedboxErrorLink = getRedboxErrorLink;
exports.getBrowserBodyText = getBrowserBodyText;
exports.normalizeRegEx = normalizeRegEx;
exports.getBuildManifest = getBuildManifest;
exports.getImagesManifest = getImagesManifest;
exports.getPageFilesFromBuildManifest = getPageFilesFromBuildManifest;
exports.getContentOfPageFilesFromBuildManifest = getContentOfPageFilesFromBuildManifest;
exports.getPageFileFromBuildManifest = getPageFileFromBuildManifest;
exports.readNextBuildClientPageFile = readNextBuildClientPageFile;
exports.getPagesManifest = getPagesManifest;
exports.updatePagesManifest = updatePagesManifest;
exports.getPageFileFromPagesManifest = getPageFileFromPagesManifest;
exports.readNextBuildServerPageFile = readNextBuildServerPageFile;
exports.getClientBuildManifest = getClientBuildManifest;
exports.getClientBuildManifestLoaderChunkUrlPath = getClientBuildManifestLoaderChunkUrlPath;
exports.runDevSuite = runDevSuite;
exports.runProdSuite = runProdSuite;
exports.findAllTelemetryEvents = findAllTelemetryEvents;
exports.getSnapshotTestDescribe = getSnapshotTestDescribe;
exports.getRedboxComponentStack = getRedboxComponentStack;
exports.hasRedboxCallStack = hasRedboxCallStack;
exports.getRedboxCallStack = getRedboxCallStack;
exports.getRedboxCallStackCollapsed = getRedboxCallStackCollapsed;
exports.getVersionCheckerText = getVersionCheckerText;
exports.colorToRgb = colorToRgb;
exports.getUrlFromBackgroundImage = getUrlFromBackgroundImage;
exports.createDomMatcher = createDomMatcher;
exports.createMultiHtmlMatcher = createMultiHtmlMatcher;
exports.createMultiDomMatcher = createMultiDomMatcher;
exports.getStackFramesContent = getStackFramesContent;
exports.toggleCollapseCallStackFrames = toggleCollapseCallStackFrames;
exports.createNowRouteMatches = createNowRouteMatches;
exports.assertNoConsoleErrors = assertNoConsoleErrors;
exports.getHighlightedDiffLines = getHighlightedDiffLines;
exports.trimEndMultiline = trimEndMultiline;
exports.normalizeManifest = normalizeManifest;
exports.getDistDir = getDistDir;
const express_1 = __importDefault(require("express"));
const fs_1 = require("fs");
const util_1 = require("util");
const http_1 = __importDefault(require("http"));
const path_1 = __importDefault(require("path"));
const cross_spawn_1 = __importDefault(require("cross-spawn"));
const fs_extra_1 = require("fs-extra");
const get_port_1 = __importDefault(require("get-port"));
const get_port_please_1 = require("get-port-please");
const node_fetch_1 = __importDefault(require("node-fetch"));
const querystring_1 = __importDefault(require("querystring"));
const tree_kill_1 = __importDefault(require("tree-kill"));
const events_1 = require("events");
const next_1 = __importDefault(require("next/dist/server/next"));
const package_json_1 = __importDefault(require("next/package.json"));
const turbo_1 = require("./turbo");
Object.defineProperty(exports, "shouldUseTurbopack", { enumerable: true, get: function () { return turbo_1.shouldUseTurbopack; } });
const strip_ansi_1 = __importDefault(require("strip-ansi"));
const escape_string_regexp_1 = __importDefault(require("escape-string-regexp"));
// TODO: Create dedicated Jest environment that sets up these matchers
// Edge Runtime unit tests fail with "EvalError: Code generation from strings disallowed for this context" if these matchers are imported in those tests.
require("./add-redbox-matchers");
exports.nextServer = next_1.default;
exports.pkg = package_json_1.default;
// This goes straight to Node’s stdout, avoiding Jest's verbose output:
const debugPrint = (...args) => {
    const prettyArgs = args
        .map((arg) => typeof arg === 'string'
        ? arg
        : (0, util_1.inspect)(arg, { colors: process.stdout.isTTY }))
        .join(' ');
    const timestamp = new Date().toISOString().split('T')[1];
    return process.stdout.write(`[${timestamp}] ${prettyArgs}\n`);
};
exports.debugPrint = debugPrint;
function initNextServerScript(scriptPath, successRegexp, env, failRegexp, opts) {
    return new Promise((resolve, reject) => {
        const instance = (0, cross_spawn_1.default)('node', [...((opts && opts.nodeArgs) || []), '--no-deprecation', scriptPath], {
            env: { HOSTNAME: '::', ...env },
            cwd: opts && opts.cwd,
        });
        function handleStdout(data) {
            const message = data.toString();
            if (successRegexp.test(message)) {
                resolve(instance);
            }
            process.stdout.write(message);
            if (opts && opts.onStdout) {
                opts.onStdout(message.toString());
            }
        }
        function handleStderr(data) {
            const message = data.toString();
            if (failRegexp && failRegexp.test(message)) {
                instance.kill();
                return reject(new Error('received failRegexp'));
            }
            process.stderr.write(message);
            if (opts && opts.onStderr) {
                opts.onStderr(message.toString());
            }
        }
        if (opts?.shouldRejectOnError) {
            instance.on('exit', (code) => {
                if (code !== 0) {
                    reject(new Error('exited with code: ' + code));
                }
            });
        }
        instance.stdout.on('data', handleStdout);
        instance.stderr.on('data', handleStderr);
        instance.on('close', () => {
            instance.stdout.removeListener('data', handleStdout);
            instance.stderr.removeListener('data', handleStderr);
        });
        instance.on('error', (err) => {
            reject(err);
        });
    });
}
function getFullUrl(appPortOrUrl, url, hostname) {
    let fullUrl = typeof appPortOrUrl === 'string' && appPortOrUrl.startsWith('http')
        ? appPortOrUrl
        : `http://${hostname ? hostname : 'localhost'}:${appPortOrUrl}${url}`;
    if (typeof appPortOrUrl === 'string' && url) {
        const parsedUrl = new URL(fullUrl);
        const parsedPathQuery = new URL(url, fullUrl);
        parsedUrl.hash = parsedPathQuery.hash;
        parsedUrl.search = parsedPathQuery.search;
        parsedUrl.pathname = parsedPathQuery.pathname;
        if (hostname && parsedUrl.hostname === 'localhost') {
            parsedUrl.hostname = hostname;
        }
        fullUrl = parsedUrl.toString();
    }
    return fullUrl;
}
/**
 * Appends the querystring to the url
 *
 * @param pathname the pathname
 * @param query the query object to add to the pathname
 * @returns the pathname with the query
 */
function withQuery(pathname, query) {
    const querystring = typeof query === 'string' ? query : querystring_1.default.stringify(query);
    if (querystring.length === 0) {
        return pathname;
    }
    // If there's a `?` between the pathname and the querystring already, then
    // don't add another one.
    if (querystring.startsWith('?') || pathname.endsWith('?')) {
        return `${pathname}${querystring}`;
    }
    return `${pathname}?${querystring}`;
}
function getFetchUrl(appPort, pathname, query) {
    const url = query ? withQuery(pathname, query) : pathname;
    return getFullUrl(appPort, url);
}
function fetchViaHTTP(appPort, pathname, query, opts) {
    const url = query ? withQuery(pathname, query) : pathname;
    return (0, node_fetch_1.default)(getFullUrl(appPort, url), opts);
}
function renderViaHTTP(appPort, pathname, query, opts) {
    return fetchViaHTTP(appPort, pathname, query, opts).then((res) => res.text());
}
function findPort() {
    // [NOTE] What are we doing here?
    // There are some flaky tests failures caused by `No available ports found` from 'get-port'.
    // This may be related / fixed by upstream https://github.com/sindresorhus/get-port/pull/56,
    // however it happened after get-port switched to pure esm which is not easy to adapt by bump.
    // get-port-please seems to offer the feature parity so we'll try to use it, and leave get-port as fallback
    // for a while until we are certain to switch to get-port-please entirely.
    try {
        return (0, get_port_please_1.getRandomPort)();
    }
    catch (e) {
        require('console').warn('get-port-please failed, falling back to get-port');
        return (0, get_port_1.default)();
    }
}
function runNextCommand(argv, options = {}) {
    const nextDir = path_1.default.dirname(require.resolve('next/package'));
    const nextBin = path_1.default.join(nextDir, 'dist/bin/next');
    const cwd = options.cwd || nextDir;
    // Let Next.js decide the environment
    const env = {
        ...process.env,
        // @ts-ignore packages/next/types/global.d.ts should allow undefined NODE_ENV
        NODE_ENV: undefined,
        __NEXT_TEST_MODE: 'true',
        ...options.env,
    };
    return new Promise((resolve, reject) => {
        (0, exports.debugPrint)(`Running command "next ${argv.join(' ')}"`);
        const instance = (0, cross_spawn_1.default)('node', [...(options.nodeArgs || []), '--no-deprecation', nextBin, ...argv], {
            ...options.spawnOptions,
            cwd,
            env,
            stdio: ['ignore', 'pipe', 'pipe'],
        });
        if (typeof options.instance === 'function') {
            options.instance(instance);
        }
        let mergedStdio = '';
        let stderrOutput = '';
        if (options.stderr || options.onStderr) {
            instance.stderr.on('data', function (chunk) {
                mergedStdio += chunk;
                stderrOutput += chunk;
                if (options.stderr === 'log') {
                    (0, exports.debugPrint)(chunk.toString());
                }
                if (typeof options.onStderr === 'function') {
                    options.onStderr(chunk.toString());
                }
            });
        }
        else {
            instance.stderr.on('data', function (chunk) {
                mergedStdio += chunk;
            });
        }
        let stdoutOutput = '';
        if (options.stdout || options.onStdout) {
            instance.stdout.on('data', function (chunk) {
                mergedStdio += chunk;
                stdoutOutput += chunk;
                if (options.stdout === 'log') {
                    (0, exports.debugPrint)(chunk.toString());
                }
                if (typeof options.onStdout === 'function') {
                    options.onStdout(chunk.toString());
                }
            });
        }
        else {
            instance.stdout.on('data', function (chunk) {
                mergedStdio += chunk;
            });
        }
        instance.on('close', (code, signal) => {
            if (!options.stderr &&
                !options.stdout &&
                !options.ignoreFail &&
                (code !== 0 || signal)) {
                return reject(new Error(`command failed with code ${code} signal ${signal}\n${mergedStdio}`));
            }
            if (code || signal) {
                console.error(`process exited with code ${code} and signal ${signal}`);
            }
            resolve({
                code,
                signal,
                stdout: stdoutOutput,
                stderr: stderrOutput,
            });
        });
        instance.on('error', (err) => {
            err['stdout'] = stdoutOutput;
            err['stderr'] = stderrOutput;
            reject(err);
        });
    });
}
function runNextCommandDev(argv, stdOut, opts = {}) {
    const nextDir = path_1.default.dirname(require.resolve('next/package'));
    const nextBin = opts.nextBin || path_1.default.join(nextDir, 'dist/bin/next');
    const cwd = opts.cwd || nextDir;
    const env = {
        ...process.env,
        // @ts-ignore packages/next/types/global.d.ts should allow undefined NODE_ENV
        NODE_ENV: undefined,
        __NEXT_TEST_MODE: 'true',
        ...opts.env,
    };
    const nodeArgs = opts.nodeArgs || [];
    return new Promise((resolve, reject) => {
        const instance = (0, cross_spawn_1.default)('node', [...nodeArgs, '--no-deprecation', nextBin, ...argv], {
            cwd,
            env,
        });
        let didResolve = false;
        const bootType = opts.nextStart || stdOut ? 'start' : opts?.turbo ? 'turbo' : 'dev';
        function handleStdout(data) {
            const message = data.toString();
            const bootupMarkers = {
                dev: /✓ ready/i,
                turbo: /✓ ready/i,
                start: /✓ ready/i,
            };
            const strippedMessage = (0, strip_ansi_1.default)(message);
            if ((opts.bootupMarker && opts.bootupMarker.test(strippedMessage)) ||
                bootupMarkers[bootType].test(strippedMessage)) {
                if (!didResolve) {
                    didResolve = true;
                    // Pass down the original message
                    resolve(stdOut ? message : instance);
                }
            }
            if (typeof opts.onStdout === 'function') {
                opts.onStdout(message);
            }
            if (opts.stdout !== false) {
                process.stdout.write(message);
            }
        }
        function handleStderr(data) {
            const message = data.toString();
            if (typeof opts.onStderr === 'function') {
                opts.onStderr(message);
            }
            if (opts.stderr !== false) {
                process.stderr.write(message);
            }
        }
        instance.stderr.on('data', handleStderr);
        instance.stdout.on('data', handleStdout);
        instance.on('close', () => {
            instance.stderr.removeListener('data', handleStderr);
            instance.stdout.removeListener('data', handleStdout);
            if (!didResolve) {
                didResolve = true;
                resolve(undefined);
            }
        });
        instance.on('error', (err) => {
            reject(err);
        });
    });
}
// Launch the app in development mode.
function launchApp(dir, port, opts) {
    const options = opts ?? {};
    const useTurbo = (0, turbo_1.shouldUseTurbopack)();
    return runNextCommandDev([
        useTurbo ? '--turbopack' : undefined,
        dir,
        '-p',
        port,
        '--hostname',
        '::',
    ].filter((flag) => Boolean(flag)), undefined, { ...options, turbo: useTurbo });
}
function nextBuild(dir, args = [], opts = {}) {
    return runNextCommand(['build', dir, ...args], opts);
}
function nextTest(dir, args = [], opts = {}) {
    return runNextCommand(['experimental-test', dir, ...args], {
        ...opts,
        env: {
            JEST_WORKER_ID: undefined, // Playwright complains about being executed by Jest
            ...opts.env,
        },
    });
}
function nextStart(dir, port, opts = {}) {
    return runNextCommandDev(['start', '-p', port, '--hostname', '::', dir], undefined, { ...opts, nextStart: true });
}
function buildTS(args = [], cwd, env) {
    cwd = cwd || path_1.default.dirname(require.resolve('next/package'));
    env = { ...process.env, NODE_ENV: undefined, ...env };
    return new Promise((resolve, reject) => {
        const instance = (0, cross_spawn_1.default)('node', ['--no-deprecation', require.resolve('typescript/lib/tsc'), ...args], { cwd, env });
        let output = '';
        const handleData = (chunk) => {
            output += chunk.toString();
        };
        instance.stdout.on('data', handleData);
        instance.stderr.on('data', handleData);
        instance.on('exit', (code) => {
            if (code) {
                return reject(new Error('exited with code: ' + code + '\n' + output));
            }
            resolve();
        });
    });
}
async function killProcess(pid, signal = 'SIGTERM') {
    return await new Promise((resolve, reject) => {
        (0, tree_kill_1.default)(pid, signal, (err) => {
            if (err) {
                if (process.platform === 'win32' &&
                    typeof err.message === 'string' &&
                    (err.message.includes(`no running instance of the task`) ||
                        err.message.includes(`not found`))) {
                    // Windows throws an error if the process is already dead
                    //
                    // Command failed: taskkill /pid 6924 /T /F
                    // ERROR: The process with PID 6924 (child process of PID 6736) could not be terminated.
                    // Reason: There is no running instance of the task.
                    return resolve();
                }
                return reject(err);
            }
            resolve();
        });
    });
}
// Kill a launched app
async function killApp(instance, signal = 'SIGKILL') {
    if (!instance) {
        return;
    }
    if (instance?.pid &&
        instance.exitCode === null &&
        instance.signalCode === null) {
        const exitPromise = (0, events_1.once)(instance, 'exit');
        await killProcess(instance.pid, signal);
        await exitPromise;
    }
}
async function startListen(server, port) {
    const listenerPromise = new Promise((resolve) => {
        server['__socketSet'] = new Set();
        const listener = server.listen(port, () => {
            resolve(null);
        });
        listener.on('connection', function (socket) {
            server['__socketSet'].add(socket);
            socket.on('close', () => {
                server['__socketSet'].delete(socket);
            });
        });
    });
    await listenerPromise;
}
async function startApp(app) {
    // force require usage instead of dynamic import in jest
    // x-ref: https://github.com/nodejs/node/issues/35889
    process.env.__NEXT_TEST_MODE = 'jest';
    // TODO: tests that use this should be migrated to use
    // the nextStart test function instead as it tests outside
    // of jest's context
    await app.prepare();
    const handler = app.getRequestHandler();
    const server = http_1.default.createServer(handler);
    server['__app'] = app;
    await startListen(server);
    return server;
}
async function stopApp(server) {
    if (!server) {
        return;
    }
    if (server['__app']) {
        await server['__app'].close();
    }
    // Node.js's http::close() prevents new connections from being accepted,
    // but doesn't close existing connections and if there are any leftover
    // whole process teardown will wait until it's being closed.
    // Instead, force close connections since this is teardown fn that we expect
    // any connections to be closed already.
    server['__socketSet']?.forEach(function (socket) {
        if (!socket.closed && !socket.destroyed) {
            socket.destroy();
        }
    });
    await (0, util_1.promisify)(server.close).apply(server);
}
async function waitFor(millisOrCondition) {
    if (typeof millisOrCondition === 'number') {
        return new Promise((resolve) => setTimeout(resolve, millisOrCondition));
    }
    return new Promise((resolve) => {
        const interval = setInterval(() => {
            if (millisOrCondition()) {
                clearInterval(interval);
                resolve();
            }
        }, 100);
    });
}
async function startStaticServer(dir, notFoundFile, fixedPort) {
    const app = (0, express_1.default)();
    const server = http_1.default.createServer(app);
    app.use(express_1.default.static(dir));
    if (notFoundFile) {
        app.use((req, res) => {
            (0, fs_1.createReadStream)(notFoundFile).pipe(res);
        });
    }
    await startListen(server, fixedPort);
    return server;
}
async function startCleanStaticServer(dir) {
    const app = (0, express_1.default)();
    const server = http_1.default.createServer(app);
    app.use(express_1.default.static(dir, { extensions: ['html'] }));
    await startListen(server);
    return server;
}
/**
 * Check for content in 1 second intervals timing out after 30 seconds.
 * @deprecated use retry + expect instead
 */
async function check(contentFn, regex) {
    let content;
    let lastErr;
    for (let tries = 0; tries < 30; tries++) {
        try {
            content = await contentFn();
            if (typeof regex !== 'object') {
                if (regex === content) {
                    return true;
                }
            }
            else if (regex.test('' + content)) {
                // found the content
                return true;
            }
            await waitFor(1000);
        }
        catch (err) {
            await waitFor(1000);
            lastErr = err;
        }
    }
    console.error('TIMED OUT CHECK: ', { regex, content, lastErr });
    throw new Error('TIMED OUT: ' + regex + '\n\n' + content + '\n\n' + lastErr);
}
class File {
    constructor(path) {
        this.path = path;
        this.originalContent = (0, fs_1.existsSync)(this.path)
            ? (0, fs_1.readFileSync)(this.path, 'utf8')
            : null;
    }
    write(content) {
        if (!this.originalContent) {
            this.originalContent = content;
        }
        (0, fs_1.writeFileSync)(this.path, content, 'utf8');
    }
    replace(pattern, newValue) {
        const currentContent = (0, fs_1.readFileSync)(this.path, 'utf8');
        if (pattern instanceof RegExp) {
            if (!pattern.test(currentContent)) {
                throw new Error(`Failed to replace content.\n\nPattern: ${pattern.toString()}\n\nContent: ${currentContent}`);
            }
        }
        else if (typeof pattern === 'string') {
            if (!currentContent.includes(pattern)) {
                throw new Error(`Failed to replace content.\n\nPattern: ${pattern}\n\nContent: ${currentContent}`);
            }
        }
        else {
            throw new Error(`Unknown replacement attempt type: ${pattern}`);
        }
        const newContent = currentContent.replace(pattern, newValue);
        this.write(newContent);
    }
    prepend(str) {
        const content = (0, fs_1.readFileSync)(this.path, 'utf8');
        this.write(str + content);
    }
    delete() {
        (0, fs_1.unlinkSync)(this.path);
    }
    restore() {
        this.write(this.originalContent);
    }
}
exports.File = File;
async function retry(fn, duration = 3000, interval = 500, description) {
    if (duration % interval !== 0) {
        throw new Error(`invalid duration ${duration} and interval ${interval} mix, duration must be evenly divisible by interval`);
    }
    for (let i = duration; i >= 0; i -= interval) {
        try {
            return await fn();
        }
        catch (err) {
            if (i === 0) {
                console.error(`Failed to retry${description ? ` ${description}` : ''} within ${duration}ms`);
                throw err;
            }
            (0, exports.debugPrint)(`Retrying${description ? ` ${description}` : ''} in ${interval}ms`);
            await waitFor(interval);
        }
    }
    throw new Error('Duration cannot be less than 0.');
}
async function waitForRedbox(browser) {
    const redbox = browser.locateRedbox();
    try {
        await redbox.waitFor({ timeout: 5000 });
    }
    catch (errorCause) {
        const error = new Error('Expected Redbox but found no visible one.');
        Error.captureStackTrace(error, waitForRedbox);
        throw error;
    }
    try {
        await redbox
            .locator('[data-nextjs-error-suspended]')
            .waitFor({ state: 'detached', timeout: 10000 });
    }
    catch (cause) {
        const error = new Error('Redbox still had suspended content after 10s', {
            cause,
        });
        Error.captureStackTrace(error, waitForRedbox);
        throw error;
    }
}
async function waitForNoRedbox(browser, { waitInMs = 5000 } = {}) {
    await waitFor(waitInMs);
    const redbox = browser.locateRedbox();
    if (await redbox.isVisible()) {
        const [redboxHeader, redboxDescription, redboxSource] = await Promise.all([
            getRedboxHeader(browser).catch(() => '<missing>'),
            getRedboxDescription(browser).catch(() => '<missing>'),
            getRedboxSource(browser).catch(() => '<missing>'),
        ]);
        const error = new Error('Expected no visible Redbox but found one\n' +
            `header: ${redboxHeader}\n` +
            `description: ${redboxDescription}\n` +
            `source: ${redboxSource}`);
        Error.captureStackTrace(error, waitForNoRedbox);
        throw error;
    }
}
async function waitForNoErrorToast(browser) {
    let didOpenRedbox = false;
    try {
        await browser.waitForElementByCss('[data-issues]').click();
        didOpenRedbox = true;
    }
    catch {
        // We expect this to fail.
    }
    if (didOpenRedbox) {
        // If a redbox was opened unexpectedly, we use the `waitForNoRedbox` helper
        // to print a useful error message containing the redbox contents.
        await waitForNoRedbox(browser, {
            // We already know the redbox is open, so we can skip waiting for it.
            waitInMs: 0,
        });
    }
}
async function hasErrorToast(browser) {
    return Boolean(await browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-issues]'));
        const root = portal?.shadowRoot;
        const node = root?.querySelector('[data-issues-count]');
        return !!node;
    }));
}
async function getToastErrorCount(browser) {
    return parseInt((await browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-issues]'));
        const root = portal?.shadowRoot;
        const node = root?.querySelector('[data-issues-count]');
        return node?.innerText || '0';
    })) ?? '0');
}
/**
 * Has retried version of {@link hasErrorToast} built-in.
 * Success implies {@link waitForRedbox}.
 */
async function openRedbox(browser) {
    const redbox = browser.locateRedbox();
    if (await redbox.isVisible()) {
        const error = new Error('Redbox is already open. Use `waitForRedbox` instead.');
        Error.captureStackTrace(error, openRedbox);
        throw error;
    }
    try {
        await browser.waitForElementByCss('[data-issues]').click();
    }
    catch (cause) {
        const error = new Error('Redbox did not open.');
        Error.captureStackTrace(error, openRedbox);
        throw error;
    }
    await waitForRedbox(browser);
}
async function toggleDevToolsIndicatorPopover(browser) {
    const devToolsIndicator = await waitForDevToolsIndicator(browser);
    try {
        await devToolsIndicator.click();
    }
    catch (cause) {
        const error = new Error('No DevTools Indicator to toggle.', { cause });
        Error.captureStackTrace(error, toggleDevToolsIndicatorPopover);
        throw error;
    }
}
async function getSegmentExplorerRoute(browser) {
    return await browser
        .elementByCss('.segment-explorer-page-route-bar-path')
        .text()
        .catch(() => '<empty>');
}
async function getSegmentExplorerContent(browser) {
    // open the devtool button
    await toggleDevToolsIndicatorPopover(browser);
    // open the segment explorer
    await browser.elementByCss('[data-segment-explorer]').click();
    //  wait for the segment explorer to be visible
    await browser.waitForElementByCss('[data-nextjs-devtool-segment-explorer]');
    const rows = await browser.elementsByCss('.segment-explorer-item');
    let result = [];
    for (const row of rows) {
        // query filename of row: segment-explorer-filename
        const segment = ((await (await row.$('.segment-explorer-filename--path'))?.innerText()) ||
            '').trim();
        const files = ((await (await row.$('.segment-explorer-files'))?.innerText()) || '')
            .split(/\n+/)
            .map((file) => file.trim());
        // line format: segment [files]
        result.push(`${segment} [${files.join(', ')}]`);
    }
    return result.join('\n');
}
async function hasDevToolsPanel(browser) {
    const result = await browser.eval(() => {
        const portal = document.querySelector('nextjs-portal');
        return (portal?.shadowRoot?.querySelector('[data-nextjs-dialog-overlay]') != null);
    });
    return result;
}
async function waitForDevToolsIndicator(browser) {
    const devToolsIndicator = browser.locateDevToolsIndicator();
    try {
        await devToolsIndicator.waitFor({ timeout: 5000 });
    }
    catch (errorCause) {
        const error = new Error('Expected DevTools Indicator but found no visible one.');
        Error.captureStackTrace(error, waitForDevToolsIndicator);
        throw error;
    }
    return devToolsIndicator;
}
async function assertNoDevToolsIndicator(browser) {
    const devToolsIndicator = browser.locateDevToolsIndicator();
    if (await devToolsIndicator.isVisible()) {
        const error = new Error('Expected no visible DevTools Indicator but found one.');
        Error.captureStackTrace(error, assertNoDevToolsIndicator);
        throw error;
    }
}
async function waitForStaticIndicator(browser, expectedRouteType) {
    await toggleDevToolsIndicatorPopover(browser);
    await retry(async () => {
        const routeType = await browser.eval(() => {
            const portal = [].slice
                .call(document.querySelectorAll('nextjs-portal'))
                .find((p) => p.shadowRoot.querySelector('[data-nextjs-toast]'));
            return (portal?.shadowRoot
                // 'Route\nStatic' || 'Route\nDynamic'
                ?.querySelector('[data-nextjs-route-type]')
                ?.innerText.split('\n')
                .pop());
        });
        if (routeType !== expectedRouteType) {
            if (expectedRouteType) {
                throw new Error(`Expected static indicator with route type ${expectedRouteType}, found ${routeType} instead.`);
            }
            else {
                throw new Error(`Expected no static indicator, found ${routeType} instead.`);
            }
        }
    });
}
function getRedboxHeader(browser) {
    return browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-nextjs-dialog-header]'));
        const root = portal?.shadowRoot;
        return root?.querySelector('[data-nextjs-dialog-header]')?.innerText ?? null;
    });
}
async function getRedboxTotalErrorCount(browser) {
    const text = await browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-nextjs-dialog-header-total-count]'));
        const root = portal?.shadowRoot;
        return root?.querySelector('[data-nextjs-dialog-header-total-count]')
            ?.innerText;
    });
    return parseInt(text || '-1');
}
function getRedboxSource(browser) {
    return browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('#nextjs__container_errors_label, #nextjs__container_errors_label'));
        const root = portal.shadowRoot;
        return (root.querySelector('[data-nextjs-codeframe], [data-nextjs-terminal]')
            ?.innerText ?? null);
    });
}
function getRedboxTitle(browser) {
    return browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-nextjs-dialog-header]'));
        const root = portal.shadowRoot;
        return (root.querySelector('[data-nextjs-dialog-header] .nextjs__container_errors__error_title')?.innerText ?? null);
    });
}
function getRedboxLabel(browser) {
    return browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-nextjs-dialog-header]'));
        const root = portal.shadowRoot;
        return (root.querySelector('#nextjs__container_errors_label')?.innerText ?? null);
    });
}
function getRedboxEnvironmentLabel(browser) {
    return browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-nextjs-dialog-header]'));
        const root = portal.shadowRoot;
        return (root.querySelector('[data-nextjs-environment-name-label]')?.innerText ??
            null);
    });
}
function getRedboxDescription(browser) {
    return browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-nextjs-dialog-header]'));
        const root = portal.shadowRoot;
        return (root.querySelector('#nextjs__container_errors_desc')?.innerText ?? null);
    });
}
function getRedboxDescriptionWarning(browser) {
    return browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-nextjs-dialog-header]'));
        const root = portal.shadowRoot;
        return (root.querySelector('#nextjs__container_errors__notes')?.innerText ?? null);
    });
}
function getRedboxErrorLink(browser) {
    return browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-nextjs-dialog-header]'));
        const root = portal.shadowRoot;
        return (root.querySelector('#nextjs__container_errors__link')?.innerText ?? null);
    });
}
function getBrowserBodyText(browser) {
    return browser.eval('document.getElementsByTagName("body")[0].innerText');
}
function normalizeRegEx(src) {
    return new RegExp(src).source.replace(/\^\//g, '^\\/');
}
function readJson(path) {
    return JSON.parse((0, fs_1.readFileSync)(path, 'utf-8'));
}
function getBuildManifest(dir) {
    return readJson(path_1.default.join(dir, getDistDir(), 'build-manifest.json'));
}
function getImagesManifest(dir) {
    return readJson(path_1.default.join(dir, getDistDir(), 'images-manifest.json'));
}
function getPageFilesFromBuildManifest(dir, page) {
    const buildManifest = getBuildManifest(dir);
    const pageFiles = buildManifest.pages[page];
    if (!pageFiles) {
        throw new Error(`No files for page ${page}`);
    }
    return pageFiles;
}
function getContentOfPageFilesFromBuildManifest(dir, page) {
    const pageFiles = getPageFilesFromBuildManifest(dir, page);
    return pageFiles
        .map((file) => (0, fs_1.readFileSync)(path_1.default.join(dir, getDistDir(), file), 'utf8'))
        .join('\n');
}
function getPageFileFromBuildManifest(dir, page) {
    const pageFiles = getPageFilesFromBuildManifest(dir, page);
    const pageFile = pageFiles[pageFiles.length - 1];
    expect(pageFile).toEndWith('.js');
    if (!process.env.IS_TURBOPACK_TEST) {
        expect(pageFile).toInclude(`pages${page === '' ? '/index' : page}`);
    }
    if (!pageFile) {
        throw new Error(`No page file for page ${page}`);
    }
    return pageFile;
}
function readNextBuildClientPageFile(appDir, page) {
    const pageFile = getPageFileFromBuildManifest(appDir, page);
    return (0, fs_1.readFileSync)(path_1.default.join(appDir, getDistDir(), pageFile), 'utf8');
}
function getPagesManifest(dir) {
    const serverFile = path_1.default.join(dir, getDistDir(), 'server/pages-manifest.json');
    return readJson(serverFile);
}
function updatePagesManifest(dir, content) {
    const serverFile = path_1.default.join(dir, getDistDir(), 'server/pages-manifest.json');
    return (0, fs_extra_1.writeFile)(serverFile, content);
}
function getPageFileFromPagesManifest(dir, page) {
    const pagesManifest = getPagesManifest(dir);
    const pageFile = pagesManifest[page];
    if (!pageFile) {
        throw new Error(`No file for page ${page}`);
    }
    return pageFile;
}
function readNextBuildServerPageFile(appDir, page) {
    const pageFile = getPageFileFromPagesManifest(appDir, page);
    return (0, fs_1.readFileSync)(path_1.default.join(appDir, getDistDir(), 'server', pageFile), 'utf8');
}
function getClientBuildManifest(dir) {
    let buildId = (0, fs_1.readFileSync)(path_1.default.join(dir, getDistDir(), 'BUILD_ID'), 'utf8');
    let code = (0, fs_1.readFileSync)(path_1.default.join(dir, getDistDir(), 'static', buildId, '_buildManifest.js'), 'utf8');
    // eslint-disable-next-line no-eval
    let manifest = (0, eval)(`var self = global;${code};self.__BUILD_MANIFEST`);
    return manifest;
}
function getClientBuildManifestLoaderChunkUrlPath(dir, page) {
    let manifest = getClientBuildManifest(dir);
    let chunk = manifest[page];
    if (chunk == null) {
        throw new Error(`Couldn't find page "${page}" in _buildManifest.js`);
    }
    if (chunk.length !== 1) {
        throw new Error(`Expected a single chunk, but found ${chunk.length} for "${page}" in _buildManifest.js`);
    }
    // Remove leading './' so that this can be used in a `url.contains(chunk)` check.
    return encodeURI(chunk[0].replace(/^\.\//, ''));
}
function runSuite(suiteName, context, options) {
    const { appDir, env } = context;
    describe(`${suiteName} ${env}`, () => {
        beforeAll(async () => {
            options.beforeAll?.(env);
            context.stderr = '';
            const onStderr = (msg) => {
                context.stderr += msg;
            };
            context.stdout = '';
            const onStdout = (msg) => {
                context.stdout += msg;
            };
            if (env === 'prod') {
                context.appPort = await findPort();
                const { stdout, stderr, code } = await nextBuild(appDir, [], {
                    stderr: true,
                    stdout: true,
                    env: options.env || {},
                    nodeArgs: options.nodeArgs,
                });
                context.stdout = stdout;
                context.stderr = stderr;
                context.code = code;
                context.server = await nextStart(context.appDir, context.appPort, {
                    onStderr,
                    onStdout,
                    env: options.env || {},
                    nodeArgs: options.nodeArgs,
                });
            }
            else if (env === 'dev') {
                context.appPort = await findPort();
                context.server = await launchApp(context.appDir, context.appPort, {
                    onStderr,
                    onStdout,
                    env: options.env || {},
                    nodeArgs: options.nodeArgs,
                });
            }
        });
        afterAll(async () => {
            options.afterAll?.(env);
            if (context.server) {
                await killApp(context.server);
            }
        });
        options.runTests(context, env);
    });
}
function runDevSuite(suiteName, appDir, options) {
    return runSuite(suiteName, { appDir, env: 'dev' }, options);
}
function runProdSuite(suiteName, appDir, options) {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        runSuite(suiteName, { appDir, env: 'prod' }, options);
    });
}
/**
 * Parse the output and return all entries that match the provided `eventName`
 * @param {string} output output of the console
 * @param {string} eventName
 * @returns {Array<{}>}
 */
function findAllTelemetryEvents(output, eventName) {
    const regex = /\[telemetry\] ({.+?^})/gms;
    // Pop the last element of each entry to retrieve contents of the capturing group
    const events = [...output.matchAll(regex)].map((entry) => JSON.parse(entry.pop()));
    return events.filter((e) => e.eventName === eventName).map((e) => e.payload);
}
// WEB-168: There are some differences / incompletes in turbopack implementation enforces jest requires to update
// test snapshot when run against turbo. This fn returns describe, or describe.skip dependes on the running context
// to avoid force-snapshot update per each runs until turbopack update includes all the changes.
function getSnapshotTestDescribe(variant) {
    const runningEnv = variant ?? 'default';
    if (runningEnv !== 'default' && runningEnv !== 'turbo') {
        throw new Error(`An invalid test env was passed: ${variant} (only "default" and "turbo" are valid options)`);
    }
    const shouldRunTurboDev = (0, turbo_1.shouldUseTurbopack)();
    const shouldSkip = (runningEnv === 'turbo' && !shouldRunTurboDev) ||
        (runningEnv === 'default' && shouldRunTurboDev);
    return shouldSkip ? describe.skip : describe;
}
const nextjsClientComponentNames = [
    // Pages Router
    'App',
    'AppContainer',
    'Container',
    'Head',
    'PagesDevOverlayBridge',
    'PagesDevOverlayErrorBoundary',
    'PathnameContextProviderAdapter',
    // App Router
    'ClientPageRoot',
    'ClientSegmentRoot',
    'HTTPAccessFallbackBoundary',
    'HTTPAccessFallbackErrorBoundary',
    'InnerLayoutRouter',
    'InnerScrollAndFocusHandler',
    'RedirectBoundary',
    'RedirectErrorBoundary',
    'RenderFromTemplateContext',
    'Root',
    'ScrollAndFocusHandler',
    'SegmentViewNode',
    'SegmentTrieNode',
    // These are added due to user actions e.g. loading.js -> LoadingBoundary
    // They may be relevant in some context in the future.
    // Consider including them in different assertions.
    'ErrorBoundary',
    'LoadingBoundary',
];
const nextjsClientComponentStackFrame = new RegExp(`^(\\s*)<(${nextjsClientComponentNames.join('|')})(>| )`);
/**
 * @returns `null` if there are no frames
 */
async function getRedboxComponentStack(browser, includeNextjsInternalComponents = false) {
    const componentStackTraceElements = await browser.elementsByCss('[data-nextjs-container-errors-pseudo-html] code');
    if (componentStackTraceElements.length === 0) {
        return null;
    }
    const componentStackTrace = await componentStackTraceElements[0].innerText();
    const componentStackFrames = componentStackTrace.split('\n');
    return componentStackFrames
        .map((componentStackFrame) => {
        if (!includeNextjsInternalComponents) {
            const componentStackFrameMatch = componentStackFrame.match(nextjsClientComponentStackFrame);
            // React component stack frames aren't subject to ignore-listing.
            // They're not relevant for our tests though.
            // If you need to assert on Next.js internal component frames,
            // use `getRedboxComponentStack(browser, true)` instead.
            if (componentStackFrameMatch) {
                return componentStackFrameMatch[1] + '<Next.js Internal Component>';
            }
        }
        return componentStackFrame;
    })
        .join('\n')
        .trim();
}
async function hasRedboxCallStack(browser) {
    return browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-nextjs-dialog-body]'));
        const root = portal?.shadowRoot;
        return root?.querySelectorAll('[data-nextjs-call-stack-frame]').length > 0;
    });
}
async function getRedboxCallStack(browser) {
    return browser.eval(() => {
        const portal = [].slice
            .call(document.querySelectorAll('nextjs-portal'))
            .find((p) => p.shadowRoot.querySelector('[data-nextjs-call-stack-frame]'));
        const root = portal?.shadowRoot;
        const frameElements = root?.querySelectorAll('[data-nextjs-call-stack-frame]');
        const stack = [];
        if (frameElements !== undefined) {
            let foundInternalFrame = false;
            for (const frameElement of frameElements) {
                // `innerText` will be "${methodName}\n${location}".
                // Ideally `innerText` would be "${methodName} ${location}"
                // so that c&p automatically does the right thing.
                const frame = frameElement.innerText.replace(/\n+/g, ' ');
                // TODO: Special marker if source-mapping fails.
                // Feel free to adjust this heuristic if it accidentally hides too much.
                const isInternalFrame = 
                // likely https://linear.app/vercel/issue/NDX-464
                // location starts with `./dist` e.g. "NotFoundBoundary ./dist/esm/[...]"
                / .\/dist\//.test(frame);
                if (isInternalFrame) {
                    // We only add one of these frames.
                    // If we'd add all of them, the stack would change during refactorings which is annoying.
                    if (!foundInternalFrame) {
                        stack.push('<FIXME-internal-frame>');
                    }
                    foundInternalFrame = true;
                }
                else if (frame.includes('file://')) {
                    stack.push('<FIXME-file-protocol>');
                }
                else if (frame.includes('.next/')) {
                    stack.push('<FIXME-next-dist-dir>');
                }
                else {
                    stack.push(frame);
                }
            }
        }
        return stack;
    });
}
async function getRedboxCallStackCollapsed(browser) {
    const callStackFrameElements = await browser.elementsByCss('.nextjs-container-errors-body > [data-nextjs-codeframe] > :first-child, ' +
        '.nextjs-container-errors-body > [data-nextjs-call-stack-frame], ' +
        '.nextjs-container-errors-body > [data-nextjs-collapsed-call-stack-details] > summary');
    const callStackFrameTexts = await Promise.all(callStackFrameElements.map((f) => f.innerText()));
    return callStackFrameTexts.join('\n---\n').trim();
}
async function getVersionCheckerText(browser) {
    await browser.waitForElementByCss('[data-nextjs-version-checker]', 30000);
    const versionCheckerElement = await browser.elementByCss('[data-nextjs-version-checker]');
    const versionCheckerText = await versionCheckerElement.innerText();
    return versionCheckerText.trim();
}
function colorToRgb(color) {
    switch (color) {
        case 'blue':
            return 'rgb(0, 0, 255)';
        case 'red':
            return 'rgb(255, 0, 0)';
        case 'green':
            return 'rgb(0, 128, 0)';
        case 'yellow':
            return 'rgb(255, 255, 0)';
        case 'purple':
            return 'rgb(128, 0, 128)';
        case 'black':
            return 'rgb(0, 0, 0)';
        default:
            throw new Error('Unknown color');
    }
}
function getUrlFromBackgroundImage(backgroundImage) {
    const matches = backgroundImage.match(/url\("[^)]+"\)/g).map((match) => {
        // Extract the URL part from each match. The match includes 'url("' and '"")', so we remove those.
        return match.slice(5, -2);
    });
    return matches;
}
const getTitle = (browser) => browser.elementByCss('title', { state: 'attached' }).text();
exports.getTitle = getTitle;
async function checkMeta(browser, queryValue, expected, queryKey = 'property', tag = 'meta', domAttributeField = 'content') {
    const values = await browser.eval(`[...document.querySelectorAll('${tag}[${queryKey}="${queryValue}"]')].map((el) => el.getAttribute("${domAttributeField}"))`);
    if (expected instanceof RegExp) {
        expect(values[0]).toMatch(expected);
    }
    else {
        if (Array.isArray(expected)) {
            expect(values).toEqual(expected);
        }
        else {
            // If expected is undefined, then it should not exist.
            // Otherwise, it should exist in the matched values.
            if (expected === undefined) {
                expect(values).not.toContain(undefined);
            }
            else {
                expect(values).toContain(expected);
            }
        }
    }
}
function createDomMatcher(browser) {
    /**
     * @param tag - tag name, e.g. 'meta'
     * @param query - query string, e.g. 'name="description"'
     * @param expectedObject - expected object, e.g. { content: 'my description' }
     * @returns {Promise<void>} - promise that resolves when the check is done
     *
     * @example
     * const matchDom = createDomMatcher(browser)
     * await matchDom('meta', 'name="description"', { content: 'description' })
     */
    return async (tag, query, expectedObject) => {
        const props = await browser.eval(`
      const el = document.querySelector('${tag}[${query}]');
      const res = {}
      const keys = ${JSON.stringify(Object.keys(expectedObject))}
      for (const k of keys) {
        res[k] = el?.getAttribute(k)
      }
      res
    `);
        expect(props).toEqual(expectedObject);
    };
}
function createMultiHtmlMatcher($) {
    /**
     * @param tag - tag name, e.g. 'meta'
     * @param queryKey - query key, e.g. 'property'
     * @param domAttributeField - dom attribute field, e.g. 'content'
     * @param expected - expected object, e.g. { description: 'my description' }
     * @returns {void} - void when the check is done
     *
     * @example
     *
     * const $ = await next.render$('html')
     * const matchHtml = createMultiHtmlMatcher($)
     * matchHtml('meta', 'name', 'property', {
     *   description: 'description',
     *   og: 'og:description'
     * })
     *
     */
    return (tag, queryKey, domAttributeField, expected) => {
        const res = {};
        for (const key of Object.keys(expected)) {
            const el = $(`${tag}[${queryKey}="${key}"]`);
            if (el.length > 1) {
                res[key] = el.toArray().map((el) => el.attribs[domAttributeField]);
            }
            else {
                res[key] = el.attr(domAttributeField);
            }
        }
        expect(res).toEqual(expected);
    };
}
function createMultiDomMatcher(browser) {
    /**
     * @param tag - tag name, e.g. 'meta'
     * @param queryKey - query key, e.g. 'property'
     * @param domAttributeField - dom attribute field, e.g. 'content'
     * @param expected - expected object, e.g. { description: 'my description' }
     * @returns {Promise<void>} - promise that resolves when the check is done
     *
     * @example
     * const matchMultiDom = createMultiDomMatcher(browser)
     * await matchMultiDom('meta', 'property', 'content', {
     *   description: 'description',
     *   'og:title': 'title',
     *   'twitter:title': 'title'
     * })
     *
     */
    return async (tag, queryKey, domAttributeField, expected) => {
        await Promise.all(Object.keys(expected).map(async (key) => {
            return checkMeta(browser, key, expected[key], queryKey, tag, domAttributeField);
        }));
    };
}
const checkMetaNameContentPair = (browser, name, content) => checkMeta(browser, name, content, 'name');
exports.checkMetaNameContentPair = checkMetaNameContentPair;
const checkLink = (browser, rel, content) => checkMeta(browser, rel, content, 'rel', 'link', 'href');
exports.checkLink = checkLink;
async function getStackFramesContent(browser) {
    const stackFrameElements = await browser.elementsByCss('[data-nextjs-call-stack-frame]');
    const stackFramesContent = (await Promise.all(stackFrameElements.map(async (frame) => {
        const functionNameEl = await frame.$('.call-stack-frame-method-name');
        const sourceEl = await frame.$('[data-has-source="true"]');
        const functionName = functionNameEl
            ? await functionNameEl.innerText()
            : '';
        const source = sourceEl ? await sourceEl.innerText() : '';
        if (!functionName) {
            return '';
        }
        return `at ${functionName} (${source})`;
    })))
        .filter(Boolean)
        .join('\n');
    return stackFramesContent;
}
async function toggleCollapseCallStackFrames(browser) {
    const button = await browser.elementByCss('[data-nextjs-call-stack-ignored-list-toggle-button]');
    const lastExpanded = await button.getAttribute('data-nextjs-call-stack-ignored-list-toggle-button');
    await button.click();
    await retry(async () => {
        const currExpanded = await button.getAttribute('data-nextjs-call-stack-ignored-list-toggle-button');
        expect(currExpanded).not.toBe(lastExpanded);
    });
}
/**
 * Encodes the params into a URLSearchParams object using the format that the
 * now builder uses for route matches (adding the `nxtP` prefix to the keys).
 *
 * @param params - The params to encode.
 * @param extraQueryParams - The extra query params to encode (without the `nxtP` prefix).
 * @returns The encoded URLSearchParams object.
 */
function createNowRouteMatches(params, extraQueryParams = {}) {
    const urlSearchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        urlSearchParams.append(`nxtP${key}`, value);
    }
    for (const [key, value] of Object.entries(extraQueryParams)) {
        urlSearchParams.append(key, value);
    }
    return urlSearchParams;
}
async function assertNoConsoleErrors(browser) {
    const logs = await browser.log();
    const warningsAndErrors = logs.filter((log) => {
        return (log.source === 'warning' ||
            (log.source === 'error' &&
                // These are expected when we visit 404 pages.
                !log.message.startsWith('Failed to load resource: the server responded with a status of 404')));
    });
    expect(warningsAndErrors).toEqual([]);
}
async function getHighlightedDiffLines(browser) {
    const lines = await browser.elementsByCss('[data-nextjs-container-errors-pseudo-html--diff]');
    return Promise.all(lines.map(async (line) => [
        (await line.getAttribute('data-nextjs-container-errors-pseudo-html--diff')),
        (await line.innerText())[0],
    ]));
}
function trimEndMultiline(str) {
    return str
        .split('\n')
        .map((line) => line.trimEnd())
        .join('\n');
}
/**
 * Normalizes the manifest by applying the replacements to the manifest. This
 * is useful for testing the manifest in a snapshot test.
 *
 * @param manifest - The manifest to normalize.
 * @param replacements - The replacements to perform on the manifest.
 * @returns The normalized manifest.
 */
function normalizeManifest(manifest, replacements) {
    return JSON.parse(replacements.reduce((acc, [search, replace]) => acc.replace(new RegExp(
    // We want to match the literal string, so we need to escape it
    // again
    (0, escape_string_regexp_1.default)(JSON.stringify(
    // The output has already been escaped, so we need to escape our
    // search string.
    (0, escape_string_regexp_1.default)(search))
        // Remove the quotes added by the JSON.stringify call.
        .replace(/^"(.*)"/, '$1')), 'g'), replace), 
    // We'll perform the replacements on the JSON stringified manifest.
    JSON.stringify(manifest)));
}
function getDistDir() {
    // global.isNextDev is set in e2e/development/production tests.
    // NEXT_TEST_MODE is set in CI or local test-* commands.
    return global.isNextDev || process.env.NEXT_TEST_MODE === 'dev'
        ? '.next/dev'
        : '.next';
}
