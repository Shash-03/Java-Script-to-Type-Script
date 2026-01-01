"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DevPagesRouteMatcherProvider = void 0;
const pages_route_matcher_1 = require("../../route-matchers/pages-route-matcher");
const route_kind_1 = require("../../route-kind");
const path_1 = __importDefault(require("path"));
const file_cache_route_matcher_provider_1 = require("./file-cache-route-matcher-provider");
const pages_1 = require("../../normalizers/built/pages");
class DevPagesRouteMatcherProvider extends file_cache_route_matcher_provider_1.FileCacheRouteMatcherProvider {
    constructor(pagesDir, extensions, reader, localeNormalizer) {
        super(pagesDir, reader);
        this.pagesDir = pagesDir;
        this.extensions = extensions;
        this.localeNormalizer = localeNormalizer;
        // Match any route file that ends with `/${filename}.${extension}` under the
        // pages directory.
        this.expression = new RegExp(`\\.(?:${extensions.join('|')})$`);
        this.normalizers = new pages_1.DevPagesNormalizers(pagesDir, extensions);
    }
    test(filename) {
        // If the file does not end in the correct extension it's not a match.
        if (!this.expression.test(filename))
            return false;
        // Pages routes must exist in the pages directory without the `/api/`
        // prefix. The pathnames being tested here though are the full filenames,
        // so we need to include the pages directory.
        // TODO: could path separator normalization be needed here?
        if (filename.startsWith(path_1.default.join(this.pagesDir, '/api/')))
            return false;
        for (const extension of this.extensions) {
            // We can also match if we have `pages/api.${extension}`, so check to
            // see if it's a match.
            if (filename === path_1.default.join(this.pagesDir, `api.${extension}`)) {
                return false;
            }
        }
        return true;
    }
    async transform(files) {
        const matchers = [];
        for (const filename of files) {
            // If the file isn't a match for this matcher, then skip it.
            if (!this.test(filename))
                continue;
            const pathname = this.normalizers.pathname.normalize(filename);
            const page = this.normalizers.page.normalize(filename);
            const bundlePath = this.normalizers.bundlePath.normalize(filename);
            if (this.localeNormalizer) {
                matchers.push(new pages_route_matcher_1.PagesLocaleRouteMatcher({
                    kind: route_kind_1.RouteKind.PAGES,
                    pathname,
                    page,
                    bundlePath,
                    filename,
                    i18n: {},
                }));
            }
            else {
                matchers.push(new pages_route_matcher_1.PagesRouteMatcher({
                    kind: route_kind_1.RouteKind.PAGES,
                    pathname,
                    page,
                    bundlePath,
                    filename,
                }));
            }
        }
        return matchers;
    }
}
exports.DevPagesRouteMatcherProvider = DevPagesRouteMatcherProvider;
