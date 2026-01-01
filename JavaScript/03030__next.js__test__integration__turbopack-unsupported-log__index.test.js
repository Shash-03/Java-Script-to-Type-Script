"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const next_test_utils_1 = require("next-test-utils");
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = require("path");
describe('turbopack unsupported features log', () => {
    if (process.env.IS_TURBOPACK_TEST) {
        const appDir = (0, path_1.join)(__dirname, 'app');
        it('should not warn by default', async () => {
            let output = '';
            const appPort = await (0, next_test_utils_1.findPort)();
            const app = await (0, next_test_utils_1.launchApp)(appDir, appPort, {
                onStdout(msg) {
                    output += msg;
                },
                onStderr(msg) {
                    output += msg;
                },
            });
            try {
                expect(await (0, next_test_utils_1.renderViaHTTP)(appPort, '/')).toContain('hello world');
                expect(output).toContain('(Turbopack)');
                expect(output).not.toContain('You are using configuration and/or tools that are not yet');
            }
            finally {
                await (0, next_test_utils_1.killApp)(app).catch(() => { });
            }
        });
        const nextConfigPath = (0, path_1.join)(appDir, 'next.config.js');
        it('should not warn with empty next.config.js', async () => {
            let output = '';
            await fs_extra_1.default.writeFile(nextConfigPath, `module.exports = {}`);
            const appPort = await (0, next_test_utils_1.findPort)();
            const app = await (0, next_test_utils_1.launchApp)(appDir, appPort, {
                onStdout(msg) {
                    output += msg;
                },
                onStderr(msg) {
                    output += msg;
                },
            });
            try {
                expect(output).toContain('(Turbopack)');
                expect(output).not.toContain('You are using configuration and/or tools that are not yet');
                expect(await (0, next_test_utils_1.renderViaHTTP)(appPort, '/')).toContain('hello world');
            }
            finally {
                await (0, next_test_utils_1.killApp)(app).catch(() => { });
                await fs_extra_1.default.remove(nextConfigPath);
            }
        });
        it('should warn with next.config.js with unsupported field', async () => {
            let output = '';
            await fs_extra_1.default.writeFile(nextConfigPath, `module.exports = {
          experimental: {
            urlImports: true
          }
        }`);
            const appPort = await (0, next_test_utils_1.findPort)();
            const app = await (0, next_test_utils_1.launchApp)(appDir, appPort, {
                onStdout(msg) {
                    output += msg;
                },
                onStderr(msg) {
                    output += msg;
                },
            });
            try {
                await (0, next_test_utils_1.check)(() => {
                    expect(output).toContain('(Turbopack)');
                    expect(output).toContain('You are using configuration and/or tools that are not yet');
                    return 'success';
                }, /success/);
            }
            finally {
                await (0, next_test_utils_1.killApp)(app).catch(() => { });
                await fs_extra_1.default.remove(nextConfigPath);
            }
        });
    }
    else {
        it.skip('turbopack only', () => { });
    }
});
