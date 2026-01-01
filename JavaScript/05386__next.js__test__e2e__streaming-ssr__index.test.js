"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const isNextProd = !global.isNextDev && !global.isNextDeploy;
describe('streaming SSR with custom next configs', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({
        files: (0, path_1.join)(__dirname, 'streaming-ssr'),
    });
    it('should match more specific route along with dynamic routes', async () => {
        const res1 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/api/user/login');
        const res2 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/api/user/any');
        expect(await res1.text()).toBe('login');
        expect(await res2.text()).toBe('[id]');
    });
    it('should render styled-jsx styles in streaming', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/');
        expect(html).toMatch(/color:(?:blue|#00f)/);
    });
    it('should redirect paths without trailing-slash and render when slash is appended', async () => {
        const page = '/hello';
        const redirectRes = await (0, next_test_utils_1.fetchViaHTTP)(next.url, page, {}, { redirect: 'manual' });
        const res = await (0, next_test_utils_1.fetchViaHTTP)(next.url, page + '/');
        const html = await res.text();
        expect(redirectRes.status).toBe(308);
        expect(res.status).toBe(200);
        expect(html).toContain('hello nextjs');
        expect(html).toContain('home');
    });
    it('should render next/router correctly in edge runtime', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/router');
        expect(html).toContain('link');
    });
    it('should render multi-byte characters correctly in streaming', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/multi-byte');
        expect(html).toContain('マルチバイト'.repeat(28));
    });
    if (global.isNextDev) {
        it('should work with custom document', async () => {
            await next.patchFile('pages/_document.js', `
      import { Html, Head, Main, NextScript } from 'next/document'

      export default function Document() {
        return (
          <Html>
            <Head />
            <body>
              <Main />
              <NextScript />
            </body>
          </Html>
        )
      }
    `);
            await (0, next_test_utils_1.check)(async () => {
                return await (0, next_test_utils_1.renderViaHTTP)(next.url, '/');
            }, /index/);
            await next.deleteFile('pages/_document.js');
        });
    }
});
if (isNextProd) {
    describe('streaming SSR with custom server', () => {
        let next;
        let server;
        let appPort;
        beforeAll(async () => {
            next = await (0, e2e_utils_1.createNext)({
                files: (0, path_1.join)(__dirname, 'custom-server'),
            });
            await next.stop();
            const testServer = (0, path_1.join)(next.testDir, 'server.js');
            appPort = await (0, next_test_utils_1.findPort)();
            server = await (0, next_test_utils_1.initNextServerScript)(testServer, /Listening/, {
                ...process.env,
                PORT: appPort,
            }, undefined, {
                cwd: next.testDir,
            });
        });
        afterAll(async () => {
            await next.destroy();
            if (server)
                await (0, next_test_utils_1.killApp)(server);
        });
        it('should render page correctly under custom server', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            expect(html).toContain('streaming');
        });
    });
    describe('react 18 streaming SSR in minimal mode with node runtime', () => {
        let next;
        beforeAll(async () => {
            if (isNextProd) {
                process.env.NEXT_PRIVATE_MINIMAL_MODE = '1';
            }
            next = await (0, e2e_utils_1.createNext)({
                files: {
                    'pages/index.js': `
          export default function Page() {
            return <p>streaming</p>
          }
          export async function getServerSideProps() {
            return { props: {} }
          }`,
                },
                nextConfig: {
                    webpack(config, { nextRuntime }) {
                        const path = require('path');
                        const fs = require('fs');
                        const runtimeFilePath = path.join(__dirname, 'runtimes.txt');
                        let runtimeContent = '';
                        try {
                            runtimeContent = fs.readFileSync(runtimeFilePath, 'utf8');
                            runtimeContent += '\n';
                        }
                        catch (_) { }
                        runtimeContent += nextRuntime || 'client';
                        fs.writeFileSync(runtimeFilePath, runtimeContent);
                        return config;
                    },
                },
            });
        });
        afterAll(() => {
            if (isNextProd) {
                delete process.env.NEXT_PRIVATE_MINIMAL_MODE;
            }
            next.destroy();
        });
        (process.env.IS_TURBOPACK_TEST ? it.skip : it)('should pass correct nextRuntime values', async () => {
            const content = await next.readFile('runtimes.txt');
            // eslint-disable-next-line jest/no-standalone-expect
            expect(content.split('\n').sort()).toEqual(['client', 'edge', 'nodejs']);
        });
        it('should generate html response by streaming correctly', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/');
            expect(html).toContain('streaming');
        });
        if (isNextProd) {
            it('should have generated a static 404 page', async () => {
                expect(await next.readFile('.next/server/pages/404.html')).toBeTruthy();
                const res = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/non-existent');
                expect(res.status).toBe(404);
                expect(await res.text()).toContain('This page could not be found');
            });
        }
    });
}
