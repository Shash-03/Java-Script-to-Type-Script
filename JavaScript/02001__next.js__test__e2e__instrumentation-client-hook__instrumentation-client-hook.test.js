"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const path_1 = __importDefault(require("path"));
describe('Instrumentation Client Hook', () => {
    const testCases = [
        {
            name: 'With src folder',
            appDir: 'app-with-src',
            shouldLog: false,
        },
        {
            name: 'App Router',
            appDir: 'app-router',
            shouldLog: true,
        },
        {
            name: 'Pages Router',
            appDir: 'pages-router',
            shouldLog: false,
        },
    ];
    testCases.forEach(({ name, appDir, shouldLog }) => {
        describe(name, () => {
            const { next, isNextDev } = (0, e2e_utils_1.nextTestSetup)({
                files: path_1.default.join(__dirname, appDir),
            });
            it(`should execute instrumentation-client from ${name.toLowerCase()} before hydration`, async () => {
                const browser = await next.browser('/');
                const instrumentationTime = await browser.eval(`window.__INSTRUMENTATION_CLIENT_EXECUTED_AT`);
                const hydrationTime = await browser.eval(`window.__NEXT_HYDRATED_AT`);
                expect(instrumentationTime).toBeDefined();
                expect(hydrationTime).toBeDefined();
                expect(instrumentationTime).toBeLessThan(hydrationTime);
                expect((await browser.log()).some((log) => log.message.startsWith('[Client Instrumentation Hook] Slow execution detected'))).toBe(isNextDev && shouldLog);
            });
        });
    });
    describe('onRouterTransitionStart', () => {
        const { next } = (0, e2e_utils_1.nextTestSetup)({
            files: path_1.default.join(__dirname, 'app-router'),
        });
        function filterNavigationStartLogs(logs) {
            const result = [];
            for (const log of logs) {
                if (log.message.startsWith('[Router Transition Start]')) {
                    result.push(log.message);
                }
            }
            return result;
        }
        it('onRouterTransitionStart fires at the start of a navigation', async () => {
            const browser = await next.browser('/');
            const linkToSomePage = await browser.elementByCss('a[href="/some-page"]');
            await linkToSomePage.click();
            await browser.elementById('some-page');
            const linkToHome = await browser.elementByCss('a[href="/"]');
            await linkToHome.click();
            await browser.elementById('home');
            expect(filterNavigationStartLogs(await browser.log())).toEqual([
                '[Router Transition Start] [push] /some-page',
                '[Router Transition Start] [push] /',
            ]);
        });
        it('onRouterTransitionStart fires at the start of a back/forward navigation', async () => {
            const browser = await next.browser('/');
            const linkToSomePage = await browser.elementByCss('a[href="/some-page"]');
            await linkToSomePage.click();
            await browser.elementById('some-page');
            await browser.back();
            await browser.elementById('home');
            await browser.forward();
            await browser.elementById('some-page');
            expect(filterNavigationStartLogs(await browser.log())).toEqual([
                '[Router Transition Start] [push] /some-page',
                '[Router Transition Start] [traverse] /',
                '[Router Transition Start] [traverse] /some-page',
            ]);
        });
    });
    describe('HMR in development mode', () => {
        const { next, isNextDev } = (0, e2e_utils_1.nextTestSetup)({
            files: path_1.default.join(__dirname, 'app-router'),
        });
        if (isNextDev) {
            it('should reload instrumentation-client when modified', async () => {
                const browser = await next.browser('/');
                const initialTime = await browser.eval(`window.__INSTRUMENTATION_CLIENT_EXECUTED_AT`);
                expect(initialTime).toBeDefined();
                // Modify the instrumentation-client.ts file
                const instrumentationPath = 'instrumentation-client.ts';
                const originalContent = await next.readFile(instrumentationPath);
                await next.patchFile(instrumentationPath, `
          window.__INSTRUMENTATION_CLIENT_EXECUTED_AT = Date.now();
          window.__INSTRUMENTATION_CLIENT_UPDATED = true;
          `);
                await (0, next_test_utils_1.retry)(async () => {
                    // Check if the updated instrumentation client was executed
                    const updatedFlag = await browser.eval(`window.__INSTRUMENTATION_CLIENT_UPDATED`);
                    expect(updatedFlag).toBe(true);
                    // Verify new execution time
                    const newTime = await browser.eval(`window.__INSTRUMENTATION_CLIENT_EXECUTED_AT`);
                    expect(newTime).toBeDefined();
                    expect(newTime).toBeGreaterThan(initialTime);
                });
                // Restore the original file
                await next.patchFile(instrumentationPath, originalContent);
            });
        }
        else {
            // Add a dummy test when not in dev mode
            it('skips tests in non-dev mode', () => {
                console.log('Skipping instrumentation-client-hook tests in non-dev mode');
            });
        }
    });
});
