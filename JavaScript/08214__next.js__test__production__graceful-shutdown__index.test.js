"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const fs_extra_1 = __importDefault(require("fs-extra"));
const glob_1 = __importDefault(require("glob"));
const long_running_1 = require("./src/pages/api/long-running");
const events_1 = require("events");
const appDir = (0, path_1.join)(__dirname, './src');
let appPort;
let app;
function assertDefined(value) {
    expect(value).toBeDefined();
}
describe('Graceful Shutdown', () => {
    describe('development (next dev)', () => {
        beforeEach(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterEach(() => (0, next_test_utils_1.killApp)(app));
        runTests(true);
    });
    (process.env.IS_TURBOPACK_TEST && !process.env.TURBOPACK_BUILD
        ? describe.skip
        : describe)('production (next start)', () => {
        beforeAll(async () => {
            await (0, next_test_utils_1.nextBuild)(appDir);
        });
        beforeEach(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        afterEach(() => (0, next_test_utils_1.killApp)(app));
        runTests();
    });
    (process.env.IS_TURBOPACK_TEST && !process.env.TURBOPACK_BUILD
        ? describe.skip
        : describe)('production (standalone mode)', () => {
        let next;
        let serverFile;
        const projectFiles = {
            'next.config.mjs': `export default { output: 'standalone' }`,
        };
        for (const file of glob_1.default.sync('*', { cwd: appDir, dot: false })) {
            projectFiles[file] = new e2e_utils_1.FileRef((0, path_1.join)(appDir, file));
        }
        beforeAll(async () => {
            next = await (0, e2e_utils_1.createNext)({
                files: projectFiles,
                dependencies: {
                    swr: 'latest',
                },
            });
            await next.stop();
            await fs_extra_1.default.move((0, path_1.join)(next.testDir, '.next/standalone'), (0, path_1.join)(next.testDir, 'standalone'));
            for (const file of await fs_extra_1.default.readdir(next.testDir)) {
                if (file !== 'standalone') {
                    await fs_extra_1.default.remove((0, path_1.join)(next.testDir, file));
                }
            }
            const files = glob_1.default.sync('**/*', {
                cwd: (0, path_1.join)(next.testDir, 'standalone/.next/server/pages'),
                dot: true,
            });
            for (const file of files) {
                if (file.endsWith('.json') || file.endsWith('.html')) {
                    await fs_extra_1.default.remove((0, path_1.join)(next.testDir, '.next/server', file));
                }
            }
            serverFile = (0, path_1.join)(next.testDir, 'standalone/server.js');
        });
        beforeEach(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.initNextServerScript)(serverFile, /✓ Ready in \d+m?s/, {
                ...process.env,
                NEXT_EXIT_TIMEOUT_MS: '10',
                PORT: appPort.toString(),
            }, undefined, { cwd: next.testDir });
        });
        afterEach(() => (0, next_test_utils_1.killApp)(app));
        afterAll(() => next.destroy());
        runTests();
    });
});
function runTests(dev = false) {
    if (dev) {
        it('should shut down child immediately', async () => {
            const appKilledPromise = (0, events_1.once)(app, 'exit');
            // let the dev server compile the route before running the test
            await expect((0, next_test_utils_1.fetchViaHTTP)(appPort, '/api/long-running')).resolves.toBeDefined();
            const resPromise = (0, next_test_utils_1.fetchViaHTTP)(appPort, '/api/long-running');
            // yield event loop to kick off request before killing the app
            await (0, next_test_utils_1.waitFor)(20);
            process.kill(app.pid, 'SIGTERM');
            expect(app.exitCode).toBe(null);
            // `next dev` should kill the child immediately
            let start = Date.now();
            await expect(resPromise).rejects.toThrow();
            expect(Date.now() - start).toBeLessThan(long_running_1.LONG_RUNNING_MS);
            // `next dev` parent process is still running cleanup
            expect(app.exitCode).toBe(null);
            // App finally shuts down
            expect(await appKilledPromise).toEqual([0, null]);
            expect(app.exitCode).toBe(0);
        });
    }
    else {
        // TODO: investigate this is constantly failing
        it.skip('should wait for requests to complete before exiting', async () => {
            const appKilledPromise = (0, events_1.once)(app, 'exit');
            let responseResolved = false;
            const resPromise = (0, next_test_utils_1.fetchViaHTTP)(appPort, '/api/long-running')
                .then((res) => {
                responseResolved = true;
                return res;
            })
                .catch(() => { });
            // yield event loop to kick off request before killing the app
            await (0, next_test_utils_1.waitFor)(20);
            process.kill(app.pid, 'SIGTERM');
            expect(app.exitCode).toBe(null);
            // Long running response should still be running after a bit
            await (0, next_test_utils_1.waitFor)(long_running_1.LONG_RUNNING_MS / 2);
            expect(app.exitCode).toBe(null);
            expect(responseResolved).toBe(false);
            // App responds as expected without being interrupted
            const res = await resPromise;
            assertDefined(res);
            expect(res.status).toBe(200);
            expect(await res.json()).toStrictEqual({ hello: 'world' });
            // App is still running briefly after response returns
            expect(app.exitCode).toBe(null);
            expect(responseResolved).toBe(true);
            // App finally shuts down
            expect(await appKilledPromise).toEqual([0, null]);
            expect(app.exitCode).toBe(0);
        });
        describe('should not accept new requests during shutdown cleanup', () => {
            it('should finish pending requests but refuse new ones', async () => {
                const appKilledPromise = (0, events_1.once)(app, 'exit');
                const resPromise = (0, next_test_utils_1.fetchViaHTTP)(appPort, '/api/long-running');
                // yield event loop to kick off request before killing the app
                await (0, next_test_utils_1.waitFor)(20);
                process.kill(app.pid, 'SIGTERM');
                expect(app.exitCode).toBe(null);
                // The app should start rejecting new connections soon
                await waitForAppToStartRefusingConnections(() => (0, next_test_utils_1.fetchViaHTTP)(appPort, '/api/fast'), 1000);
                // Original request responds as expected without being interrupted
                await expect(resPromise).resolves.toBeDefined();
                const res = await resPromise;
                expect(res.status).toBe(200);
                expect(await res.json()).toStrictEqual({ hello: 'world' });
                // App finally shuts down
                expect(await appKilledPromise).toEqual([0, null]);
                expect(app.exitCode).toBe(0);
            });
            it('should stop accepting new requests when shutting down', async () => {
                const appKilledPromise = (0, events_1.once)(app, 'exit');
                process.kill(app.pid, 'SIGTERM');
                expect(app.exitCode).toBe(null);
                // The app should start rejecting connections soon
                await waitForAppToStartRefusingConnections(() => (0, next_test_utils_1.fetchViaHTTP)(appPort, '/api/fast'), 1000);
                // App finally shuts down
                expect(await appKilledPromise).toEqual([0, null]);
                expect(app.exitCode).toBe(0);
            });
        });
    }
}
async function waitForAppToStartRefusingConnections(sendRequest, maxDuration) {
    // shutdown is async and can take a moment, so this is retried
    await (0, next_test_utils_1.retry)(async () => {
        await expect(sendRequest).rejects.toEqual(expect.objectContaining({
            code: 'ECONNREFUSED',
        }));
    }, maxDuration, 100, 'wait for app to start rejecting connections');
}
