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
const respectsSideEffects = async () => {
    const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/');
    const html = await res.text();
    const $ = cheerio_1.default.load(html);
    const expectSideEffectsOrder = ['_document', '_app', 'page'];
    const sideEffectCalls = $('.side-effect-calls');
    Array.from(sideEffectCalls).forEach((sideEffectCall, index) => {
        expect($(sideEffectCall).text()).toEqual(expectSideEffectsOrder[index]);
    });
};
const respectsChunkAttachmentOrder = async () => {
    const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/');
    const html = await res.text();
    const $ = cheerio_1.default.load(html);
    const requiredByRegex = /^\/_next\/static\/chunks\/(requiredBy\w*).*\.js/;
    const chunks = Array.from($('head').contents())
        .filter((child) => child.type === 'script' &&
        child.name === 'script' &&
        child.attribs.src.match(requiredByRegex))
        .map((child) => child.attribs.src.match(requiredByRegex)[1]);
    const requiredByAppIndex = chunks.indexOf('requiredByApp');
    const requiredByPageIndex = chunks.indexOf('requiredByPage');
    expect(requiredByAppIndex).toBeLessThan(requiredByPageIndex);
};
describe('Root components import order', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await (0, next_test_utils_1.nextBuild)(appDir);
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        (process.env.IS_TURBOPACK_TEST ? describe.skip : describe)('Skipped in Turbopack', () => {
            it('_app chunks should be attached to de dom before page chunks', respectsChunkAttachmentOrder);
        });
        it('root components should be imported in this order _document > _app > page in order to respect side effects', respectsSideEffects);
    });
});
(process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
    beforeAll(async () => {
        appPort = await (0, next_test_utils_1.findPort)();
        app = await (0, next_test_utils_1.launchApp)((0, path_1.join)(__dirname, '../'), appPort);
    });
    afterAll(() => (0, next_test_utils_1.killApp)(app));
    it('root components should be imported in this order _document > _app > page in order to respect side effects', respectsSideEffects);
    (process.env.IS_TURBOPACK_TEST ? describe.skip : describe)('Skipped in Turbopack', () => {
        it('_app chunks should be attached to de dom before page chunks', respectsChunkAttachmentOrder);
    });
});
