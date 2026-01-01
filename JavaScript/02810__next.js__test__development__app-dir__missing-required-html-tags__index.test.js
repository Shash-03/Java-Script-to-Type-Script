"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
describe('app-dir - missing required html tags', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({ files: __dirname });
    if (process.env.__NEXT_CACHE_COMPONENTS === 'true') {
        // TODO(restart-on-cache-miss): reenable once the bug is fixed in:
        // https://github.com/vercel/next.js/pull/85818
        it.skip('currently broken in Cache Components', () => { });
        return;
    }
    it('should display correct error count in dev indicator', async () => {
        const browser = await next.browser('/');
        await (0, next_test_utils_1.waitForRedbox)(browser);
        (0, next_test_utils_1.retry)(async () => {
            expect(await (0, next_test_utils_1.hasErrorToast)(browser)).toBe(true);
        });
        expect(await (0, next_test_utils_1.getToastErrorCount)(browser)).toBe(1);
    });
    it('should show error overlay', async () => {
        const browser = await next.browser('/');
        await (0, next_test_utils_1.waitForRedbox)(browser);
        await expect(browser).toDisplayRedbox(`
     {
       "description": "Missing <html> and <body> tags in the root layout.
     Read more at https://nextjs.org/docs/messages/missing-root-layout-tags",
       "environmentLabel": null,
       "label": "Runtime Error",
       "source": null,
       "stack": [],
     }
    `);
    });
    it('should reload when you fix the error', async () => {
        let reloaded = false;
        const browser = await next.browser('/', {
            beforePageLoad(page) {
                page.on('requestfinished', async (request) => {
                    if (new URL(request.url()).pathname === '/') {
                        reloaded = true;
                    }
                });
            },
        });
        await expect(browser).toDisplayRedbox(`
     {
       "description": "Missing <html> and <body> tags in the root layout.
     Read more at https://nextjs.org/docs/messages/missing-root-layout-tags",
       "environmentLabel": null,
       "label": "Runtime Error",
       "source": null,
       "stack": [],
     }
    `);
        reloaded = false;
        await Promise.all([
            next.patchFile('app/layout.js', (code) => code.replace('return children', 'return <body>{children}</body>')),
            (0, next_test_utils_1.retry)(() => expect(reloaded).toBe(true), 10000),
        ]);
        await (0, next_test_utils_1.retry)(() => expect(browser).toDisplayRedbox(`
     {
       "description": "Missing <html> tags in the root layout.
     Read more at https://nextjs.org/docs/messages/missing-root-layout-tags",
       "environmentLabel": null,
       "label": "Runtime Error",
       "source": null,
       "stack": [],
     }
    `));
        reloaded = false;
        await Promise.all([
            next.patchFile('app/layout.js', (code) => code.replace('return <body>{children}</body>', 'return <html><body>{children}</body></html>')),
            (0, next_test_utils_1.retry)(() => expect(reloaded).toBe(true), 10000),
        ]);
        await (0, next_test_utils_1.waitForNoRedbox)(browser);
        expect(await browser.elementByCss('p').text()).toBe('hello world');
        // Reintroduce the bug, but only missing html tag
        await next.patchFile('app/layout.js', (code) => code.replace('return <html><body>{children}</body></html>', 'return children'));
        // TODO(NDX-768): Should show "missing tags" error
        await (0, next_test_utils_1.waitForNoRedbox)(browser);
    });
});
