"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '../');
let app;
let appPort;
const runTests = () => {
    it('should not shallowly navigate back in history when current page was not shallow', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/first');
        const props = JSON.parse(await browser.elementByCss('#props').text());
        expect(props.params).toEqual({ slug: 'first' });
        await browser.elementByCss('#add-query-shallow').click();
        await (0, next_test_utils_1.waitFor)(1000);
        const props2 = JSON.parse(await browser.elementByCss('#props').text());
        expect(props2).toEqual(props);
        await browser.elementByCss('#remove-query-shallow').click();
        await (0, next_test_utils_1.waitFor)(1000);
        const props3 = JSON.parse(await browser.elementByCss('#props').text());
        expect(props3).toEqual(props);
        await browser.elementByCss('#to-another').click();
        await (0, next_test_utils_1.waitFor)(1000);
        await (0, next_test_utils_1.check)(() => browser.elementByCss('#props').text(), /another/);
        const props4 = JSON.parse(await browser.elementByCss('#props').text());
        expect(props4.params).toEqual({ slug: 'another' });
        expect(props4.random).not.toBe(props.random);
        await browser.back();
        await (0, next_test_utils_1.waitFor)(1000);
        const props5 = JSON.parse(await browser.elementByCss('#props').text());
        expect(props5.params).toEqual({ slug: 'first' });
        expect(props5.random).not.toBe(props4.random);
    });
    it('should not shallowly navigate forwards in history when current page was not shallow', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/first');
        const props = JSON.parse(await browser.elementByCss('#props').text());
        expect(props.params).toEqual({ slug: 'first' });
        await browser.elementByCss('#add-query-shallow').click();
        await (0, next_test_utils_1.waitFor)(1000);
        const props2 = JSON.parse(await browser.elementByCss('#props').text());
        expect(props2).toEqual(props);
        await browser.elementByCss('#to-another').click();
        await (0, next_test_utils_1.waitFor)(1000);
        const props3 = JSON.parse(await browser.elementByCss('#props').text());
        expect(props3.params).toEqual({ slug: 'another' });
        expect(props3.random).not.toBe(props2.random);
        await browser.back();
        await (0, next_test_utils_1.waitFor)(1000);
        const props4 = JSON.parse(await browser.elementByCss('#props').text());
        expect(props4.params).toEqual({ slug: 'first' });
        expect(props4.random).not.toBe(props3.random);
        await browser.forward();
        await (0, next_test_utils_1.waitFor)(1000);
        const props5 = JSON.parse(await browser.elementByCss('#props').text());
        expect(props5.params).toEqual({ slug: 'another' });
        expect(props5.random).not.toBe(props4.random);
    });
};
describe('Client Shallow Routing', () => {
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
