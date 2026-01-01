"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
describe('parallel-routes-use-selected-layout-segment', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({
        files: __dirname,
    });
    it('hard nav to router page and soft nav around other router pages', async () => {
        const browser = await next.browser('/');
        await (0, next_test_utils_1.check)(() => browser.elementById('navSegment').text(), 'navSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('authSegment').text(), 'authSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('routeSegment').text(), 'routeSegment (app route):');
        await browser.elementByCss('[href="/foo"]').click();
        await (0, next_test_utils_1.check)(() => browser.elementById('navSegment').text(), 'navSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('authSegment').text(), 'authSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('routeSegment').text(), 'routeSegment (app route): foo');
    });
    it('hard nav to router page and soft nav to parallel routes', async () => {
        const browser = await next.browser('/');
        await (0, next_test_utils_1.check)(() => browser.elementById('navSegment').text(), 'navSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('authSegment').text(), 'authSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('routeSegment').text(), 'routeSegment (app route):');
        // soft nav to /login, since both @nav and @auth has /login defined, we expect both navSegment and authSegment to be 'login'
        await browser.elementByCss('[href="/login"]').click();
        await (0, next_test_utils_1.check)(() => browser.elementById('navSegment').text(), 'navSegment (parallel route): login');
        await (0, next_test_utils_1.check)(() => browser.elementById('authSegment').text(), 'authSegment (parallel route): login');
        await (0, next_test_utils_1.check)(() => browser.elementById('routeSegment').text(), 'routeSegment (app route):');
        // when navigating to /reset, the @auth slot will render the /reset page ('reset') while maintaining the currently active page for the @nav slot ('login') since /reset is only defined in @auth
        await browser.elementByCss('[href="/reset"]').click();
        await (0, next_test_utils_1.check)(() => browser.elementById('navSegment').text(), 'navSegment (parallel route): login');
        await (0, next_test_utils_1.check)(() => browser.elementById('authSegment').text(), 'authSegment (parallel route): reset');
        await (0, next_test_utils_1.check)(() => browser.elementById('routeSegment').text(), 'routeSegment (app route):');
        // when navigating to nested path /reset/withEmail, the @auth slot will render the nested /reset/withEmail page ('reset') while maintaining the currently active page for the @nav slot ('login') since /reset/withEmail is only defined in @auth
        await browser.elementByCss('[href="/reset/withEmail"]').click();
        await (0, next_test_utils_1.check)(() => browser.elementById('navSegment').text(), 'navSegment (parallel route): login');
        await (0, next_test_utils_1.check)(() => browser.elementById('authSegment').text(), 'authSegment (parallel route): withEmail');
        await (0, next_test_utils_1.check)(() => browser.elementById('routeSegment').text(), 'routeSegment (app route):');
    });
    it('hard nav to router page and soft nav to parallel route and soft nav back to another router page', async () => {
        const browser = await next.browser('/');
        await (0, next_test_utils_1.check)(() => browser.elementById('navSegment').text(), 'navSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('authSegment').text(), 'authSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('routeSegment').text(), 'routeSegment (app route):');
        // when navigating to /reset, the @auth slot will render the /reset page ('reset') while maintaining the currently active page for the @nav slot ('null') since /reset is only defined in @auth
        await browser.elementByCss('[href="/reset"]').click();
        await (0, next_test_utils_1.check)(() => browser.elementById('navSegment').text(), 'navSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('authSegment').text(), 'authSegment (parallel route): reset');
        await (0, next_test_utils_1.check)(() => browser.elementById('routeSegment').text(), 'routeSegment (app route):');
        // when soft navigate to /foo, the @auth and @nav slot will maintain their the currently active states since they do not have /foo defined
        await browser.elementByCss('[href="/foo"]').click();
        await (0, next_test_utils_1.check)(() => browser.elementById('navSegment').text(), 'navSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('authSegment').text(), 'authSegment (parallel route): reset');
        await (0, next_test_utils_1.check)(() => browser.elementById('routeSegment').text(), 'routeSegment (app route): foo');
    });
    it('hard nav to parallel route', async () => {
        const browser = await next.browser('/reset/withMobile');
        await (0, next_test_utils_1.check)(() => browser.elementById('navSegment').text(), 'navSegment (parallel route):');
        await (0, next_test_utils_1.check)(() => browser.elementById('authSegment').text(), 'authSegment (parallel route): withMobile');
        // the /app/default.tsx is rendered since /reset/withMobile is only defined in @auth
        await (0, next_test_utils_1.check)(() => browser.elementById('routeSegment').text(), 'routeSegment (app route):');
    });
});
