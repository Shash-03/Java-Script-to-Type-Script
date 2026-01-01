"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const cheerio_1 = __importDefault(require("cheerio"));
const path_1 = __importDefault(require("path"));
async function matchLogs(browser, includes) {
    let found = false;
    const browserLogs = await browser.log();
    browserLogs.forEach((log) => {
        if (log.message.includes(includes)) {
            found = true;
        }
    });
    return found;
}
const appDir = path_1.default.join(__dirname, 'app');
describe('New Link Behavior', () => {
    let next;
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                pages: new e2e_utils_1.FileRef(path_1.default.join(appDir, 'pages')),
                'next.config.js': new e2e_utils_1.FileRef(path_1.default.join(appDir, 'next.config.js')),
            },
            dependencies: {},
        });
    });
    afterAll(() => next.destroy());
    it('should render link with <a>', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/');
        const $ = cheerio_1.default.load(html);
        const $a = $('a');
        expect($a.text()).toBe('About');
        expect($a.attr('href')).toBe('/about');
    });
    it('should navigate to /about', async () => {
        const browser = await (0, next_webdriver_1.default)(next.url, `/`);
        await browser.elementByCss('a').click().waitForElementByCss('#about-page');
        const text = await browser.elementByCss('h1').text();
        expect(text).toBe('About Page');
    });
    it('should handle onclick', async () => {
        const browser = await (0, next_webdriver_1.default)(next.url, `/onclick`);
        await browser.elementByCss('a').click().waitForElementByCss('h1');
        const text = await browser.elementByCss('h1').text();
        expect(text).toBe('Home Page');
        expect(await matchLogs(browser, 'link to home clicked')).toBe(true);
    });
    it('should handle preventdefault', async () => {
        const browser = await (0, next_webdriver_1.default)(next.url, `/onclick-prevent-default`);
        await browser.elementByCss('a').click();
        const text = await browser.elementByCss('h1').text();
        expect(text).toBe('Onclick prevent default');
        expect(await matchLogs(browser, 'link to home clicked but prevented')).toBe(true);
    });
    it('should render link with id', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/id-pass-through');
        const $ = cheerio_1.default.load(html);
        const $a = $('a');
        expect($a.attr('id')).toBe('home-link');
    });
    it('should render link with classname', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/classname-pass-through');
        const $ = cheerio_1.default.load(html);
        const $a = $('a');
        expect($a.attr('class')).toBe('home-link');
    });
    it('should render link with multiple children', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/multiple-children');
        const $ = cheerio_1.default.load(html);
        const $a = $('a');
        expect($a.text()).toBe('About Additional Children');
        expect($a.find('strong').text()).toBe('Additional Children');
    });
});
