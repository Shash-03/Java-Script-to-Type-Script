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
const runTests = () => {
    it('should correctly load image src from import', async () => {
        expect.assertions(3);
        const browser = await (0, next_webdriver_1.default)(appPort, '/prefix/');
        const img = await browser.elementById('import-img');
        const src = await img.getAttribute('src');
        expect(src).toMatch(/\/prefix\/_next\/image\/\?url=%2Fprefix%2F_next%2Fstatic%2Fmedia%2Ftest\.(.*)\.jpg&w=828&q=75/);
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, src);
        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('image/jpeg');
    });
    it('should correctly load image src from string', async () => {
        expect.assertions(3);
        const browser = await (0, next_webdriver_1.default)(appPort, '/prefix/');
        const img = await browser.elementById('string-img');
        const src = await img.getAttribute('src');
        expect(src).toBe('/prefix/_next/image/?url=%2Fprefix%2Ftest.jpg&w=640&q=75');
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, src);
        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('image/jpeg');
    });
};
describe('Image Component basePath + trailingSlash Tests', () => {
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
