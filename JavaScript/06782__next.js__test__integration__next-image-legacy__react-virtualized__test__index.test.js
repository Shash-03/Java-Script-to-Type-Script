"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const next_test_utils_1 = require("next-test-utils");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const http_proxy_1 = __importDefault(require("http-proxy"));
const path_1 = require("path");
const fs_extra_1 = require("fs-extra");
const http_1 = __importDefault(require("http"));
const appDir = (0, path_1.join)(__dirname, '../');
let appPort;
let app;
let proxyServer;
let cancelCount = 0;
describe('react-virtualized wrapping next/legacy/image', () => {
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
                let isComplete = false;
                if (req.url.startsWith('/_next/image')) {
                    req.on('close', () => {
                        if (!isComplete) {
                            cancelCount++;
                        }
                    });
                    console.log('stalling request for', req.url);
                    await (0, next_test_utils_1.waitFor)(3000);
                    isComplete = true;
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
        it('should not cancel requests for images', async () => {
            // TODO: this test doesnt work unless we can set `disableCache: true`
            let browser = await (0, next_webdriver_1.default)(appPort, '/', {
                disableCache: true,
            });
            expect(cancelCount).toBe(0);
            await browser.eval('window.scrollTo({ top: 100, behavior: "smooth" })');
            await (0, next_test_utils_1.waitFor)(100);
            expect(cancelCount).toBe(0);
            await browser.eval('window.scrollTo({ top: 200, behavior: "smooth" })');
            await (0, next_test_utils_1.waitFor)(200);
            expect(cancelCount).toBe(0);
            await browser.eval('window.scrollTo({ top: 300, behavior: "smooth" })');
            await (0, next_test_utils_1.waitFor)(300);
            expect(cancelCount).toBe(0);
        });
    });
});
