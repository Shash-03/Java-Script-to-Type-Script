"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-env jest */
const fs_extra_1 = __importDefault(require("fs-extra"));
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '..');
let app;
let appPort;
const basePath = '/docs';
const runTests = (isDev) => {
    it('should apply temporary redirect when visited directly for GSSP page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `${basePath}/gssp-blog/redirect-1`, undefined, {
            redirect: 'manual',
        });
        expect(res.status).toBe(307);
        const { pathname } = new URL(res.headers.get('location'));
        expect(pathname).toBe(`${basePath}/404`);
    });
    it('should apply temporary redirect when visited directly basePath false for GSSP page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `${basePath}/gssp-blog/redirect-1-no-basepath-`, undefined, {
            redirect: 'manual',
        });
        expect(res.status).toBe(307);
        const text = await res.text();
        expect(text).toEqual(`/404`);
        const parsedUrl = new URL(res.headers.get('location'));
        expect(parsedUrl.pathname).toBe(`/404`);
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}`);
        await browser.eval(`next.router.push('/gssp-blog/redirect-1-no-basepath-')`);
        await (0, next_test_utils_1.check)(() => browser.eval('document.documentElement.innerHTML'), /oops not found/);
        const parsedUrl2 = new URL(await browser.eval('window.location.href'));
        expect(parsedUrl2.pathname).toBe('/404');
    });
    it('should apply permanent redirect when visited directly for GSSP page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `${basePath}/gssp-blog/redirect-permanent`, undefined, {
            redirect: 'manual',
        });
        expect(res.status).toBe(308);
        const text = await res.text();
        expect(text).toEqual(`${basePath}/404`);
        const { pathname } = new URL(res.headers.get('location'));
        expect(pathname).toBe(`${basePath}/404`);
        expect(res.headers.get('refresh')).toContain(`url=${basePath}/404`);
    });
    it('should apply statusCode 301 redirect when visited directly for GSSP page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `${basePath}/gssp-blog/redirect-statusCode-301`, undefined, {
            redirect: 'manual',
        });
        expect(res.status).toBe(301);
        const text = await res.text();
        expect(text).toEqual(`${basePath}/404`);
        const { pathname } = new URL(res.headers.get('location'));
        expect(pathname).toBe(`${basePath}/404`);
        expect(res.headers.get('refresh')).toBe(null);
    });
    it('should apply statusCode 303 redirect when visited directly for GSSP page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `${basePath}/gssp-blog/redirect-statusCode-303`, undefined, {
            redirect: 'manual',
        });
        expect(res.status).toBe(303);
        const text = await res.text();
        expect(text).toEqual(`${basePath}/404`);
        const { pathname } = new URL(res.headers.get('location'));
        expect(pathname).toBe(`${basePath}/404`);
        expect(res.headers.get('refresh')).toBe(null);
    });
    it('should apply redirect when fallback GSP page is visited directly (internal dynamic)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/gsp-blog/redirect-dest-_gsp-blog_first`, {
            retryWaitHydration: true,
        });
        await browser.waitForElementByCss('#gsp');
        const props = JSON.parse(await browser.elementByCss('#props').text());
        expect(props).toEqual({
            params: {
                post: 'first',
            },
        });
        const initialHref = await browser.eval(() => window.initialHref);
        const { pathname } = new URL(initialHref);
        expect(pathname).toBe(`${basePath}/gsp-blog/redirect-dest-_gsp-blog_first`);
    });
    if (!isDev) {
        it('should apply redirect when fallback GSP page is visited directly (internal dynamic) 2nd visit', async () => {
            const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/gsp-blog/redirect-dest-_gsp-blog_first`, {
                retryWaitHydration: true,
            });
            await browser.waitForElementByCss('#gsp');
            const props = JSON.parse(await browser.elementByCss('#props').text());
            expect(props).toEqual({
                params: {
                    post: 'first',
                },
            });
            const initialHref = await browser.eval(() => window.initialHref);
            const { pathname } = new URL(initialHref);
            // since it was cached the initial value is now the redirect
            // result
            expect(pathname).toBe(`${basePath}/gsp-blog/first`);
        });
    }
    it('should apply redirect when fallback GSP page is visited directly (internal normal)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/gsp-blog/redirect-dest-_`, {
            retryWaitHydration: true,
        });
        await browser.waitForElementByCss('#index');
        const initialHref = await browser.eval(() => window.initialHref);
        const { pathname } = new URL(initialHref);
        expect(pathname).toBe(`${basePath}/gsp-blog/redirect-dest-_`);
    });
    if (!isDev) {
        it('should apply redirect when fallback GSP page is visited directly (internal normal) 2nd visit', async () => {
            const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/gsp-blog/redirect-dest-_`, {
                retryWaitHydration: true,
            });
            await browser.waitForElementByCss('#index');
            const initialHref = await browser.eval(() => window.initialHref);
            const { pathname } = new URL(initialHref);
            expect(pathname).toBe(`${basePath}`);
        });
    }
    it('should apply redirect when fallback GSP page is visited directly (external)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/gsp-blog/redirect-dest-_missing`, {
            retryWaitHydration: true,
        });
        await (0, next_test_utils_1.check)(() => browser.eval(() => document.documentElement.innerHTML), /oops not found/);
        const initialHref = await browser.eval(() => window.initialHref);
        expect(initialHref).toBeFalsy();
        const curUrl = await browser.url();
        const { pathname } = new URL(curUrl);
        expect(pathname).toBe('/docs/missing');
    });
    it('should apply redirect when fallback GSP page is visited directly (external domain)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/gsp-blog/redirect-dest-external`, {
            retryWaitHydration: true,
        });
        await (0, next_test_utils_1.check)(() => browser.eval(() => document.location.hostname), 'example.vercel.sh');
        const initialHref = await browser.eval(() => window.initialHref);
        expect(initialHref).toBeFalsy();
    });
    it('should apply redirect when fallback GSSP page is visited directly (external domain)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/gssp-blog/redirect-dest-external`, {
            retryWaitHydration: true,
        });
        await (0, next_test_utils_1.check)(() => browser.eval(() => document.location.hostname), 'example.vercel.sh');
        const initialHref = await browser.eval(() => window.initialHref);
        expect(initialHref).toBeFalsy();
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `${basePath}/gssp-blog/redirect-dest-external`, undefined, {
            redirect: 'manual',
        });
        expect(res.status).toBe(307);
        const parsed = new URL(res.headers.get('location'));
        expect(parsed.hostname).toBe('example.vercel.sh');
        expect(parsed.pathname).toBe('/');
    });
    it('should apply redirect when GSSP page is navigated to client-side (internal dynamic)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/gssp-blog/redirect-dest-_gssp-blog_first`, {
            retryWaitHydration: true,
        });
        await browser.waitForElementByCss('#gssp');
        const props = JSON.parse(await browser.elementByCss('#props').text());
        expect(props).toEqual({
            params: {
                post: 'first',
            },
        });
    });
    it('should apply redirect when GSSP page is navigated to client-side (internal normal)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}`, {
            retryWaitHydration: true,
        });
        await browser.eval(`(function () {
      window.next.router.push('/gssp-blog/redirect-dest-_another')
    })()`);
        await browser.waitForElementByCss('#another');
        const text = await browser.elementByCss('#another').text();
        expect(text).toEqual('another Page');
    });
    it('should apply redirect when GSSP page is navigated to client-side (external)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}`, {
            retryWaitHydration: true,
        });
        await browser.eval(`(function () {
      window.next.router.push('/gssp-blog/redirect-dest-_gssp-blog_first')
    })()`);
        await browser.waitForElementByCss('#gssp');
        const props = JSON.parse(await browser.elementByCss('#props').text());
        expect(props).toEqual({
            params: {
                post: 'first',
            },
        });
    });
    it('should apply redirect when GSP page is navigated to client-side (internal)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}`, {
            retryWaitHydration: true,
        });
        await browser.eval(`(function () {
      window.next.router.push('/gsp-blog/redirect-dest-_another')
    })()`);
        await browser.waitForElementByCss('#another');
        const text = await browser.elementByCss('#another').text();
        expect(text).toEqual('another Page');
    });
    it('should apply redirect when GSP page is navigated to client-side (external)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}`, {
            retryWaitHydration: true,
        });
        await browser.eval(`(function () {
      window.next.router.push('/gsp-blog/redirect-dest-_gsp-blog_first')
    })()`);
        await browser.waitForElementByCss('#gsp');
        const props = JSON.parse(await browser.elementByCss('#props').text());
        expect(props).toEqual({
            params: {
                post: 'first',
            },
        });
    });
    it('should not replace history of the origin page when GSSP page is navigated to client-side (internal normal)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/another?mark_as=root`, {
            retryWaitHydration: true,
        });
        await browser.eval(`(function () {
      window.next.router.push('/')
    })()`);
        await browser.waitForElementByCss('#index');
        await browser.eval(`(function () {
      window.next.router.push('/gssp-blog/redirect-dest-_another')
    })()`);
        await browser.waitForElementByCss('#another');
        await browser.eval(`(function () {
      window.history.back()
    })()`);
        const curUrl = await browser.url();
        const { pathname, search } = new URL(curUrl);
        expect(pathname + search).toEqual(`${basePath}`);
    });
    it('should not replace history of the origin page when GSSP page is navigated to client-side (external)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/another?mark_as=root`, {
            retryWaitHydration: true,
        });
        await browser.eval(`(function () {
      window.next.router.push('/')
    })()`);
        await browser.waitForElementByCss('#index');
        await browser.eval(`(function () {
      window.next.router.push('/gssp-blog/redirect-dest-_gssp-blog_first')
    })()`);
        await browser.waitForElementByCss('#gssp');
        await browser.eval(`(function () {
      window.history.back()
    })()`);
        const curUrl = await browser.url();
        const { pathname, search } = new URL(curUrl);
        expect(pathname + search).toEqual(`${basePath}`);
    });
    it('should not replace history of the origin page when GSP page is navigated to client-side (internal)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/another?mark_as=root`, {
            retryWaitHydration: true,
        });
        await browser.eval(`(function () {
      window.next.router.push('/')
    })()`);
        await browser.waitForElementByCss('#index');
        await browser.eval(`(function () {
      window.next.router.push('/gsp-blog/redirect-dest-_another')
    })()`);
        await browser.waitForElementByCss('#another');
        await browser.eval(`(function () {
      window.history.back()
    })()`);
        const curUrl = await browser.url();
        const { pathname, search } = new URL(curUrl);
        expect(pathname + search).toEqual(`${basePath}`);
    });
    it('should not replace history of the origin page when GSP page is navigated to client-side (external)', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, `${basePath}/another?mark_as=root`, {
            retryWaitHydration: true,
        });
        await browser.eval(`(function () {
      window.next.router.push('/')
    })()`);
        await browser.waitForElementByCss('#index');
        await browser.eval(`(function () {
      window.next.router.push('/gsp-blog/redirect-dest-_gsp-blog_first')
    })()`);
        await browser.waitForElementByCss('#gsp');
        await browser.eval(`(function () {
      window.history.back()
    })()`);
        const curUrl = await browser.url();
        const { pathname, search } = new URL(curUrl);
        expect(pathname + search).toEqual(`${basePath}`);
    });
};
describe('GS(S)P Redirect Support', () => {
    ;
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        runTests(true);
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await fs_extra_1.default.remove((0, path_1.join)(appDir, '.next'));
            await (0, next_test_utils_1.nextBuild)(appDir);
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        runTests(false);
        it('should error for redirect during prerendering', async () => {
            await fs_extra_1.default.mkdirp((0, path_1.join)(appDir, 'pages/invalid'));
            await fs_extra_1.default.writeFile((0, path_1.join)(appDir, 'pages', 'invalid', '[slug].js'), `
        export default function Post(props) {
          return "hi"
        }

        export const getStaticProps = ({ params }) => {
          return {
            redirect: {
              permanent: true,
              destination: '/another'
            }
          }
        }

        export const getStaticPaths = () => {
          return {
            paths: ['first', 'second'].map((slug) => ({ params: { slug } })),
            fallback: true,
          }
        }
      `);
            const { stdout, stderr } = await (0, next_test_utils_1.nextBuild)(appDir, undefined, {
                stdout: true,
                stderr: true,
            });
            const output = stdout + stderr;
            await fs_extra_1.default.remove((0, path_1.join)(appDir, 'pages/invalid'));
            expect(output).toContain('`redirect` can not be returned from getStaticProps during prerendering');
        });
    });
});
