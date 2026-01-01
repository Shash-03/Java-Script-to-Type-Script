"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-env jest */
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const e2e_utils_1 = require("e2e-utils");
const installCheckVisible = (browser) => {
    return browser.eval(`(function() {
      window.checkInterval = setInterval(function() {
      const root = document.querySelector('nextjs-portal').shadowRoot;
      const statusElement = root.querySelector('[data-indicator-status]')
      const badge = root.querySelector('[data-next-badge]')
      const status = badge ? badge.getAttribute('data-status') : null

      // Check if we're showing any build/compile status
      window.showedBuilder = window.showedBuilder || (
        statusElement !== null || (status && status !== 'none')
      )
      if (window.showedBuilder) clearInterval(window.checkInterval)
    }, 5)
  })()`);
};
describe('Build Activity Indicator', () => {
    // Use describe.skip so that this suite does not fail with "no tests" during deploy tests.
    ;
    (e2e_utils_1.isNextDeploy ? describe.skip : describe)('Invalid position config', () => {
        const { next } = (0, e2e_utils_1.nextTestSetup)({
            files: (0, path_1.join)(__dirname, '..'),
            skipStart: true,
            nextConfig: {
                devIndicators: {
                    // Intentionally invalid position to test error
                    // @ts-expect-error
                    position: 'ttop-leff',
                },
            },
        });
        it('should validate position config', async () => {
            if (e2e_utils_1.isNextDev) {
                try {
                    await next.start();
                }
                catch (err) {
                    expect(err).toEqual(new Error('next dev exited unexpectedly with code/signal 1'));
                }
            }
            else {
                const result = await next.build();
                expect(result.exitCode).toBe(1);
            }
            expect(next.cliOutput).toContain(`Invalid "devIndicator.position" provided, expected one of top-left, top-right, bottom-left, bottom-right, received ttop-leff`);
        });
    });
    if (e2e_utils_1.isNextDev) {
        describe.each(['pages', 'app'])('Enabled - (%s)', (pagesOrApp) => {
            const { next } = (0, e2e_utils_1.nextTestSetup)({
                files: (0, path_1.join)(__dirname, '..'),
            });
            (process.env.IS_TURBOPACK_TEST ? describe.skip : describe)('webpack only', () => {
                it('Shows the build indicator when a page is built during navigation', async () => {
                    const browser = await next.browser(pagesOrApp === 'pages' ? '/' : '/app');
                    await installCheckVisible(browser);
                    await browser.elementByCss('#to-a').click();
                    await (0, next_test_utils_1.retry)(async () => {
                        const wasVisible = await browser.eval('window.showedBuilder');
                        expect(wasVisible).toBe(true);
                    });
                });
            });
            it('Shows build indicator when page is built from modifying', async () => {
                const browser = await next.browser(pagesOrApp === 'pages' ? '/b' : '/app/b');
                await installCheckVisible(browser);
                const pagePath = pagesOrApp === 'pages' ? 'pages/b.js' : 'app/app/b/page.js';
                await next.patchFile(pagePath, (content) => content.replace('b', 'c'));
                await (0, next_test_utils_1.retry)(async () => {
                    const wasVisible = await browser.eval('window.showedBuilder');
                    expect(wasVisible).toBe(true);
                });
            });
        });
    }
});
