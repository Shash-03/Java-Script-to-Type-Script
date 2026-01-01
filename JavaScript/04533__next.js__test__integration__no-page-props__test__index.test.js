"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '..');
let app;
let appPort;
const runTests = () => {
    it('should load auto-export page correctly', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/');
        expect(await browser.elementByCss('#index').text()).toBe('index');
        expect(await browser.eval('window.uncaughtErrors')).toEqual([]);
    });
    it('should load getStaticProps page correctly', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/gsp');
        expect(await browser.elementByCss('#gsp').text()).toBe('getStaticProps');
        expect(await browser.eval('window.uncaughtErrors')).toEqual([]);
    });
    it('should load getServerSideProps page correctly', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/gssp');
        expect(await browser.elementByCss('#gssp').text()).toBe('getServerSideProps');
        expect(await browser.eval('window.uncaughtErrors')).toEqual([]);
    });
    it('should load 404 page correctly', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/non-existent');
        expect(await browser.elementByCss('h2').text()).toBe('Application error: a client-side exception has occurred (see the browser console for more information).');
        expect(await browser.eval('window.uncaughtErrors')).toEqual([]);
    });
    it('should navigate between pages correctly', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/');
        await browser.eval('window.beforeNav = "hi"');
        await browser.elementByCss('#to-gsp').click();
        await browser.waitForElementByCss('#gsp');
        expect(await browser.elementByCss('#gsp').text()).toBe('getStaticProps');
        expect(await browser.eval('window.beforeNav')).toBe('hi');
        await browser.back();
        await browser.waitForElementByCss('#index');
        expect(await browser.eval('window.beforeNav')).toBe('hi');
        await browser.elementByCss('#to-gssp').click();
        await browser.waitForElementByCss('#gssp');
        expect(await browser.elementByCss('#gssp').text()).toBe('getServerSideProps');
        expect(await browser.eval('window.beforeNav')).toBe('hi');
        await browser.back();
        await browser.waitForElementByCss('#index');
        expect(await browser.eval('window.beforeNav')).toBe('hi');
        await browser.elementByCss('#to-404').click();
        await browser.waitForElementByCss('h2');
        expect(await browser.eval('window.beforeNav')).toBeFalsy();
        expect(await browser.elementByCss('h2').text()).toBe('Application error: a client-side exception has occurred (see the browser console for more information).');
        expect(await browser.eval('window.uncaughtErrors')).toEqual([]);
    });
};
describe('Error no pageProps', () => {
    ;
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        runTests();
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await (0, next_test_utils_1.nextBuild)(appDir);
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        runTests();
    });
});
