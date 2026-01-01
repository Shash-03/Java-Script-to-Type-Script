"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NextStartInstance = void 0;
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const base_1 = require("./base");
const cross_spawn_1 = __importDefault(require("cross-spawn"));
const strip_ansi_1 = __importDefault(require("strip-ansi"));
const shell_quote_1 = require("shell-quote");
class NextStartInstance extends base_1.NextInstance {
    constructor() {
        super(...arguments);
        this._cliOutput = '';
        this._prerenderFinishedTimeMS = null;
        this.handleStdio = (childProcess) => {
            childProcess.stdout.on('data', (chunk) => {
                const msg = chunk.toString();
                process.stdout.write(chunk);
                this._cliOutput += msg;
                this.emit('stdout', [msg]);
            });
            childProcess.stderr.on('data', (chunk) => {
                const msg = chunk.toString();
                process.stderr.write(chunk);
                this._cliOutput += msg;
                this.emit('stderr', [msg]);
            });
        };
    }
    get buildId() {
        return this._buildId;
    }
    get cliOutput() {
        return this._cliOutput;
    }
    async setup(parentSpan) {
        super.setup(parentSpan);
        await super.createTestDir({ parentSpan });
    }
    async start(options = {}) {
        if (this.childProcess) {
            throw new Error('next already started');
        }
        this._cliOutput = '';
        const spawnOpts = this.getSpawnOpts();
        let startArgs = ['pnpm', 'next', 'start'];
        if (this.startCommand) {
            startArgs = this.startCommand.split(' ');
        }
        if (this.startArgs) {
            startArgs.push(...this.startArgs);
        }
        if (process.env.NEXT_SKIP_ISOLATE) {
            // without isolation yarn can't be used and pnpm must be used instead
            if (startArgs[0] === 'yarn') {
                startArgs[0] = 'pnpm';
            }
        }
        if (!options.skipBuild) {
            const buildArgs = this.getBuildArgs();
            console.log('running', (0, shell_quote_1.quote)(buildArgs));
            await new Promise((resolve, reject) => {
                try {
                    this.childProcess = (0, cross_spawn_1.default)(buildArgs[0], buildArgs.slice(1), spawnOpts);
                    this.handleStdio(this.childProcess);
                    this.childProcess.on('exit', (code, signal) => {
                        this.childProcess = undefined;
                        if (code || signal)
                            reject(new Error(`next build failed with code/signal ${code || signal}`));
                        else
                            resolve();
                    });
                    const prerenderedCallback = (msg) => {
                        const colorStrippedMsg = (0, strip_ansi_1.default)(msg);
                        // This stage happens after all prerenders have finished.
                        const prerenderFinishedPattern = /Finalizing page optimization/;
                        if (prerenderFinishedPattern.test(colorStrippedMsg)) {
                            this._prerenderFinishedTimeMS = performance.now();
                            this.off('stdout', prerenderedCallback);
                        }
                    };
                    this.on('stdout', prerenderedCallback);
                }
                catch (err) {
                    require('console').error(`Failed to run ${(0, shell_quote_1.quote)(buildArgs)}`, err);
                    setTimeout(() => process.exit(1), 0);
                }
            });
            this._buildId = (await fs_extra_1.default
                .readFile(path_1.default.join(this.testDir, this.nextConfig?.distDir || '.next', 'BUILD_ID'), 'utf8')
                .catch(() => '')).trim();
        }
        console.log('running', (0, shell_quote_1.quote)(startArgs));
        await new Promise((resolve, reject) => {
            try {
                this.childProcess = (0, cross_spawn_1.default)(startArgs[0], startArgs.slice(1), spawnOpts);
                this.handleStdio(this.childProcess);
                this.childProcess.on('close', (code, signal) => {
                    this.childProcess = undefined;
                    if (code || signal) {
                        let message = `next start exited unexpectedly with code/signal ${code || signal}`;
                        if (!this.isStopping) {
                            require('console').error(message);
                        }
                        reject(new Error(message));
                    }
                });
                const serverReadyTimeoutId = this.setServerReadyTimeout(reject, this.startServerTimeout);
                const readyCb = (msg) => {
                    const colorStrippedMsg = (0, strip_ansi_1.default)(msg);
                    if (colorStrippedMsg.includes('- Local:')) {
                        this._url = msg
                            .split('\n')
                            .find((line) => line.includes('- Local:'))
                            .split(/\s*- Local:/)
                            .pop()
                            .trim();
                        this._parsedUrl = new URL(this._url);
                    }
                    if (this.serverReadyPattern.test(colorStrippedMsg)) {
                        clearTimeout(serverReadyTimeoutId);
                        resolve();
                        this.off('stdout', readyCb);
                    }
                };
                this.on('stdout', readyCb);
            }
            catch (err) {
                require('console').error(`Failed to run ${(0, shell_quote_1.quote)(startArgs)}`, err);
                setTimeout(() => process.exit(1), 0);
            }
        });
    }
    getBuildArgs(args) {
        let buildArgs = ['pnpm', 'next', 'build'];
        if (this.buildCommand) {
            buildArgs = this.buildCommand.split(' ');
        }
        if (this.buildArgs) {
            buildArgs.push(...this.buildArgs);
        }
        if (args) {
            buildArgs.push(...args);
        }
        if (process.env.NEXT_SKIP_ISOLATE) {
            // without isolation yarn can't be used and pnpm must be used instead
            if (buildArgs[0] === 'yarn') {
                buildArgs[0] = 'pnpm';
            }
        }
        return buildArgs;
    }
    getSpawnOpts(env) {
        return {
            cwd: this.testDir,
            stdio: ['ignore', 'pipe', 'pipe'],
            shell: false,
            env: {
                ...process.env,
                ...this.env,
                ...env,
                NODE_ENV: this.env.NODE_ENV || '',
                PORT: this.forcedPort ?? '0',
                __NEXT_TEST_MODE: 'e2e',
            },
        };
    }
    async build(options = {}) {
        if (this.childProcess) {
            throw new Error(`can not run export while server is running, use next.stop() first`);
        }
        let result = await new Promise((resolve) => {
            const curOutput = this._cliOutput.length;
            const spawnOpts = this.getSpawnOpts(options.env);
            const buildArgs = this.getBuildArgs(options.args);
            console.log('running', (0, shell_quote_1.quote)(buildArgs));
            this.childProcess = (0, cross_spawn_1.default)(buildArgs[0], buildArgs.slice(1), spawnOpts);
            this.handleStdio(this.childProcess);
            this.childProcess.on('exit', (code, signal) => {
                this.childProcess = undefined;
                resolve({
                    exitCode: signal || code,
                    cliOutput: this.cliOutput.slice(curOutput),
                });
            });
        });
        this._buildId = (await fs_extra_1.default
            .readFile(path_1.default.join(this.testDir, this.nextConfig?.distDir || '.next', 'BUILD_ID'), 'utf8')
            .catch(() => '')).trim();
        return result;
    }
    async waitForMinPrerenderAge(minAgeMS) {
        if (this._prerenderFinishedTimeMS === null) {
            throw new Error('Could not determine when prerender finished. ' +
                `Cannot guarantee a minimum prerender age of ${minAgeMS}ms.`);
        }
        const prerenderAge = performance.now() - this._prerenderFinishedTimeMS;
        const minWaitTime = minAgeMS - prerenderAge;
        if (minWaitTime > 0) {
            console.log('Need to wait %dms to guarantee prerender age of %dms', minWaitTime, minAgeMS);
            await new Promise((resolve) => {
                setTimeout(resolve, minWaitTime);
            });
        }
    }
}
exports.NextStartInstance = NextStartInstance;
