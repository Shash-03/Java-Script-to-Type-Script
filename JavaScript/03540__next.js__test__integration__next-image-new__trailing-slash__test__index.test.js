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
describe('Image Component Trailing Slash Tests', () => {
    ;
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        it('should include trailing slash when trailingSlash is set on config file during next dev', async () => {
            expect.assertions(1);
            let browser;
            try {
                browser = await (0, next_webdriver_1.default)(appPort, '/');
                const id = 'test1';
                const srcImage = await browser.eval(`document.getElementById('${id}').src`);
                expect(srcImage).toMatch(/\/_next\/image\/\?url=%2F_next%2Fstatic%2Fmedia%2Ftest(.+).jpg&w=828&q=75/);
            }
            finally {
                if (browser) {
                    await browser.close();
                }
            }
        });
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await (0, next_test_utils_1.nextBuild)(appDir);
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        it('should include trailing slash when trailingSlash is set on config file during next start', async () => {
            let browser;
            try {
                browser = await (0, next_webdriver_1.default)(appPort, '/');
                const id = 'test1';
                await (0, next_test_utils_1.check)(async () => {
                    const srcImage = await browser.eval(`document.getElementById('${id}').src`);
                    expect(srcImage).toMatch(/\/_next\/image\/\?url=%2F_next%2Fstatic%2Fmedia%2Ftest(.+).jpg&w=828&q=75/);
                    return 'success';
                }, 'success');
            }
            finally {
                if (browser) {
                    await browser.close();
                }
            }
        });
    });
});
