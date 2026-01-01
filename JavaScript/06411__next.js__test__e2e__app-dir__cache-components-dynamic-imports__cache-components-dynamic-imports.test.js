"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const path = __importStar(require("path"));
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
describe('async imports in cacheComponents', () => {
    const { next, isNextStart, isNextDev } = (0, e2e_utils_1.nextTestSetup)({
        files: path.join(__dirname, 'bundled'),
    });
    if (isNextStart) {
        it('does not cause any routes to become (partially) dynamic', async () => {
            const prerenderManifest = JSON.parse(await next.readFile('.next/prerender-manifest.json'));
            // For the purpose of this test we don't consider an incomplete shell.
            const prerenderedRoutes = Object.keys(prerenderManifest.routes)
                .sort()
                .filter((route) => {
                const filename = route.replace(/^\//, '').replace(/^$/, 'index');
                try {
                    return next
                        .readFileSync(`.next/server/app/${filename}.html`)
                        .endsWith('</html>');
                }
                catch (err) {
                    if ('code' in err && err.code === 'ENOENT') {
                        // the route was prerendered, but we didn't find a HTML file for it.
                        // this means it must be a GET route handler, not a page
                        return true;
                    }
                    else {
                        throw err;
                    }
                }
            });
            expect(prerenderedRoutes).toMatchInlineSnapshot(`
       [
         "/_global-error",
         "/_not-found",
         "/inside-render/client/async-module",
         "/inside-render/client/sync-module",
         "/inside-render/route-handler/async-module",
         "/inside-render/route-handler/sync-module",
         "/inside-render/server/async-module",
         "/inside-render/server/from-node-modules/cjs/sync-module",
         "/inside-render/server/from-node-modules/esm/async-module",
         "/inside-render/server/from-node-modules/esm/sync-module",
         "/inside-render/server/sync-module",
         "/not-instrumented/middleware",
         "/outside-of-render/client/async-module",
         "/outside-of-render/client/sync-module",
         "/outside-of-render/server/async-module",
         "/outside-of-render/server/sync-module",
       ]
      `);
        });
    }
    const testPage = async (href) => {
        const browser = await next.browser(href);
        expect(await browser.elementByCss('body').text()).toBe('hello');
        if (isNextDev) {
            await (0, next_test_utils_1.retry)(async () => {
                // we shouldn't get any errors from `spawnDynamicValidationInDev`
                await (0, next_test_utils_1.waitForNoRedbox)(browser);
            });
        }
    };
    describe('inside a server component', () => {
        it('import of a sync module', async () => {
            await testPage('/inside-render/server/sync-module');
        });
        it('import of module with top-level-await', async () => {
            await testPage('/inside-render/server/async-module');
        });
        describe('dynamic import in node_modules', () => {
            describe('in an ESM package', () => {
                it('import of a sync module', async () => {
                    await testPage('/inside-render/server/from-node-modules/esm/sync-module');
                });
                it('import of module with top-level-await', async () => {
                    await testPage('/inside-render/server/from-node-modules/esm/async-module');
                });
            });
            describe('in a CJS package', () => {
                // CJS can't do top-level-await, so we're only testing sync modules
                it('import of a sync module', async () => {
                    await testPage('/inside-render/server/from-node-modules/cjs/sync-module');
                });
            });
        });
    });
    describe('inside a client component', () => {
        it('import of a sync module', async () => {
            await testPage('/inside-render/client/sync-module');
        });
        it('import of module with top-level-await', async () => {
            await testPage('/inside-render/client/async-module');
        });
    });
    describe('inside a GET route handler', () => {
        it('import of a sync module', async () => {
            const result = await next
                .fetch('/inside-render/route-handler/sync-module')
                .then((res) => res.text());
            expect(result).toBe('hello');
        });
        it('import of module with top-level-await', async () => {
            const result = await next
                .fetch('/inside-render/route-handler/async-module')
                .then((res) => res.text());
            expect(result).toBe('hello');
        });
    });
    describe('outside of render', () => {
        describe('server', () => {
            it('import of a sync module', async () => {
                await testPage('/outside-of-render/server/sync-module');
            });
            it('import of module with top-level-await', async () => {
                await testPage('/outside-of-render/server/async-module');
            });
        });
        describe('client', () => {
            it('import of a sync module', async () => {
                await testPage('/outside-of-render/client/sync-module');
            });
            it('import of module with top-level-await', async () => {
                await testPage('/outside-of-render/client/async-module');
            });
        });
    });
    describe('are not instrumented in edge', () => {
        it('middleware', async () => {
            // indirectly tests the behavior of middleware by rendering a page which the middleware matches
            await testPage('/not-instrumented/middleware');
        });
    });
});
describe('async imports in cacheComponents - external packages', () => {
    const { next, isNextStart, skipped } = (0, e2e_utils_1.nextTestSetup)({
        files: path.join(__dirname, 'external'),
        skipDeployment: true,
        skipStart: true,
    });
    if (skipped)
        return;
    // This is currently expected to fail because we can only track `import()` in bundled code,
    // and packages marked as external aren't bundled.
    it('does not instrument import() in external packages', async () => {
        const expectedError = 'https://nextjs.org/docs/messages/blocking-route';
        if (isNextStart) {
            // in prod, we fail during the build
            await expect(() => next.start()).rejects.toThrow();
            expect(next.cliOutput).toContain(expectedError);
        }
        else {
            // in dev, we fail when visiting the page
            await next.start();
            await next.browser('/');
            await (0, next_test_utils_1.retry)(() => expect(next.cliOutput).toContain(expectedError));
        }
    });
});
