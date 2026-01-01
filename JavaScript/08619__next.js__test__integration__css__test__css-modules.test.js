"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-env jest */
const cheerio_1 = __importDefault(require("cheerio"));
const fs_extra_1 = require("fs-extra");
const next_test_utils_1 = require("next-test-utils");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const path_1 = require("path");
const fs_1 = __importDefault(require("fs"));
const fixturesDir = (0, path_1.join)(__dirname, '../..', 'css-fixtures');
// https://github.com/vercel/next.js/issues/12343
describe('Basic CSS Modules Ordering', () => {
    const appDir = (0, path_1.join)(fixturesDir, 'next-issue-12343');
    const nextConfig = new next_test_utils_1.File((0, path_1.join)(appDir, 'next.config.js'));
    describe.each([true, false])(`useLightnincsss(%s)`, (useLightningcss) => {
        beforeAll(async () => {
            nextConfig.write(`
const config = require('../next.config.js');
module.exports = {
...config,
experimental: {
useLightningcss: ${useLightningcss}
}
}`);
        });
        let app, appPort;
        function tests() {
            async function checkGreenButton(browser) {
                await browser.waitForElementByCss('#link-other');
                const titleColor = await browser.eval(`window.getComputedStyle(document.querySelector('#link-other')).backgroundColor`);
                expect(titleColor).toBe('rgb(0, 255, 0)');
            }
            async function checkPinkButton(browser) {
                await browser.waitForElementByCss('#link-index');
                const titleColor = await browser.eval(`window.getComputedStyle(document.querySelector('#link-index')).backgroundColor`);
                expect(titleColor).toBe('rgb(255, 105, 180)');
            }
            it('should have correct color on index page (on load)', async () => {
                const browser = await (0, next_webdriver_1.default)(appPort, '/');
                try {
                    await checkGreenButton(browser);
                }
                finally {
                    await browser.close();
                }
            });
            it('should have correct color on index page (on hover)', async () => {
                const browser = await (0, next_webdriver_1.default)(appPort, '/');
                try {
                    await checkGreenButton(browser);
                    await browser.waitForElementByCss('#link-other').moveTo();
                    await (0, next_test_utils_1.waitFor)(2000);
                    await checkGreenButton(browser);
                }
                finally {
                    await browser.close();
                }
            });
            it('should have correct color on index page (on nav)', async () => {
                const browser = await (0, next_webdriver_1.default)(appPort, '/');
                try {
                    await checkGreenButton(browser);
                    await browser.waitForElementByCss('#link-other').click();
                    // Wait for navigation:
                    await browser.waitForElementByCss('#link-index');
                    await checkPinkButton(browser);
                    // Navigate back to index:
                    await browser.waitForElementByCss('#link-index').click();
                    await checkGreenButton(browser);
                }
                finally {
                    await browser.close();
                }
            });
        }
        ;
        (process.env.IS_TURBOPACK_TEST ? describe.skip : describe)('Development Mode', () => {
            // TODO(PACK-2308): Fix the ordering issue of CSS Modules in turbopack
            beforeAll(async () => {
                await (0, fs_extra_1.remove)((0, path_1.join)(appDir, '.next'));
            });
            beforeAll(async () => {
                appPort = await (0, next_test_utils_1.findPort)();
                app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
            });
            afterAll(async () => {
                await (0, next_test_utils_1.killApp)(app);
            });
            tests();
        });
        (process.env.IS_TURBOPACK_TEST ? describe.skip : describe)('production mode', () => {
            beforeAll(async () => {
                await (0, fs_extra_1.remove)((0, path_1.join)(appDir, '.next'));
            });
            beforeAll(async () => {
                await (0, next_test_utils_1.nextBuild)(appDir, [], {});
                appPort = await (0, next_test_utils_1.findPort)();
                app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
            });
            afterAll(async () => {
                await (0, next_test_utils_1.killApp)(app);
            });
            tests();
        });
    });
});
describe('should handle unresolved files gracefully', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        const workDir = (0, path_1.join)(fixturesDir, 'unresolved-css-url');
        it('should build correctly', async () => {
            await (0, fs_extra_1.remove)((0, path_1.join)(workDir, '.next'));
            const { code } = await (0, next_test_utils_1.nextBuild)(workDir);
            expect(code).toBe(0);
        });
        it('should have correct file references in CSS output', async () => {
            const cssFolder = (0, path_1.join)(workDir, '.next', 'static');
            const cssFiles = fs_1.default
                .readdirSync(cssFolder, {
                recursive: true,
                encoding: 'utf8',
            })
                .filter((f) => f.endsWith('.css'))
                // Ensure the loop is more deterministic
                .sort();
            expect(cssFiles).not.toBeEmpty();
            for (const file of cssFiles) {
                const content = await (0, fs_extra_1.readFile)((0, path_1.join)(cssFolder, file), 'utf8');
                const svgCount = content.match(/\(\/vercel\.svg/g).length;
                expect(svgCount === 1 || svgCount === 2).toBe(true);
                if (process.env.IS_TURBOPACK_TEST) {
                    // With Turbopack these are combined and the path is relative.
                    const mediaCount = content.match(/\(\.\.\/media/g).length;
                    expect(mediaCount === 1 || mediaCount === 2).toBe(true);
                }
                else {
                    expect(content.match(/\(\/_next\/static\/media/g).length).toBe(1);
                }
                const httpsCount = content.match(/\(https:\/\//g).length;
                expect(httpsCount === 1 || httpsCount === 2).toBe(true);
            }
        });
    });
});
describe('Data URLs', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        const workDir = (0, path_1.join)(fixturesDir, 'data-url');
        it('should compile successfully', async () => {
            await (0, fs_extra_1.remove)((0, path_1.join)(workDir, '.next'));
            const { code } = await (0, next_test_utils_1.nextBuild)(workDir);
            expect(code).toBe(0);
        });
        it('should have emitted expected files', async () => {
            const cssFolder = (0, path_1.join)(workDir, '.next', 'static');
            const cssFiles = fs_1.default
                .readdirSync(cssFolder, {
                recursive: true,
                encoding: 'utf8',
            })
                .filter((f) => f.endsWith('.css'));
            expect(cssFiles.length).toBe(1);
            const cssContent = await (0, fs_extra_1.readFile)((0, path_1.join)(cssFolder, cssFiles[0]), 'utf8');
            expect(cssContent.replace(/\/\*.*?\*\/n/g, '').trim()).toMatch(/background:url\("?data:[^"]+"?\)/);
        });
    });
});
describe('Ordering with Global CSS and Modules (dev)', () => {
    const appDir = (0, path_1.join)(fixturesDir, 'global-and-module-ordering');
    const nextConfig = new next_test_utils_1.File((0, path_1.join)(appDir, 'next.config.js'));
    describe.each([true, false])(`useLightnincsss(%s)`, (useLightningcss) => {
        beforeAll(async () => {
            nextConfig.write(`
const config = require('../next.config.js');
module.exports = {
...config,
experimental: {
useLightningcss: ${useLightningcss}
}
}`);
        });
        let appPort;
        let app;
        beforeAll(async () => {
            await (0, fs_extra_1.remove)((0, path_1.join)(appDir, '.next'));
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterAll(async () => {
            await (0, next_test_utils_1.killApp)(app);
        });
        it('should not execute scripts in any order', async () => {
            const content = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            const $ = cheerio_1.default.load(content);
            let asyncCount = 0;
            let totalCount = 0;
            for (const script of $('script').toArray()) {
                ++totalCount;
                if ('async' in script.attribs) {
                    ++asyncCount;
                }
            }
            expect(asyncCount).toBe(0);
            expect(totalCount).not.toBe(0);
        });
        it('should have the correct color (css ordering)', async () => {
            const browser = await (0, next_webdriver_1.default)(appPort, '/');
            const currentColor = await browser.eval(`window.getComputedStyle(document.querySelector('#blueText')).color`);
            expect(currentColor).toMatchInlineSnapshot(`"rgb(0, 0, 255)"`);
        });
        it('should have the correct color (css ordering) during hot reloads', async () => {
            let browser;
            try {
                browser = await (0, next_webdriver_1.default)(appPort, '/');
                const blueColor = await browser.eval(`window.getComputedStyle(document.querySelector('#blueText')).color`);
                expect(blueColor).toMatchInlineSnapshot(`"rgb(0, 0, 255)"`);
                const yellowColor = await browser.eval(`window.getComputedStyle(document.querySelector('#yellowText')).color`);
                expect(yellowColor).toMatchInlineSnapshot(`"rgb(255, 255, 0)"`);
                const cssFile = new next_test_utils_1.File((0, path_1.join)(appDir, 'pages/index.module.css'));
                try {
                    cssFile.replace('color: yellow;', 'color: rgb(1, 1, 1);');
                    await (0, next_test_utils_1.check)(() => browser.eval(`window.getComputedStyle(document.querySelector('#yellowText')).color`), 'rgb(1, 1, 1)');
                    await (0, next_test_utils_1.check)(() => browser.eval(`window.getComputedStyle(document.querySelector('#blueText')).color`), 'rgb(0, 0, 255)');
                }
                finally {
                    cssFile.restore();
                }
            }
            finally {
                if (browser) {
                    await browser.close();
                }
            }
        });
    });
});
describe('Ordering with Global CSS and Modules (prod)', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        const appDir = (0, path_1.join)(fixturesDir, 'global-and-module-ordering');
        const nextConfig = new next_test_utils_1.File((0, path_1.join)(appDir, 'next.config.js'));
        describe.each([true, false])(`useLightnincsss(%s)`, (useLightningcss) => {
            beforeAll(async () => {
                nextConfig.write(`
const config = require('../next.config.js');
module.exports = {
  ...config,
  experimental: {
    useLightningcss: ${useLightningcss}
  }
}`);
            });
            let appPort;
            let app;
            let stdout;
            let code;
            beforeAll(async () => {
                await (0, fs_extra_1.remove)((0, path_1.join)(appDir, '.next'));
                ({ code, stdout } = await (0, next_test_utils_1.nextBuild)(appDir, [], {
                    stdout: true,
                }));
                appPort = await (0, next_test_utils_1.findPort)();
                app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
            });
            afterAll(async () => {
                await (0, next_test_utils_1.killApp)(app);
            });
            it('should have compiled successfully', () => {
                expect(code).toBe(0);
                expect(stdout).toMatch(/Compiled successfully/);
            });
            it('should have the correct color (css ordering)', async () => {
                const browser = await (0, next_webdriver_1.default)(appPort, '/');
                const currentColor = await browser.eval(`window.getComputedStyle(document.querySelector('#blueText')).color`);
                expect(currentColor).toMatchInlineSnapshot(`"rgb(0, 0, 255)"`);
            });
        });
    });
});
(process.env.IS_TURBOPACK_TEST ? describe.skip : describe)('CSS Modules Composes Ordering', () => {
    const appDir = (0, path_1.join)(fixturesDir, 'composes-ordering');
    const nextConfig = new next_test_utils_1.File((0, path_1.join)(appDir, 'next.config.js'));
    describe.each([true, false])(`useLightnincsss(%s)`, (useLightningcss) => {
        beforeAll(async () => {
            nextConfig.write(`
const config = require('../next.config.js');
module.exports = {
  ...config,
  experimental: {
    useLightningcss: ${useLightningcss}
  }
}`);
        });
        let app, appPort;
        function tests(isDev = false) {
            async function checkBlackTitle(browser) {
                await browser.waitForElementByCss('#black-title');
                const titleColor = await browser.eval(`window.getComputedStyle(document.querySelector('#black-title')).color`);
                expect(titleColor).toBe('rgb(17, 17, 17)');
            }
            async function checkRedTitle(browser) {
                await browser.waitForElementByCss('#red-title');
                const titleColor = await browser.eval(`window.getComputedStyle(document.querySelector('#red-title')).color`);
                expect(titleColor).toBe('rgb(255, 0, 0)');
            }
            it('should have correct color on index page (on load)', async () => {
                const browser = await (0, next_webdriver_1.default)(appPort, '/');
                try {
                    await checkBlackTitle(browser);
                }
                finally {
                    await browser.close();
                }
            });
            it('should have correct color on index page (on hover)', async () => {
                const browser = await (0, next_webdriver_1.default)(appPort, '/');
                try {
                    await checkBlackTitle(browser);
                    await browser.waitForElementByCss('#link-other').moveTo();
                    await (0, next_test_utils_1.waitFor)(2000);
                    await checkBlackTitle(browser);
                }
                finally {
                    await browser.close();
                }
            });
            if (!isDev) {
                it('should not change color on hover', async () => {
                    const browser = await (0, next_webdriver_1.default)(appPort, '/');
                    try {
                        await checkBlackTitle(browser);
                        await browser.waitForElementByCss('#link-other').moveTo();
                        await (0, next_test_utils_1.waitFor)(2000);
                        await checkBlackTitle(browser);
                    }
                    finally {
                        await browser.close();
                    }
                });
                it('should have correct CSS injection order', async () => {
                    const browser = await (0, next_webdriver_1.default)(appPort, '/');
                    try {
                        await checkBlackTitle(browser);
                        const prevSiblingHref = await browser.eval(`document.querySelector('link[rel=stylesheet][data-n-p]').previousSibling.getAttribute('href')`);
                        const currentPageHref = await browser.eval(`document.querySelector('link[rel=stylesheet][data-n-p]').getAttribute('href')`);
                        expect(prevSiblingHref).toBeDefined();
                        expect(prevSiblingHref).toBe(currentPageHref);
                        // Navigate to other:
                        await browser.waitForElementByCss('#link-other').click();
                        await checkRedTitle(browser);
                        const newPrevSibling = await browser.eval(`document.querySelector('style[data-n-href]').previousSibling.getAttribute('data-n-css')`);
                        const newPageHref = await browser.eval(`document.querySelector('style[data-n-href]').getAttribute('data-n-href')`);
                        expect(newPrevSibling).toBe('');
                        expect(newPageHref).toBeDefined();
                        expect(newPageHref).not.toBe(currentPageHref);
                        // Navigate to home:
                        await browser.waitForElementByCss('#link-index').click();
                        await checkBlackTitle(browser);
                        const newPrevSibling2 = await browser.eval(`document.querySelector('style[data-n-href]').previousSibling.getAttribute('data-n-css')`);
                        const newPageHref2 = await browser.eval(`document.querySelector('style[data-n-href]').getAttribute('data-n-href')`);
                        expect(newPrevSibling2).toBe('');
                        expect(newPageHref2).toBeDefined();
                        expect(newPageHref2).toBe(currentPageHref);
                    }
                    finally {
                        await browser.close();
                    }
                });
            }
            it('should have correct color on index page (on nav from index)', async () => {
                const browser = await (0, next_webdriver_1.default)(appPort, '/');
                try {
                    await checkBlackTitle(browser);
                    await browser.waitForElementByCss('#link-other').click();
                    // Wait for navigation:
                    await browser.waitForElementByCss('#link-index');
                    await checkRedTitle(browser);
                    // Navigate back to index:
                    await browser.waitForElementByCss('#link-index').click();
                    await checkBlackTitle(browser);
                }
                finally {
                    await browser.close();
                }
            });
            it('should have correct color on index page (on nav from other)', async () => {
                const browser = await (0, next_webdriver_1.default)(appPort, '/other');
                try {
                    await checkRedTitle(browser);
                    await browser.waitForElementByCss('#link-index').click();
                    // Wait for navigation:
                    await browser.waitForElementByCss('#link-other');
                    await checkBlackTitle(browser);
                    // Navigate back to other:
                    await browser.waitForElementByCss('#link-other').click();
                    await checkRedTitle(browser);
                }
                finally {
                    await browser.close();
                }
            });
        }
        ;
        (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
            beforeAll(async () => {
                await (0, fs_extra_1.remove)((0, path_1.join)(appDir, '.next'));
            });
            beforeAll(async () => {
                appPort = await (0, next_test_utils_1.findPort)();
                app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
            });
            afterAll(async () => {
                await (0, next_test_utils_1.killApp)(app);
            });
            tests(true);
        });
        (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
            beforeAll(async () => {
                await (0, fs_extra_1.remove)((0, path_1.join)(appDir, '.next'));
            });
            beforeAll(async () => {
                await (0, next_test_utils_1.nextBuild)(appDir, [], {});
                appPort = await (0, next_test_utils_1.findPort)();
                app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
            });
            afterAll(async () => {
                await (0, next_test_utils_1.killApp)(app);
            });
            tests();
        });
    });
});
