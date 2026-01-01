"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const cheerio_1 = __importDefault(require("cheerio"));
const appDir = (0, path_1.join)(__dirname, '../');
const gip404Err = /`pages\/404` can not have getInitialProps\/getServerSideProps/;
let appPort;
let app;
describe('404 Page Support with _app', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        it('should build successfully', async () => {
            const { code, stderr, stdout } = await (0, next_test_utils_1.nextBuild)(appDir, [], {
                stderr: true,
                stdout: true,
            });
            expect(code).toBe(0);
            expect(stderr).not.toMatch(gip404Err);
            expect(stdout).not.toMatch(gip404Err);
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        it('should not output static 404 if _app has getInitialProps', async () => {
            const browser = await (0, next_webdriver_1.default)(appPort, '/404');
            const isAutoExported = await browser.eval('__NEXT_DATA__.autoExport');
            expect(isAutoExported).toBeFalsy();
        });
        it('specify to use the 404 page still in the routes-manifest', async () => {
            const manifest = await fs_extra_1.default.readJSON((0, path_1.join)(appDir, '.next/routes-manifest.json'));
            expect(manifest.pages404).toBe(true);
        });
        it('should still use 404 page', async () => {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/abc');
            expect(res.status).toBe(404);
            const $ = cheerio_1.default.load(await res.text());
            expect($('#404-title').text()).toBe('Hi There');
        });
    });
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        let stderr = '';
        let stdout = '';
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort, {
                onStderr(msg) {
                    stderr += msg;
                },
                onStdout(msg) {
                    stdout += msg;
                },
            });
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        it('should not show pages/404 GIP error if _app has GIP', async () => {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/abc');
            expect(res.status).toBe(404);
            const $ = cheerio_1.default.load(await res.text());
            expect($('#404-title').text()).toBe('Hi There');
            expect(stderr).not.toMatch(gip404Err);
            expect(stdout).not.toMatch(gip404Err);
        });
    });
});
