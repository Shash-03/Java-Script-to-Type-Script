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
const next_test_utils_1 = require("next-test-utils");
const path_1 = __importDefault(require("path"));
const outdent_1 = require("outdent");
describe('ReactRefreshLogBox app', () => {
    const { next, isTurbopack, isRspack } = (0, e2e_utils_1.nextTestSetup)({
        files: new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'fixtures', 'default-template')),
        skipStart: true,
        patchFileDelay: 1000,
    });
    test('should strip whitespace correctly with newline', async () => {
        const env_1 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_1, await (0, development_sandbox_1.createSandbox)(next), true);
            const { browser, session } = sandbox;
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default function Page() {
          return (
            <>
              <p>index page</p>

              <a onClick={() => {
                throw new Error('idk')
              }}>
                click me
              </a>
            </>
          )
        }
      `);
            await browser.elementByCss('a').click();
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`"Expected Redbox but found no visible one."`);
            }
            else {
                await expect(browser).toDisplayRedbox(`"Expected Redbox but found no visible one."`);
            }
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
    // https://github.com/pmmmwh/react-refresh-webpack-plugin/pull/3#issuecomment-554137807
    test('module init error not shown', async () => {
        const env_2 = { stack: [], error: void 0, hasError: false };
        try {
            // Start here:
            const sandbox = __addDisposableResource(env_2, await (0, development_sandbox_1.createSandbox)(next), true);
            const { browser, session } = sandbox;
            // We start here.
            await session.patch('index.js', (0, outdent_1.outdent) `
        import * as React from 'react';
        class ClassDefault extends React.Component {
          render() {
            return <h1>Default Export</h1>;
          }
        }
        export default ClassDefault;
      `);
            expect(await session.evaluate(() => document.querySelector('h1').textContent)).toBe('Default Export');
            // Add a throw in module init phase:
            await session.patch('index.js', (0, outdent_1.outdent) `
        // top offset for snapshot
        import * as React from 'react';
        throw new Error('no')
        class ClassDefault extends React.Component {
          render() {
            return <h1>Default Export</h1>;
          }
        }
        export default ClassDefault;
      `);
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "no",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (3:7) @ module evaluation
       > 3 | throw new Error('no')
           |       ^",
         "stack": [
           "module evaluation index.js (3:7)",
           "module evaluation app/page.js (2:1)",
         ],
       }
      `);
            }
            else if (isRspack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "no",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (3:7) @ eval
       > 3 | throw new Error('no')
           |       ^",
         "stack": [
           "eval index.js (3:7)",
           "<FIXME-next-dist-dir>",
           "<FIXME-next-dist-dir>",
           "<FIXME-next-dist-dir>",
           "eval ./app/page.js",
           "<FIXME-next-dist-dir>",
           "<FIXME-next-dist-dir>",
           "<FIXME-next-dist-dir>",
         ],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       [
         {
           "description": "no",
           "environmentLabel": null,
           "label": "Runtime Error",
           "source": "index.js (3:7) @ eval
       > 3 | throw new Error('no')
           |       ^",
           "stack": [
             "eval index.js (3:7)",
             "<FIXME-next-dist-dir>",
             "eval ./app/page.js",
             "<FIXME-next-dist-dir>",
           ],
         },
         {
           "description": "no",
           "environmentLabel": null,
           "label": "Runtime Error",
           "source": "index.js (3:7) @ eval
       > 3 | throw new Error('no')
           |       ^",
           "stack": [
             "eval index.js (3:7)",
             "<FIXME-next-dist-dir>",
             "eval ./app/page.js",
             "<FIXME-next-dist-dir>",
           ],
         },
       ]
      `);
            }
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
    // https://github.com/pmmmwh/react-refresh-webpack-plugin/pull/3#issuecomment-554152127
    test('boundaries', async () => {
        const env_3 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_3, await (0, development_sandbox_1.createSandbox)(next), true);
            const { browser, session } = sandbox;
            await session.write('FunctionDefault.js', (0, outdent_1.outdent) `
        export default function FunctionDefault() {
          return <h2>hello</h2>
        }
      `);
            await session.patch('index.js', (0, outdent_1.outdent) `
        import FunctionDefault from './FunctionDefault.js'
        import * as React from 'react'
        class ErrorBoundary extends React.Component {
          constructor() {
            super()
            this.state = { hasError: false, error: null };
          }
          static getDerivedStateFromError(error) {
            return {
              hasError: true,
              error
            };
          }
          render() {
            if (this.state.hasError) {
              return this.props.fallback;
            }
            return this.props.children;
          }
        }
        function App() {
          return (
            <ErrorBoundary fallback={<h2>error</h2>}>
              <FunctionDefault />
            </ErrorBoundary>
          );
        }
        export default App;
      `);
            expect(await session.evaluate(() => document.querySelector('h2').textContent)).toBe('hello');
            await session.write('FunctionDefault.js', `export default function FunctionDefault() { throw new Error('no'); }`);
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`"Expected Redbox but found no visible one."`);
            }
            else {
                await expect(browser).toDisplayRedbox(`"Expected Redbox but found no visible one."`);
            }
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
    // TODO: investigate why this fails when running outside of the Next.js
    // monorepo e.g. fails when using pnpm create next-app
    // https://github.com/vercel/next.js/pull/23203
    test.skip('internal package errors', async () => {
        const env_4 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_4, await (0, development_sandbox_1.createSandbox)(next), true);
            const { browser, session } = sandbox;
            // Make a react build-time error.
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default function FunctionNamed() {
          return <div>{{}}</div>
        }
      `);
            await expect(browser).toDisplayRedbox();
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
    test('unterminated JSX', async () => {
        const env_5 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_5, await (0, development_sandbox_1.createSandbox)(next), true);
            const { browser, session } = sandbox;
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default () => {
          return (
            <div>
              <p>lol</p>
            </div>
          )
        }
      `);
            await session.waitForNoRedbox();
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default () => {
          return (
            <div>
              <p>lol</p>
            div
          )
        }
      `);
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "Parsing ecmascript source code failed",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./index.js (7:1)
       Parsing ecmascript source code failed
       > 7 | }
           | ^",
         "stack": [],
       }
      `);
            }
            else if (isRspack) {
                await expect({ browser, next }).toDisplayRedbox(`
       {
         "description": "  ╰─▶   × Error:   x Unexpected token. Did you mean \`{'}'}\` or \`&rbrace;\`?",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./index.js
         ╰─▶   × Error:   x Unexpected token. Did you mean \`{'}'}\` or \`&rbrace;\`?
               │    ,-[7:1]
               │  4 |       <p>lol</p>
               │  5 |     div
               │  6 |   )
               │  7 | }
               │    : ^
               │    \`----
               │   x Expected '</', got '<eof>'
               │    ,-[7:1]
               │  4 |       <p>lol</p>
               │  5 |     div
               │  6 |   )
               │  7 | }
               │    \`----
               │
               │
               │ Caused by:
               │     Syntax Error
       Import trace for requested module:
       ./index.js
       ./app/page.js",
         "stack": [],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "  x Unexpected token. Did you mean \`{'}'}\` or \`&rbrace;\`?",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./index.js
       Error:   x Unexpected token. Did you mean \`{'}'}\` or \`&rbrace;\`?
          ,-[7:1]
        4 |       <p>lol</p>
        5 |     div
        6 |   )
        7 | }
          : ^
          \`----
         x Expected '</', got '<eof>'
          ,-[7:1]
        4 |       <p>lol</p>
        5 |     div
        6 |   )
        7 | }
          \`----
       Caused by:
           Syntax Error
       Import trace for requested module:
       ./index.js
       ./app/page.js",
         "stack": [],
       }
      `);
            }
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
    // Module trace is only available with webpack 5
    test('conversion to class component (1)', async () => {
        const env_6 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_6, await (0, development_sandbox_1.createSandbox)(next), true);
            const { browser, session } = sandbox;
            await session.write('Child.js', (0, outdent_1.outdent) `
        export default function ClickCount() {
          return <p>hello</p>
        }
      `);
            await session.patch('index.js', (0, outdent_1.outdent) `
        import Child from './Child';

        export default function Home() {
          return (
            <div>
              <Child />
            </div>
          )
        }
      `);
            await session.waitForNoRedbox();
            expect(await session.evaluate(() => document.querySelector('p').textContent)).toBe('hello');
            await session.patch('Child.js', (0, outdent_1.outdent) `
        import { Component } from 'react';
        export default class ClickCount extends Component {
          render() {
            throw new Error()
          }
        }
      `);
            if (isTurbopack) {
                // TODO(veil): Possibly https://linear.app/vercel/issue/NEXT-4411
                await expect(browser).toDisplayRedbox(`
       {
         "description": "",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "Child.js (4:11) @ ClickCount.render
       > 4 |     throw new Error()
           |           ^",
         "stack": [
           "ClickCount.render Child.js (4:11)",
           "Home index.js (6:7)",
           "<FIXME-file-protocol>",
         ],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "Child.js (4:11) @ ClickCount.render
       > 4 |     throw new Error()
           |           ^",
         "stack": [
           "ClickCount.render Child.js (4:11)",
           "Home index.js (6:7)",
           "Page app/page.js (4:10)",
         ],
       }
      `);
            }
            await session.patch('Child.js', (0, outdent_1.outdent) `
        import { Component } from 'react';
        export default class ClickCount extends Component {
          render() {
            return <p>hello new</p>
          }
        }
      `);
            await session.waitForNoRedbox();
            expect(await session.evaluate(() => document.querySelector('p').textContent)).toBe('hello new');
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
    test('css syntax errors', async () => {
        const env_7 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_7, await (0, development_sandbox_1.createSandbox)(next), true);
            const { browser, session } = sandbox;
            await session.write('index.module.css', `.button {}`);
            await session.patch('index.js', (0, outdent_1.outdent) `
        import './index.module.css';
        export default () => {
          return (
            <div>
              <p>lol</p>
            </div>
          )
        }
      `);
            await session.waitForNoRedbox();
            await session.patch('index.module.css', `.button`);
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "Parsing CSS source code failed",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./index.module.css (1:8)
       Parsing CSS source code failed
       > 1 | .button
           |        ^",
         "stack": [],
       }
      `);
            }
            else if (isRspack) {
                await expect({ browser, next }).toDisplayRedbox(`
       {
         "description": "  ╰─▶   × SyntaxError",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./index.module.css
         ╰─▶   × SyntaxError
               │
               │ (1:1) <FIXME-project-root>/index.module.css Unknown word
               │
               │ > 1 | .button
               │     | ^
               │
       Import trace for requested module:
       ./index.module.css
       ./index.js
       ./app/page.js",
         "stack": [],
       }
      `);
            }
            else {
                await expect({ browser, next }).toDisplayRedbox(`
       {
         "description": "Syntax error: <FIXME-project-root>/index.module.css Unknown word",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./index.module.css (1:1)
       Syntax error: <FIXME-project-root>/index.module.css Unknown word
       > 1 | .button
           | ^",
         "stack": [],
       }
      `);
            }
            // Checks for selectors that can't be prefixed.
            // Selector "button" is not pure (pure selectors must contain at least one local class or id)
            await session.patch('index.module.css', `button {}`);
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "Transforming CSS failed",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./index.module.css
       Transforming CSS failed
       Selector "button" is not pure. Pure selectors must contain at least one local class or id.
       Import traces:
         Client Component Browser:
           ./index.module.css [Client Component Browser]
           ./index.js [Client Component Browser]
           ./app/page.js [Client Component Browser]
           ./app/page.js [Server Component]
         Client Component SSR:
           ./index.module.css [Client Component SSR]
           ./index.js [Client Component SSR]
           ./app/page.js [Client Component SSR]
           ./app/page.js [Server Component]",
         "stack": [],
       }
      `);
            }
            else if (isRspack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "  ╰─▶   × CssSyntaxError",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./index.module.css
         ╰─▶   × CssSyntaxError
               │
               │ (1:1) Selector "button" is not pure (pure selectors must contain at least one local class or id)
               │
               │ > 1 | button {}
               │     | ^
               │
       Import trace for requested module:
       ./index.module.css
       ./index.js
       ./app/page.js",
         "stack": [],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "Syntax error: Selector "button" is not pure (pure selectors must contain at least one local class or id)",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./index.module.css (1:1)
       Syntax error: Selector "button" is not pure (pure selectors must contain at least one local class or id)
       > 1 | button {}
           | ^",
         "stack": [],
       }
      `);
            }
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
    it('logbox: anchors links in error messages', async () => {
        const env_8 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_8, await (0, development_sandbox_1.createSandbox)(next), true);
            const { browser, session } = sandbox;
            await session.patch('index.js', (0, outdent_1.outdent) `
        import { useCallback } from 'react'

        export default function Index() {
          const boom = useCallback(() => {
            throw new Error('end https://nextjs.org')
          }, [])
          return (
            <main>
              <button onClick={boom}>Boom!</button>
            </main>
          )
        }
      `);
            await browser.elementByCss('button').click();
            // TODO(veil): Why Owner Stack location different?
            if (isTurbopack) {
                await expect(browser).toDisplayCollapsedRedbox(`
       {
         "description": "end https://nextjs.org",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (5:11) @ Index.useCallback[boom]
       > 5 |     throw new Error('end https://nextjs.org')
           |           ^",
         "stack": [
           "Index.useCallback[boom] index.js (5:11)",
           "button <anonymous>",
           "Index index.js (9:7)",
           "Page index.js (9:30)",
         ],
       }
      `);
            }
            else {
                await expect(browser).toDisplayCollapsedRedbox(`
       {
         "description": "end https://nextjs.org",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (5:11) @ Index.useCallback[boom]
       > 5 |     throw new Error('end https://nextjs.org')
           |           ^",
         "stack": [
           "Index.useCallback[boom] index.js (5:11)",
           "button <anonymous>",
           "Index index.js (9:7)",
           "Page app/page.js (4:10)",
         ],
       }
      `);
            }
            expect(await session.evaluate(() => document
                .querySelector('body nextjs-portal')
                .shadowRoot.querySelectorAll('#nextjs__container_errors_desc a')
                .length)).toBe(1);
            expect(await session.evaluate(() => document
                .querySelector('body nextjs-portal')
                .shadowRoot.querySelector('#nextjs__container_errors_desc a:nth-of-type(1)').href)).toMatchInlineSnapshot(`"https://nextjs.org/"`);
            await session.patch('index.js', (0, outdent_1.outdent) `
        import { useCallback } from 'react'

        export default function Index() {
          const boom = useCallback(() => {
            throw new Error('https://nextjs.org start')
          }, [])
          return (
            <main>
              <button onClick={boom}>Boom!</button>
            </main>
          )
        }
      `);
            await browser.elementByCss('button').click();
            // TODO(veil): Why Owner Stack location different?
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "https://nextjs.org start",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (5:11) @ Index.useCallback[boom]
       > 5 |     throw new Error('https://nextjs.org start')
           |           ^",
         "stack": [
           "Index.useCallback[boom] index.js (5:11)",
           "button <anonymous>",
           "Index index.js (9:7)",
           "Page index.js (9:30)",
         ],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "https://nextjs.org start",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (5:11) @ Index.useCallback[boom]
       > 5 |     throw new Error('https://nextjs.org start')
           |           ^",
         "stack": [
           "Index.useCallback[boom] index.js (5:11)",
           "button <anonymous>",
           "Index index.js (9:7)",
           "Page app/page.js (4:10)",
         ],
       }
      `);
            }
            expect(await session.evaluate(() => document
                .querySelector('body nextjs-portal')
                .shadowRoot.querySelectorAll('#nextjs__container_errors_desc a')
                .length)).toBe(1);
            expect(await session.evaluate(() => document
                .querySelector('body nextjs-portal')
                .shadowRoot.querySelector('#nextjs__container_errors_desc a:nth-of-type(1)').href)).toMatchInlineSnapshot(`"https://nextjs.org/"`);
            await session.patch('index.js', (0, outdent_1.outdent) `
        import { useCallback } from 'react'

        export default function Index() {
          const boom = useCallback(() => {
            throw new Error('middle https://nextjs.org end')
          }, [])
          return (
            <main>
              <button onClick={boom}>Boom!</button>
            </main>
          )
        }
      `);
            await browser.elementByCss('button').click();
            // TODO(veil): Why Owner Stack location different?
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "middle https://nextjs.org end",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (5:11) @ Index.useCallback[boom]
       > 5 |     throw new Error('middle https://nextjs.org end')
           |           ^",
         "stack": [
           "Index.useCallback[boom] index.js (5:11)",
           "button <anonymous>",
           "Index index.js (9:7)",
           "Page index.js (9:30)",
         ],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "middle https://nextjs.org end",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (5:11) @ Index.useCallback[boom]
       > 5 |     throw new Error('middle https://nextjs.org end')
           |           ^",
         "stack": [
           "Index.useCallback[boom] index.js (5:11)",
           "button <anonymous>",
           "Index index.js (9:7)",
           "Page app/page.js (4:10)",
         ],
       }
      `);
            }
            expect(await session.evaluate(() => document
                .querySelector('body nextjs-portal')
                .shadowRoot.querySelectorAll('#nextjs__container_errors_desc a')
                .length)).toBe(1);
            expect(await session.evaluate(() => document
                .querySelector('body nextjs-portal')
                .shadowRoot.querySelector('#nextjs__container_errors_desc a:nth-of-type(1)').href)).toMatchInlineSnapshot(`"https://nextjs.org/"`);
            await session.patch('index.js', (0, outdent_1.outdent) `
        import { useCallback } from 'react'

        export default function Index() {
          const boom = useCallback(() => {
            throw new Error('multiple https://nextjs.org links http://example.com')
          }, [])
          return (
            <main>
              <button onClick={boom}>Boom!</button>
            </main>
          )
        }
      `);
            await browser.elementByCss('button').click();
            // TODO(veil): Why Owner Stack location different?
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "multiple https://nextjs.org links http://example.com",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (5:11) @ Index.useCallback[boom]
       > 5 |     throw new Error('multiple https://nextjs.org links http://example.com')
           |           ^",
         "stack": [
           "Index.useCallback[boom] index.js (5:11)",
           "button <anonymous>",
           "Index index.js (9:7)",
           "Page index.js (9:30)",
         ],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "multiple https://nextjs.org links http://example.com",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (5:11) @ Index.useCallback[boom]
       > 5 |     throw new Error('multiple https://nextjs.org links http://example.com')
           |           ^",
         "stack": [
           "Index.useCallback[boom] index.js (5:11)",
           "button <anonymous>",
           "Index index.js (9:7)",
           "Page app/page.js (4:10)",
         ],
       }
      `);
            }
            expect(await session.evaluate(() => document
                .querySelector('body nextjs-portal')
                .shadowRoot.querySelectorAll('#nextjs__container_errors_desc a')
                .length)).toBe(2);
            expect(await session.evaluate(() => document
                .querySelector('body nextjs-portal')
                .shadowRoot.querySelector('#nextjs__container_errors_desc a:nth-of-type(1)').href)).toMatchInlineSnapshot(`"https://nextjs.org/"`);
            expect(await session.evaluate(() => document
                .querySelector('body nextjs-portal')
                .shadowRoot.querySelector('#nextjs__container_errors_desc a:nth-of-type(2)').href)).toBe('http://example.com/');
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
    // TODO-APP: Catch errors that happen before useEffect
    test.skip('non-Error errors are handled properly', async () => {
        const env_9 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_9, await (0, development_sandbox_1.createSandbox)(next), true);
            const { browser, session } = sandbox;
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default () => {
          throw {'a': 1, 'b': 'x'};
          return (
            <div>hello</div>
          )
        }
      `);
            await expect(browser).toDisplayRedbox();
            // fix previous error
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default () => {
          return (
            <div>hello</div>
          )
        }
      `);
            await session.waitForNoRedbox();
            await session.patch('index.js', (0, outdent_1.outdent) `
        class Hello {}

        export default () => {
          throw Hello
          return (
            <div>hello</div>
          )
        }
      `);
            await expect(browser).toDisplayRedbox();
            // fix previous error
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default () => {
          return (
            <div>hello</div>
          )
        }
      `);
            await session.waitForNoRedbox();
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default () => {
          throw "string error"
          return (
            <div>hello</div>
          )
        }
      `);
            await expect(browser).toDisplayRedbox();
            // fix previous error
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default () => {
          return (
            <div>hello</div>
          )
        }
      `);
            await session.waitForNoRedbox();
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default () => {
          throw null
          return (
            <div>hello</div>
          )
        }
      `);
            await expect(browser).toDisplayRedbox();
        }
        catch (e_9) {
            env_9.error = e_9;
            env_9.hasError = true;
        }
        finally {
            const result_9 = __disposeResources(env_9);
            if (result_9)
                await result_9;
        }
    });
    test('Should not show __webpack_exports__ when exporting anonymous arrow function', async () => {
        const env_10 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_10, await (0, development_sandbox_1.createSandbox)(next), true);
            const { browser, session } = sandbox;
            await session.patch('index.js', (0, outdent_1.outdent) `
        export default () => {
          if (typeof window !== 'undefined') {
            throw new Error('test')
          }

          return null
        }
      `);
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "test",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (3:11) @ {default export}
       > 3 |     throw new Error('test')
           |           ^",
         "stack": [
           "{default export} index.js (3:11)",
           "Page app/page.js (2:1)",
         ],
       }
      `);
            }
            else if (isRspack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "test",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (3:11) @ __rspack_default_export
       > 3 |     throw new Error('test')
           |           ^",
         "stack": [
           "__rspack_default_export index.js (3:11)",
           "Page app/page.js (4:10)",
         ],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "test",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (3:11) @ default
       > 3 |     throw new Error('test')
           |           ^",
         "stack": [
           "default index.js (3:11)",
           "Page app/page.js (4:10)",
         ],
       }
      `);
            }
        }
        catch (e_10) {
            env_10.error = e_10;
            env_10.hasError = true;
        }
        finally {
            const result_10 = __disposeResources(env_10);
            if (result_10)
                await result_10;
        }
    });
    test('Unhandled errors and rejections opens up in the minimized state', async () => {
        const env_11 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_11, await (0, development_sandbox_1.createSandbox)(next), true);
            const { session, browser } = sandbox;
            const file = (0, outdent_1.outdent) `
      export default function Index() {
        //
        setTimeout(() => {
          throw new Error('Unhandled error')
        }, 0)
        setTimeout(() => {
          Promise.reject(new Error('Undhandled rejection'))
        }, 0)
        return (
          <>
            <button
              id="unhandled-error"
              onClick={() => {
                throw new Error('Unhandled error')
              }}
            >
              Unhandled error
            </button>
            <button
              id="unhandled-rejection"
              onClick={() => {
                Promise.reject(new Error('Undhandled rejection'))
              }}
            >
              Unhandled rejection
            </button>
          </>
        )
      }
    `;
            await session.patch('index.js', file);
            // Unhandled error and rejection in setTimeout
            await (0, next_test_utils_1.retry)(async () => {
                expect(await (0, next_test_utils_1.getToastErrorCount)(browser)).toBe(2);
            });
            // Unhandled error in event handler
            await browser.elementById('unhandled-error').click();
            await (0, next_test_utils_1.retry)(async () => {
                expect(await (0, next_test_utils_1.getToastErrorCount)(browser)).toBe(3);
            });
            // Unhandled rejection in event handler
            await browser.elementById('unhandled-rejection').click();
            await (0, next_test_utils_1.retry)(async () => {
                expect(await (0, next_test_utils_1.getToastErrorCount)(browser)).toBe(4);
            });
            await session.waitForNoRedbox();
            // Add Component error
            await session.patch('index.js', file.replace('//', "if (typeof window !== 'undefined') throw new Error('Component error')"));
            // Render error should "win" and show up in fullscreen
            // TODO(veil): Why Owner Stack location different?
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "Component error",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (2:44) @ Index
       > 2 |   if (typeof window !== 'undefined') throw new Error('Component error')
           |                                            ^",
         "stack": [
           "Index index.js (2:44)",
           "Page index.js (16:8)",
         ],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "Component error",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "index.js (2:44) @ Index
       > 2 |   if (typeof window !== 'undefined') throw new Error('Component error')
           |                                            ^",
         "stack": [
           "Index index.js (2:44)",
           "Page app/page.js (4:10)",
         ],
       }
      `);
            }
        }
        catch (e_11) {
            env_11.error = e_11;
            env_11.hasError = true;
        }
        finally {
            const result_11 = __disposeResources(env_11);
            if (result_11)
                await result_11;
        }
    });
    test('Call stack for client error', async () => {
        const env_12 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_12, await (0, development_sandbox_1.createSandbox)(next, new Map([
                [
                    'app/page.js',
                    (0, outdent_1.outdent) `
            'use client'
            export default function Page() {
              if (typeof window !== 'undefined') {
                throw new Error('Client error')
              }
              return null
            }
          `,
                ],
            ])), true);
            const { browser } = sandbox;
            await expect(browser).toDisplayRedbox(`
     {
       "description": "Client error",
       "environmentLabel": null,
       "label": "Runtime Error",
       "source": "app/page.js (4:11) @ Page
     > 4 |     throw new Error('Client error')
         |           ^",
       "stack": [
         "Page app/page.js (4:11)",
       ],
     }
    `);
        }
        catch (e_12) {
            env_12.error = e_12;
            env_12.hasError = true;
        }
        finally {
            const result_12 = __disposeResources(env_12);
            if (result_12)
                await result_12;
        }
    });
    test('Call stack for server error', async () => {
        const env_13 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_13, await (0, development_sandbox_1.createSandbox)(next, new Map([
                [
                    'app/page.js',
                    (0, outdent_1.outdent) `
      export default function Page() {
        throw new Error('Server error')
      }
    `,
                ],
            ])), true);
            const { browser } = sandbox;
            await expect(browser).toDisplayRedbox(`
     {
       "description": "Server error",
       "environmentLabel": "Server",
       "label": "Runtime Error",
       "source": "app/page.js (2:9) @ Page
     > 2 |   throw new Error('Server error')
         |         ^",
       "stack": [
         "Page app/page.js (2:9)",
       ],
     }
    `);
        }
        catch (e_13) {
            env_13.error = e_13;
            env_13.hasError = true;
        }
        finally {
            const result_13 = __disposeResources(env_13);
            if (result_13)
                await result_13;
        }
    });
    test('should hide unrelated frames in stack trace with unknown anonymous calls', async () => {
        const env_14 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_14, await (0, development_sandbox_1.createSandbox)(next, new Map([
                [
                    'app/page.js',
                    (0, outdent_1.outdent) `
          export default function Page() {
            try {
              (function() {
                throw new Error("This is an error from an anonymous function");
              })();
            } catch (e) {
              throw e
            }
          }
        `,
                ],
            ])), true);
            const { browser } = sandbox;
            // TODO(veil): Turbopack uses correct name
            // TODO(veil): Column of 2nd frame should be 7
            await expect(browser).toDisplayRedbox(`
      {
        "description": "This is an error from an anonymous function",
        "environmentLabel": "Server",
        "label": "Runtime Error",
        "source": "app/page.js (4:13) @ ${isTurbopack ? '<anonymous>' : 'eval'}
      > 4 |       throw new Error("This is an error from an anonymous function");
          |             ^",
        "stack": [
          "${isTurbopack ? '<anonymous>' : 'eval'} app/page.js (4:13)",
          "Page app/page.js (5:${isTurbopack ? '6' : '5'})",
        ],
      }
    `);
        }
        catch (e_14) {
            env_14.error = e_14;
            env_14.hasError = true;
        }
        finally {
            const result_14 = __disposeResources(env_14);
            if (result_14)
                await result_14;
        }
    });
    it('should hide unrelated frames in stack trace with nodejs internal calls', async () => {
        const env_15 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_15, await (0, development_sandbox_1.createSandbox)(next, new Map([
                [
                    'app/page.js',
                    // Node.js will throw an error about the invalid URL since this is a server component
                    (0, outdent_1.outdent) `
          export default function Page() {
            new URL("/", "invalid");
          }`,
                ],
            ])), true);
            const { browser } = sandbox;
            await expect(browser).toDisplayRedbox(`
     {
       "description": "Invalid URL",
       "environmentLabel": "Server",
       "label": "Runtime TypeError",
       "source": "app/page.js (2:3) @ Page
     > 2 |   new URL("/", "invalid");
         |   ^",
       "stack": [
         "Page app/page.js (2:3)",
       ],
     }
    `);
        }
        catch (e_15) {
            env_15.error = e_15;
            env_15.hasError = true;
        }
        finally {
            const result_15 = __disposeResources(env_15);
            if (result_15)
                await result_15;
        }
    });
    test('Server component errors should open up in fullscreen', async () => {
        const env_16 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_16, await (0, development_sandbox_1.createSandbox)(next, new Map([
                // Start with error
                [
                    'app/page.js',
                    (0, outdent_1.outdent) `
            export default function Page() {
              throw new Error('Server component error')
              return <p id="text">Hello world</p>
            }
          `,
                ],
            ])), true);
            const { session, browser } = sandbox;
            await expect(browser).toDisplayRedbox(`
     {
       "description": "Server component error",
       "environmentLabel": "Server",
       "label": "<FIXME-excluded-label>",
       "source": "app/page.js (2:9) @ Page
     > 2 |   throw new Error('Server component error')
         |         ^",
       "stack": [
         "Page app/page.js (2:9)",
       ],
     }
    `, 
            // FIXME: `label` is flaking between "Runtime Error" and "Recoverable Error"
            { label: false });
            // Remove error
            await session.patch('app/page.js', (0, outdent_1.outdent) `
        export default function Page() {
          return <p id="text">Hello world</p>
        }
      `);
            expect(await browser.waitForElementByCss('#text').text()).toBe('Hello world');
            await session.waitForNoRedbox();
            // Re-add error
            await session.patch('app/page.js', (0, outdent_1.outdent) `
        export default function Page() {
          throw new Error('Server component error!')
          return <p id="text">Hello world</p>
        }
      `);
            await expect(browser).toDisplayRedbox(`
     {
       "description": "Server component error!",
       "environmentLabel": "Server",
       "label": "<FIXME-excluded-label>",
       "source": "app/page.js (2:9) @ Page
     > 2 |   throw new Error('Server component error!')
         |         ^",
       "stack": [
         "Page app/page.js (2:9)",
       ],
     }
    `, 
            // FIXME: `label` is flaking between "Runtime Error" and "Recoverable Error"
            { label: false });
        }
        catch (e_16) {
            env_16.error = e_16;
            env_16.hasError = true;
        }
        finally {
            const result_16 = __disposeResources(env_16);
            if (result_16)
                await result_16;
        }
    });
    test('Import trace when module not found in layout', async () => {
        const env_17 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_17, await (0, development_sandbox_1.createSandbox)(next, new Map([['app/module.js', `import "non-existing-module"`]])), true);
            const { browser, session } = sandbox;
            await session.patch('app/layout.js', (0, outdent_1.outdent) `
        import "./module"

        export default function RootLayout({ children }) {
          return (
            <html>
              <head></head>
              <body>{children}</body>
            </html>
          )
        }
      `);
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "Module not found: Can't resolve 'non-existing-module'",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./app/module.js (1:1)
       Module not found: Can't resolve 'non-existing-module'
       > 1 | import "non-existing-module"
           | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^",
         "stack": [],
       }
      `);
            }
            else if (isRspack) {
                await expect({ browser, next }).toDisplayRedbox(`
       {
         "description": "  × Module not found: Can't resolve 'non-existing-module' in '<FIXME-project-root>/app'",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./app/module.js
         × Module not found: Can't resolve 'non-existing-module' in '<FIXME-project-root>/app'
          ╭────
        1 │ import "non-existing-module";
          · ─────────────────────────────
          ╰────
       Import trace for requested module:
       ./app/module.js
       ./app/layout.js",
         "stack": [],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "Module not found: Can't resolve 'non-existing-module'",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./app/module.js (1:1)
       Module not found: Can't resolve 'non-existing-module'
       > 1 | import "non-existing-module"
           | ^",
         "stack": [],
       }
      `);
            }
        }
        catch (e_17) {
            env_17.error = e_17;
            env_17.hasError = true;
        }
        finally {
            const result_17 = __disposeResources(env_17);
            if (result_17)
                await result_17;
        }
    });
    test("Can't resolve @import in CSS file", async () => {
        const env_18 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_18, await (0, development_sandbox_1.createSandbox)(next, new Map([
                ['app/styles1.css', '@import "./styles2.css"'],
                ['app/styles2.css', '@import "./boom.css"'],
            ])), true);
            const { browser, session } = sandbox;
            await session.patch('app/layout.js', (0, outdent_1.outdent) `
        import "./styles1.css"

        export default function RootLayout({ children }) {
          return (
            <html>
              <head></head>
              <body>{children}</body>
            </html>
          )
        }
      `);
            // Wait for patch to apply and new error to show.
            if (isTurbopack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "Module not found: Can't resolve './boom.css'",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./app/styles2.css (1:2)
       Module not found: Can't resolve './boom.css'
       > 1 | @import "./boom.css"
           |  ^",
         "stack": [],
       }
      `);
            }
            else if (isRspack) {
                await expect({ browser, next }).toDisplayRedbox(`
       {
         "description": "Failed to compile",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "╰─▶ × Error: RspackResolver(NotFound("./boom.css"))",
         "stack": [],
       }
      `);
            }
            else {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "Module not found: Can't resolve './boom.css'",
         "environmentLabel": null,
         "label": "Build Error",
         "source": "./app/styles2.css
       Module not found: Can't resolve './boom.css'
       https://nextjs.org/docs/messages/module-not-found
       Import trace for requested module:
       ./app/styles1.css",
         "stack": [],
       }
      `);
            }
        }
        catch (e_18) {
            env_18.error = e_18;
            env_18.hasError = true;
        }
        finally {
            const result_18 = __disposeResources(env_18);
            if (result_18)
                await result_18;
        }
    });
    // TODO: The error overlay is not closed when restoring the working code.
    for (const type of ['server' /* , 'client' */]) {
        test(`${type} component can recover from error thrown in the module`, async () => {
            const env_19 = { stack: [], error: void 0, hasError: false };
            try {
                const sandbox = __addDisposableResource(env_19, await (0, development_sandbox_1.createSandbox)(next, undefined, '/' + type), true);
                const { browser, session } = sandbox;
                await next.patchFile('index.js', "throw new Error('module error')");
                await (0, next_test_utils_1.retry)(async () => {
                    // Should use `await expect(browser).toDisplayRedbox()`
                    await session.waitForRedbox();
                });
                if (isRspack) {
                    await expect({ browser, next }).toDisplayRedbox(`
         {
           "description": "module error",
           "environmentLabel": null,
           "label": "Runtime Error",
           "source": "index.js (1:7) @ eval
         > 1 | throw new Error('module error')
             |       ^",
           "stack": [
             "eval index.js (1:7)",
             "<FIXME-next-dist-dir>",
             "<FIXME-next-dist-dir>",
             "eval ./app/server/page.js",
             "<FIXME-next-dist-dir>",
             "<FIXME-next-dist-dir>",
           ],
         }
        `);
                }
                else if (!isTurbopack) {
                    await expect({ browser, next }).toDisplayRedbox(`
         {
           "description": "module error",
           "environmentLabel": null,
           "label": "Runtime Error",
           "source": "index.js (1:7) @ eval
         > 1 | throw new Error('module error')
             |       ^",
           "stack": [
             "eval index.js (1:7)",
             "<FIXME-next-dist-dir>",
             "eval ./app/server/page.js",
             "<FIXME-next-dist-dir>",
           ],
         }
        `);
                }
                await next.patchFile('index.js', 'export default function Page() {return <p>hello world</p>}');
                await session.waitForNoRedbox();
            }
            catch (e_19) {
                env_19.error = e_19;
                env_19.hasError = true;
            }
            finally {
                const result_19 = __disposeResources(env_19);
                if (result_19)
                    await result_19;
            }
        });
    }
    test('Should show error location for server actions in client component', async () => {
        const env_20 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_20, await (0, development_sandbox_1.createSandbox)(next, new Map([
                [
                    'app/actions.ts',
                    `"use server";

export async function serverAction(a) {
  throw new Error("server action was here");
}`,
                ],
                [
                    'app/page.js',
                    `"use client";
import { serverAction } from "./actions";

export default function Home() {
  return (
    <>
      <form action={serverAction}>
        <button id="trigger-action">Submit</button>
      </form>
    </>
  );
}`,
                ],
            ])), true);
            const { browser } = sandbox;
            await browser.elementByCss('#trigger-action').click();
            await expect(browser).toDisplayRedbox(`
     {
       "description": "server action was here",
       "environmentLabel": "Server",
       "label": "Runtime Error",
       "source": "app/actions.ts (4:9) @ serverAction
     > 4 |   throw new Error("server action was here");
         |         ^",
       "stack": [
         "serverAction app/actions.ts (4:9)",
         "form <anonymous>",
         "Home app/page.js (7:7)",
       ],
     }
    `);
        }
        catch (e_20) {
            env_20.error = e_20;
            env_20.hasError = true;
        }
        finally {
            const result_20 = __disposeResources(env_20);
            if (result_20)
                await result_20;
        }
    });
    test('Should show error location for server actions in server component', async () => {
        const env_21 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_21, await (0, development_sandbox_1.createSandbox)(next, new Map([
                [
                    'app/actions.ts',
                    `"use server";

export async function serverAction(a) {
  throw new Error("server action was here");
}`,
                ],
                [
                    'app/page.js',
                    `import { serverAction } from "./actions";

export default function Home() {
  return (
    <>
      <form action={serverAction}>
        <button id="trigger-action">Submit</button>
      </form>
    </>
  );
}`,
                ],
            ])), true);
            const { browser } = sandbox;
            await browser.elementByCss('#trigger-action').click();
            await expect(browser).toDisplayRedbox(`
     {
       "description": "server action was here",
       "environmentLabel": "Server",
       "label": "Runtime Error",
       "source": "app/actions.ts (4:9) @ serverAction
     > 4 |   throw new Error("server action was here");
         |         ^",
       "stack": [
         "serverAction app/actions.ts (4:9)",
         "form <anonymous>",
         "Home app/page.js (6:7)",
       ],
     }
    `);
        }
        catch (e_21) {
            env_21.error = e_21;
            env_21.hasError = true;
        }
        finally {
            const result_21 = __disposeResources(env_21);
            if (result_21)
                await result_21;
        }
    });
    test('should collapse bundler internal stack frames', async () => {
        const env_22 = { stack: [], error: void 0, hasError: false };
        try {
            const sandbox = __addDisposableResource(env_22, await (0, development_sandbox_1.createSandbox)(next, new Map([
                [
                    'app/utils.ts',
                    `throw new Error('utils error')
export function foo(){}
          `,
                ],
                [
                    'app/page.js',
                    `"use client";
import { foo } from "./utils";

export default function Home() {
  foo();
  return "hello";
}`,
                ],
            ])), true);
            const { browser } = sandbox;
            if (isTurbopack) {
                // FIXME: display the sourcemapped stack frames
                await expect(browser).toDisplayRedbox(`
       {
         "description": "utils error",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "app/utils.ts (1:7) @ module evaluation
       > 1 | throw new Error('utils error')
           |       ^",
         "stack": [
           "module evaluation app/utils.ts (1:7)",
           "module evaluation app/page.js (2:1)",
         ],
       }
      `);
            }
            else if (isRspack) {
                await expect(browser).toDisplayRedbox(`
       {
         "description": "utils error",
         "environmentLabel": null,
         "label": "Runtime Error",
         "source": "app/utils.ts (1:7) @ eval
       > 1 | throw new Error('utils error')
           |       ^",
         "stack": [
           "eval app/utils.ts (1:7)",
           "<FIXME-next-dist-dir>",
           "<FIXME-next-dist-dir>",
           "<FIXME-next-dist-dir>",
           "eval ./app/page.js",
           "<FIXME-next-dist-dir>",
           "<FIXME-next-dist-dir>",
           "<FIXME-next-dist-dir>",
         ],
       }
      `);
            }
            else {
                // FIXME: Webpack stack frames are not source mapped
                await expect(browser).toDisplayRedbox(`
       [
         {
           "description": "utils error",
           "environmentLabel": null,
           "label": "Runtime Error",
           "source": "app/utils.ts (1:7) @ eval
       > 1 | throw new Error('utils error')
           |       ^",
           "stack": [
             "eval app/utils.ts (1:7)",
             "<FIXME-next-dist-dir>",
             "eval ./app/page.js",
             "<FIXME-next-dist-dir>",
           ],
         },
         {
           "description": "utils error",
           "environmentLabel": null,
           "label": "Runtime Error",
           "source": "app/utils.ts (1:7) @ eval
       > 1 | throw new Error('utils error')
           |       ^",
           "stack": [
             "eval app/utils.ts (1:7)",
             "<FIXME-next-dist-dir>",
             "eval ./app/page.js",
             "<FIXME-next-dist-dir>",
           ],
         },
       ]
      `);
            }
        }
        catch (e_22) {
            env_22.error = e_22;
            env_22.hasError = true;
        }
        finally {
            const result_22 = __disposeResources(env_22);
            if (result_22)
                await result_22;
        }
    });
});
