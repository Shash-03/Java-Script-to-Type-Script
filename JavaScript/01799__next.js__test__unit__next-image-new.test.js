"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-env jest */
const react_1 = __importDefault(require("react"));
const server_1 = __importDefault(require("react-dom/server"));
const image_1 = __importDefault(require("next/image"));
const cheerio_1 = __importDefault(require("cheerio"));
describe('Image rendering', () => {
    it('should render Image on its own', async () => {
        const element = react_1.default.createElement(image_1.default, {
            alt: 'a nice image',
            id: 'unit-image',
            src: '/test.png',
            width: 100,
            height: 100,
            loading: 'eager',
        });
        const html = server_1.default.renderToString(element);
        const $ = cheerio_1.default.load(html);
        const img = $('#unit-image');
        // order matters here
        expect(img.attr()).toStrictEqual({
            alt: 'a nice image',
            id: 'unit-image',
            loading: 'eager',
            width: '100',
            height: '100',
            decoding: 'async',
            'data-nimg': '1',
            style: 'color:transparent',
            srcset: '/_next/image?url=%2Ftest.png&w=128&q=75 1x, /_next/image?url=%2Ftest.png&w=256&q=75 2x',
            src: '/_next/image?url=%2Ftest.png&w=256&q=75',
        });
    });
    it('should only render noscript element when lazy loading', async () => {
        const element = react_1.default.createElement(image_1.default, {
            alt: 'test',
            src: '/test.png',
            width: 100,
            height: 100,
            loading: 'eager',
        });
        const element2 = react_1.default.createElement(image_1.default, {
            alt: 'test',
            src: '/test.png',
            width: 100,
            height: 100,
            priority: true,
        });
        const elementLazy = react_1.default.createElement(image_1.default, {
            alt: 'test',
            src: '/test.png',
            width: 100,
            height: 100,
        });
        const $ = cheerio_1.default.load(server_1.default.renderToString(element));
        const $2 = cheerio_1.default.load(server_1.default.renderToString(element2));
        const $lazy = cheerio_1.default.load(server_1.default.renderToString(elementLazy));
        expect($('noscript').length).toBe(0);
        expect($2('noscript').length).toBe(0);
        expect($lazy('noscript').length).toBe(0);
    });
    it('should not render noscript', async () => {
        const element1 = react_1.default.createElement(image_1.default, {
            alt: 'test',
            src: '/test.png',
            width: 100,
            height: 100,
            loading: 'eager',
            placeholder: 'blur',
            blurDataURL: 'data:image/png;base64',
        });
        const element2 = react_1.default.createElement(image_1.default, {
            alt: 'test',
            src: '/test.png',
            width: 100,
            height: 100,
            placeholder: 'blur',
            blurDataURL: 'data:image/png;base64',
            loading: 'eager',
        });
        const element3 = react_1.default.createElement(image_1.default, {
            alt: 'test',
            src: '/test.png',
            width: 100,
            height: 100,
            placeholder: 'blur',
            blurDataURL: 'data:image/png;base64',
            priority: true,
        });
        const $1 = cheerio_1.default.load(server_1.default.renderToString(element1));
        const $2 = cheerio_1.default.load(server_1.default.renderToString(element2));
        const $3 = cheerio_1.default.load(server_1.default.renderToString(element3));
        expect($1('noscript').length).toBe(0);
        expect($2('noscript').length).toBe(0);
        expect($3('noscript').length).toBe(0);
    });
});
