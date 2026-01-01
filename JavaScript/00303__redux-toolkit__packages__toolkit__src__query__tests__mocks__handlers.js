"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handlers = exports.posts = void 0;
const headers_polyfill_1 = require("headers-polyfill");
const msw_1 = require("msw");
exports.posts = {
    1: { id: 1, title: 'hello', body: 'extra body!' },
};
exports.handlers = [
    msw_1.http.get('https://example.com', async ({ request, params, cookies, requestId }) => {
        msw_1.HttpResponse.json({ value: 'success' });
    }),
    msw_1.http.get('https://example.com/echo', async ({ request, params, cookies, requestId }) => {
        return msw_1.HttpResponse.json({
            ...request,
            params,
            cookies,
            requestId,
            url: new URL(request.url),
            headers: (0, headers_polyfill_1.headersToObject)(request.headers),
        });
    }),
    msw_1.http.post('https://example.com/echo', async ({ request, cookies, params, requestId }) => {
        let body;
        try {
            body =
                (0, headers_polyfill_1.headersToObject)(request.headers)['content-type'] === 'text/html'
                    ? await request.text()
                    : await request.json();
        }
        catch (err) {
            body = request.body;
        }
        return msw_1.HttpResponse.json({
            ...request,
            cookies,
            params,
            requestId,
            body,
            url: new URL(request.url),
            headers: (0, headers_polyfill_1.headersToObject)(request.headers),
        });
    }),
    msw_1.http.get('https://example.com/success', () => msw_1.HttpResponse.json({ value: 'success' })),
    msw_1.http.post('https://example.com/success', () => msw_1.HttpResponse.json({ value: 'success' })),
    msw_1.http.get('https://example.com/empty', () => new msw_1.HttpResponse('')),
    msw_1.http.get('https://example.com/error', () => msw_1.HttpResponse.json({ value: 'error' }, { status: 500 })),
    msw_1.http.post('https://example.com/error', () => msw_1.HttpResponse.json({ value: 'error' }, { status: 500 })),
    msw_1.http.get('https://example.com/nonstandard-error', () => msw_1.HttpResponse.json({
        success: false,
        message: 'This returns a 200 but is really an error',
    }, { status: 200 })),
    msw_1.http.get('https://example.com/mirror', ({ params }) => msw_1.HttpResponse.json(params)),
    msw_1.http.post('https://example.com/mirror', ({ params }) => msw_1.HttpResponse.json(params)),
    msw_1.http.get('https://example.com/posts/random', () => {
        // just simulate an api that returned a random ID
        const { id } = exports.posts[1];
        return msw_1.HttpResponse.json({ id });
    }),
    msw_1.http.get('https://example.com/post/:id', ({ params }) => msw_1.HttpResponse.json(exports.posts[params.id])),
];
