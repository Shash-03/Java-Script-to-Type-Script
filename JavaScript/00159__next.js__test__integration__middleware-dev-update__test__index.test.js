"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const next_test_utils_1 = require("next-test-utils");
const path_1 = require("path");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
let app;
let appPort;
const context = {
    appDir: (0, path_1.join)(__dirname, '../'),
    logs: { output: '', stdout: '', stderr: '' },
    middleware: new next_test_utils_1.File((0, path_1.join)(__dirname, '../middleware.js')),
};
describe('Middleware development errors', () => {
    beforeEach(async () => {
        context.logs = { output: '', stdout: '', stderr: '' };
        appPort = await (0, next_test_utils_1.findPort)();
        app = await (0, next_test_utils_1.launchApp)(context.appDir, appPort, {
            onStdout(msg) {
                context.logs.output += msg;
                context.logs.stdout += msg;
            },
            onStderr(msg) {
                context.logs.output += msg;
                context.logs.stderr += msg;
            },
        });
    });
    afterEach(async () => {
        context.middleware.restore();
        if (app) {
            await (0, next_test_utils_1.killApp)(app);
        }
    });
    async function assertMiddlewareFetch(hasMiddleware, path = '/') {
        await (0, next_test_utils_1.check)(async () => {
            const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, path);
            expect(res.status).toBe(200);
            expect(res.headers.get('x-from-middleware')).toBe(hasMiddleware ? 'true' : null);
            return 'success';
        }, 'success');
    }
    async function assertMiddlewareRender(hasMiddleware, path = '/') {
        const browser = await (0, next_webdriver_1.default)(appPort, path);
        const fromMiddleware = await browser.elementById('from-middleware').text();
        expect(fromMiddleware).toBe(hasMiddleware ? 'true' : 'null');
    }
    describe('when middleware is removed', () => {
        beforeEach(async () => {
            await assertMiddlewareFetch(true);
            context.middleware.delete();
        });
        it('sends response correctly', async () => {
            await assertMiddlewareFetch(false);
            await assertMiddlewareRender(false);
            // assert no extra message on stderr
            expect(context.logs.stderr).not.toContain('error');
        });
    });
    describe('when middleware is removed and re-added', () => {
        beforeEach(async () => {
            await assertMiddlewareFetch(true);
            context.middleware.delete();
            await assertMiddlewareFetch(false);
            context.middleware.restore();
        });
        it('sends response correctly', async () => {
            await assertMiddlewareFetch(true);
            await assertMiddlewareRender(true);
        });
    });
    describe('when middleware is added', () => {
        beforeEach(async () => {
            context.middleware.delete();
            await assertMiddlewareFetch(false);
            context.middleware.restore();
        });
        it('sends response correctly', async () => {
            await (0, next_test_utils_1.retry)(() => assertMiddlewareFetch(true));
            await assertMiddlewareRender(true);
        });
    });
    describe('when matcher is added', () => {
        beforeEach(async () => {
            context.middleware.write(context.middleware.originalContent +
                `
        export const config = {
          matcher: '/',
        }
      `);
            await assertMiddlewareFetch(true);
            context.middleware.write(context.middleware.originalContent +
                `
        export const config = {
          matcher: '/asdf',
        }
      `);
        });
        it('sends response correctly', async () => {
            await (0, next_test_utils_1.retry)(() => assertMiddlewareFetch(true, '/asdf'));
            await (0, next_test_utils_1.retry)(() => assertMiddlewareRender(true, '/asdf'));
        });
    });
});
