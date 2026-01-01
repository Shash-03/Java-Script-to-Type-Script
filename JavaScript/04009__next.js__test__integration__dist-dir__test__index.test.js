"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = require("path");
const constants_1 = require("next/constants");
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '../');
const nextConfig = (0, path_1.join)(appDir, 'next.config.js');
let appPort;
let app;
describe('distDir', () => {
    describe('With basic usage', () => {
        ;
        (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
            beforeAll(async () => {
                await fs_extra_1.default.remove((0, path_1.join)(appDir, '.next'));
                await fs_extra_1.default.remove((0, path_1.join)(appDir, 'dist'));
                await (0, next_test_utils_1.nextBuild)(appDir, []);
                appPort = await (0, next_test_utils_1.findPort)();
                app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
            });
            afterAll(() => (0, next_test_utils_1.killApp)(app));
            it('should render the page', async () => {
                const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
                expect(html).toMatch(/Hello World/);
            });
            it('should build the app within the given `dist` directory', async () => {
                expect(fs_extra_1.default.existsSync((0, path_1.join)(__dirname, `/../dist/${constants_1.BUILD_ID_FILE}`))).toBeTruthy();
            });
            it('should not build the app within the default `.next` directory', async () => {
                expect(fs_extra_1.default.existsSync((0, path_1.join)(__dirname, `/../${(0, next_test_utils_1.getDistDir)()}`))).toBeFalsy();
            });
        });
    });
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        beforeAll(async () => {
            await fs_extra_1.default.remove((0, path_1.join)(appDir, (0, next_test_utils_1.getDistDir)()));
            await fs_extra_1.default.remove((0, path_1.join)(appDir, 'dist'));
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        it('should render the page', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            expect(html).toMatch(/Hello World/);
        });
        it('should build the app within the given `dist` directory', async () => {
            // In isolated dev build, the distDir for development is `distDir/dev`
            expect(fs_extra_1.default.existsSync((0, path_1.join)(__dirname, `/../dist/dev/${constants_1.BUILD_MANIFEST}`))).toBeTruthy();
        });
        it('should not build the app within the default `.next` directory', async () => {
            expect(fs_extra_1.default.existsSync((0, path_1.join)(__dirname, `/../${(0, next_test_utils_1.getDistDir)()}`))).toBeFalsy();
        });
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        it('should throw error with invalid distDir', async () => {
            const origNextConfig = await fs_extra_1.default.readFile(nextConfig, 'utf8');
            await fs_extra_1.default.writeFile(nextConfig, `module.exports = { distDir: '' }`);
            const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, [], {
                stderr: true,
            });
            await fs_extra_1.default.writeFile(nextConfig, origNextConfig);
            expect(stderr).toContain('Invalid distDir provided, distDir can not be an empty string. Please remove this config or set it to undefined');
        });
        it('should handle undefined distDir', async () => {
            const origNextConfig = await fs_extra_1.default.readFile(nextConfig, 'utf8');
            await fs_extra_1.default.writeFile(nextConfig, `module.exports = { distDir: undefined }`);
            const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, [], {
                stderr: true,
            });
            await fs_extra_1.default.writeFile(nextConfig, origNextConfig);
            expect(stderr).toBeEmpty();
        });
    });
});
