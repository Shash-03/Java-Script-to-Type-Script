"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '..');
const nextConfig = (0, path_1.join)(appDir, 'next.config.js');
let appPort;
let app;
let output;
const handleOutput = (msg) => {
    output += msg;
};
describe('TypeScript Image Component', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        it('should fail to build invalid usage of the Image component', async () => {
            const { stderr, code } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            expect(stderr).toMatch(/Failed to compile/);
            expect(stderr).toMatch(/is not assignable to type/);
            expect(code).toBe(1);
            const envTypes = await fs_extra_1.default.readFile((0, path_1.join)(appDir, 'next-env.d.ts'), 'utf8');
            expect(envTypes).toContain('image-types/global');
        });
        it('should remove global image types when disabled', async () => {
            const content = await fs_extra_1.default.readFile(nextConfig, 'utf8');
            await fs_extra_1.default.writeFile(nextConfig, content.replace('// disableStaticImages', 'disableStaticImages'));
            const { code, stderr } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            expect(stderr).toMatch(/Failed to compile/);
            expect(stderr).toMatch(/is not assignable to type/);
            expect(code).toBe(1);
            await fs_extra_1.default.writeFile(nextConfig, content);
            const envTypes = await fs_extra_1.default.readFile((0, path_1.join)(appDir, 'next-env.d.ts'), 'utf8');
            expect(envTypes).not.toContain('image-types/global');
        });
    });
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        beforeAll(async () => {
            output = '';
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort, {
                onStdout: handleOutput,
                onStderr: handleOutput,
            });
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        it('should have image types when enabled', async () => {
            const envTypes = await fs_extra_1.default.readFile((0, path_1.join)(appDir, 'next-env.d.ts'), 'utf8');
            expect(envTypes).toContain('image-types/global');
        });
        it('should render the valid Image usage and not print error', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/valid', {});
            expect(html).toMatch(/This is valid usage of the Image component/);
            expect(output).not.toMatch(/Error: Image/);
        });
        it('should print error when invalid Image usage', async () => {
            await (0, next_test_utils_1.renderViaHTTP)(appPort, '/invalid', {});
            expect(output).toMatch(/Error: Image/);
        });
    });
    it('should remove global image types when disabled (dev)', async () => {
        const content = await fs_extra_1.default.readFile(nextConfig, 'utf8');
        await fs_extra_1.default.writeFile(nextConfig, content.replace('// disableStaticImages', 'disableStaticImages'));
        const app = await (0, next_test_utils_1.launchApp)(appDir, await (0, next_test_utils_1.findPort)());
        await (0, next_test_utils_1.killApp)(app);
        await fs_extra_1.default.writeFile(nextConfig, content);
        const envTypes = await fs_extra_1.default.readFile((0, path_1.join)(appDir, 'next-env.d.ts'), 'utf8');
        expect(envTypes).not.toContain('image-types/global');
    });
});
