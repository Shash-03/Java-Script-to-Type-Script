"use strict";
var __addDisposableResource = (this && this.__addDisposableResource) || function (env, value, async) {
    if (value !== null && value !== void 0) {
        if (typeof value !== "object" && typeof value !== "function") throw new TypeError("Object expected.");
        var dispose, inner;
        if (async) {
            if (!Symbol.asyncDispose) throw new TypeError("Symbol.asyncDispose is not defined.");
            dispose = value[Symbol.asyncDispose];
        }
        if (dispose === void 0) {
            if (!Symbol.dispose) throw new TypeError("Symbol.dispose is not defined.");
            dispose = value[Symbol.dispose];
            if (async) inner = dispose;
        }
        if (typeof dispose !== "function") throw new TypeError("Object not disposable.");
        if (inner) dispose = function() { try { inner.call(this); } catch (e) { return Promise.reject(e); } };
        env.stack.push({ value: value, dispose: dispose, async: async });
    }
    else if (async) {
        env.stack.push({ async: true });
    }
    return value;
};
var __disposeResources = (this && this.__disposeResources) || (function (SuppressedError) {
    return function (env) {
        function fail(e) {
            env.error = env.hasError ? new SuppressedError(e, env.error, "An error was suppressed during disposal.") : e;
            env.hasError = true;
        }
        var r, s = 0;
        function next() {
            while (r = env.stack.pop()) {
                try {
                    if (!r.async && s === 1) return s = 0, env.stack.push(r), Promise.resolve().then(next);
                    if (r.dispose) {
                        var result = r.dispose.call(r.value);
                        if (r.async) return s |= 2, Promise.resolve(result).then(next, function(e) { fail(e); return next(); });
                    }
                    else s |= 1;
                }
                catch (e) {
                    fail(e);
                }
            }
            if (s === 1) return env.hasError ? Promise.reject(env.error) : Promise.resolve();
            if (env.hasError) throw env.error;
        }
        return next();
    };
})(typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
});
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const development_sandbox_1 = require("development-sandbox");
const path_1 = __importDefault(require("path"));
jest.setTimeout(240 * 1000);
describe('Error overlay - RSC build errors', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({
        files: new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'fixtures', 'app-hmr-changes')),
        dependencies: {
            '@next/mdx': 'canary',
            'react-wrap-balancer': '^0.2.4',
            'react-tweet': '^3.2.0',
            '@mdx-js/react': '^2.3.0',
            tailwindcss: '^3.2.6',
            typescript: 'latest',
            '@types/react': '^18.0.28',
            '@types/react-dom': '^18.0.10',
            'image-size': '^1.0.2',
            autoprefixer: '^10.4.13',
        },
        skipStart: true,
    });
    (process.env.IS_TURBOPACK_TEST ? describe : describe.skip)('Skipped in webpack', () => {
        it('should handle successive HMR changes with errors correctly', async () => {
            const env_1 = { stack: [], error: void 0, hasError: false };
            try {
                const sandbox = __addDisposableResource(env_1, await (0, development_sandbox_1.createSandbox)(next, undefined, '/2020/develop-preview-test'), true);
                const { session } = sandbox;
                expect(await session.evaluate('document.documentElement.innerHTML')).toContain('A few years ago I tweeted');
                const pagePath = 'app/(post)/2020/develop-preview-test/page.mdx';
                const originalPage = await next.readFile(pagePath);
                const break1 = originalPage.replace('break 1', '<Figure>');
                await session.patch(pagePath, break1);
                const break2 = break1.replace('{/* break point 2 */}', '<Figure />');
                await session.patch(pagePath, break2);
                for (let i = 0; i < 5; i++) {
                    await session.patch(pagePath, break2.replace('break 3', '<Hello />'));
                    await session.patch(pagePath, break2);
                    await session.waitForRedbox();
                    await session.patch(pagePath, break1);
                    await session.patch(pagePath, originalPage);
                    await session.waitForNoRedbox();
                }
                expect(await session.evaluate('document.documentElement.innerHTML')).toContain('A few years ago I tweeted');
            }
            catch (e_1) {
                env_1.error = e_1;
                env_1.hasError = true;
            }
            finally {
                const result_1 = __disposeResources(env_1);
                if (result_1)
                    await result_1;
            }
        });
    });
});
