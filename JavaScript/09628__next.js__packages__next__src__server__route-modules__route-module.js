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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RouteModule = void 0;
const constants_1 = require("../../shared/lib/constants");
const url_1 = require("../../lib/url");
const normalize_locale_path_1 = require("../../shared/lib/i18n/normalize-locale-path");
const utils_1 = require("../../shared/lib/router/utils");
const remove_path_prefix_1 = require("../../shared/lib/router/utils/remove-path-prefix");
const server_utils_1 = require("../server-utils");
const detect_domain_locale_1 = require("../../shared/lib/i18n/detect-domain-locale");
const get_hostname_1 = require("../../shared/lib/get-hostname");
const api_utils_1 = require("../api-utils");
const normalize_data_path_1 = require("../../shared/lib/page-path/normalize-data-path");
const path_has_prefix_1 = require("../../shared/lib/router/utils/path-has-prefix");
const request_meta_1 = require("../request-meta");
const normalize_page_path_1 = require("../../shared/lib/page-path/normalize-page-path");
const is_metadata_route_1 = require("../../lib/metadata/is-metadata-route");
const incremental_cache_1 = require("../lib/incremental-cache");
const handlers_1 = require("../use-cache/handlers");
const interop_default_1 = require("../app-render/interop-default");
const route_kind_1 = require("../route-kind");
const response_cache_1 = __importDefault(require("../response-cache"));
const app_paths_1 = require("../../shared/lib/router/utils/app-paths");
const router_server_context_1 = require("../lib/router-utils/router-server-context");
const decode_path_params_1 = require("../lib/router-utils/decode-path-params");
const remove_trailing_slash_1 = require("../../shared/lib/router/utils/remove-trailing-slash");
const generate_interception_routes_rewrites_1 = require("../../lib/generate-interception-routes-rewrites");
const dynamicImportEsmDefault = (id) => Promise.resolve(`${id}`).then(s => __importStar(require(s))).then((mod) => mod.default || mod);
/**
 * RouteModule is the base class for all route modules. This class should be
 * extended by all route modules.
 */
class RouteModule {
    constructor({ userland, definition, distDir, relativeProjectDir, }) {
        this.userland = userland;
        this.definition = definition;
        this.isDev = process.env.NODE_ENV === 'development';
        this.distDir = distDir;
        this.relativeProjectDir = relativeProjectDir;
    }
    async instrumentationOnRequestError(req, ...args) {
        if (process.env.NEXT_RUNTIME === 'edge') {
            const { getEdgeInstrumentationModule } = await Promise.resolve().then(() => __importStar(require('../web/globals')));
            const instrumentation = await getEdgeInstrumentationModule();
            if (instrumentation) {
                await instrumentation.onRequestError?.(...args);
            }
        }
        else {
            const { join } = require('node:path');
            const absoluteProjectDir = join(
            /* turbopackIgnore: true */
            process.cwd(), (0, request_meta_1.getRequestMeta)(req, 'relativeProjectDir') || this.relativeProjectDir);
            const { instrumentationOnRequestError } = await Promise.resolve().then(() => __importStar(require('../lib/router-utils/instrumentation-globals.external.js')));
            return instrumentationOnRequestError(absoluteProjectDir, this.distDir, ...args);
        }
    }
    loadManifests(srcPage, projectDir) {
        let result;
        if (process.env.NEXT_RUNTIME === 'edge') {
            const { getEdgePreviewProps } = require('../web/get-edge-preview-props');
            const maybeJSONParse = (str) => str ? JSON.parse(str) : undefined;
            result = {
                buildId: process.env.__NEXT_BUILD_ID || '',
                buildManifest: self.__BUILD_MANIFEST,
                fallbackBuildManifest: {},
                reactLoadableManifest: maybeJSONParse(self.__REACT_LOADABLE_MANIFEST),
                nextFontManifest: maybeJSONParse(self.__NEXT_FONT_MANIFEST),
                prerenderManifest: {
                    routes: {},
                    dynamicRoutes: {},
                    notFoundRoutes: [],
                    version: 4,
                    preview: getEdgePreviewProps(),
                },
                routesManifest: {
                    version: 4,
                    caseSensitive: Boolean(process.env.__NEXT_CASE_SENSITIVE_ROUTES),
                    basePath: process.env.__NEXT_BASE_PATH || '',
                    rewrites: process.env.__NEXT_REWRITES || {
                        beforeFiles: [],
                        afterFiles: [],
                        fallback: [],
                    },
                    redirects: [],
                    headers: [],
                    i18n: process.env.__NEXT_I18N_CONFIG || undefined,
                    skipProxyUrlNormalize: Boolean(process.env.__NEXT_NO_MIDDLEWARE_URL_NORMALIZE),
                },
                serverFilesManifest: self.__SERVER_FILES_MANIFEST,
                clientReferenceManifest: self.__RSC_MANIFEST?.[srcPage],
                serverActionsManifest: maybeJSONParse(self.__RSC_SERVER_MANIFEST),
                subresourceIntegrityManifest: maybeJSONParse(self.__SUBRESOURCE_INTEGRITY_MANIFEST),
                dynamicCssManifest: maybeJSONParse(self.__DYNAMIC_CSS_MANIFEST),
                interceptionRoutePatterns: (maybeJSONParse(self.__INTERCEPTION_ROUTE_REWRITE_MANIFEST) ?? []).map((rewrite) => new RegExp(rewrite.regex)),
            };
        }
        else {
            if (!projectDir) {
                throw new Error('Invariant: projectDir is required for node runtime');
            }
            const { loadManifestFromRelativePath } = require('../load-manifest.external');
            const normalizedPagePath = (0, normalize_page_path_1.normalizePagePath)(srcPage);
            const router = this.definition.kind === route_kind_1.RouteKind.PAGES ||
                this.definition.kind === route_kind_1.RouteKind.PAGES_API
                ? 'pages'
                : 'app';
            const [routesManifest, prerenderManifest, buildManifest, fallbackBuildManifest, reactLoadableManifest, nextFontManifest, clientReferenceManifest, serverActionsManifest, subresourceIntegrityManifest, serverFilesManifest, buildId, dynamicCssManifest,] = [
                loadManifestFromRelativePath({
                    projectDir,
                    distDir: this.distDir,
                    manifest: constants_1.ROUTES_MANIFEST,
                    shouldCache: !this.isDev,
                }),
                loadManifestFromRelativePath({
                    projectDir,
                    distDir: this.distDir,
                    manifest: constants_1.PRERENDER_MANIFEST,
                    shouldCache: !this.isDev,
                }),
                loadManifestFromRelativePath({
                    projectDir,
                    distDir: this.distDir,
                    manifest: constants_1.BUILD_MANIFEST,
                    shouldCache: !this.isDev,
                }),
                srcPage === '/_error'
                    ? loadManifestFromRelativePath({
                        projectDir,
                        distDir: this.distDir,
                        manifest: `fallback-${constants_1.BUILD_MANIFEST}`,
                        shouldCache: !this.isDev,
                        handleMissing: true,
                    })
                    : {},
                loadManifestFromRelativePath({
                    projectDir,
                    distDir: this.distDir,
                    manifest: process.env.TURBOPACK
                        ? `server/${router === 'app' ? 'app' : 'pages'}${normalizedPagePath}/${constants_1.REACT_LOADABLE_MANIFEST}`
                        : constants_1.REACT_LOADABLE_MANIFEST,
                    handleMissing: true,
                    shouldCache: !this.isDev,
                }),
                loadManifestFromRelativePath({
                    projectDir,
                    distDir: this.distDir,
                    manifest: `server/${constants_1.NEXT_FONT_MANIFEST}.json`,
                    shouldCache: !this.isDev,
                }),
                router === 'app' && !(0, is_metadata_route_1.isStaticMetadataRoute)(srcPage)
                    ? loadManifestFromRelativePath({
                        distDir: this.distDir,
                        projectDir,
                        useEval: true,
                        handleMissing: true,
                        manifest: `server/app${srcPage.replace(/%5F/g, '_') + '_' + constants_1.CLIENT_REFERENCE_MANIFEST}.js`,
                        shouldCache: !this.isDev,
                    })
                    : undefined,
                router === 'app'
                    ? loadManifestFromRelativePath({
                        distDir: this.distDir,
                        projectDir,
                        manifest: `server/${constants_1.SERVER_REFERENCE_MANIFEST}.json`,
                        handleMissing: true,
                        shouldCache: !this.isDev,
                    })
                    : {},
                loadManifestFromRelativePath({
                    projectDir,
                    distDir: this.distDir,
                    manifest: `server/${constants_1.SUBRESOURCE_INTEGRITY_MANIFEST}.json`,
                    handleMissing: true,
                    shouldCache: !this.isDev,
                }),
                this.isDev
                    ? undefined
                    : loadManifestFromRelativePath({
                        projectDir,
                        distDir: this.distDir,
                        manifest: `${constants_1.SERVER_FILES_MANIFEST}.json`,
                    }),
                this.isDev
                    ? 'development'
                    : loadManifestFromRelativePath({
                        projectDir,
                        distDir: this.distDir,
                        manifest: constants_1.BUILD_ID_FILE,
                        skipParse: true,
                    }),
                loadManifestFromRelativePath({
                    projectDir,
                    distDir: this.distDir,
                    manifest: constants_1.DYNAMIC_CSS_MANIFEST,
                    handleMissing: true,
                }),
            ];
            result = {
                buildId,
                buildManifest,
                fallbackBuildManifest,
                routesManifest,
                nextFontManifest,
                prerenderManifest,
                serverFilesManifest,
                reactLoadableManifest,
                clientReferenceManifest: clientReferenceManifest
                    ?.__RSC_MANIFEST?.[srcPage.replace(/%5F/g, '_')],
                serverActionsManifest,
                subresourceIntegrityManifest,
                dynamicCssManifest,
                interceptionRoutePatterns: routesManifest.rewrites.beforeFiles
                    .filter(generate_interception_routes_rewrites_1.isInterceptionRouteRewrite)
                    .map((rewrite) => new RegExp(rewrite.regex)),
            };
        }
        return result;
    }
    async loadCustomCacheHandlers(req, nextConfig) {
        if (process.env.NEXT_RUNTIME !== 'edge') {
            const { cacheMaxMemorySize, cacheHandlers } = nextConfig;
            if (!cacheHandlers)
                return;
            // If we've already initialized the cache handlers interface, don't do it
            // again.
            if (!(0, handlers_1.initializeCacheHandlers)(cacheMaxMemorySize))
                return;
            for (const [kind, handler] of Object.entries(cacheHandlers)) {
                if (!handler)
                    continue;
                const { formatDynamicImportPath } = require('../../lib/format-dynamic-import-path');
                const { join } = require('node:path');
                const absoluteProjectDir = join(
                /* turbopackIgnore: true */
                process.cwd(), (0, request_meta_1.getRequestMeta)(req, 'relativeProjectDir') || this.relativeProjectDir);
                (0, handlers_1.setCacheHandler)(kind, (0, interop_default_1.interopDefault)(await dynamicImportEsmDefault(formatDynamicImportPath(`${absoluteProjectDir}/${this.distDir}`, handler))));
            }
        }
    }
    async getIncrementalCache(req, nextConfig, prerenderManifest, isMinimalMode) {
        if (process.env.NEXT_RUNTIME === 'edge') {
            return globalThis.__incrementalCache;
        }
        else {
            let CacheHandler;
            const { cacheHandler } = nextConfig;
            if (cacheHandler) {
                const { formatDynamicImportPath } = require('../../lib/format-dynamic-import-path');
                CacheHandler = (0, interop_default_1.interopDefault)(await dynamicImportEsmDefault(formatDynamicImportPath(this.distDir, cacheHandler)));
            }
            const { join } = require('node:path');
            const projectDir = join(
            /* turbopackIgnore: true */
            process.cwd(), (0, request_meta_1.getRequestMeta)(req, 'relativeProjectDir') || this.relativeProjectDir);
            await this.loadCustomCacheHandlers(req, nextConfig);
            // incremental-cache is request specific
            // although can have shared caches in module scope
            // per-cache handler
            const incrementalCache = new incremental_cache_1.IncrementalCache({
                fs: require('../lib/node-fs-methods').nodeFs,
                dev: this.isDev,
                requestHeaders: req.headers,
                allowedRevalidateHeaderKeys: nextConfig.experimental.allowedRevalidateHeaderKeys,
                minimalMode: isMinimalMode,
                serverDistDir: `${projectDir}/${this.distDir}/server`,
                fetchCacheKeyPrefix: nextConfig.experimental.fetchCacheKeyPrefix,
                maxMemoryCacheSize: nextConfig.cacheMaxMemorySize,
                flushToDisk: !isMinimalMode && nextConfig.experimental.isrFlushToDisk,
                getPrerenderManifest: () => prerenderManifest,
                CurCacheHandler: CacheHandler,
            });
            globalThis.__incrementalCache = incrementalCache;
            return incrementalCache;
        }
    }
    async onRequestError(req, err, errorContext, silenceLog, routerServerContext) {
        if (!silenceLog) {
            if (routerServerContext?.logErrorWithOriginalStack) {
                routerServerContext.logErrorWithOriginalStack(err, 'app-dir');
            }
            else {
                console.error(err);
            }
        }
        await this.instrumentationOnRequestError(req, err, {
            path: req.url || '/',
            headers: req.headers,
            method: req.method || 'GET',
        }, errorContext);
    }
    /** A more lightweight version of `prepare()` for only retrieving the config on edge */
    getNextConfigEdge(req) {
        if (process.env.NEXT_RUNTIME !== 'edge') {
            throw new Error('Invariant: getNextConfigEdge must only be called in edge runtime');
        }
        let serverFilesManifest = self.__SERVER_FILES_MANIFEST;
        const relativeProjectDir = (0, request_meta_1.getRequestMeta)(req, 'relativeProjectDir') || this.relativeProjectDir;
        const routerServerContext = router_server_context_1.routerServerGlobal[router_server_context_1.RouterServerContextSymbol]?.[relativeProjectDir];
        const nextConfig = routerServerContext?.nextConfig || serverFilesManifest?.config;
        if (!nextConfig) {
            throw new Error("Invariant: nextConfig couldn't be loaded");
        }
        let deploymentId;
        if (nextConfig.experimental?.runtimeServerDeploymentId) {
            if (!process.env.NEXT_DEPLOYMENT_ID) {
                throw new Error('process.env.NEXT_DEPLOYMENT_ID is missing but runtimeServerDeploymentId is enabled');
            }
            deploymentId = process.env.NEXT_DEPLOYMENT_ID;
        }
        else {
            deploymentId = nextConfig.deploymentId || '';
        }
        return { nextConfig, deploymentId };
    }
    async prepare(req, res, { srcPage, multiZoneDraftMode, }) {
        let absoluteProjectDir;
        // edge runtime handles loading instrumentation at the edge adapter level
        if (process.env.NEXT_RUNTIME !== 'edge') {
            const { join, relative } = require('node:path');
            absoluteProjectDir = join(
            /* turbopackIgnore: true */
            process.cwd(), (0, request_meta_1.getRequestMeta)(req, 'relativeProjectDir') || this.relativeProjectDir);
            const absoluteDistDir = (0, request_meta_1.getRequestMeta)(req, 'distDir');
            if (absoluteDistDir) {
                this.distDir = relative(absoluteProjectDir, absoluteDistDir);
            }
            const { ensureInstrumentationRegistered } = await Promise.resolve().then(() => __importStar(require('../lib/router-utils/instrumentation-globals.external.js')));
            // ensure instrumentation is registered and pass
            // onRequestError below
            ensureInstrumentationRegistered(absoluteProjectDir, this.distDir);
        }
        const manifests = await this.loadManifests(srcPage, absoluteProjectDir);
        const { routesManifest, prerenderManifest, serverFilesManifest } = manifests;
        const { basePath, i18n, rewrites } = routesManifest;
        if (basePath) {
            req.url = (0, remove_path_prefix_1.removePathPrefix)(req.url || '/', basePath);
        }
        const parsedUrl = (0, url_1.parseReqUrl)(req.url || '/');
        // if we couldn't parse the URL we can't continue
        if (!parsedUrl) {
            return;
        }
        let isNextDataRequest = false;
        if ((0, path_has_prefix_1.pathHasPrefix)(parsedUrl.pathname || '/', '/_next/data')) {
            isNextDataRequest = true;
            parsedUrl.pathname = (0, normalize_data_path_1.normalizeDataPath)(parsedUrl.pathname || '/');
        }
        let originalPathname = parsedUrl.pathname || '/';
        const originalQuery = { ...parsedUrl.query };
        const pageIsDynamic = (0, utils_1.isDynamicRoute)(srcPage);
        let localeResult;
        let detectedLocale;
        if (i18n) {
            localeResult = (0, normalize_locale_path_1.normalizeLocalePath)(parsedUrl.pathname || '/', i18n.locales);
            if (localeResult.detectedLocale) {
                req.url = `${localeResult.pathname}${parsedUrl.search}`;
                originalPathname = localeResult.pathname;
                if (!detectedLocale) {
                    detectedLocale = localeResult.detectedLocale;
                }
            }
        }
        // Normalize the page path for route matching. The srcPage contains the
        // internal page path (e.g., /app/[slug]/page), but route matchers expect
        // the pathname format (e.g., /app/[slug]).
        const normalizedSrcPage = (0, app_paths_1.normalizeAppPath)(srcPage);
        const serverUtils = (0, server_utils_1.getServerUtils)({
            page: normalizedSrcPage,
            i18n,
            basePath,
            rewrites,
            pageIsDynamic,
            trailingSlash: process.env.__NEXT_TRAILING_SLASH,
            caseSensitive: Boolean(routesManifest.caseSensitive),
        });
        const domainLocale = (0, detect_domain_locale_1.detectDomainLocale)(i18n?.domains, (0, get_hostname_1.getHostname)(parsedUrl, req.headers), detectedLocale);
        (0, request_meta_1.addRequestMeta)(req, 'isLocaleDomain', Boolean(domainLocale));
        const defaultLocale = domainLocale?.defaultLocale || i18n?.defaultLocale;
        // Ensure parsedUrl.pathname includes locale before processing
        // rewrites or they won't match correctly.
        if (defaultLocale && !detectedLocale) {
            parsedUrl.pathname = `/${defaultLocale}${parsedUrl.pathname === '/' ? '' : parsedUrl.pathname}`;
        }
        const locale = (0, request_meta_1.getRequestMeta)(req, 'locale') || detectedLocale || defaultLocale;
        // we apply rewrites against cloned URL so that we don't
        // modify the original with the rewrite destination
        const { rewriteParams, rewrittenParsedUrl } = serverUtils.handleRewrites(req, parsedUrl);
        const rewriteParamKeys = Object.keys(rewriteParams);
        Object.assign(parsedUrl.query, rewrittenParsedUrl.query);
        // after processing rewrites we want to remove locale
        // from parsedUrl pathname
        if (i18n) {
            parsedUrl.pathname = (0, normalize_locale_path_1.normalizeLocalePath)(parsedUrl.pathname || '/', i18n.locales).pathname;
            rewrittenParsedUrl.pathname = (0, normalize_locale_path_1.normalizeLocalePath)(rewrittenParsedUrl.pathname || '/', i18n.locales).pathname;
        }
        let params = (0, request_meta_1.getRequestMeta)(req, 'params');
        // attempt parsing from pathname
        if (!params && serverUtils.dynamicRouteMatcher) {
            const paramsMatch = serverUtils.dynamicRouteMatcher((0, normalize_data_path_1.normalizeDataPath)(rewrittenParsedUrl?.pathname || parsedUrl.pathname || '/'));
            const paramsResult = serverUtils.normalizeDynamicRouteParams(paramsMatch || {}, true);
            if (paramsResult.hasValidParams) {
                params = paramsResult.params;
            }
        }
        // Local "next start" expects the routing parsed query values
        // to not be present in the URL although when deployed proxies
        // will add query values from resolving the routes to pass to function.
        // TODO: do we want to change expectations for "next start"
        // to include these query values in the URL which affects asPath
        // but would match deployed behavior, e.g. a rewrite from middleware
        // that adds a query param would be in asPath as query but locally
        // it won't be in the asPath but still available in the query object
        const query = (0, request_meta_1.getRequestMeta)(req, 'query') || {
            ...parsedUrl.query,
        };
        const routeParamKeys = new Set();
        const combinedParamKeys = [];
        // We don't include rewriteParamKeys in the combinedParamKeys
        // for app router since the searchParams is populated from the
        // URL so we don't want to strip the rewrite params from the URL
        // so that searchParams can include them.
        if (this.definition.kind === route_kind_1.RouteKind.PAGES ||
            this.definition.kind === route_kind_1.RouteKind.PAGES_API) {
            for (const key of [
                ...rewriteParamKeys,
                ...Object.keys(serverUtils.defaultRouteMatches || {}),
            ]) {
                // We only want to filter rewrite param keys from the URL
                // if they are matches from the URL e.g. the key/value matches
                // before and after applying the rewrites /:path for /hello and
                // { path: 'hello' } but not for { path: 'another' } and /hello
                // TODO: we should prefix rewrite param keys the same as we do
                // for dynamic routes so we can identify them properly
                const originalValue = Array.isArray(originalQuery[key])
                    ? originalQuery[key].join('')
                    : originalQuery[key];
                const queryValue = Array.isArray(query[key])
                    ? query[key].join('')
                    : query[key];
                if (!(key in originalQuery) || originalValue === queryValue) {
                    combinedParamKeys.push(key);
                }
            }
        }
        serverUtils.normalizeCdnUrl(req, combinedParamKeys);
        serverUtils.normalizeQueryParams(query, routeParamKeys);
        serverUtils.filterInternalQuery(originalQuery, combinedParamKeys);
        if (pageIsDynamic) {
            const queryResult = serverUtils.normalizeDynamicRouteParams(query, true);
            const paramsResult = serverUtils.normalizeDynamicRouteParams(params || {}, true);
            let paramsToInterpolate;
            if (
            // if both query and params are valid but one
            // provided more information rely on that one
            query &&
                params &&
                paramsResult.hasValidParams &&
                queryResult.hasValidParams &&
                Object.keys(paramsResult.params).length <
                    Object.keys(queryResult.params).length) {
                paramsToInterpolate = queryResult.params;
                params = Object.assign(queryResult.params);
            }
            else {
                paramsToInterpolate =
                    paramsResult.hasValidParams && params
                        ? params
                        : queryResult.hasValidParams
                            ? query
                            : {};
            }
            req.url = serverUtils.interpolateDynamicPath(req.url || '/', paramsToInterpolate);
            parsedUrl.pathname = serverUtils.interpolateDynamicPath(parsedUrl.pathname || '/', paramsToInterpolate);
            originalPathname = serverUtils.interpolateDynamicPath(originalPathname, paramsToInterpolate);
            // try pulling from query if valid
            if (!params) {
                if (queryResult.hasValidParams) {
                    params = Object.assign({}, queryResult.params);
                    // If we pulled from query remove it so it's
                    // only in params
                    for (const key in serverUtils.defaultRouteMatches) {
                        delete query[key];
                    }
                }
                else {
                    // use final params from URL matching
                    const paramsMatch = serverUtils.dynamicRouteMatcher?.((0, normalize_data_path_1.normalizeDataPath)(localeResult?.pathname || parsedUrl.pathname || '/'));
                    // we don't normalize these as they are allowed to be
                    // the literal slug matches here e.g. /blog/[slug]
                    // actually being requested
                    if (paramsMatch) {
                        params = Object.assign({}, paramsMatch);
                    }
                }
            }
        }
        // Remove any normalized params from the query if they
        // weren't present as non-prefixed query key e.g.
        // ?search=1&nxtPsearch=hello we don't delete search
        for (const key of routeParamKeys) {
            if (!(key in originalQuery)) {
                delete query[key];
            }
        }
        const { isOnDemandRevalidate, revalidateOnlyGenerated } = (0, api_utils_1.checkIsOnDemandRevalidate)(req, prerenderManifest.preview);
        let isDraftMode = false;
        let previewData;
        // preview data relies on non-edge utils
        if (process.env.NEXT_RUNTIME !== 'edge' && res) {
            const { tryGetPreviewData } = require('../api-utils/node/try-get-preview-data');
            previewData = tryGetPreviewData(req, res, prerenderManifest.preview, Boolean(multiZoneDraftMode));
            isDraftMode = previewData !== false;
        }
        const relativeProjectDir = (0, request_meta_1.getRequestMeta)(req, 'relativeProjectDir') || this.relativeProjectDir;
        const routerServerContext = router_server_context_1.routerServerGlobal[router_server_context_1.RouterServerContextSymbol]?.[relativeProjectDir];
        const nextConfig = routerServerContext?.nextConfig || serverFilesManifest?.config;
        if (!nextConfig) {
            throw new Error("Invariant: nextConfig couldn't be loaded");
        }
        let resolvedPathname = normalizedSrcPage;
        if ((0, utils_1.isDynamicRoute)(resolvedPathname) && params) {
            resolvedPathname = serverUtils.interpolateDynamicPath(resolvedPathname, params);
        }
        if (resolvedPathname === '/index') {
            resolvedPathname = '/';
        }
        const encodedResolvedPathname = resolvedPathname;
        // we decode for cache key/manifest usage encoded is
        // for URL building
        try {
            resolvedPathname = (0, decode_path_params_1.decodePathParams)(resolvedPathname);
        }
        catch (_) { }
        resolvedPathname = (0, remove_trailing_slash_1.removeTrailingSlash)(resolvedPathname);
        let deploymentId;
        if (nextConfig.experimental?.runtimeServerDeploymentId) {
            if (!process.env.NEXT_DEPLOYMENT_ID) {
                throw new Error('process.env.NEXT_DEPLOYMENT_ID is missing but runtimeServerDeploymentId is enabled');
            }
            deploymentId = process.env.NEXT_DEPLOYMENT_ID;
        }
        else {
            deploymentId = nextConfig.deploymentId || '';
        }
        return {
            query,
            originalQuery,
            originalPathname,
            params,
            parsedUrl,
            locale,
            isNextDataRequest,
            locales: i18n?.locales,
            defaultLocale,
            isDraftMode,
            previewData,
            pageIsDynamic,
            resolvedPathname,
            encodedResolvedPathname,
            isOnDemandRevalidate,
            revalidateOnlyGenerated,
            ...manifests,
            // loadManifest returns a readonly object, but we don't want to propagate that throughout the
            // whole codebase (for now)
            nextConfig: nextConfig,
            routerServerContext,
            deploymentId,
        };
    }
    getResponseCache(req) {
        if (!this.responseCache) {
            const minimalMode = (0, request_meta_1.getRequestMeta)(req, 'minimalMode') ?? false;
            this.responseCache = new response_cache_1.default(minimalMode);
        }
        return this.responseCache;
    }
    async handleResponse({ req, nextConfig, cacheKey, routeKind, isFallback, prerenderManifest, isRoutePPREnabled, isOnDemandRevalidate, revalidateOnlyGenerated, responseGenerator, waitUntil, isMinimalMode, }) {
        const responseCache = this.getResponseCache(req);
        const cacheEntry = await responseCache.get(cacheKey, responseGenerator, {
            routeKind,
            isFallback,
            isRoutePPREnabled,
            isOnDemandRevalidate,
            isPrefetch: req.headers.purpose === 'prefetch',
            incrementalCache: await this.getIncrementalCache(req, nextConfig, prerenderManifest, isMinimalMode),
            waitUntil,
        });
        if (!cacheEntry) {
            if (cacheKey &&
                // revalidate only generated can bail even if cacheKey is provided
                !(isOnDemandRevalidate && revalidateOnlyGenerated)) {
                // A cache entry might not be generated if a response is written
                // in `getInitialProps` or `getServerSideProps`, but those shouldn't
                // have a cache key. If we do have a cache key but we don't end up
                // with a cache entry, then either Next.js or the application has a
                // bug that needs fixing.
                throw new Error('invariant: cache entry required but not generated');
            }
        }
        return cacheEntry;
    }
}
exports.RouteModule = RouteModule;
