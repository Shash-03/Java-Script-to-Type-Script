"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
describe('parallel-routes-breadcrumbs', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({
        files: __dirname,
    });
    it('should provide an unmatched catch-all route with params', async () => {
        const browser = await next.browser('/');
        await browser.elementByCss("[href='/artist1']").click();
        const slot = await browser.waitForElementByCss('#slot');
        // verify page is rendering the params
        expect(await browser.elementByCss('h2').text()).toBe('Artist: artist1');
        // verify slot is rendering the params
        expect(await slot.text()).toContain('Artist: artist1');
        expect(await slot.text()).toContain('Album: Select an album');
        expect(await slot.text()).toContain('Track: Select a track');
        await browser.elementByCss("[href='/artist1/album2']").click();
        await (0, next_test_utils_1.retry)(async () => {
            // verify page is rendering the params
            expect(await browser.elementByCss('h2').text()).toBe('Album: album2');
        });
        // verify slot is rendering the params
        expect(await slot.text()).toContain('Artist: artist1');
        expect(await slot.text()).toContain('Album: album2');
        expect(await slot.text()).toContain('Track: Select a track');
        await browser.elementByCss("[href='/artist1/album2/track3']").click();
        await (0, next_test_utils_1.retry)(async () => {
            // verify page is rendering the params
            expect(await browser.elementByCss('h2').text()).toBe('Track: track3');
        });
        // verify slot is rendering the params
        expect(await slot.text()).toContain('Artist: artist1');
        expect(await slot.text()).toContain('Album: album2');
        expect(await slot.text()).toContain('Track: track3');
    });
    it('should render the breadcrumbs correctly with the non-dynamic route segments', async () => {
        const browser = await next.browser('/foo/en/bar');
        const slot = await browser.waitForElementByCss('#slot');
        expect(await browser.elementByCss('h1').text()).toBe('Parallel Route!');
        expect(await browser.elementByCss('h2').text()).toBe('/foo/[lang]/bar Page!');
        // verify slot is rendering the params
        expect(await slot.text()).toContain('Artist: foo');
        expect(await slot.text()).toContain('Album: en');
        expect(await slot.text()).toContain('Track: bar');
    });
    it('should render the breadcrumbs correctly with catchall route segments', async () => {
        const browser = await next.browser('/fizz/a/b');
        const slot = await browser.waitForElementByCss('#slot');
        expect(await browser.elementByCss('h1').text()).toBe('Parallel Route!');
        expect(await browser.elementByCss('h2').text()).toBe('/fizz/[...buzz] Page!');
        // verify slot is rendering the params
        expect(await slot.text()).toContain('Artist: fizz');
        expect(await slot.text()).toContain('Album: a');
        expect(await slot.text()).toContain('Track: b');
    });
    it('should render the breadcrumbs correctly with optional catchall route segments', async () => {
        const browser = await next.browser('/buzz/a/b');
        const slot = await browser.waitForElementByCss('#slot');
        expect(await browser.elementByCss('h1').text()).toBe('Parallel Route!');
        expect(await browser.elementByCss('h2').text()).toBe('/buzz/[[...fizz]] Page!');
        // verify slot is rendering the params
        expect(await slot.text()).toContain('Artist: buzz');
        expect(await slot.text()).toContain('Album: a');
        expect(await slot.text()).toContain('Track: b');
    });
});
