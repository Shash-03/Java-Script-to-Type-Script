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
const locales = ['en', 'fr', 'de', 'it'];
let appPort;
let app;
const runTests = () => {
    it('should localized [slug] routes render correctly', async () => {
        for (const locale of locales) {
            const browser = await (0, next_webdriver_1.default)(appPort, `${locale === 'en' ? '' : `/${locale}`}/my-custom-path-1`);
            expect(JSON.parse(await browser.elementByCss('#props').text())).toEqual({
                locale,
                params: {
                    slug: 'my-custom-path-1',
                },
                title: 'my-custom-path-1',
            });
        }
    });
    it('handle custom http status maintaining locale props in custom _error page', async () => {
        for (const locale of locales) {
            const browser = await (0, next_webdriver_1.default)(appPort, `${locale === 'en' ? '' : `/${locale}`}/my-custom-gone-path`);
            expect(JSON.parse(await browser.elementByCss('#error-props').text())).toEqual(expect.objectContaining({
                locale,
                statusCode: 410,
            }));
        }
    });
    it('handle default http status maintaining locale props in custom _error page', async () => {
        for (const locale of locales) {
            const browser = await (0, next_webdriver_1.default)(appPort, `${locale === 'en' ? '' : `/${locale}`}/my-custom-gone-path/other-path`);
            expect(JSON.parse(await browser.elementByCss('#error-props').text())).toEqual(expect.objectContaining({
                locale,
                statusCode: 404,
            }));
        }
    });
    it('should work also on client side routing', async () => {
        for (const locale of locales) {
            const browser = await (0, next_webdriver_1.default)(appPort, `${locale === 'en' ? '' : `/${locale}`}/my-custom-path-1`);
            expect(JSON.parse(await browser.elementByCss('#props').text())).toEqual(expect.objectContaining({
                locale,
                params: { slug: 'my-custom-path-1' },
                title: 'my-custom-path-1',
            }));
            await browser.eval('window.next.router.push("/my-custom-path-2")');
            expect(JSON.parse(await browser.elementByCss('#props').text())).toEqual(expect.objectContaining({
                locale,
                params: { slug: 'my-custom-path-2' },
                title: 'my-custom-path-2',
            }));
            await browser.eval('window.next.router.push("/my-custom-gone-path")');
            expect(JSON.parse(await browser.elementByCss('#error-props').text())).toEqual(expect.objectContaining({
                locale,
            }));
        }
    });
};
describe('Custom routes i18n custom error', () => {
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
