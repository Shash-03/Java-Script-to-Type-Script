"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NextResponse = void 0;
const cookies_1 = require("../../web/spec-extension/cookies");
const next_url_1 = require("../next-url");
const utils_1 = require("../utils");
const reflect_1 = require("./adapters/reflect");
const cookies_2 = require("./cookies");
const INTERNALS = Symbol('internal response');
const REDIRECTS = new Set([301, 302, 303, 307, 308]);
function handleMiddlewareField(init, headers) {
    if (init?.request?.headers) {
        if (!(init.request.headers instanceof Headers)) {
            throw new Error('request.headers must be an instance of Headers');
        }
        const keys = [];
        for (const [key, value] of init.request.headers) {
            headers.set('x-middleware-request-' + key, value);
            keys.push(key);
        }
        headers.set('x-middleware-override-headers', keys.join(','));
    }
}
/**
 * This class extends the [Web `Response` API](https://developer.mozilla.org/docs/Web/API/Response) with additional convenience methods.
 *
 * Read more: [Next.js Docs: `NextResponse`](https://nextjs.org/docs/app/api-reference/functions/next-response)
 */
class NextResponse extends Response {
    constructor(body, init = {}) {
        super(body, init);
        const headers = this.headers;
        const cookies = new cookies_2.ResponseCookies(headers);
        const cookiesProxy = new Proxy(cookies, {
            get(target, prop, receiver) {
                switch (prop) {
                    case 'delete':
                    case 'set': {
                        return (...args) => {
                            const result = Reflect.apply(target[prop], target, args);
                            const newHeaders = new Headers(headers);
                            if (result instanceof cookies_2.ResponseCookies) {
                                headers.set('x-middleware-set-cookie', result
                                    .getAll()
                                    .map((cookie) => (0, cookies_1.stringifyCookie)(cookie))
                                    .join(','));
                            }
                            handleMiddlewareField(init, newHeaders);
                            return result;
                        };
                    }
                    default:
                        return reflect_1.ReflectAdapter.get(target, prop, receiver);
                }
            },
        });
        this[INTERNALS] = {
            cookies: cookiesProxy,
            url: init.url
                ? new next_url_1.NextURL(init.url, {
                    headers: (0, utils_1.toNodeOutgoingHttpHeaders)(headers),
                    nextConfig: init.nextConfig,
                })
                : undefined,
        };
    }
    [Symbol.for('edge-runtime.inspect.custom')]() {
        return {
            cookies: this.cookies,
            url: this.url,
            // rest of props come from Response
            body: this.body,
            bodyUsed: this.bodyUsed,
            headers: Object.fromEntries(this.headers),
            ok: this.ok,
            redirected: this.redirected,
            status: this.status,
            statusText: this.statusText,
            type: this.type,
        };
    }
    get cookies() {
        return this[INTERNALS].cookies;
    }
    static json(body, init) {
        const response = Response.json(body, init);
        return new NextResponse(response.body, response);
    }
    static redirect(url, init) {
        const status = typeof init === 'number' ? init : (init?.status ?? 307);
        if (!REDIRECTS.has(status)) {
            throw new RangeError('Failed to execute "redirect" on "response": Invalid status code');
        }
        const initObj = typeof init === 'object' ? init : {};
        const headers = new Headers(initObj?.headers);
        headers.set('Location', (0, utils_1.validateURL)(url));
        return new NextResponse(null, {
            ...initObj,
            headers,
            status,
        });
    }
    static rewrite(destination, init) {
        const headers = new Headers(init?.headers);
        headers.set('x-middleware-rewrite', (0, utils_1.validateURL)(destination));
        handleMiddlewareField(init, headers);
        return new NextResponse(null, { ...init, headers });
    }
    static next(init) {
        const headers = new Headers(init?.headers);
        headers.set('x-middleware-next', '1');
        handleMiddlewareField(init, headers);
        return new NextResponse(null, { ...init, headers });
    }
}
exports.NextResponse = NextResponse;
