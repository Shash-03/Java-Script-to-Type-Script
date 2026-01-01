"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
// [TODO]: It is unclear why turbopack takes longer to run this test
// remove once it's fixed
if (process.env.IS_TURBOPACK_TEST) {
    jest.setTimeout(1000 * 60 * 5);
}
describe('TailwindCSS JIT', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({
        files: {
            'postcss.config.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'tailwind-jit/postcss.config.js')),
            'tailwind.config.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'tailwind-jit/tailwind.config.js')),
            pages: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'tailwind-jit/pages')),
        },
        dependencies: {
            tailwindcss: '2.2.19',
            postcss: '8.3.5',
        },
    });
    it('works with JIT enabled', async () => {
        let browser;
        try {
            browser = await (0, next_webdriver_1.default)(next.url, '/');
            const text = await browser.elementByCss('.text-6xl').text();
            expect(text).toMatch(/Welcome to/);
            const cssBlue = await browser
                .elementByCss('#test-link')
                .getComputedCss('color');
            expect(cssBlue).toBe('rgb(37, 99, 235)');
            const aboutPagePath = (0, path_1.join)('pages', 'index.js');
            const originalContent = await next.readFile(aboutPagePath);
            const editedContent = originalContent.replace('<a className="text-blue-600" href="https://nextjs.org" id="test-link">', '<a className="text-red-600" href="https://nextjs.org" id="test-link">');
            await browser.eval('window.REAL_HMR = 1;');
            // change the content
            try {
                await next.patchFile(aboutPagePath, editedContent);
                await (0, next_test_utils_1.check)(() => browser.elementByCss('#test-link').getComputedCss('color'), /rgb\(220, 38, 38\)/);
                expect(await browser.eval('window.REAL_HMR')).toBe(1);
            }
            finally {
                // add the original content
                await next.patchFile(aboutPagePath, originalContent);
            }
        }
        finally {
            if (browser) {
                await browser.close();
            }
        }
    });
});
