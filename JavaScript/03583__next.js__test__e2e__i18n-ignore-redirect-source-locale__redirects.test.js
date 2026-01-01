"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const path_1 = require("path");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const locales = ['', '/en', '/sv', '/nl'];
describe('i18n-ignore-redirect-source-locale', () => {
    let next;
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                pages: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'app/pages')),
            },
            dependencies: {},
            nextConfig: {
                i18n: {
                    locales: ['en', 'sv', 'nl'],
                    defaultLocale: 'en',
                },
                async redirects() {
                    return [
                        {
                            source: '/:locale/to-sv',
                            destination: '/sv/newpage',
                            permanent: false,
                            locale: false,
                        },
                        {
                            source: '/:locale/to-en',
                            destination: '/en/newpage',
                            permanent: false,
                            locale: false,
                        },
                        {
                            source: '/:locale/to-slash',
                            destination: '/newpage',
                            permanent: false,
                            locale: false,
                        },
                        {
                            source: '/:locale/to-same',
                            destination: '/:locale/newpage',
                            permanent: false,
                            locale: false,
                        },
                    ];
                },
            },
        });
    });
    afterAll(() => next.destroy());
    test.each(locales)('get redirected to the new page, from: %s to: sv', async (locale) => {
        const browser = await (0, next_webdriver_1.default)(next.url, `${locale}/to-sv`);
        await (0, next_test_utils_1.check)(() => browser.elementById('current-locale').text(), 'sv');
    });
    test.each(locales)('get redirected to the new page, from: %s to: en', async (locale) => {
        const browser = await (0, next_webdriver_1.default)(next.url, `${locale}/to-en`);
        await (0, next_test_utils_1.check)(() => browser.elementById('current-locale').text(), 'en');
    });
    test.each(locales)('get redirected to the new page, from: %s to: /', async (locale) => {
        const browser = await (0, next_webdriver_1.default)(next.url, `${locale}/to-slash`);
        await (0, next_test_utils_1.check)(() => browser.elementById('current-locale').text(), 'en');
    });
    test.each(locales)('get redirected to the new page, from and to: %s', async (locale) => {
        const browser = await (0, next_webdriver_1.default)(next.url, `${locale}/to-same`);
        await (0, next_test_utils_1.check)(() => browser.elementById('current-locale').text(), locale === '' ? 'en' : locale.slice(1));
    });
});
