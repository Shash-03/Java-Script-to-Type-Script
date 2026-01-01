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
async function uncommentExport(page) {
    const pagePath = (0, path_1.join)(appDir, 'pages', page);
    const origContent = await fs_extra_1.default.readFile(pagePath, 'utf8');
    const newContent = origContent.replace('// export', 'export');
    await fs_extra_1.default.writeFile(pagePath, newContent, 'utf8');
    return async () => {
        await fs_extra_1.default.writeFile(pagePath, origContent, 'utf8');
    };
}
describe('Page Config', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        it('builds without error when export const config is used outside page', async () => {
            const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, undefined, { stderr: true });
            expect(stderr).not.toMatch(/Failed to compile\./);
        });
        it('shows valid error when page config is a string', async () => {
            const reset = await uncommentExport('invalid/string-config.js');
            try {
                const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, undefined, {
                    stderr: true,
                });
                expect(stderr).toContain("Next.js can't recognize the exported `config`");
            }
            finally {
                await reset();
            }
        });
        it('shows valid error when page config has no init', async () => {
            const reset = await uncommentExport('invalid/no-init.js');
            try {
                const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, undefined, {
                    stderr: true,
                });
                expect(stderr).toContain("Next.js can't recognize the exported `config`");
            }
            finally {
                await reset();
            }
        });
        it('shows error when page config has spread properties', async () => {
            const reset = await uncommentExport('invalid/spread-config.js');
            try {
                const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, undefined, {
                    stderr: true,
                });
                expect(stderr).toContain("Next.js can't recognize the exported `config`");
            }
            finally {
                await reset();
            }
        });
        it('shows error when page config is export from', async () => {
            const reset = await uncommentExport('invalid/export-from.js');
            try {
                const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, undefined, {
                    stderr: true,
                });
                expect(stderr).toContain("Next.js can't recognize the exported `config`");
            }
            finally {
                await reset();
            }
        });
        it('shows error when page config is imported and exported', async () => {
            const reset = await uncommentExport('invalid/import-export.js');
            try {
                const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, undefined, {
                    stderr: true,
                });
                expect(stderr).toContain("Next.js can't recognize the exported `config`");
            }
            finally {
                await reset();
            }
        });
    });
});
