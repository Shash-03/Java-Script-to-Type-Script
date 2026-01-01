"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
describe('parallel-route-not-found', () => {
    const { next, isNextDeploy } = (0, e2e_utils_1.nextTestSetup)({
        files: __dirname,
    });
    it('should behave correctly without any errors', async () => {
        const browser = await next.browser('/en');
        // Deploy doesn't have access to runtime logs
        if (!isNextDeploy) {
            await (0, next_test_utils_1.check)(() => {
                if (next.cliOutput.includes('TypeError') ||
                    next.cliOutput.includes('Warning')) {
                    return 'has-errors';
                }
                return 'success';
            }, 'success');
        }
        expect(await browser.elementByCss('body').text()).not.toContain('Interception Modal');
        expect(await browser.elementByCss('body').text()).toContain('Locale: en');
        await browser.elementByCss("[href='/en/show']").click();
        // Deploy doesn't have access to runtime logs
        if (!isNextDeploy) {
            await (0, next_test_utils_1.check)(() => {
                if (next.cliOutput.includes('TypeError') ||
                    next.cliOutput.includes('Warning')) {
                    return 'has-errors';
                }
                return 'success';
            }, 'success');
        }
        await (0, next_test_utils_1.check)(() => browser.elementByCss('body').text(), /Interception Modal/);
        await (0, next_test_utils_1.check)(() => browser.elementByCss('body').text(), /Locale: en/);
        await browser.refresh();
        await (0, next_test_utils_1.check)(() => browser.elementByCss('body').text(), /Regular Modal Page/);
        await (0, next_test_utils_1.check)(() => browser.elementByCss('body').text(), /Locale: en/);
    });
    it('should handle the not found case correctly without any errors', async () => {
        const browser = await next.browser('/de/show');
        // Deploy doesn't have access to runtime logs
        if (!isNextDeploy) {
            await (0, next_test_utils_1.check)(() => {
                if (next.cliOutput.includes('TypeError') ||
                    next.cliOutput.includes('Warning')) {
                    return 'has-errors';
                }
                return 'success';
            }, 'success');
        }
        expect(await browser.elementByCss('body').text()).toContain('Custom Not Found');
    });
});
