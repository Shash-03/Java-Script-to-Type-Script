"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cheerio_1 = __importDefault(require("cheerio"));
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const path_1 = require("path");
const mockedGoogleFontResponses = require.resolve('./google-font-mocked-responses.js');
describe('next/font/google without-preloaded-fonts without _app', () => {
    let next;
    if (global.isNextDeploy) {
        it('should skip next deploy for now', () => { });
        return;
    }
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                'pages/no-preload.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'without-preloaded-fonts/pages/no-preload.js')),
                'pages/without-fonts.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'without-preloaded-fonts/pages/without-fonts.js')),
            },
            env: {
                NEXT_FONT_GOOGLE_MOCKED_RESPONSES: mockedGoogleFontResponses,
            },
        });
    });
    afterAll(() => next.destroy());
    test('without preload', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/no-preload');
        const $ = cheerio_1.default.load(html);
        // Preconnect
        expect($('link[rel="preconnect"]').length).toBe(1);
        expect($('link[rel="preconnect"]').get(0).attribs).toEqual({
            crossorigin: 'anonymous',
            href: '/',
            rel: 'preconnect',
            'data-next-font': 'size-adjust',
        });
        // Preload
        expect($('link[as="font"]').length).toBe(0);
    });
    test('without fonts', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/without-fonts');
        const $ = cheerio_1.default.load(html);
        expect($('link[rel="preconnect"]').length).toBe(0);
        expect($('link[as="font"]').length).toBe(0);
    });
});
describe('next/font/google no preloads with _app', () => {
    let next;
    if (global.isNextDeploy) {
        it('should skip next deploy for now', () => { });
        return;
    }
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                'pages/_app.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'without-preloaded-fonts/pages/_app.js')),
                'pages/no-preload.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'without-preloaded-fonts/pages/no-preload.js')),
                'pages/without-fonts.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'without-preloaded-fonts/pages/without-fonts.js')),
            },
            env: {
                NEXT_FONT_GOOGLE_MOCKED_RESPONSES: mockedGoogleFontResponses,
            },
        });
    });
    afterAll(() => next.destroy());
    test('without preload', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/no-preload');
        const $ = cheerio_1.default.load(html);
        // Preconnect
        expect($('link[rel="preconnect"]').length).toBe(1);
        expect($('link[rel="preconnect"]').get(0).attribs).toEqual({
            crossorigin: 'anonymous',
            href: '/',
            rel: 'preconnect',
            'data-next-font': 'size-adjust',
        });
        // Preload
        expect($('link[as="font"]').length).toBe(0);
    });
    test('without fonts', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/without-fonts');
        const $ = cheerio_1.default.load(html);
        // Preconnect
        expect($('link[rel="preconnect"]').length).toBe(1);
        expect($('link[rel="preconnect"]').get(0).attribs).toEqual({
            crossorigin: 'anonymous',
            href: '/',
            rel: 'preconnect',
            'data-next-font': 'size-adjust',
        });
        // Preload
        expect($('link[as="font"]').length).toBe(0);
    });
});
