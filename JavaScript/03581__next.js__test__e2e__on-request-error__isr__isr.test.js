"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const utils_1 = require("../_testing/utils");
const outputLogPath = 'output-log.json';
describe('on-request-error - isr', () => {
    const { next, skipped, isNextDev } = (0, e2e_utils_1.nextTestSetup)({
        files: __dirname,
        skipDeployment: true,
    });
    if (skipped) {
        return;
    }
    if (isNextDev) {
        it('should skip in development mode', () => {
            // This ISR test is only applicable for production mode
        });
        return;
    }
    async function matchRevalidateReason(errorMessage, revalidateReason) {
        await (0, next_test_utils_1.retry)(async () => {
            const json = await (0, utils_1.getOutputLogJson)(next, outputLogPath);
            expect(json[errorMessage]).toMatchObject({
                context: {
                    revalidateReason,
                },
            });
        });
    }
    describe('app router ISR', () => {
        it('should capture correct reason for stale errored page', async () => {
            await next.fetch('/app/stale');
            await (0, next_test_utils_1.waitFor)(2 * 1000); // wait for revalidation
            await next.fetch('/app/stale');
            await matchRevalidateReason('app:stale', 'stale');
        });
        it('should capture correct reason for on-demand revalidated page', async () => {
            await next.fetch('/api/revalidate-path?path=/app/on-demand');
            await matchRevalidateReason('app:on-demand', 'on-demand');
        });
        it('should capture correct reason for build errored route', async () => {
            await next.fetch('/app/route/stale');
            await (0, next_test_utils_1.waitFor)(2 * 1000); // wait for revalidation
            await next.fetch('/app/route/stale');
            await matchRevalidateReason('app:route:stale', 'stale');
        });
        it('should capture correct reason for on-demand revalidated route', async () => {
            await next.fetch('/api/revalidate-path?path=/app/route/on-demand');
            await matchRevalidateReason('app:route:on-demand', 'on-demand');
        });
        it('should capture revalidate from server action', async () => {
            const browser = await next.browser('/app/self-revalidate');
            const button = await browser.elementByCss('button');
            await button.click();
            await (0, next_test_utils_1.retry)(async () => {
                await next.fetch('/app/self-revalidate');
                await matchRevalidateReason('app:self-revalidate', 'stale');
            });
        });
    });
    describe('pages router ISR', () => {
        it('should capture correct reason for stale errored page', async () => {
            await next.fetch('/pages/stale');
            await (0, next_test_utils_1.waitFor)(2 * 1000); // wait for revalidation
            await next.fetch('/pages/stale');
            await matchRevalidateReason('pages:stale', 'stale');
        });
        it('should capture correct reason for on-demand revalidated page', async () => {
            await next.fetch('/api/revalidate-path?path=/pages/on-demand');
            await matchRevalidateReason('pages:on-demand', 'on-demand');
        });
    });
});
