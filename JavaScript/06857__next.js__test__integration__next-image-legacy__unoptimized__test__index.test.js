"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const appDir = (0, path_1.join)(__dirname, '../');
let appPort;
let app;
function runTests() {
    it('should not optimize any image', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/');
        expect(await browser.elementById('internal-image').getAttribute('src')).toMatch('data:');
        expect(await browser.elementById('static-image').getAttribute('src')).toMatch('data:');
        expect(await browser.elementById('external-image').getAttribute('src')).toMatch('data:');
        expect(await browser.elementById('eager-image').getAttribute('src')).toBe('/test.webp');
        expect(await browser.elementById('internal-image').getAttribute('srcset')).toBeNull();
        expect(await browser.elementById('static-image').getAttribute('srcset')).toBeNull();
        expect(await browser.elementById('external-image').getAttribute('srcset')).toBeNull();
        expect(await browser.elementById('eager-image').getAttribute('srcset')).toBeNull();
        await (0, next_test_utils_1.check)(async () => {
            await browser.eval(`window.scrollTo(0, 0); document.getElementById("external-image").scrollIntoView()`);
            return browser.eval(`document.getElementById("external-image").currentSrc`);
        }, 'https://image-optimization-test.vercel.app/test.jpg');
        await (0, next_test_utils_1.check)(async () => {
            await browser.eval(`window.scrollTo(0, 0); document.getElementById("internal-image").scrollIntoView()`);
            return browser.elementById('internal-image').getAttribute('src');
        }, '/test.png');
        await (0, next_test_utils_1.check)(async () => {
            await browser.eval(`window.scrollTo(0, 0); document.getElementById("static-image").scrollIntoView()`);
            return browser.elementById('static-image').getAttribute('src');
        }, /test(.*)jpg/);
        await (0, next_test_utils_1.check)(async () => {
            await browser.eval(`window.scrollTo(0, 0); document.getElementById("external-image").scrollIntoView()`);
            return browser.elementById('external-image').getAttribute('src');
        }, 'https://image-optimization-test.vercel.app/test.jpg');
        await (0, next_test_utils_1.check)(async () => {
            await browser.eval(`window.scrollTo(0, 0); document.getElementById("eager-image").scrollIntoView()`);
            return browser.elementById('eager-image').getAttribute('src');
        }, '/test.webp');
        expect(await browser.elementById('internal-image').getAttribute('srcset')).toBeNull();
        expect(await browser.elementById('static-image').getAttribute('srcset')).toBeNull();
        expect(await browser.elementById('external-image').getAttribute('srcset')).toBeNull();
        expect(await browser.elementById('eager-image').getAttribute('srcset')).toBeNull();
    });
}
describe('Unoptimized Image Tests', () => {
    ;
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterAll(async () => {
            await (0, next_test_utils_1.killApp)(app);
        });
        runTests();
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await (0, next_test_utils_1.nextBuild)(appDir);
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        afterAll(async () => {
            await (0, next_test_utils_1.killApp)(app);
        });
        runTests();
    });
});
