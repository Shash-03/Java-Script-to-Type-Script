"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const http_proxy_1 = __importDefault(require("http-proxy"));
const cheerio_1 = __importDefault(require("cheerio"));
const fs_extra_1 = require("fs-extra");
const next_test_utils_1 = require("next-test-utils");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const path_1 = require("path");
const fixturesDir = (0, path_1.join)(__dirname, '../../css-fixtures');
const appDir = (0, path_1.join)(fixturesDir, 'multi-module');
let proxyServer;
let stallCss;
let appPort;
let app;
function runTests(dev) {
    it('should be able to client-side navigate from red to blue', async () => {
        let browser;
        try {
            browser = await (0, next_webdriver_1.default)(appPort, '/red');
            await browser.eval(`window.__did_not_ssr = 'make sure this is set'`);
            const redColor = await browser.eval(`window.getComputedStyle(document.querySelector('#verify-red')).color`);
            expect(redColor).toMatchInlineSnapshot(`"rgb(255, 0, 0)"`);
            await browser.elementByCss('#link-blue').click();
            await browser.waitForElementByCss('#verify-blue');
            const blueColor = await browser.eval(`window.getComputedStyle(document.querySelector('#verify-blue')).color`);
            expect(blueColor).toMatchInlineSnapshot(`"rgb(0, 0, 255)"`);
            expect(await browser.eval(`window.__did_not_ssr`)).toMatchInlineSnapshot(`"make sure this is set"`);
        }
        finally {
            if (browser) {
                await browser.close();
            }
        }
    });
    it('should be able to client-side navigate from blue to red', async () => {
        const content = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/blue');
        const $ = cheerio_1.default.load(content);
        if (!dev) {
            // Ensure only `/blue` page's CSS is preloaded
            const serverCssPreloads = $('link[rel="preload"][as="style"]');
            expect(serverCssPreloads.length).toBe(2);
            const serverCssPrefetches = $('link[rel="prefetch"][as="style"]');
            expect(serverCssPrefetches.length).toBe(0);
        }
        let browser;
        try {
            browser = await (0, next_webdriver_1.default)(appPort, '/blue');
            await browser.eval(`window.__did_not_ssr = 'make sure this is set'`);
            const redColor = await browser.eval(`window.getComputedStyle(document.querySelector('#verify-blue')).color`);
            expect(redColor).toMatchInlineSnapshot(`"rgb(0, 0, 255)"`);
            await browser.elementByCss('#link-red').click();
            await browser.waitForElementByCss('#verify-red');
            const blueColor = await browser.eval(`window.getComputedStyle(document.querySelector('#verify-red')).color`);
            expect(blueColor).toMatchInlineSnapshot(`"rgb(255, 0, 0)"`);
            expect(await browser.eval(`window.__did_not_ssr`)).toMatchInlineSnapshot(`"make sure this is set"`);
        }
        finally {
            if (browser) {
                await browser.close();
            }
        }
    });
    it('should be able to client-side navigate from none to red', async () => {
        let browser;
        try {
            browser = await (0, next_webdriver_1.default)(appPort, '/none');
            await browser.eval(`window.__did_not_ssr = 'make sure this is set'`);
            await browser.elementByCss('#link-red').click();
            await browser.waitForElementByCss('#verify-red');
            const blueColor = await browser.eval(`window.getComputedStyle(document.querySelector('#verify-red')).color`);
            expect(blueColor).toMatchInlineSnapshot(`"rgb(255, 0, 0)"`);
            expect(await browser.eval(`window.__did_not_ssr`)).toMatchInlineSnapshot(`"make sure this is set"`);
        }
        finally {
            if (browser) {
                await browser.close();
            }
        }
    });
    it('should be able to client-side navigate from none to blue', async () => {
        let browser;
        try {
            browser = await (0, next_webdriver_1.default)(appPort, '/none');
            await browser.eval(`window.__did_not_ssr = 'make sure this is set'`);
            await browser.elementByCss('#link-blue').click();
            await browser.waitForElementByCss('#verify-blue');
            const blueColor = await browser.eval(`window.getComputedStyle(document.querySelector('#verify-blue')).color`);
            expect(blueColor).toMatchInlineSnapshot(`"rgb(0, 0, 255)"`);
            expect(await browser.eval(`window.__did_not_ssr`)).toMatchInlineSnapshot(`"make sure this is set"`);
        }
        finally {
            if (browser) {
                await browser.close();
            }
        }
    });
}
describe('CSS Module client-side navigation', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await (0, fs_extra_1.remove)((0, path_1.join)(appDir, '.next'));
            await (0, next_test_utils_1.nextBuild)(appDir);
            const port = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, port);
            appPort = await (0, next_test_utils_1.findPort)();
            const proxy = http_proxy_1.default.createProxyServer({
                target: `http://localhost:${port}`,
            });
            proxyServer = http_1.default.createServer(async (req, res) => {
                if (stallCss && req.url.endsWith('.css')) {
                    console.log('stalling request for', req.url);
                    await new Promise((resolve) => setTimeout(resolve, 5 * 1000));
                }
                proxy.web(req, res);
            });
            proxy.on('error', (err) => {
                console.warn('Failed to proxy', err);
            });
            await new Promise((resolve) => {
                proxyServer.listen(appPort, () => resolve());
            });
        });
        afterAll(async () => {
            proxyServer.close();
            await (0, next_test_utils_1.killApp)(app);
        });
        it('should time out and hard navigate for stalled CSS request', async () => {
            let browser;
            stallCss = true;
            try {
                browser = await (0, next_webdriver_1.default)(appPort, '/red');
                await browser.eval('window.beforeNav = "hello"');
                const redColor = await browser.eval(`window.getComputedStyle(document.querySelector('#verify-red')).color`);
                expect(redColor).toMatchInlineSnapshot(`"rgb(255, 0, 0)"`);
                expect(await browser.eval('window.beforeNav')).toBe('hello');
                await browser.elementByCss('#link-blue').click();
                await browser.waitForElementByCss('#verify-blue');
                const blueColor = await browser.eval(`window.getComputedStyle(document.querySelector('#verify-blue')).color`);
                expect(blueColor).toMatchInlineSnapshot(`"rgb(0, 0, 255)"`);
                // the timeout should have been reached and we did a hard
                // navigation
                expect(await browser.eval('window.beforeNav')).toBeFalsy();
            }
            finally {
                stallCss = false;
                if (browser) {
                    await browser.close();
                }
            }
        });
        runTests(false);
    });
    describe('dev', () => {
        beforeAll(async () => {
            await (0, fs_extra_1.remove)((0, path_1.join)(appDir, '.next'));
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterAll(async () => {
            await (0, next_test_utils_1.killApp)(app);
        });
        runTests(true);
    });
});
