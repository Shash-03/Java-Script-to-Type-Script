"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-env jest */
const path_1 = require("path");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const next_test_utils_1 = require("next-test-utils");
const e2e_utils_1 = require("e2e-utils");
const itif = (condition) => (condition ? it : it.skip);
const isModeDeploy = process.env.NEXT_TEST_MODE === 'deploy';
describe('Middleware custom matchers', () => {
    let next;
    if (global.isNextDeploy && process.env.TEST_NODE_MIDDLEWARE) {
        return it('should skip deploy for now', () => { });
    }
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, '../app')),
            overrideFiles: process.env.TEST_NODE_MIDDLEWARE
                ? {
                    'middleware.js': new e2e_utils_1.FileRef((0, path_1.join)(__dirname, '../app/middleware-node.js')),
                }
                : {},
        });
    });
    afterAll(() => next.destroy());
    const runTests = () => {
        it('should match missing header correctly', async () => {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/missing-match-1');
            expect(res.headers.get('x-from-middleware')).toBeDefined();
            const res2 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/missing-match-1', undefined, {
                headers: {
                    hello: 'world',
                },
            });
            expect(res2.headers.get('x-from-middleware')).toBeFalsy();
            const res3 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/');
            expect(res3.headers.get('x-from-middleware')).toBeDefined();
            const res4 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/', undefined, {
                headers: {
                    purpose: 'prefetch',
                },
            });
            expect(res4.headers.get('x-from-middleware')).toBeFalsy();
        });
        it('should match missing query correctly', async () => {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/missing-match-2');
            expect(res.headers.get('x-from-middleware')).toBeDefined();
            const res2 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/missing-match-2', {
                test: 'value',
            });
            expect(res2.headers.get('x-from-middleware')).toBeFalsy();
        });
        it('should match source path', async () => {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/source-match');
            expect(res.status).toBe(200);
            expect(res.headers.get('x-from-middleware')).toBeDefined();
        });
        it('should match has header', async () => {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-1', undefined, {
                headers: {
                    'x-my-header': 'hello world!!',
                },
            });
            expect(res.status).toBe(200);
            expect(res.headers.get('x-from-middleware')).toBeDefined();
            const res2 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-1');
            expect(res2.status).toBe(404);
        });
        it('should match has query', async () => {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-2', {
                'my-query': 'hellooo',
            });
            expect(res.status).toBe(200);
            expect(res.headers.get('x-from-middleware')).toBeDefined();
            const res2 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-2');
            expect(res2.status).toBe(404);
        });
        it('should match has cookie', async () => {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-3', undefined, {
                headers: {
                    cookie: 'loggedIn=true',
                },
            });
            expect(res.status).toBe(200);
            expect(res.headers.get('x-from-middleware')).toBeDefined();
            const res2 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-3', undefined, {
                headers: {
                    cookie: 'loggedIn=false',
                },
            });
            expect(res2.status).toBe(404);
        });
        // Cannot modify host when testing with real deployment
        itif(!isModeDeploy)('should match has host', async () => {
            const res1 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-4');
            expect(res1.status).toBe(404);
            const res = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-4', undefined, {
                headers: {
                    host: 'example.com',
                },
            });
            expect(res.status).toBe(200);
            expect(res.headers.get('x-from-middleware')).toBeDefined();
            const res2 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-4', undefined, {
                headers: {
                    host: 'example.org',
                },
            });
            expect(res2.status).toBe(404);
        });
        it('should match has header value', async () => {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-5', undefined, {
                headers: {
                    hasParam: 'with-params',
                },
            });
            expect(res.status).toBe(200);
            expect(res.headers.get('x-from-middleware')).toBeDefined();
            const res2 = await (0, next_test_utils_1.fetchViaHTTP)(next.url, '/has-match-5', undefined, {
                headers: {
                    hasParam: 'without-params',
                },
            });
            expect(res2.status).toBe(404);
        });
        // FIXME: Test fails on Vercel deployment for now.
        // See https://linear.app/vercel/issue/EC-160/header-value-set-on-middleware-is-not-propagated-on-client-request-of
        itif(!isModeDeploy)('should match has query on client routing', async () => {
            const browser = await (0, next_webdriver_1.default)(next.url, '/routes');
            await browser.eval('window.__TEST_NO_RELOAD = true');
            await browser.elementById('has-match-2').click();
            const fromMiddleware = await browser
                .elementById('from-middleware')
                .text();
            expect(fromMiddleware).toBe('true');
            const noReload = await browser.eval('window.__TEST_NO_RELOAD');
            expect(noReload).toBe(true);
        });
        itif(!isModeDeploy)('should match has cookie on client routing', async () => {
            const browser = await (0, next_webdriver_1.default)(next.url, '/routes');
            await browser.addCookie({ name: 'loggedIn', value: 'true' });
            await browser.refresh();
            await browser.eval('window.__TEST_NO_RELOAD = true');
            await browser.elementById('has-match-3').click();
            const fromMiddleware = await browser
                .elementById('from-middleware')
                .text();
            expect(fromMiddleware).toBe('true');
            const noReload = await browser.eval('window.__TEST_NO_RELOAD');
            expect(noReload).toBe(true);
        });
    };
    runTests();
});
