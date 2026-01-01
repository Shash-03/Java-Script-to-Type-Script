"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unstable_prefetch = void 0;
exports.default = Page;
const headers_1 = require("next/headers");
const react_1 = require("react");
const shared_1 = require("../../../shared");
const server_1 = require("next/server");
exports.unstable_prefetch = {
    mode: 'runtime',
    samples: [{ cookies: [{ name: 'testCookie', value: 'testValue' }] }],
};
async function Page() {
    return (<main>
      <shared_1.DebugRenderKind />
      <p>
        This page passes cookies to a public cache, and uses some uncached IO,
        so parts of it should be prefetchable with a runtime prefetch.
      </p>
      <react_1.Suspense fallback={<div style={{ color: 'grey' }}>Loading 1...</div>}>
        <RuntimePrefetchable />
      </react_1.Suspense>
      <form action={async (formData) => {
            'use server';
            const cookieStore = await (0, headers_1.cookies)();
            const cookieValue = formData.get('cookie');
            if (cookieValue) {
                cookieStore.set('testCookie', cookieValue);
            }
        }}>
        <input type="text" name="cookie"/>
        <button type="submit">Update cookie</button>
      </form>
    </main>);
}
async function RuntimePrefetchable() {
    await (0, headers_1.cookies)(); // Guard from being statically prerendered, which would make the cache hang
    // We've already awaited cookies, but we still want to make sure
    // that the cache doesn't consider them a hanging promise
    const cookieValue = await publicCache((0, headers_1.cookies)().then((cookieStore) => cookieStore.get('testCookie')?.value ?? null));
    return (<div style={{ border: '1px solid blue', padding: '1em' }}>
      <div id="cookie-value">{`Cookie: ${cookieValue}`}</div>
      <react_1.Suspense fallback={<div style={{ color: 'grey' }}>Loading 2...</div>}>
        <Dynamic />
      </react_1.Suspense>
    </div>);
}
async function publicCache(cookiePromise) {
    'use cache';
    const cookieValue = await cookiePromise;
    await (0, shared_1.cachedDelay)([__filename, cookieValue]);
    return cookieValue;
}
async function Dynamic() {
    await (0, server_1.connection)();
    return (<div style={{ border: '1px solid tomato', padding: '1em' }}>
      <div id="dynamic-content">Dynamic content</div>
    </div>);
}
