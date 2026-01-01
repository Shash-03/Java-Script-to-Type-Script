"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DevAppPageRouteMatcherProvider = void 0;
const app_page_route_matcher_1 = require("../../route-matchers/app-page-route-matcher");
const route_kind_1 = require("../../route-kind");
const file_cache_route_matcher_provider_1 = require("./file-cache-route-matcher-provider");
const app_1 = require("../../normalizers/built/app");
const normalize_catchall_routes_1 = require("../../../build/normalize-catchall-routes");
class DevAppPageRouteMatcherProvider extends file_cache_route_matcher_provider_1.FileCacheRouteMatcherProvider {
    constructor(appDir, extensions, reader, isTurbopack) {
        super(appDir, reader);
        this.normalizers = new app_1.DevAppNormalizers(appDir, extensions, isTurbopack);
        // Match any page file that ends with `/page.${extension}` or `/default.${extension}` under the app
        // directory.
        this.expression = new RegExp(`[/\\\\](page|default)\\.(?:${extensions.join('|')})$`);
        this.isTurbopack = isTurbopack;
    }
    async transform(files) {
        // Collect all the app paths for each page. This could include any parallel
        // routes.
        const cache = new Map();
        const routeFilenames = new Array();
        let appPaths = {};
        for (const filename of files) {
            // If the file isn't a match for this matcher, then skip it.
            if (!this.expression.test(filename))
                continue;
            let page = this.normalizers.page.normalize(filename);
            // Validate that this is not an ignored page.
            if (page.includes('/_'))
                continue;
            // Turbopack uses the correct page name with the underscore normalized.
            // TODO: Move implementation to packages/next/src/server/normalizers/built/app/app-page-normalizer.ts.
            // The `includes('/_')` check above needs to be moved for that to work as otherwise `%5Fsegmentname`
            // will result in `_segmentname` which hits that includes check and be skipped.
            if (this.isTurbopack) {
                page = page.replace(/%5F/g, '_');
            }
            // This is a valid file that we want to create a matcher for.
            routeFilenames.push(filename);
            const pathname = this.normalizers.pathname.normalize(filename);
            const bundlePath = this.normalizers.bundlePath.normalize(filename);
            // Save the normalization results.
            cache.set(filename, { page, pathname, bundlePath });
            if (pathname in appPaths)
                appPaths[pathname].push(page);
            else
                appPaths[pathname] = [page];
        }
        (0, normalize_catchall_routes_1.normalizeCatchAllRoutes)(appPaths);
        // Make sure to sort parallel routes to make the result deterministic.
        appPaths = Object.fromEntries(Object.entries(appPaths).map(([k, v]) => [k, v.sort()]));
        const matchers = [];
        for (const filename of routeFilenames) {
            // Grab the cached values (and the appPaths).
            const cached = cache.get(filename);
            if (!cached) {
                throw new Error('Invariant: expected filename to exist in cache');
            }
            const { pathname, page, bundlePath } = cached;
            matchers.push(new app_page_route_matcher_1.AppPageRouteMatcher({
                kind: route_kind_1.RouteKind.APP_PAGE,
                pathname,
                page,
                bundlePath,
                filename,
                appPaths: appPaths[pathname],
            }));
        }
        return matchers;
    }
}
exports.DevAppPageRouteMatcherProvider = DevAppPageRouteMatcherProvider;
