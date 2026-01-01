"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const next_test_utils_1 = require("next-test-utils");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const path_1 = require("path");
const appDir = (0, path_1.join)(__dirname, '../');
let appPort;
let app;
function runTests(url) {
    it('should work with loaderFile config, leaving default image optimization enabled', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, url);
        expect(await browser.elementById('img1').getAttribute('src')).toBe('/_next/image/?url=/logo.png&w=828&q=50');
        expect(await browser.elementById('img1').getAttribute('srcset')).toBe('/_next/image/?url=/logo.png&w=640&q=50 1x, /_next/image/?url=/logo.png&w=828&q=50 2x');
        // make sure the image was indeed successfully loaded from /_next/image
        expect(await browser.eval(`document.getElementById('img1').complete && document.getElementById('img1').naturalWidth !== 0`)).toBe(true);
    });
    it('should work with loader prop', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, url);
        expect(await browser.elementById('img2').getAttribute('src')).toBe('/logo.png?wid=640&qual=35');
        expect(await browser.elementById('img2').getAttribute('srcset')).toBe('/logo.png?wid=256&qual=35 1x, /logo.png?wid=640&qual=35 2x');
    });
}
describe('Image Loader Config', () => {
    describe('development mode - component', () => {
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterAll(async () => {
            await (0, next_test_utils_1.killApp)(app);
        });
        runTests('/');
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode - component', () => {
        beforeAll(async () => {
            await (0, next_test_utils_1.nextBuild)(appDir);
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        afterAll(async () => {
            await (0, next_test_utils_1.killApp)(app);
        });
        runTests('/');
    });
    describe('development mode - getImageProps', () => {
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterAll(async () => {
            await (0, next_test_utils_1.killApp)(app);
        });
        runTests('/get-img-props');
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode - getImageProps', () => {
        beforeAll(async () => {
            await (0, next_test_utils_1.nextBuild)(appDir);
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        afterAll(async () => {
            await (0, next_test_utils_1.killApp)(app);
        });
        runTests('/get-img-props');
    });
});
