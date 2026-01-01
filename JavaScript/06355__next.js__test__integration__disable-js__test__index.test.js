"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const cheerio_1 = __importDefault(require("cheerio"));
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '../');
let appPort;
let app;
const context = {};
describe('disabled runtime JS', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            await (0, next_test_utils_1.nextBuild)(appDir);
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
            context.appPort = appPort;
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        it('should render the page', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            expect(html).toMatch(/Hello World/);
        });
        it('should not have __NEXT_DATA__ script', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            const $ = cheerio_1.default.load(html);
            expect($('script#__NEXT_DATA__').length).toBe(0);
        });
        it('should not have scripts', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            const $ = cheerio_1.default.load(html);
            expect($('script[src]').length).toBe(0);
        });
        it('should not have preload links', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            const $ = cheerio_1.default.load(html);
            expect($('link[rel=preload]').length).toBe(0);
        });
    });
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        let appPort;
        let app;
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)((0, path_1.join)(__dirname, '../'), appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        // eslint-disable-next-line jest/no-identical-title
        it('should render the page', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            expect(html).toMatch(/Hello World/);
        });
        // eslint-disable-next-line jest/no-identical-title
        it('should not have __NEXT_DATA__ script', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            const $ = cheerio_1.default.load(html);
            expect($('script#__NEXT_DATA__').length).toBe(1);
        });
        it('should have a script for each preload link', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            const $ = cheerio_1.default.load(html);
            const preloadLinks = $('link[rel=preload]');
            preloadLinks.each((idx, element) => {
                const url = $(element).attr('href');
                expect($(`script[src="${url}"]`).length).toBe(1);
            });
        });
    });
});
