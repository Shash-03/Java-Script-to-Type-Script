#!/usr/bin/env node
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
exports.nextDev = void 0;
require("../server/lib/cpu-profile");
const utils_1 = require("../server/lib/utils");
const Log = __importStar(require("../build/output/log"));
const get_project_dir_1 = require("../lib/get-project-dir");
const constants_1 = require("../shared/lib/constants");
const path_1 = __importDefault(require("path"));
const shared_1 = require("../trace/shared");
const storage_1 = require("../telemetry/storage");
const config_1 = __importDefault(require("../server/config"));
const find_pages_dir_1 = require("../lib/find-pages-dir");
const file_exists_1 = require("../lib/file-exists");
const get_npx_command_1 = require("../lib/helpers/get-npx-command");
const mkcert_1 = require("../lib/mkcert");
const upload_trace_1 = __importDefault(require("../trace/upload-trace"));
const env_1 = require("@next/env");
const child_process_1 = require("child_process");
const get_reserved_port_1 = require("../lib/helpers/get-reserved-port");
const os_1 = __importDefault(require("os"));
const node_events_1 = require("node:events");
const timers_1 = require("timers");
const trace_1 = require("../trace");
const shared_2 = require("../trace/shared");
const bundler_1 = require("../lib/bundler");
let dir;
let child;
// The config in next-dev is only used to access config.distDir for telemetry and trace.
let config;
let bundler;
let traceUploadUrl;
let sessionStopHandled = false;
const sessionStarted = Date.now();
const sessionSpan = (0, trace_1.trace)('next-dev');
// How long should we wait for the child to cleanly exit after sending
// SIGINT/SIGTERM to the child process before sending SIGKILL?
const CHILD_EXIT_TIMEOUT_MS = parseInt(process.env.NEXT_EXIT_TIMEOUT_MS ?? '100', 10);
const handleSessionStop = async (signal) => {
    if (signal != null && child?.pid)
        child.kill(signal);
    if (sessionStopHandled)
        return;
    sessionStopHandled = true;
    // Capture the child's exit code if it has already exited and caused the
    // session stop (via the 'exit' event), otherwise assume success (0).
    const exitCode = child?.exitCode || 0;
    if (signal != null &&
        child?.pid &&
        child.exitCode === null &&
        child.signalCode === null) {
        let exitTimeout = setTimeout(() => {
            child?.kill('SIGKILL');
        }, CHILD_EXIT_TIMEOUT_MS);
        await (0, node_events_1.once)(child, 'exit').catch(() => { });
        (0, timers_1.clearTimeout)(exitTimeout);
    }
    sessionSpan.stop();
    await (0, trace_1.flushAllTraces)({ end: true });
    try {
        const { eventCliSessionStopped } = require('../telemetry/events/session-stopped');
        let pagesDir = !!shared_1.traceGlobals.get('pagesDir');
        let appDir = !!shared_1.traceGlobals.get('appDir');
        if (typeof shared_1.traceGlobals.get('pagesDir') === 'undefined' ||
            typeof shared_1.traceGlobals.get('appDir') === 'undefined') {
            const pagesResult = (0, find_pages_dir_1.findPagesDir)(dir);
            appDir = !!pagesResult.appDir;
            pagesDir = !!pagesResult.pagesDir;
        }
        config =
            config ||
                (await (0, config_1.default)(constants_1.PHASE_DEVELOPMENT_SERVER, dir, { silent: true }));
        let telemetry = shared_1.traceGlobals.get('telemetry') ||
            new storage_1.Telemetry({
                distDir: path_1.default.join(dir, config.distDir),
            });
        // Reading the config can modify environment variables that influence the bundler selection.
        bundler = (0, bundler_1.finalizeBundlerFromConfig)(bundler);
        telemetry.record(eventCliSessionStopped({
            cliCommand: 'dev',
            turboFlag: bundler === bundler_1.Bundler.Turbopack,
            durationMilliseconds: Date.now() - sessionStarted,
            pagesDir,
            appDir,
        }), true);
        telemetry.flushDetached('dev', dir);
    }
    catch (_) {
        // errors here aren't actionable so don't add
        // noise to the output
    }
    if (traceUploadUrl) {
        (0, upload_trace_1.default)({
            traceUploadUrl,
            mode: 'dev',
            projectDir: dir,
            distDir: config.distDir,
            isTurboSession: bundler === bundler_1.Bundler.Turbopack,
        });
    }
    // ensure we re-enable the terminal cursor before exiting
    // the program, or the cursor could remain hidden
    process.stdout.write('\x1B[?25h');
    process.stdout.write('\n');
    process.exit(exitCode);
};
process.on('SIGINT', () => handleSessionStop('SIGINT'));
process.on('SIGTERM', () => handleSessionStop('SIGTERM'));
// exit event must be synchronous
process.on('exit', () => child?.kill('SIGKILL'));
const nextDev = async (options, portSource, directory) => {
    bundler = (0, bundler_1.parseBundlerArgs)(options);
    dir = (0, get_project_dir_1.getProjectDir)(process.env.NEXT_PRIVATE_DEV_DIR || directory);
    // Check if pages dir exists and warn if not
    if (!(await (0, file_exists_1.fileExists)(dir, file_exists_1.FileType.Directory))) {
        (0, utils_1.printAndExit)(`> No such directory exists as the project root: ${dir}`);
    }
    async function preflight(skipOnReboot) {
        const { getPackageVersion, getDependencies } = (await Promise.resolve(require('../lib/get-package-version')));
        const [sassVersion, nodeSassVersion] = await Promise.all([
            getPackageVersion({ cwd: dir, name: 'sass' }),
            getPackageVersion({ cwd: dir, name: 'node-sass' }),
        ]);
        if (sassVersion && nodeSassVersion) {
            Log.warn('Your project has both `sass` and `node-sass` installed as dependencies, but should only use one or the other. ' +
                'Please remove the `node-sass` dependency from your project. ' +
                ' Read more: https://nextjs.org/docs/messages/duplicate-sass');
        }
        if (!skipOnReboot) {
            const { dependencies, devDependencies } = await getDependencies({
                cwd: dir,
            });
            // Warn if @next/font is installed as a dependency. Ignore `workspace:*` to not warn in the Next.js monorepo.
            if (dependencies['@next/font'] ||
                (devDependencies['@next/font'] &&
                    devDependencies['@next/font'] !== 'workspace:*')) {
                const command = (0, get_npx_command_1.getNpxCommand)(dir);
                Log.warn('Your project has `@next/font` installed as a dependency, please use the built-in `next/font` instead. ' +
                    'The `@next/font` package will be removed in Next.js 14. ' +
                    `You can migrate by running \`${command} @next/codemod@latest built-in-next-font .\`. Read more: https://nextjs.org/docs/messages/built-in-next-font`);
            }
        }
    }
    let port = options.port;
    if ((0, get_reserved_port_1.isPortIsReserved)(port)) {
        (0, utils_1.printAndExit)((0, get_reserved_port_1.getReservedPortExplanation)(port), 1);
    }
    // If neither --port nor PORT were specified, it's okay to retry new ports.
    const allowRetry = portSource === 'default';
    // We do not set a default host value here to prevent breaking
    // some set-ups that rely on listening on other interfaces
    const host = options.hostname;
    if (options.experimentalUploadTrace &&
        !process.env.NEXT_TRACE_UPLOAD_DISABLED) {
        traceUploadUrl = options.experimentalUploadTrace;
    }
    const devServerOptions = {
        dir,
        port,
        allowRetry,
        isDev: true,
        hostname: host,
    };
    const startServerPath = require.resolve('../server/lib/start-server');
    async function startServer(startServerOptions) {
        return new Promise((resolve) => {
            let resolved = false;
            const defaultEnv = (env_1.initialEnv || process.env);
            const nodeOptions = (0, utils_1.getParsedNodeOptions)();
            let maxOldSpaceSize = (0, utils_1.getMaxOldSpaceSize)();
            if (!maxOldSpaceSize && !process.env.NEXT_DISABLE_MEM_OVERRIDE) {
                const totalMem = os_1.default.totalmem();
                const totalMemInMB = Math.floor(totalMem / 1024 / 1024);
                maxOldSpaceSize = Math.floor(totalMemInMB * 0.5).toString();
                nodeOptions['max-old-space-size'] = maxOldSpaceSize;
                // Ensure the max_old_space_size is not also set.
                delete nodeOptions['max_old_space_size'];
            }
            if (options.disableSourceMaps) {
                delete nodeOptions['enable-source-maps'];
            }
            else {
                nodeOptions['enable-source-maps'] = true;
            }
            const nodeDebugType = (0, utils_1.getNodeDebugType)(nodeOptions);
            const originalAddress = nodeDebugType === undefined ? undefined : nodeOptions[nodeDebugType];
            delete nodeOptions.inspect;
            delete nodeOptions['inspect-brk'];
            delete nodeOptions['inspect_brk'];
            if (nodeDebugType !== undefined) {
                const address = (0, utils_1.getParsedDebugAddress)(originalAddress);
                address.port = address.port === 0 ? 0 : address.port + 1;
                nodeOptions[nodeDebugType] = (0, utils_1.formatDebugAddress)(address);
            }
            else if (options.inspect) {
                const address = options.inspect === true
                    ? (0, utils_1.getParsedDebugAddress)(true)
                    : options.inspect;
                nodeOptions.inspect = (0, utils_1.formatDebugAddress)(address);
            }
            child = (0, child_process_1.fork)(startServerPath, {
                stdio: 'inherit',
                env: {
                    ...defaultEnv,
                    ...(bundler === bundler_1.Bundler.Turbopack
                        ? { TURBOPACK: process.env.TURBOPACK }
                        : undefined),
                    NEXT_PRIVATE_WORKER: '1',
                    NEXT_PRIVATE_TRACE_ID: shared_2.traceId,
                    NODE_EXTRA_CA_CERTS: startServerOptions.selfSignedCertificate
                        ? startServerOptions.selfSignedCertificate.rootCA
                        : defaultEnv.NODE_EXTRA_CA_CERTS,
                    NODE_OPTIONS: (0, utils_1.formatNodeOptions)(nodeOptions),
                    // There is a node.js bug on MacOS which causes closing file watchers to be really slow.
                    // This limits the number of watchers to mitigate the issue.
                    // https://github.com/nodejs/node/issues/29949
                    WATCHPACK_WATCHER_LIMIT: os_1.default.platform() === 'darwin' ? '20' : undefined,
                },
            });
            child.on('message', (msg) => {
                if (msg && typeof msg === 'object') {
                    if (msg.nextWorkerReady) {
                        child?.send({ nextWorkerOptions: startServerOptions });
                    }
                    else if (msg.nextServerReady && !resolved) {
                        if (msg.port) {
                            // Store the used port in case a random one was selected, so that
                            // it can be re-used on automatic dev server restarts.
                            port = parseInt(msg.port, 10);
                        }
                        resolved = true;
                        resolve();
                    }
                }
            });
            child.on('exit', async (code, signal) => {
                if (sessionStopHandled || signal) {
                    return;
                }
                if (code === utils_1.RESTART_EXIT_CODE) {
                    // Starting the dev server will overwrite the `.next/trace` file, so we
                    // must upload the existing contents before restarting the server to
                    // preserve the metrics.
                    if (traceUploadUrl) {
                        // Postpone loading next config when we need to get
                        //  config.distDir for upload trace.
                        config =
                            config ||
                                (await (0, config_1.default)(constants_1.PHASE_DEVELOPMENT_SERVER, dir, {
                                    silent: true,
                                }));
                        bundler = (0, bundler_1.finalizeBundlerFromConfig)(bundler);
                        (0, upload_trace_1.default)({
                            traceUploadUrl,
                            mode: 'dev',
                            projectDir: dir,
                            distDir: config.distDir,
                            isTurboSession: bundler === bundler_1.Bundler.Turbopack,
                            sync: true,
                        });
                    }
                    return startServer({ ...startServerOptions, port });
                }
                // Call handler (e.g. upload telemetry). Don't try to send a signal to
                // the child, as it has already exited.
                await handleSessionStop(/* signal */ null);
            });
        });
    }
    const runDevServer = async (reboot) => {
        try {
            if (!!options.experimentalHttps) {
                Log.warn('Self-signed certificates are currently an experimental feature, use with caution.');
                let certificate;
                const key = options.experimentalHttpsKey;
                const cert = options.experimentalHttpsCert;
                const rootCA = options.experimentalHttpsCa;
                if (key && cert) {
                    certificate = {
                        key: path_1.default.resolve(key),
                        cert: path_1.default.resolve(cert),
                        rootCA: rootCA ? path_1.default.resolve(rootCA) : undefined,
                    };
                }
                else {
                    certificate = await (0, mkcert_1.createSelfSignedCertificate)(host);
                }
                await startServer({
                    ...devServerOptions,
                    selfSignedCertificate: certificate,
                });
            }
            else {
                await startServer(devServerOptions);
            }
            await preflight(reboot);
        }
        catch (err) {
            console.error(err);
            process.exit(1);
        }
    };
    await runDevServer(false);
};
exports.nextDev = nextDev;
