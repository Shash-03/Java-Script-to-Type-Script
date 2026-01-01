"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const next_test_utils_1 = require("next-test-utils");
const appDir = path_1.default.join(__dirname, '..');
let app;
let appPort;
const runTests = () => {
    it('hydrates correctly for normal page', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/');
        expect(await browser.eval('window.didHydrate')).toBe(true);
    });
    it('hydrates correctly for //', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '//');
        expect(await browser.eval('window.didHydrate')).toBe(true);
    });
    it('should be able to navigate after loading //', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '//');
        await browser.eval('window.beforeNav = true');
        await browser.eval('window.next.router.push("/details")');
        await (0, next_test_utils_1.check)(() => browser.eval('document.documentElement.innerHTML'), /details/);
        expect(await browser.eval('window.beforeNav')).toBe(true);
    });
};
describe('Hydration', () => {
    ;
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        beforeAll(async () => {
            await fs_extra_1.default.remove(path_1.default.join(appDir, '.next'));
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        runTests();
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await fs_extra_1.default.remove(path_1.default.join(appDir, '.next'));
            await (0, next_test_utils_1.nextBuild)(appDir);
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        runTests();
    });
});
