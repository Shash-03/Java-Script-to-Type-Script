"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
let appDir = (0, path_1.join)(__dirname, '..');
let buildId;
let appPort;
let app;
const runTests = () => {
    it('should rewrite and render page correctly', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/docs/hello');
        expect(html).toMatch(/hello world/);
    });
    it('should rewrite to /_next/static correctly', async () => {
        const bundlePath = await (0, path_1.join)('/docs/_next/static/', buildId, '_buildManifest.js');
        const data = await (0, next_test_utils_1.renderViaHTTP)(appPort, bundlePath);
        expect(data).toContain('/hello');
    });
    it('should rewrite to public/static correctly', async () => {
        const data = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/docs/static/data.json');
        expect(data).toContain('some data...');
    });
    it('should rewrite to public file correctly', async () => {
        const data = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/docs/another.txt');
        expect(data).toContain('some text');
    });
};
describe('Custom routes', () => {
    ;
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
            buildId = 'development';
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        runTests();
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await (0, next_test_utils_1.nextBuild)(appDir);
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
            buildId = await fs_extra_1.default.readFile((0, path_1.join)(appDir, '.next/BUILD_ID'), 'utf8');
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        runTests();
    });
});
