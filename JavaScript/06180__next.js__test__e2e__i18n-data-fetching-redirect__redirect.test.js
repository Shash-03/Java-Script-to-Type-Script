"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
describe('i18n-data-fetching-redirect', () => {
    let next;
    // TODO: investigate tests failures on deploy
    if (global.isNextDeploy) {
        it('should skip temporarily', () => { });
        return;
    }
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                pages: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'app/pages')),
                'next.config.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'app/next.config.js')),
            },
            dependencies: {},
        });
    });
    afterAll(() => next.destroy());
    describe('Redirect to another locale', () => {
        test.each `
      path                       | fromLocale | toLocale
      ${'gssp-redirect'}         | ${'en'}    | ${'sv'}
      ${'gssp-redirect'}         | ${'sv'}    | ${'en'}
      ${'gsp-blocking-redirect'} | ${'en'}    | ${'sv'}
      ${'gsp-blocking-redirect'} | ${'sv'}    | ${'en'}
      ${'gsp-fallback-redirect'} | ${'en'}    | ${'sv'}
      ${'gsp-fallback-redirect'} | ${'sv'}    | ${'en'}
    `('$path $fromLocale -> $toLocale', async ({ path, fromLocale, toLocale }) => {
            const browser = await (0, next_webdriver_1.default)(next.url, `/${fromLocale}/${path}/${toLocale}`);
            await (0, next_test_utils_1.check)(() => browser.eval('window.location.pathname'), `/${toLocale}/home`);
            expect(await browser.elementByCss('#router-locale').text()).toBe(toLocale);
            expect(await browser.elementByCss('#router-pathname').text()).toBe('/home');
            expect(await browser.elementByCss('#router-as-path').text()).toBe('/home');
        });
        test.each `
      path                       | fromLocale | toLocale
      ${'gssp-redirect'}         | ${'en'}    | ${'sv'}
      ${'gssp-redirect'}         | ${'sv'}    | ${'en'}
      ${'gsp-blocking-redirect'} | ${'en'}    | ${'sv'}
      ${'gsp-blocking-redirect'} | ${'sv'}    | ${'en'}
      ${'gsp-fallback-redirect'} | ${'en'}    | ${'sv'}
      ${'gsp-fallback-redirect'} | ${'sv'}    | ${'en'}
    `('next/link $path $fromLocale -> $toLocale', async ({ path, fromLocale, toLocale }) => {
            const browser = await (0, next_webdriver_1.default)(next.url, `/${fromLocale}`);
            await browser.eval('window.beforeNav = 1');
            await browser.elementByCss(`#to-${path}-${toLocale}`).click();
            await (0, next_test_utils_1.check)(() => browser.eval('window.location.pathname'), `/${toLocale}/home`);
            expect(await browser.eval('window.beforeNav')).toBe(1);
            expect(await browser.elementByCss('#router-locale').text()).toBe(toLocale);
            expect(await browser.elementByCss('#router-pathname').text()).toBe('/home');
            expect(await browser.elementByCss('#router-as-path').text()).toBe('/home');
        });
    });
});
