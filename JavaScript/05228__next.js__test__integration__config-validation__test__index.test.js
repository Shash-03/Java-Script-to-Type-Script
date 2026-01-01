"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const next_test_utils_1 = require("next-test-utils");
const fs_extra_1 = __importDefault(require("fs-extra"));
const nextConfigPath = path_1.default.join(__dirname, '../next.config.js');
describe('next.config.js validation', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        it.each([
            {
                name: 'invalid config types',
                configContent: `
        module.exports = {
          rewrites: true,
          images: {
            loader: 'something'
          }
        }
      `,
                outputs: [
                    `received 'something' at "images.loader"`,
                    'Expected function, received boolean at "rewrites"',
                ],
            },
            {
                name: 'unexpected config fields',
                configContent: `
        module.exports = {
          nonExistent: true,
          experimental: {
            anotherNonExistent: true
          }
        }
      `,
                outputs: [
                    `Unrecognized key(s) in object: 'nonExistent'`,
                    `Unrecognized key(s) in object: 'anotherNonExistent' at "experimental"`,
                ],
            },
            {
                name: 'invalid config array lengths',
                configContent: `
        module.exports = {
          pageExtensions: []
        }
      `,
                outputs: [
                    'Array must contain at least 1 element(s) at "pageExtensions"',
                ],
            },
        ])('it should validate correctly for $name', async ({ outputs, configContent }) => {
            await fs_extra_1.default.writeFile(nextConfigPath, configContent);
            const result = await (0, next_test_utils_1.nextBuild)(path_1.default.join(__dirname, '../'), undefined, {
                stderr: true,
                stdout: true,
            });
            await fs_extra_1.default.remove(nextConfigPath);
            for (const output of outputs) {
                expect(result.stdout + result.stderr).toContain(output);
            }
        });
        it('should allow undefined environment variables', async () => {
            const configContent = `
        module.exports = {
          env: {
            FOO: 'bar',
            QUX: undefined
          }
        }
      `;
            await fs_extra_1.default.writeFile(nextConfigPath, configContent);
            const result = await (0, next_test_utils_1.nextBuild)(path_1.default.join(__dirname, '../'), undefined, {
                stderr: true,
                stdout: true,
            });
            await fs_extra_1.default.remove(nextConfigPath);
            expect(result.stdout + result.stderr).not.toContain('"env.QUX" is missing');
        });
    });
});
