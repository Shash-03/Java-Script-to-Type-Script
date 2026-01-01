"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const glob_1 = __importDefault(require("glob"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const cheerio_1 = __importDefault(require("cheerio"));
const path_1 = require("path");
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const node_fetch_1 = __importDefault(require("node-fetch"));
describe('required server files i18n', () => {
    let next;
    let server;
    let appPort;
    let errors = [];
    let requiredFilesManifest;
    beforeAll(async () => {
        let wasmPkgIsAvailable = false;
        process.env.NEXT_PRIVATE_TEST_HEADERS = '1';
        const res = await (0, node_fetch_1.default)(`https://registry.npmjs.com/@next/swc-wasm-nodejs/-/swc-wasm-nodejs-${require('next/package.json').version}.tgz`, {
            method: 'HEAD',
        });
        if (res.status === 200) {
            wasmPkgIsAvailable = true;
            console.warn(`Testing wasm fallback handling`);
        }
        next = await (0, e2e_utils_1.createNext)({
            files: {
                pages: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'pages')),
                lib: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'lib')),
                'data.txt': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'data.txt')),
            },
            packageJson: {
                scripts: {
                    build: wasmPkgIsAvailable
                        ? 'rm -rfv node_modules/@next/swc && next build'
                        : 'next build',
                },
            },
            installCommand: 'pnpm i',
            buildCommand: 'pnpm build',
            nextConfig: {
                i18n: {
                    locales: ['en', 'fr'],
                    defaultLocale: 'en',
                },
                output: 'standalone',
                async rewrites() {
                    return [
                        {
                            source: '/some-catch-all/:path*',
                            destination: '/',
                        },
                        {
                            source: '/to-dynamic/:path',
                            destination: '/dynamic/:path',
                        },
                    ];
                },
            },
        });
        await next.stop();
        requiredFilesManifest = JSON.parse(await next.readFile('.next/required-server-files.json'));
        await fs_extra_1.default.move((0, path_1.join)(next.testDir, '.next/standalone'), (0, path_1.join)(next.testDir, 'standalone'));
        for (const file of await fs_extra_1.default.readdir(next.testDir)) {
            if (file !== 'standalone') {
                await fs_extra_1.default.remove((0, path_1.join)(next.testDir, file));
                console.log('removed', file);
            }
        }
        const files = glob_1.default.sync('**/*', {
            cwd: (0, path_1.join)(next.testDir, 'standalone/.next/server/pages'),
            dot: true,
        });
        for (const file of files) {
            if (file.endsWith('.json') || file.endsWith('.html')) {
                await fs_extra_1.default.remove((0, path_1.join)(next.testDir, '.next/server', file));
            }
        }
        const testServer = (0, path_1.join)(next.testDir, 'standalone/server.js');
        await fs_extra_1.default.writeFile(testServer, (await fs_extra_1.default.readFile(testServer, 'utf8')).replace('port:', 'minimalMode: true,port:'));
        appPort = await (0, next_test_utils_1.findPort)();
        server = await (0, next_test_utils_1.initNextServerScript)(testServer, /- Local:/, {
            ...process.env,
            PORT: `${appPort}`,
        }, undefined, {
            cwd: next.testDir,
            onStderr(msg) {
                errors.push(msg);
            },
        });
    });
    afterAll(async () => {
        delete process.env.NEXT_PRIVATE_TEST_HEADERS;
        await next.destroy();
        if (server)
            await (0, next_test_utils_1.killApp)(server);
    });
    it('should not apply locale redirect in minimal mode', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/', undefined, {
            redirect: 'manual',
            headers: {
                'accept-language': 'fr',
            },
        });
        expect(res.status).toBe(200);
        expect(await res.text()).toContain('index page');
        const resCookie = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/', undefined, {
            redirect: 'manual',
            headers: {
                'accept-language': 'en',
                cookie: 'NEXT_LOCALE=fr',
            },
        });
        expect(resCookie.status).toBe(200);
        expect(await resCookie.text()).toContain('index page');
    });
    it('should output required-server-files manifest correctly', async () => {
        expect(requiredFilesManifest.version).toBe(1);
        expect(Array.isArray(requiredFilesManifest.files)).toBe(true);
        expect(Array.isArray(requiredFilesManifest.ignore)).toBe(true);
        expect(requiredFilesManifest.files.length).toBeGreaterThan(0);
        expect(requiredFilesManifest.ignore.length).toBe(0);
        expect(typeof requiredFilesManifest.config.configFile).toBe('undefined');
        expect(typeof requiredFilesManifest.config.trailingSlash).toBe('boolean');
        expect(typeof requiredFilesManifest.appDir).toBe('string');
    });
    it('should set correct SWR headers with notFound gsp', async () => {
        await next.patchFile('standalone/data.txt', 'show');
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/gsp', undefined, {
            redirect: 'manual',
        });
        expect(res.status).toBe(200);
        expect(res.headers.get('cache-control')).toBe('s-maxage=1, stale-while-revalidate=31535999');
        await (0, next_test_utils_1.waitFor)(2000);
        await next.patchFile('standalone/data.txt', 'hide');
        const res2 = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/gsp', undefined, {
            redirect: 'manual',
        });
        expect(res2.status).toBe(404);
        expect(res2.headers.get('cache-control')).toBe('s-maxage=1, stale-while-revalidate=31535999');
    });
    it('should set correct SWR headers with notFound gssp', async () => {
        await next.patchFile('standalone/data.txt', 'show');
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/gssp', undefined, {
            redirect: 'manual',
        });
        expect(res.status).toBe(200);
        expect(res.headers.get('cache-control')).toBe('s-maxage=1, stale-while-revalidate=31535999');
        await next.patchFile('standalone/data.txt', 'hide');
        const res2 = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/gssp', undefined, {
            redirect: 'manual',
        });
        await next.patchFile('standalone/data.txt', 'show');
        expect(res2.status).toBe(404);
        expect(res2.headers.get('cache-control')).toBe('s-maxage=1, stale-while-revalidate=31535999');
    });
    it('should render SSR page correctly', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/gssp');
        const $ = cheerio_1.default.load(html);
        const data = JSON.parse($('#props').text());
        expect($('#gssp').text()).toBe('getServerSideProps page');
        expect(data.hello).toBe('world');
        const html2 = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/gssp');
        const $2 = cheerio_1.default.load(html2);
        const data2 = JSON.parse($2('#props').text());
        expect($2('#gssp').text()).toBe('getServerSideProps page');
        expect(isNaN(data2.random)).toBe(false);
        expect(data2.random).not.toBe(data.random);
    });
    it('should render dynamic SSR page correctly', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/dynamic/first');
        const $ = cheerio_1.default.load(html);
        const data = JSON.parse($('#props').text());
        expect($('#dynamic').text()).toBe('dynamic page');
        expect($('#slug').text()).toBe('first');
        expect(data.hello).toBe('world');
        const html2 = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/dynamic/second');
        const $2 = cheerio_1.default.load(html2);
        const data2 = JSON.parse($2('#props').text());
        expect($2('#dynamic').text()).toBe('dynamic page');
        expect($2('#slug').text()).toBe('second');
        expect(isNaN(data2.random)).toBe(false);
        expect(data2.random).not.toBe(data.random);
    });
    it('should render fallback page correctly', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/fallback/first');
        const $ = cheerio_1.default.load(html);
        const data = JSON.parse($('#props').text());
        expect($('#fallback').text()).toBe('fallback page');
        expect($('#slug').text()).toBe('first');
        expect(data.hello).toBe('world');
        await (0, next_test_utils_1.waitFor)(2000);
        const html2 = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/fallback/first');
        const $2 = cheerio_1.default.load(html2);
        const data2 = JSON.parse($2('#props').text());
        expect($2('#fallback').text()).toBe('fallback page');
        expect($2('#slug').text()).toBe('first');
        expect(isNaN(data2.random)).toBe(false);
        expect(data2.random).not.toBe(data.random);
        const html3 = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/fallback/second');
        const $3 = cheerio_1.default.load(html3);
        const data3 = JSON.parse($3('#props').text());
        expect($3('#fallback').text()).toBe('fallback page');
        expect($3('#slug').text()).toBe('second');
        expect(isNaN(data3.random)).toBe(false);
        const { pageProps: data4 } = JSON.parse(await (0, next_test_utils_1.renderViaHTTP)(appPort, `/_next/data/${next.buildId}/en/fallback/third.json`));
        expect(data4.hello).toBe('world');
        expect(data4.slug).toBe('third');
    });
    it('should render SSR page correctly with x-matched-path', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/some-other-path', undefined, {
            headers: {
                'x-matched-path': '/gssp',
            },
        });
        const $ = cheerio_1.default.load(html);
        const data = JSON.parse($('#props').text());
        expect($('#gssp').text()).toBe('getServerSideProps page');
        expect(data.hello).toBe('world');
        const html2 = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/some-other-path', undefined, {
            headers: {
                'x-matched-path': '/gssp',
            },
        });
        const $2 = cheerio_1.default.load(html2);
        const data2 = JSON.parse($2('#props').text());
        expect($2('#gssp').text()).toBe('getServerSideProps page');
        expect(isNaN(data2.random)).toBe(false);
        expect(data2.random).not.toBe(data.random);
    });
    it('should render dynamic SSR page correctly with x-matched-path', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/some-other-path?nxtPslug=first', undefined, {
            headers: {
                'x-matched-path': '/dynamic/[slug]',
            },
        });
        const $ = cheerio_1.default.load(html);
        const data = JSON.parse($('#props').text());
        expect($('#dynamic').text()).toBe('dynamic page');
        expect($('#slug').text()).toBe('first');
        expect(data.hello).toBe('world');
        const html2 = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/some-other-path?nxtPslug=second', undefined, {
            headers: {
                'x-matched-path': '/dynamic/[slug]',
            },
        });
        const $2 = cheerio_1.default.load(html2);
        const data2 = JSON.parse($2('#props').text());
        expect($2('#dynamic').text()).toBe('dynamic page');
        expect($2('#slug').text()).toBe('second');
        expect(isNaN(data2.random)).toBe(false);
        expect(data2.random).not.toBe(data.random);
        const html3 = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/some-other-path?nxtPslug=second', undefined, {
            headers: {
                'x-matched-path': '/dynamic/[slug]?slug=%5Bslug%5D.json',
            },
        });
        const $3 = cheerio_1.default.load(html3);
        const data3 = JSON.parse($3('#props').text());
        expect($3('#dynamic').text()).toBe('dynamic page');
        expect($3('#slug').text()).toBe('second');
        expect(isNaN(data3.random)).toBe(false);
        expect(data3.random).not.toBe(data.random);
    });
    it('should render fallback page correctly with x-matched-path and routes-matches', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/fallback/first', undefined, {
            headers: {
                'x-matched-path': '/fallback/first',
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({
                    slug: 'first',
                }).toString(),
            },
        });
        const $ = cheerio_1.default.load(html);
        const data = JSON.parse($('#props').text());
        expect($('#fallback').text()).toBe('fallback page');
        expect($('#slug').text()).toBe('first');
        expect(data.hello).toBe('world');
        const html2 = await (0, next_test_utils_1.renderViaHTTP)(appPort, `/fallback/[slug]`, undefined, {
            headers: {
                'x-matched-path': '/fallback/[slug]',
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({
                    slug: 'second',
                }).toString(),
            },
        });
        const $2 = cheerio_1.default.load(html2);
        const data2 = JSON.parse($2('#props').text());
        expect($2('#fallback').text()).toBe('fallback page');
        expect($2('#slug').text()).toBe('second');
        expect(isNaN(data2.random)).toBe(false);
        expect(data2.random).not.toBe(data.random);
    });
    it('should return data correctly with x-matched-path', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `/_next/data/${next.buildId}/en/dynamic/first.json?${(0, next_test_utils_1.createNowRouteMatches)({ slug: 'first' }).toString()}`, undefined, {
            headers: {
                'x-matched-path': '/dynamic/[slug]',
            },
        });
        const { pageProps: data } = await res.json();
        expect(data.slug).toBe('first');
        expect(data.hello).toBe('world');
        const res2 = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `/_next/data/${next.buildId}/en/fallback/[slug].json`, undefined, {
            headers: {
                'x-matched-path': `/_next/data/${next.buildId}/en/fallback/[slug].json`,
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({
                    slug: 'second',
                }).toString(),
            },
        });
        const { pageProps: data2 } = await res2.json();
        expect(data2.slug).toBe('second');
        expect(data2.hello).toBe('world');
    });
    it('should render fallback optional catch-all route correctly with x-matched-path and routes-matches', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/catch-all/[[...rest]]', undefined, {
            headers: {
                'x-matched-path': '/catch-all/[[...rest]]',
                'x-now-route-matches': '',
            },
        });
        const $ = cheerio_1.default.load(html);
        const data = JSON.parse($('#props').text());
        expect($('#catch-all').text()).toBe('optional catch-all page');
        expect(data.params).toEqual({});
        expect(data.hello).toBe('world');
        const html2 = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/catch-all/[[...rest]]', undefined, {
            headers: {
                'x-matched-path': '/catch-all/[[...rest]]',
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({
                    rest: 'hello',
                }).toString(),
            },
        });
        const $2 = cheerio_1.default.load(html2);
        const data2 = JSON.parse($2('#props').text());
        expect($2('#catch-all').text()).toBe('optional catch-all page');
        expect(data2.params).toEqual({ rest: ['hello'] });
        expect(isNaN(data2.random)).toBe(false);
        expect(data2.random).not.toBe(data.random);
        const html3 = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/catch-all/[[...rest]]', undefined, {
            headers: {
                'x-matched-path': '/catch-all/[[...rest]]',
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({
                    rest: 'hello/world',
                }).toString(),
            },
        });
        const $3 = cheerio_1.default.load(html3);
        const data3 = JSON.parse($3('#props').text());
        expect($3('#catch-all').text()).toBe('optional catch-all page');
        expect(data3.params).toEqual({ rest: ['hello', 'world'] });
        expect(isNaN(data3.random)).toBe(false);
        expect(data3.random).not.toBe(data.random);
    });
    it('should return data correctly with x-matched-path for optional catch-all route', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `/_next/data/${next.buildId}/en/catch-all.json`, undefined, {
            headers: {
                'x-matched-path': '/en/catch-all/[[...rest]]',
            },
        });
        const { pageProps: data } = await res.json();
        expect(data.params).toEqual({});
        expect(data.hello).toBe('world');
        const res2 = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `/_next/data/${next.buildId}/en/catch-all/[[...rest]].json`, undefined, {
            headers: {
                'x-matched-path': `/_next/data/${next.buildId}/en/catch-all/[[...rest]].json`,
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({
                    rest: 'hello',
                }).toString(),
            },
        });
        const { pageProps: data2 } = await res2.json();
        expect(data2.params).toEqual({ rest: ['hello'] });
        expect(data2.hello).toBe('world');
        const res3 = await (0, next_test_utils_1.fetchViaHTTP)(appPort, `/_next/data/${next.buildId}/en/catch-all/[[...rest]].json`, undefined, {
            headers: {
                'x-matched-path': `/_next/data/${next.buildId}/en/catch-all/[[...rest]].json`,
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({
                    rest: 'hello/world',
                }).toString(),
            },
        });
        const { pageProps: data3 } = await res3.json();
        expect(data3.params).toEqual({ rest: ['hello', 'world'] });
        expect(data3.hello).toBe('world');
    });
    it('should not apply trailingSlash redirect', async () => {
        for (const path of [
            '/',
            '/dynamic/another/',
            '/dynamic/another',
            '/fallback/first/',
            '/fallback/first',
            '/fallback/another/',
            '/fallback/another',
        ]) {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, path, undefined, {
                redirect: 'manual',
            });
            expect(res.status).toBe(200);
        }
    });
    it('should normalize catch-all rewrite query values correctly', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/some-catch-all/hello/world', {
            path: 'hello/world',
        }, {
            headers: {
                'x-matched-path': '/gssp',
            },
        });
        const $ = cheerio_1.default.load(html);
        expect(JSON.parse($('#router').text()).query.path).toEqual([
            'hello',
            'world',
        ]);
    });
    it('should handle bad request correctly with rewrite', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/to-dynamic/%c0.%c0.', Object.fromEntries((0, next_test_utils_1.createNowRouteMatches)({
            path: '%c0.%c0.',
        })), {
            headers: {
                'x-matched-path': '/dynamic/[slug]',
            },
        });
        expect(res.status).toBe(400);
        expect(await res.text()).toContain('Bad Request');
    });
    it('should bubble error correctly for gip page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/errors/gip', { crash: '1' });
        expect(res.status).toBe(500);
        expect(await res.text()).toBe('Internal Server Error');
        await (0, next_test_utils_1.check)(() => errors.join('').includes('gip hit an oops')
            ? 'success'
            : errors.join('\n'), 'success');
    });
    it('should bubble error correctly for gssp page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/errors/gssp', { crash: '1' });
        expect(res.status).toBe(500);
        expect(await res.text()).toBe('Internal Server Error');
        await (0, next_test_utils_1.check)(() => errors.join('\n').includes('gssp hit an oops')
            ? 'success'
            : errors.join('\n'), 'success');
    });
    it('should bubble error correctly for gsp page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/errors/gsp/crash');
        expect(res.status).toBe(500);
        expect(await res.text()).toBe('Internal Server Error');
        await (0, next_test_utils_1.check)(() => errors.join('\n').includes('gsp hit an oops')
            ? 'success'
            : errors.join('\n'), 'success');
    });
    it('should bubble error correctly for API page', async () => {
        errors = [];
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/api/error');
        expect(res.status).toBe(500);
        expect(await res.text()).toBe('Internal Server Error');
        await (0, next_test_utils_1.check)(() => errors.join('\n').includes('some error from /api/error')
            ? 'success'
            : errors.join('\n'), 'success');
    });
    it('should normalize optional values correctly for SSP page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/optional-ssp', Object.fromEntries((0, next_test_utils_1.createNowRouteMatches)({
            rest: '',
        }, {
            another: 'value',
        })), {
            headers: {
                'x-matched-path': '/optional-ssp/[[...rest]]',
            },
        });
        const html = await res.text();
        const $ = cheerio_1.default.load(html);
        const props = JSON.parse($('#props').text());
        expect(props.params).toEqual({});
        expect(props.query).toEqual({ another: 'value' });
    });
    it('should normalize optional values correctly for SSG page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/en/optional-ssg/[[...rest]]', undefined, {
            headers: {
                'x-matched-path': '/en/optional-ssg/[[...rest]]',
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({}, {
                    nextLocale: 'en',
                }).toString(),
            },
        });
        const html = await res.text();
        const $ = cheerio_1.default.load(html);
        const props = JSON.parse($('#props').text());
        expect(props.params).toEqual({});
    });
    it('should normalize optional values correctly for nested optional SSG page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/en/[slug]/social/[[...rest]]', undefined, {
            headers: {
                'x-matched-path': '/en/[slug]/social/[[...rest]]',
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({ slug: 'user-123' }, { nextLocale: 'en' }).toString(),
            },
        });
        const html = await res.text();
        const $ = cheerio_1.default.load(html);
        const props = JSON.parse($('#props').text());
        expect(props.params).toEqual({
            slug: 'user-123',
        });
        expect($('#page').text()).toBe('/[slug]/social/[[...rest]]');
    });
    it('should normalize optional values correctly for SSG page with encoded slash', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/optional-ssg/[[...rest]]', undefined, {
            headers: {
                'x-matched-path': '/optional-ssg/[[...rest]]',
                'x-now-route-matches': 'nxtPrest=en%2Fes%2Fhello%252Fworld',
            },
        });
        const html = await res.text();
        const $ = cheerio_1.default.load(html);
        const props = JSON.parse($('#props').text());
        expect(props.params).toEqual({
            rest: ['en', 'es', 'hello/world'],
        });
    });
    it('should normalize optional values correctly for API page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/api/optional', Object.fromEntries((0, next_test_utils_1.createNowRouteMatches)({
            rest: '',
        }, {
            another: 'value',
        })), {
            headers: {
                'x-matched-path': '/api/optional/[[...rest]]',
            },
        });
        const json = await res.json();
        expect(json.query).toEqual({ another: 'value' });
        expect(json.url).toBe('/api/optional?another=value');
    });
    it('should match the index page correctly', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/', undefined, {
            headers: {
                'x-matched-path': '/index',
            },
            redirect: 'manual',
        });
        const html = await res.text();
        const $ = cheerio_1.default.load(html);
        expect($('#index').text()).toBe('index page');
    });
    it('should match the root dyanmic page correctly', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/slug-1', undefined, {
            headers: {
                'x-matched-path': '/[slug]',
            },
            redirect: 'manual',
        });
        const html = await res.text();
        const $ = cheerio_1.default.load(html);
        expect($('#slug-page').text()).toBe('[slug] page');
    });
    it('should have the correct asPath for fallback page', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/en/fallback/[slug]', undefined, {
            headers: {
                'x-matched-path': '/en/fallback/[slug]',
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({
                    slug: 'another',
                }, {
                    nextLocale: 'en',
                }).toString(),
            },
            redirect: 'manual',
        });
        const html = await res.text();
        const $ = cheerio_1.default.load(html);
        expect($('#fallback').text()).toBe('fallback page');
        expect($('#slug').text()).toBe('another');
        expect(JSON.parse($('#router').text()).asPath).toBe('/fallback/another');
        expect(JSON.parse($('#router').text()).query.slug).toBe('another');
        expect(JSON.parse($('#router').text()).locale).toBe('en');
    });
    it('should have the correct asPath for fallback page locale', async () => {
        const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/fr/fallback/[slug]', undefined, {
            headers: {
                'x-matched-path': '/fr/fallback/[slug]',
                'x-now-route-matches': (0, next_test_utils_1.createNowRouteMatches)({
                    slug: 'another',
                }, {
                    nextLocale: 'fr',
                }).toString(),
            },
            redirect: 'manual',
        });
        const html = await res.text();
        const $ = cheerio_1.default.load(html);
        expect($('#fallback').text()).toBe('fallback page');
        expect($('#slug').text()).toBe('another');
        expect(JSON.parse($('#router').text()).asPath).toBe('/fallback/another');
        expect(JSON.parse($('#router').text()).query.slug).toBe('another');
        expect(JSON.parse($('#router').text()).locale).toBe('fr');
    });
});
