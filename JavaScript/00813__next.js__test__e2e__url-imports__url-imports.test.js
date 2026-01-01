"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const next_test_utils_1 = require("next-test-utils");
const e2e_utils_1 = require("e2e-utils");
const path_1 = require("path");
(process.env.IS_TURBOPACK_TEST ? describe.skip : describe)(`Handle url imports`, () => {
    let staticServer;
    let staticServerPort;
    beforeAll(async () => {
        staticServerPort = 12345;
        staticServer = await (0, next_test_utils_1.startStaticServer)((0, path_1.join)(__dirname, 'source'), undefined, staticServerPort);
    });
    afterAll(async () => {
        await (0, next_test_utils_1.stopApp)(staticServer);
    });
    const { next, skipped } = (0, e2e_utils_1.nextTestSetup)({
        files: e2e_utils_1.isNextDev
            ? {
                // exclude next.lock here, should be generated automatically in dev
                'next.config.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'next.config.js')),
                pages: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'pages')),
                public: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'public')),
            }
            : __dirname,
        // The staticServer above doesn't work when deployed
        skipDeployment: true,
    });
    if (skipped) {
        return;
    }
    const expectedServer = /Hello <!-- -->42<!-- -->\+<!-- -->42<!-- -->\+<!-- -->\/_next\/static\/media\/vercel\.[0-9a-f]{8}\.png<!-- -->\+<!-- -->\/_next\/static\/media\/vercel\.[0-9a-f]{8}\.png/;
    const expectedClient = new RegExp(expectedServer.source.replace(/<!-- -->/g, ''));
    for (const page of ['/static', '/ssr', '/ssg']) {
        it(`should render the ${page} page`, async () => {
            const html = await next.render(page);
            expect(html).toMatch(expectedServer);
        });
        it(`should client-render the ${page} page`, async () => {
            const browser = await next.browser(page);
            await (0, next_test_utils_1.retry)(async () => expect(await (0, next_test_utils_1.getBrowserBodyText)(browser)).toMatch(expectedClient));
        });
    }
    it(`should render a static url image import`, async () => {
        const browser = await next.browser('/image');
        await browser.waitForElementByCss('#static-image');
        await (0, next_test_utils_1.retry)(async () => expect(await browser.elementByCss('#static-image').getAttribute('src')).toMatch(/^\/_next\/image\?url=%2F_next%2Fstatic%2Fmedia%2Fvercel\.[0-9a-f]{8}\.png&/));
    });
    it(`should allow url import in css`, async () => {
        const browser = await next.browser('/css');
        await browser.waitForElementByCss('#static-css');
        await (0, next_test_utils_1.retry)(async () => expect(await browser
            .elementByCss('#static-css')
            .getComputedCss('background-image')).toMatch(/^url\("http(s)?:\/\/.+\/_next\/static\/media\/vercel\.[0-9a-f]{8}\.png"\)$/));
    });
    it('should respond on value api', async () => {
        const data = await next
            .fetch('/api/value')
            .then((res) => res.ok && res.json());
        expect(data).toEqual({ value: 42 });
    });
});
