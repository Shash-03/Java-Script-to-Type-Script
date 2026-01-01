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
/* eslint-env jest */
const development_sandbox_1 = require("development-sandbox");
const e2e_utils_1 = require("e2e-utils");
const path_1 = __importDefault(require("path"));
const next_test_utils_1 = require("next-test-utils");
const outdent_1 = require("outdent");
describe('ReactRefreshRegression app', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({
        files: new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'fixtures', 'default-template')),
        dependencies: {
            'styled-components': '6.1.16',
            '@next/mdx': 'canary',
            '@mdx-js/loader': '2.2.1',
            '@mdx-js/react': '2.2.1',
        },
        skipStart: true,
    });
    // https://github.com/vercel/next.js/issues/12422
    // TODO-APP: port to app directory
    test.skip('styled-components hydration mismatch', async () => {
        const env_1 = { stack: [], error: void 0, hasError: false };
        try {
            const files = new Map();
            files.set('pages/_document.js', (0, outdent_1.outdent) `
        import Document from 'next/document'
        import { ServerStyleSheet } from 'styled-components'

        export default class MyDocument extends Document {
          static async getInitialProps(ctx) {
            const sheet = new ServerStyleSheet()
            const originalRenderPage = ctx.renderPage

            try {
              ctx.renderPage = () =>
                originalRenderPage({
                  enhanceApp: App => props => sheet.collectStyles(<App {...props} />),
                })

              const initialProps = await Document.getInitialProps(ctx)
              return {
                ...initialProps,
                styles: (
                  <>
                    {initialProps.styles}
                    {sheet.getStyleElement()}
                  </>
                ),
              }
            } finally {
              sheet.seal()
            }
          }
        }
      `);
            const sandbox = __addDisposableResource(env_1, await (0, development_sandbox_1.createSandbox)(next, files), true);
            const { session } = sandbox;
            // We start here.
            await session.patch('index.js', (0, outdent_1.outdent) `
        import React from 'react'
        import styled from 'styled-components'

        const Title = styled.h1\`
          color: red;
          font-size: 50px;
        \`

        export default () => <Title>My page</Title>
      `);
            // Verify no hydration mismatch:
            await session.waitForNoRedbox();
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
    // https://github.com/vercel/next.js/issues/13978
    test('can fast refresh a page with static generation', async () => {
        const env_2 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_2, await (0, development_sandbox_1.createSandbox)(next), true);
            const { session } = sandbox;
            await session.patch('app/page.js', (0, outdent_1.outdent) `
        'use client'
        import { useCallback, useState } from 'react'

        export default function Index() {
          const [count, setCount] = useState(0)
          const increment = useCallback(() => setCount(c => c + 1), [setCount])
          return (
            <main>
              <p>{count}</p>
              <button onClick={increment}>Increment</button>
            </main>
          )
        }
      `);
            expect(await session.evaluate(() => document.querySelector('p').textContent)).toBe('0');
            await session.evaluate(() => document.querySelector('button').click());
            expect(await session.evaluate(() => document.querySelector('p').textContent)).toBe('1');
            await session.patch('app/page.js', (0, outdent_1.outdent) `
        'use client'
        import { useCallback, useState } from 'react'

        export default function Index() {
          const [count, setCount] = useState(0)
          const increment = useCallback(() => setCount(c => c + 1), [setCount])
          return (
            <main>
              <p>Count: {count}</p>
              <button onClick={increment}>Increment</button>
            </main>
          )
        }
      `);
            expect(await session.evaluate(() => document.querySelector('p').textContent)).toBe('Count: 1');
            await session.evaluate(() => document.querySelector('button').click());
            expect(await session.evaluate(() => document.querySelector('p').textContent)).toBe('Count: 2');
        }
        catch (e_2) {
            env_2.error = e_2;
            env_2.hasError = true;
        }
        finally {
            const result_2 = __disposeResources(env_2);
            if (result_2)
                await result_2;
        }
    });
    // https://github.com/vercel/next.js/issues/13978
    test('can fast refresh a page with dynamic rendering', async () => {
        const env_3 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_3, await (0, development_sandbox_1.createSandbox)(next), true);
            const { session } = sandbox;
            await session.patch('app/page.js', (0, outdent_1.outdent) `
        export const revalidate = 0

        import Component from '../index'
        export default function Page() {
          return <Component />
        }
      `);
            await session.patch('index.js', (0, outdent_1.outdent) `
        'use client'
        import { useCallback, useState } from 'react'

        export default function Index() {
          const [count, setCount] = useState(0)
          const increment = useCallback(() => setCount(c => c + 1), [setCount])
          return (
            <main>
              <p>{count}</p>
              <button onClick={increment}>Increment</button>
            </main>
          )
        }
      `);
            await (0, next_test_utils_1.check)(() => session.evaluate(() => document.querySelector('p').textContent), '0');
            await session.evaluate(() => document.querySelector('button').click());
            await (0, next_test_utils_1.check)(() => session.evaluate(() => document.querySelector('p').textContent), '1');
            await session.patch('index.js', (0, outdent_1.outdent) `
        'use client'
        import { useCallback, useState } from 'react'

        export default function Index() {
          const [count, setCount] = useState(0)
          const increment = useCallback(() => setCount(c => c + 1), [setCount])
          return (
            <main>
              <p>Count: {count}</p>
              <button onClick={increment}>Increment</button>
            </main>
          )
        }
      `);
            await (0, next_test_utils_1.check)(() => session.evaluate(() => document.querySelector('p').textContent), 'Count: 1');
            await session.evaluate(() => document.querySelector('button').click());
            await (0, next_test_utils_1.check)(() => session.evaluate(() => document.querySelector('p').textContent), 'Count: 2');
        }
        catch (e_3) {
            env_3.error = e_3;
            env_3.hasError = true;
        }
        finally {
            const result_3 = __disposeResources(env_3);
            if (result_3)
                await result_3;
        }
    });
    // https://github.com/vercel/next.js/issues/13978
    test('can fast refresh a page with config', async () => {
        const env_4 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_4, await (0, development_sandbox_1.createSandbox)(next), true);
            const { session } = sandbox;
            await session.patch('app/page.js', (0, outdent_1.outdent) `
        export const config = {}

        import Component from '../index'
        export default function Page() {
          return <Component />
        }
      `);
            await session.patch('index.js', (0, outdent_1.outdent) `
        'use client'
        import { useCallback, useState } from 'react'

        export const config = {}

        export default function Index() {
          const [count, setCount] = useState(0)
          const increment = useCallback(() => setCount(c => c + 1), [setCount])
          return (
            <main>
              <p>{count}</p>
              <button onClick={increment}>Increment</button>
            </main>
          )
        }
      `);
            await (0, next_test_utils_1.check)(() => session.evaluate(() => document.querySelector('p').textContent), '0');
            await session.evaluate(() => document.querySelector('button').click());
            expect(await session.evaluate(() => document.querySelector('p').textContent)).toBe('1');
        }
        catch (e_4) {
            env_4.error = e_4;
            env_4.hasError = true;
        }
        finally {
            const result_4 = __disposeResources(env_4);
            if (result_4)
                await result_4;
        }
    });
    // https://github.com/vercel/next.js/issues/11504
    test('shows an overlay for anonymous function server-side error', async () => {
        const env_5 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_5, await (0, development_sandbox_1.createSandbox)(next), true);
            const { session } = sandbox;
            await session.patch('app/page.js', `export default function () { throw new Error('boom'); }`);
            await session.waitForRedbox();
            const source = await session.getRedboxSource();
            expect(source.split(/\r?\n/g).slice(2).join('\n').replace(/^\n+/, ''))
                .toMatchInlineSnapshot(`
      "> 1 | export default function () { throw new Error('boom'); }
          |                                    ^"
    `);
        }
        catch (e_5) {
            env_5.error = e_5;
            env_5.hasError = true;
        }
        finally {
            const result_5 = __disposeResources(env_5);
            if (result_5)
                await result_5;
        }
    });
    test('shows an overlay for server-side error in server component', async () => {
        const env_6 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_6, await (0, development_sandbox_1.createSandbox)(next), true);
            const { session } = sandbox;
            await session.patch('app/page.js', `export default function Page() { throw new Error('boom'); }`);
            await session.waitForRedbox();
            const source = await session.getRedboxSource();
            expect(source.split(/\r?\n/g).slice(2).join('\n').replace(/^\n+/, ''))
                .toMatchInlineSnapshot(`
      "> 1 | export default function Page() { throw new Error('boom'); }
          |                                        ^"
    `);
        }
        catch (e_6) {
            env_6.error = e_6;
            env_6.hasError = true;
        }
        finally {
            const result_6 = __disposeResources(env_6);
            if (result_6)
                await result_6;
        }
    });
    test('shows an overlay for server-side error in client component', async () => {
        const env_7 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_7, await (0, development_sandbox_1.createSandbox)(next), true);
            const { session } = sandbox;
            await session.patch('app/page.js', (0, outdent_1.outdent) `
        'use client'
        export default function Page() { throw new Error('boom'); }
      `);
            await session.waitForRedbox();
            const source = await session.getRedboxSource();
            expect(source.split(/\r?\n/g).slice(2).join('\n').replace(/^\n+/, ''))
                .toMatchInlineSnapshot(`
        "  1 | 'use client'
        > 2 | export default function Page() { throw new Error('boom'); }
            |                                        ^"
      `);
        }
        catch (e_7) {
            env_7.error = e_7;
            env_7.hasError = true;
        }
        finally {
            const result_7 = __disposeResources(env_7);
            if (result_7)
                await result_7;
        }
    });
    // https://github.com/vercel/next.js/issues/13574
    test('custom loader mdx should have Fast Refresh enabled', async () => {
        const env_8 = { stack: [], error: void 0, hasError: false };
        try {
            const files = new Map();
            files.set('next.config.js', (0, outdent_1.outdent) `
        const withMDX = require("@next/mdx")({
          extension: /\\.mdx?$/,
        });
        module.exports = withMDX({
          pageExtensions: ["js", "mdx"],
        });
      `);
            files.set('app/content.mdx', `Hello World!`);
            files.set('app/page.js', (0, outdent_1.outdent) `
        'use client'
        import MDX from './content.mdx'
        export default function Page() {
          return <div id="content"><MDX /></div>
        }
      `);
            const sandbox = __addDisposableResource(env_8, await (0, development_sandbox_1.createSandbox)(next, files), true);
            const { session } = sandbox;
            expect(await session.evaluate(() => document.querySelector('#content').textContent)).toBe('Hello World!');
            let didNotReload = await session.patch('app/content.mdx', `Hello Foo!`);
            expect(didNotReload).toBe(true);
            await session.waitForNoRedbox();
            expect(await session.evaluate(() => document.querySelector('#content').textContent)).toBe('Hello Foo!');
            didNotReload = await session.patch('app/content.mdx', `Hello Bar!`);
            expect(didNotReload).toBe(true);
            await session.waitForNoRedbox();
            expect(await session.evaluate(() => document.querySelector('#content').textContent)).toBe('Hello Bar!');
        }
        catch (e_8) {
            env_8.error = e_8;
            env_8.hasError = true;
        }
        finally {
            const result_8 = __disposeResources(env_8);
            if (result_8)
                await result_8;
        }
    });
});
