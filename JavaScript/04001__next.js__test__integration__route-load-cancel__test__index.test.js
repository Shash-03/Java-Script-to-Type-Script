"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
let app;
let appPort;
let server;
const appDir = (0, path_1.join)(__dirname, '../');
function runTests() {
    it('should cancel slow page loads on re-navigation', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/');
        await (0, next_test_utils_1.waitFor)(5000);
        await browser.elementByCss('#link-1').click();
        await (0, next_test_utils_1.waitFor)(1000);
        await browser.elementByCss('#link-2').click();
        await (0, next_test_utils_1.waitFor)(1000);
        const text = await browser.elementByCss('#page-text').text();
        expect(text).toMatch(/2/);
        expect(await browser.eval('window.routeCancelled')).toBe('yes');
    });
}
describe('next/dynamic', () => {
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
            await (0, next_test_utils_1.runNextCommand)(['build', appDir]);
            app = (0, next_test_utils_1.nextServer)({
                dir: appDir,
                dev: false,
                quiet: true,
            });
            server = await (0, next_test_utils_1.startApp)(app);
            appPort = server.address().port;
        });
        afterAll(() => (0, next_test_utils_1.stopApp)(server));
        runTests();
    });
});
