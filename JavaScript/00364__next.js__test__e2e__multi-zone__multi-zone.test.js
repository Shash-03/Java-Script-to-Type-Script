"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const path_1 = __importDefault(require("path"));
describe('multi-zone', () => {
    const { next, isNextDev, skipped } = (0, e2e_utils_1.nextTestSetup)({
        files: path_1.default.join(__dirname, 'app'),
        skipDeployment: true,
        buildCommand: 'pnpm build',
        startCommand: global.isNextDev ? 'pnpm dev' : 'pnpm start',
        serverReadyPattern: /Next mode: (production|development)/,
        packageJson: {
            scripts: {
                dev: 'node server.js',
                build: 'next build apps/host && next build apps/guest',
                start: 'NODE_ENV=production node server.js',
                'post-build': 'echo done',
            },
        },
        dependencies: require('./app/package.json').dependencies,
    });
    if (skipped) {
        return;
    }
    it.each([
        { pathname: '/', content: ['hello from host app'] },
        { pathname: '/guest', content: ['hello from guest app'] },
        {
            pathname: '/blog/post-1',
            content: ['hello from host app /blog/[slug]'],
        },
        {
            pathname: '/guest/blog/post-1',
            content: ['hello from guest app /blog/[slug]'],
        },
        {
            pathname: '/guest/another/post-1',
            content: ['hello from guest app /another/[slug]'],
        },
    ])('should correctly respond for $pathname', async ({ pathname, content }) => {
        const res = await next.fetch(pathname, {
            redirect: 'manual',
        });
        expect(res.status).toBe(200);
        const html = await res.text();
        for (const item of content) {
            expect(html).toContain(item);
        }
    });
    if (isNextDev) {
        async function runHMRTest(app) {
            const isHostApp = app === 'host';
            const browser = await next.browser(isHostApp ? '/' : app);
            expect(await browser.elementByCss('body').text()).toContain(`hello from ${app} app`);
            const initialTimestamp = await browser.elementById('now').text();
            expect(await browser.elementByCss('body').text()).not.toContain('hmr content');
            await (0, next_test_utils_1.waitFor)(1000);
            // verify that the page isn't unexpectedly reloading in the background
            const newTimestamp = await browser.elementById('now').text();
            expect(newTimestamp).toBe(initialTimestamp);
            // trigger HMR
            const filePath = `apps/${app}/pages/index.tsx`;
            const content = await next.readFile(filePath);
            const patchedContent = content.replace(`const editedContent = ''`, `const editedContent = 'hmr content'`);
            await next.patchFile(filePath, patchedContent);
            await (0, next_test_utils_1.check)(() => browser.elementByCss('body').text(), /hmr content/);
            // restore original content
            await next.patchFile(filePath, content);
        }
        it('should support HMR in both apps', async () => {
            await runHMRTest('host');
            await runHMRTest('guest');
        });
    }
});
