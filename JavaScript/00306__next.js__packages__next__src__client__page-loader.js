"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const add_base_path_1 = require("./add-base-path");
const interpolate_as_1 = require("../shared/lib/router/utils/interpolate-as");
const get_asset_path_from_route_1 = __importDefault(require("../shared/lib/router/utils/get-asset-path-from-route"));
const add_locale_1 = require("./add-locale");
const is_dynamic_1 = require("../shared/lib/router/utils/is-dynamic");
const parse_relative_url_1 = require("../shared/lib/router/utils/parse-relative-url");
const remove_trailing_slash_1 = require("../shared/lib/router/utils/remove-trailing-slash");
const route_loader_1 = require("./route-loader");
const constants_1 = require("../shared/lib/constants");
class PageLoader {
    constructor(buildId, assetPrefix) {
        this.routeLoader = (0, route_loader_1.createRouteLoader)(assetPrefix);
        this.buildId = buildId;
        this.assetPrefix = assetPrefix;
        this.promisedSsgManifest = new Promise((resolve) => {
            if (window.__SSG_MANIFEST) {
                resolve(window.__SSG_MANIFEST);
            }
            else {
                window.__SSG_MANIFEST_CB = () => {
                    resolve(window.__SSG_MANIFEST);
                };
            }
        });
    }
    getPageList() {
        if (process.env.NODE_ENV === 'production') {
            return (0, route_loader_1.getClientBuildManifest)().then((manifest) => manifest.sortedPages);
        }
        else {
            if (window.__DEV_PAGES_MANIFEST) {
                return window.__DEV_PAGES_MANIFEST.pages;
            }
            else {
                this.promisedDevPagesManifest || (this.promisedDevPagesManifest = fetch(`${this.assetPrefix}/_next/static/development/${constants_1.DEV_CLIENT_PAGES_MANIFEST}`, { credentials: 'same-origin' })
                    .then((res) => res.json())
                    .then((manifest) => {
                    window.__DEV_PAGES_MANIFEST = manifest;
                    return manifest.pages;
                })
                    .catch((err) => {
                    console.log(`Failed to fetch devPagesManifest:`, err);
                    throw new Error(`Failed to fetch _devPagesManifest.json. Is something blocking that network request?\n` +
                        'Read more: https://nextjs.org/docs/messages/failed-to-fetch-devpagesmanifest');
                }));
                return this.promisedDevPagesManifest;
            }
        }
    }
    getMiddleware() {
        // Webpack production
        if (process.env.NODE_ENV === 'production' &&
            process.env.__NEXT_MIDDLEWARE_MATCHERS) {
            const middlewareMatchers = process.env.__NEXT_MIDDLEWARE_MATCHERS;
            window.__MIDDLEWARE_MATCHERS = middlewareMatchers
                ? middlewareMatchers
                : undefined;
            return window.__MIDDLEWARE_MATCHERS;
            // Turbopack production
        }
        else if (process.env.NODE_ENV === 'production') {
            if (window.__MIDDLEWARE_MATCHERS) {
                return window.__MIDDLEWARE_MATCHERS;
            }
            else {
                if (!this.promisedMiddlewareMatchers) {
                    // TODO: Decide what should happen when fetching fails instead of asserting
                    // @ts-ignore
                    this.promisedMiddlewareMatchers = fetch(`${this.assetPrefix}/_next/static/${this.buildId}/${constants_1.TURBOPACK_CLIENT_MIDDLEWARE_MANIFEST}`, { credentials: 'same-origin' })
                        .then((res) => res.json())
                        .then((matchers) => {
                        window.__MIDDLEWARE_MATCHERS = matchers;
                        return matchers;
                    })
                        .catch((err) => {
                        console.log(`Failed to fetch _devMiddlewareManifest`, err);
                    });
                }
                // TODO Remove this assertion as this could be undefined
                return this.promisedMiddlewareMatchers;
            }
            // Development both Turbopack and Webpack
        }
        else {
            if (window.__DEV_MIDDLEWARE_MATCHERS) {
                return window.__DEV_MIDDLEWARE_MATCHERS;
            }
            else {
                if (!this.promisedMiddlewareMatchers) {
                    // TODO: Decide what should happen when fetching fails instead of asserting
                    // @ts-ignore
                    this.promisedMiddlewareMatchers = fetch(`${this.assetPrefix}/_next/static/${this.buildId}/${constants_1.DEV_CLIENT_MIDDLEWARE_MANIFEST}`, { credentials: 'same-origin' })
                        .then((res) => res.json())
                        .then((matchers) => {
                        window.__DEV_MIDDLEWARE_MATCHERS = matchers;
                        return matchers;
                    })
                        .catch((err) => {
                        console.log(`Failed to fetch _devMiddlewareManifest`, err);
                    });
                }
                // TODO Remove this assertion as this could be undefined
                return this.promisedMiddlewareMatchers;
            }
        }
    }
    getDataHref(params) {
        const { asPath, href, locale } = params;
        const { pathname: hrefPathname, query, search } = (0, parse_relative_url_1.parseRelativeUrl)(href);
        const { pathname: asPathname } = (0, parse_relative_url_1.parseRelativeUrl)(asPath);
        const route = (0, remove_trailing_slash_1.removeTrailingSlash)(hrefPathname);
        if (route[0] !== '/') {
            throw new Error(`Route name should start with a "/", got "${route}"`);
        }
        const getHrefForSlug = (path) => {
            const dataRoute = (0, get_asset_path_from_route_1.default)((0, remove_trailing_slash_1.removeTrailingSlash)((0, add_locale_1.addLocale)(path, locale)), '.json');
            return (0, add_base_path_1.addBasePath)(`/_next/data/${this.buildId}${dataRoute}${search}`, true);
        };
        return getHrefForSlug(params.skipInterpolation
            ? asPathname
            : (0, is_dynamic_1.isDynamicRoute)(route)
                ? (0, interpolate_as_1.interpolateAs)(hrefPathname, asPathname, query).result
                : route);
    }
    _isSsg(
    /** the route (file-system path) */
    route) {
        return this.promisedSsgManifest.then((manifest) => manifest.has(route));
    }
    loadPage(route) {
        return this.routeLoader.loadRoute(route).then((res) => {
            if ('component' in res) {
                return {
                    page: res.component,
                    mod: res.exports,
                    styleSheets: res.styles.map((o) => ({
                        href: o.href,
                        text: o.content,
                    })),
                };
            }
            throw res.error;
        });
    }
    prefetch(route) {
        return this.routeLoader.prefetch(route);
    }
}
exports.default = PageLoader;
