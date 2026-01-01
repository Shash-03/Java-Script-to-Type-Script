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
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const path_1 = require("path");
const development_sandbox_1 = require("development-sandbox");
const outdent_1 = require("outdent");
const next_test_utils_1 = require("../../../lib/next-test-utils");
describe('app-root-param-getters - multiple roots', () => {
    const { next, isNextDev, isTurbopack } = (0, e2e_utils_1.nextTestSetup)({
        files: (0, path_1.join)(__dirname, 'fixtures', 'multiple-roots'),
    });
    it('should have root params on dashboard pages', async () => {
        const $ = await next.render$('/dashboard/1');
        expect($('body').text()).toContain('Dashboard Root');
        expect($('p').text()).toBe(`hello world ${JSON.stringify({ id: '1' })}`);
    });
    it('should not have root params on marketing pages', async () => {
        const $ = await next.render$('/landing');
        expect($('body').text()).toContain('Marketing Root');
        expect($('p').text()).toBe('hello world {}');
    });
    if (isNextDev) {
        it('should add getters when new root layouts are added or renamed', async () => {
            const env_1 = { stack: [], error: void 0, hasError: false };
            try {
                // Start on the dashboard page, which uses root param getters.
                // This forces the bundler to generate 'next/root-params'.
                const sandbox = __addDisposableResource(env_1, await (0, development_sandbox_1.createSandbox)(next, undefined, `/dashboard/1`), true);
                const { browser, session } = sandbox;
                expect(await browser.elementByCss('p').text()).toBe(`hello world ${JSON.stringify({ id: '1' })}`);
                // Add a new root layout with a root param.
                // This should make the bundler re-generate 'next/root-params' with a new getter for `stuff`.
                const newRootLayoutFiles = new Map([
                    [
                        'app/new-root/[stuff]/layout.tsx',
                        (0, outdent_1.outdent) `
            export default function Root({ children }) {
              return (
                <html>
                  <body>{children}</body>
                </html>
              )
            }
          `,
                    ],
                    [
                        'app/new-root/[stuff]/page.tsx',
                        // Note that we're also importing the `id` getter just to see if it's still there
                        // (we expect it to return undefined, because we don't have that param on this route)
                        (0, outdent_1.outdent) `
            import { id, stuff } from 'next/root-params'
            export default async function Page() {
              return (
                <p>hello new root: {JSON.stringify({ id: await id(), stuff: await stuff() })}</p>
              )
            }

            export async function generateStaticParams() {
              return [{ stuff: '123' }]
            }
          `,
                    ],
                ]);
                for (const [filePath, fileContent] of newRootLayoutFiles) {
                    await session.write(filePath, fileContent);
                }
                // The page should call the getter and get the correct param value.
                await (0, next_test_utils_1.retry)(async () => {
                    const params = { stuff: '123' };
                    await browser.get(new URL(`/new-root/${params.stuff}`, next.url).href);
                    expect(await browser.elementByCss('p').text()).toBe(`hello new root: ${JSON.stringify(params)}`);
                });
                // Change the name of the root param
                // This should make the bundler re-generate 'next/root-params' again, with `things` instead of `stuff`.
                if (isTurbopack) {
                    // FIXME(turbopack): Something in our routing logic doesn't handle renaming a route param in turbopack mode.
                    // I haven't found the cause for this, but `DefaultRouteMatcherManager.reload` calls
                    // `getSortedRoutes(['/dashboard/[id]', '/new-root/[stuff]', '/new-root/[things]'])`
                    // which makes it error because it looks like we have two overlapping routes.
                    // I'm not sure why the previous route doesn't get removed and couldn't find a workaround,
                    // so we're skipping the rest of the test for now.
                    return;
                }
                await session.renameFolder('app/new-root/[stuff]', 'app/new-root/[things]');
                // The page code we added should now be erroring, because the root param getter is called `things` now
                await (0, next_test_utils_1.retry)(() => {
                    expect(next.cliOutput).toContain(isTurbopack
                        ? `Export stuff doesn't exist in target module`
                        : `Attempted import error: 'stuff' is not exported from 'next/root-params' (imported as 'stuff').`);
                });
                // Update the page to use the new root param name
                await session.write('app/new-root/[things]/page.tsx', (0, outdent_1.outdent) `
            import { id, things } from 'next/root-params'
            export default async function Page() {
              return (
                <p>hello new root: {JSON.stringify({ id: await id(), things: await things() })}</p>
              )
            }

            export async function generateStaticParams() {
              return [{ things: '123' }]
            }
          `);
                // The page should call the getter and get the correct param value.
                await (0, next_test_utils_1.retry)(async () => {
                    const params = { things: '123' };
                    await browser.get(new URL(`/new-root/${params.things}`, next.url).href);
                    expect(await browser.elementByCss('p').text()).toBe(`hello new root: ${JSON.stringify(params)}`);
                });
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
    }
});
