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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const request_tracker_1 = require("e2e-utils/request-tracker");
const strip_ansi_1 = __importDefault(require("strip-ansi"));
const account_for_overhead_1 = require("./account-for-overhead");
const path_1 = require("path");
const CONFIG_ERROR = 'Server Actions Size Limit must be a valid number or filesize format larger than 1MB';
describe('app-dir action size limit invalid config', () => {
    const { next, isNextStart, isNextDeploy, skipped } = (0, e2e_utils_1.nextTestSetup)({
        files: __dirname,
        overrideFiles: process.env.TEST_NODE_MIDDLEWARE
            ? {
                'middleware.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'middleware-node.js')),
            }
            : {},
        skipStart: true,
        dependencies: {
            nanoid: '4.0.1',
            'server-only': 'latest',
        },
    });
    if (skipped)
        return;
    const logs = [];
    beforeAll(() => {
        const onLog = (log) => {
            logs.push((0, strip_ansi_1.default)(log.trim()));
        };
        next.on('stdout', onLog);
        next.on('stderr', onLog);
    });
    afterEach(async () => {
        logs.length = 0;
        await next.stop();
    });
    if (isNextStart) {
        it('should error if serverActions.bodySizeLimit config is a negative number', async function () {
            const env_1 = { stack: [], error: void 0, hasError: false };
            try {
                const _ = __addDisposableResource(env_1, await patchFileWithCleanup(next, 'next.config.js', `
      module.exports = {
        experimental: {
          serverActions: { bodySizeLimit: -3000 },
        },
      }
      `), true);
                try {
                    await next.start();
                }
                catch { }
                expect(next.cliOutput).toContain(CONFIG_ERROR);
            }
            catch (e_1) {
                env_1.error = e_1;
                env_1.hasError = true;
            }
            finally {
                const result_1 = __disposeResources(env_1);
                if (result_1)
                    await result_1;
            }
        });
        it('should error if serverActions.bodySizeLimit config is invalid', async function () {
            const env_2 = { stack: [], error: void 0, hasError: false };
            try {
                const _ = __addDisposableResource(env_2, await patchFileWithCleanup(next, 'next.config.js', `
      module.exports = {
        experimental: {
          serverActions: { bodySizeLimit: 'testmb' },
        },
      }
      `), true);
                try {
                    await next.start();
                }
                catch { }
                expect(next.cliOutput).toContain(CONFIG_ERROR);
            }
            catch (e_2) {
                env_2.error = e_2;
                env_2.hasError = true;
            }
            finally {
                const result_2 = __disposeResources(env_2);
                if (result_2)
                    await result_2;
            }
        });
        it('should error if serverActions.bodySizeLimit config is a negative size', async function () {
            const env_3 = { stack: [], error: void 0, hasError: false };
            try {
                const _ = __addDisposableResource(env_3, await patchFileWithCleanup(next, 'next.config.js', `
      module.exports = {
        experimental: {
          serverActions: { bodySizeLimit: '-3000mb' },
        },
      }
      `), true);
                try {
                    await next.start();
                }
                catch { }
                expect(next.cliOutput).toContain(CONFIG_ERROR);
            }
            catch (e_3) {
                env_3.error = e_3;
                env_3.hasError = true;
            }
            finally {
                const result_3 = __disposeResources(env_3);
                if (result_3)
                    await result_3;
            }
        });
    }
    describe('should respect the size set in serverActions.bodySizeLimit for plaintext fetch actions', () => {
        beforeEach(async () => {
            await next.start();
        });
        it('should not error for requests that stay below the size limit', async () => {
            const browser = await next.browser('/file');
            const requestTracker = (0, request_tracker_1.createRequestTracker)(browser);
            // below the limit: ok
            const [, actionResponse] = await requestTracker.captureResponse(() => browser.elementByCss('#size-1mb').click(), { request: { method: 'POST', pathname: '/file' } });
            expect(actionResponse.status()).toBe(200);
            expect(await actionResponse.request().headerValue('content-type')).toStartWith('text/plain');
            if (!isNextDeploy) {
                await (0, next_test_utils_1.retry)(() => expect(logs).toContainEqual(expect.stringContaining(`size = ${(0, account_for_overhead_1.accountForOverhead)(1)}`)));
                expect(logs).not.toContainEqual(expect.stringContaining('Error: Body exceeded 2mb limit'));
            }
        });
        it('should error for requests that exceed the size limit', async () => {
            const browser = await next.browser('/file');
            const requestTracker = (0, request_tracker_1.createRequestTracker)(browser);
            const [, actionResponse] = await requestTracker.captureResponse(() => browser.elementByCss('#size-3mb').click(), { request: { method: 'POST', pathname: '/file' } });
            expect(actionResponse.status()).toBe(500); // TODO: 413?
            expect(await actionResponse.request().headerValue('content-type')).toStartWith('text/plain');
            // The error should have been returned to the client and thrown, triggering the nearest error boundary.
            expect(await browser.elementByCss('#error').text()).toBe('Something went wrong!');
            if (!isNextDeploy) {
                await (0, next_test_utils_1.retry)(() => {
                    expect(logs).toContainEqual(expect.stringContaining('Error: Body exceeded 2mb limit'));
                    expect(logs).toContainEqual(expect.stringContaining('To configure the body size limit for Server Actions, see'));
                });
                expect(logs).not.toContainEqual(expect.stringMatching(/^size = /));
            }
        });
    });
    describe('should respect the size set in serverActions.bodySizeLimit for multipart fetch actions', () => {
        beforeEach(async () => {
            await next.start();
        });
        it('should not error for requests that stay below the size limit', async () => {
            const browser = await next.browser('/form');
            const requestTracker = (0, request_tracker_1.createRequestTracker)(browser);
            const [, actionResponse] = await requestTracker.captureResponse(() => browser.elementByCss('#size-1mb').click(), { request: { method: 'POST', pathname: '/form' } });
            expect(actionResponse.status()).toBe(200);
            expect(await actionResponse.request().headerValue('content-type')).toStartWith('multipart/form-data');
            if (!isNextDeploy) {
                await (0, next_test_utils_1.retry)(() => expect(logs).toContainEqual(expect.stringContaining(`size = ${(0, account_for_overhead_1.accountForOverhead)(1)}`)));
                expect(logs).not.toContainEqual(expect.stringContaining('Error: Body exceeded 2mb limit'));
            }
        });
        it('should not error for requests that are at the size limit', async () => {
            const browser = await next.browser('/form');
            const requestTracker = (0, request_tracker_1.createRequestTracker)(browser);
            const [, actionResponse] = await requestTracker.captureResponse(() => browser.elementByCss('#size-2mb').click(), { request: { method: 'POST', pathname: '/form' } });
            expect(actionResponse.status()).toBe(200);
            expect(await actionResponse.request().headerValue('content-type')).toStartWith('multipart/form-data');
            if (!isNextDeploy) {
                await (0, next_test_utils_1.retry)(() => expect(logs).toContainEqual(expect.stringContaining(`size = ${(0, account_for_overhead_1.accountForOverhead)(2)}`)));
                expect(logs).not.toContainEqual(expect.stringContaining('Error: Body exceeded 2mb limit'));
            }
        });
        it('should error for requests that exceed the size limit', async () => {
            const browser = await next.browser('/form');
            const requestTracker = (0, request_tracker_1.createRequestTracker)(browser);
            const [, actionResponse] = await requestTracker.captureResponse(() => browser.elementByCss('#size-3mb').click(), { request: { method: 'POST', pathname: '/form' } });
            expect(actionResponse.status()).toBe(500); // TODO: 413?
            expect(await actionResponse.request().headerValue('content-type')).toStartWith('multipart/form-data');
            // The error should have been returned to the client and thrown, triggering the nearest error boundary.
            expect(await browser.elementByCss('#error').text()).toBe('Something went wrong!');
            if (!isNextDeploy) {
                await (0, next_test_utils_1.retry)(() => {
                    expect(logs).toContainEqual(expect.stringContaining('Error: Body exceeded 2mb limit'));
                    expect(logs).toContainEqual(expect.stringContaining('To configure the body size limit for Server Actions, see'));
                });
                expect(logs).not.toContainEqual(expect.stringMatching(/^size = /));
            }
        });
    });
});
async function patchFileWithCleanup(next, filename, contents) {
    const originalFile = (await next.hasFile(filename))
        ? await next.readFile(filename)
        : null;
    await next.patchFile(filename, contents);
    return {
        async [Symbol.asyncDispose]() {
            if (originalFile === null) {
                await next.deleteFile(filename);
            }
            else {
                await next.patchFile(filename, originalFile);
            }
        },
    };
}
