"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const router_act_1 = require("router-act");
const next_test_utils_1 = require("next-test-utils");
const e2e_utils_1 = require("e2e-utils");
const server_mjs_1 = require("./server.mjs");
describe('segment cache (output: "export")', () => {
    if (!e2e_utils_1.isNextStart) {
        test('build test should not run during dev test run', () => { });
        return;
    }
    // To debug these tests locally, first build the app, then run:
    //
    // node start.mjs
    //
    // This will serve the static `/out` directory, and also set up a server-side
    // rewrite, which some of the tests below rely on.
    let port;
    beforeAll(async () => {
        const appDir = __dirname;
        await (0, next_test_utils_1.nextBuild)(appDir, undefined, { cwd: appDir });
        port = await (0, next_test_utils_1.findPort)();
        server_mjs_1.server.listen(port);
    });
    afterAll(() => {
        server_mjs_1.server.close();
    });
    it('basic prefetch in output: "export" mode', async () => {
        let act;
        const browser = await (0, next_webdriver_1.default)(port, '/', {
            beforePageLoad(p) {
                act = (0, router_act_1.createRouterAct)(p);
            },
        });
        // Initiate a prefetch
        await act(async () => {
            const checkbox = await browser.elementByCss('[data-link-accordion="/target-page"]');
            await checkbox.click();
        }, {
            includes: 'Target page',
        });
        // Navigate to the prefetched target page.
        await act(async () => {
            const link = await browser.elementByCss('a[href="/target-page"]');
            await link.click();
            // The page was prefetched, so we're able to render the target
            // page immediately.
            const div = await browser.elementById('target-page');
            expect(await div.text()).toBe('Target page');
            // The target page includes a link back to the home page
            await browser.elementByCss('a[href="/"]');
        }, {
            // Should have prefetched the home page
            includes: 'Demonstrates that per-segment prefetching works',
        });
    });
    it('prefetch a link to a page that is rewritten server side', async () => {
        let act;
        const browser = await (0, next_webdriver_1.default)(port, '/', {
            beforePageLoad(p) {
                act = (0, router_act_1.createRouterAct)(p);
            },
        });
        // Initiate a prefetch
        await act(async () => {
            const checkbox = await browser.elementByCss('[data-link-accordion="/rewrite-to-target-page"]');
            await checkbox.click();
        }, {
            includes: 'Target page',
        });
        // Navigate to the prefetched page.
        await act(async () => {
            const link = await browser.elementByCss('a[href="/rewrite-to-target-page"]');
            await link.click();
            // The page was prefetched, so we're able to render the target
            // page immediately.
            const div = await browser.elementById('target-page');
            expect(await div.text()).toBe('Target page');
            // The target page includes a link back to the home page
            await browser.elementByCss('a[href="/"]');
        }, {
            // Should have prefetched the home page
            includes: 'Demonstrates that per-segment prefetching works',
        });
    });
    it('prefetch a link to a page that is redirected server side', async () => {
        let act;
        const browser = await (0, next_webdriver_1.default)(port, '/', {
            beforePageLoad(p) {
                act = (0, router_act_1.createRouterAct)(p);
            },
        });
        // Initiate a prefetch
        await act(async () => {
            const checkbox = await browser.elementByCss('[data-link-accordion="/redirect-to-target-page"]');
            await checkbox.click();
        }, {
            includes: 'Target page',
        });
        // Navigate to the prefetched page.
        await act(async () => {
            const link = await browser.elementByCss('a[href="/redirect-to-target-page"]');
            await link.click();
            // The page was prefetched, so we're able to render the target
            // page immediately.
            const div = await browser.elementById('target-page');
            expect(await div.text()).toBe('Target page');
            // The target page includes a link back to the home page
            await browser.elementByCss('a[href="/"]');
        }, {
            // Should have prefetched the home page
            includes: 'Demonstrates that per-segment prefetching works',
        });
    });
});
