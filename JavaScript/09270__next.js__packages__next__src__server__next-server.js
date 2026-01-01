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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("./node-environment");
require("./require-hook");
require("./node-polyfill-crypto");
const utils_1 = require("../shared/lib/utils");
const fs_1 = __importDefault(require("fs"));
const path_1 = require("path");
const route_matcher_1 = require("../shared/lib/router/utils/route-matcher");
const request_meta_1 = require("./request-meta");
const constants_1 = require("../shared/lib/constants");
const find_pages_dir_1 = require("../lib/find-pages-dir");
const node_1 = require("./base-http/node");
const send_payload_1 = require("./send-payload");
const parse_url_1 = require("../shared/lib/router/utils/parse-url");
const Log = __importStar(require("../build/output/log"));
const base_server_1 = __importDefault(require("./base-server"));
const require_1 = require("./require");
const denormalize_page_path_1 = require("../shared/lib/page-path/denormalize-page-path");
const normalize_page_path_1 = require("../shared/lib/page-path/normalize-page-path");
const load_components_1 = require("./load-components");
const is_error_1 = __importStar(require("../lib/is-error"));
const utils_2 = require("./web/utils");
const middleware_route_matcher_1 = require("../shared/lib/router/utils/middleware-route-matcher");
const env_1 = require("@next/env");
const querystring_1 = require("../shared/lib/router/utils/querystring");
const remove_trailing_slash_1 = require("../shared/lib/router/utils/remove-trailing-slash");
const get_next_pathname_info_1 = require("../shared/lib/router/utils/get-next-pathname-info");
const body_streams_1 = require("./body-streams");
const api_utils_1 = require("./api-utils");
const response_cache_1 = __importStar(require("./response-cache"));
const incremental_cache_1 = require("./lib/incremental-cache");
const app_paths_1 = require("../shared/lib/router/utils/app-paths");
const setup_http_agent_env_1 = require("./setup-http-agent-env");
const pages_api_route_match_1 = require("./route-matches/pages-api-route-match");
const tracer_1 = require("./lib/trace/tracer");
const constants_2 = require("./lib/trace/constants");
const node_fs_methods_1 = require("./lib/node-fs-methods");
const route_regex_1 = require("../shared/lib/router/utils/route-regex");
const pipe_readable_1 = require("./pipe-readable");
const mock_request_1 = require("./lib/mock-request");
const app_router_headers_1 = require("../client/components/app-router-headers");
const next_request_1 = require("./web/spec-extension/adapters/next-request");
const load_manifest_external_1 = require("./load-manifest.external");
const module_render_1 = require("./route-modules/app-page/module.render");
const module_render_2 = require("./route-modules/pages/module.render");
const interop_default_1 = require("../lib/interop-default");
const format_dynamic_import_path_1 = require("../lib/format-dynamic-import-path");
const generate_interception_routes_rewrites_1 = require("../lib/generate-interception-routes-rewrites");
const route_kind_1 = require("./route-kind");
const invariant_error_1 = require("../shared/lib/invariant-error");
const awaiter_1 = require("./after/awaiter");
const async_callback_set_1 = require("./lib/async-callback-set");
const handlers_1 = require("./use-cache/handlers");
const static_env_1 = require("../lib/static-env");
const is_postpone_1 = require("./lib/router-utils/is-postpone");
const node_module_loader_1 = require("./lib/module-loader/node-module-loader");
const no_fallback_error_external_1 = require("../shared/lib/no-fallback-error.external");
const instrumentation_globals_external_1 = require("./lib/router-utils/instrumentation-globals.external");
const router_server_context_1 = require("./lib/router-utils/router-server-context");
const global_behaviors_1 = require("./node-environment-extensions/global-behaviors");
__exportStar(require("./base-server"), exports);
// For module that can be both CJS or ESM
const dynamicImportEsmDefault = process.env.NEXT_MINIMAL
    ? (id) => Promise.resolve(`${id}`).then(s => __importStar(require(s))).then((mod) => mod.default || mod)
    : (id) => Promise.resolve(`${id}`).then(s => __importStar(require(s))).then((mod) => mod.default || mod);
const MiddlewareMatcherCache = new WeakMap();
function getMiddlewareMatcher(info) {
    const stored = MiddlewareMatcherCache.get(info);
    if (stored) {
        return stored;
    }
    if (!Array.isArray(info.matchers)) {
        throw new Error(`Invariant: invalid matchers for middleware ${JSON.stringify(info)}`);
    }
    const matcher = (0, middleware_route_matcher_1.getMiddlewareRouteMatcher)(info.matchers);
    MiddlewareMatcherCache.set(info, matcher);
    return matcher;
}
function installProcessErrorHandlers(shouldRemoveUncaughtErrorAndRejectionListeners) {
    // The conventional wisdom of Node.js and other runtimes is to treat
    // unhandled errors as fatal and exit the process.
    //
    // But Next.js is not a generic JS runtime — it's a specialized runtime for
    // React Server Components.
    //
    // Many unhandled rejections are due to the late-awaiting pattern for
    // prefetching data. In Next.js it's OK to call an async function without
    // immediately awaiting it, to start the request as soon as possible
    // without blocking unncessarily on the result. These can end up
    // triggering an "unhandledRejection" if it later turns out that the
    // data is not needed to render the page. Example:
    //
    //     const promise = fetchData()
    //     const shouldShow = await checkCondition()
    //     if (shouldShow) {
    //       return <Component promise={promise} />
    //     }
    //
    // In this example, `fetchData` is called immediately to start the request
    // as soon as possible, but if `shouldShow` is false, then it will be
    // discarded without unwrapping its result. If it errors, it will trigger
    // an "unhandledRejection" event.
    //
    // Ideally, we would suppress these rejections completely without warning,
    // because we don't consider them real errors. (TODO: Currently we do warn.)
    //
    // But regardless of whether we do or don't warn, we definitely shouldn't
    // crash the entire process.
    //
    // Even a "legit" unhandled error unrelated to prefetching shouldn't
    // prevent the rest of the page from rendering.
    //
    // So, we're going to intentionally override the default error handling
    // behavior of the outer JS runtime to be more forgiving
    // Remove any existing "unhandledRejection" and "uncaughtException" handlers.
    // This is gated behind an experimental flag until we've considered the impact
    // in various deployment environments. It's possible this may always need to
    // be configurable.
    if (shouldRemoveUncaughtErrorAndRejectionListeners) {
        process.removeAllListeners('uncaughtException');
        process.removeAllListeners('unhandledRejection');
    }
    // Install a new handler to prevent the process from crashing.
    process.on('unhandledRejection', (reason) => {
        if ((0, is_postpone_1.isPostpone)(reason)) {
            // React postpones that are unhandled might end up logged here but they're
            // not really errors. They're just part of rendering.
            return;
        }
        // Immediately log the error.
        // TODO: Ideally, if we knew that this error was triggered by application
        // code, we would suppress it entirely without logging. We can't reliably
        // detect all of these, but when cacheComponents is enabled, we could suppress
        // at least some of them by waiting to log the error until after all in-
        // progress renders have completed. Then, only log errors for which there
        // was not a corresponding "rejectionHandled" event.
        console.error(reason);
    });
    process.on('rejectionHandled', () => {
        // TODO: See note in the unhandledRejection handler above. In the future,
        // we may use the "rejectionHandled" event to de-queue an error from
        // being logged.
    });
    // Unhandled exceptions are errors triggered by non-async functions, so this
    // is unrelated to the late-awaiting pattern. However, for similar reasons,
    // we still shouldn't crash the process. Just log it.
    process.on('uncaughtException', (reason) => {
        if ((0, is_postpone_1.isPostpone)(reason)) {
            return;
        }
        console.error(reason);
    });
}
class NextNodeServer extends base_server_1.default {
    constructor(options) {
        // Initialize super class
        super(options);
        this.cleanupListeners = new async_callback_set_1.AsyncCallbackSet();
        this.handleNextImageRequest = async (req, res, parsedUrl) => {
            if (!parsedUrl.pathname || !parsedUrl.pathname.startsWith('/_next/image')) {
                return false;
            }
            // Ignore if its a middleware request
            if ((0, request_meta_1.getRequestMeta)(req, 'middlewareInvoke')) {
                return false;
            }
            if (this.minimalMode ||
                this.nextConfig.output === 'export' ||
                process.env.NEXT_MINIMAL) {
                res.statusCode = 400;
                res.body('Bad Request').send();
                return true;
                // the `else` branch is needed for tree-shaking
            }
            else {
                const { ImageOptimizerCache } = require('./image-optimizer');
                const imageOptimizerCache = new ImageOptimizerCache({
                    distDir: this.distDir,
                    nextConfig: this.nextConfig,
                });
                const { sendResponse, ImageError } = require('./image-optimizer');
                if (!this.imageResponseCache) {
                    throw new Error('invariant image optimizer cache was not initialized');
                }
                const imagesConfig = this.nextConfig.images;
                if (imagesConfig.loader !== 'default' || imagesConfig.unoptimized) {
                    await this.render404(req, res);
                    return true;
                }
                const paramsResult = ImageOptimizerCache.validateParams(req.originalRequest, parsedUrl.query, this.nextConfig, !!this.renderOpts.dev);
                if ('errorMessage' in paramsResult) {
                    res.statusCode = 400;
                    res.body(paramsResult.errorMessage).send();
                    return true;
                }
                const cacheKey = ImageOptimizerCache.getCacheKey(paramsResult);
                try {
                    const { getExtension } = require('./serve-static');
                    const cacheEntry = await this.imageResponseCache.get(cacheKey, async ({ previousCacheEntry }) => {
                        const { buffer, contentType, maxAge, upstreamEtag, etag } = await this.imageOptimizer(req, res, paramsResult, previousCacheEntry);
                        return {
                            value: {
                                kind: response_cache_1.CachedRouteKind.IMAGE,
                                buffer,
                                etag,
                                extension: getExtension(contentType),
                                upstreamEtag,
                            },
                            cacheControl: { revalidate: maxAge, expire: undefined },
                        };
                    }, {
                        routeKind: route_kind_1.RouteKind.IMAGE,
                        incrementalCache: imageOptimizerCache,
                        isFallback: false,
                    });
                    if (cacheEntry?.value?.kind !== response_cache_1.CachedRouteKind.IMAGE) {
                        throw new Error('invariant did not get entry from image response cache');
                    }
                    sendResponse(req.originalRequest, res.originalResponse, paramsResult.href, cacheEntry.value.extension, cacheEntry.value.buffer, cacheEntry.value.etag, paramsResult.isStatic, cacheEntry.isMiss ? 'MISS' : cacheEntry.isStale ? 'STALE' : 'HIT', imagesConfig, cacheEntry.cacheControl?.revalidate || 0, Boolean(this.renderOpts.dev));
                    return true;
                }
                catch (err) {
                    if (err instanceof ImageError) {
                        res.statusCode = err.statusCode;
                        res.body(err.message).send();
                        return true;
                    }
                    throw err;
                }
            }
        };
        this.handleCatchallRenderRequest = async (req, res, parsedUrl) => {
            let { pathname, query } = parsedUrl;
            if (!pathname) {
                throw new Error('Invariant: pathname is undefined');
            }
            // When in minimal mode we do not bubble the fallback as the
            // router-server is not present to handle the error
            (0, request_meta_1.addRequestMeta)(req, 'bubbleNoFallback', this.minimalMode ? undefined : true);
            // This is needed to expose render404 and nextConfig
            // for environments without router-server
            if (!router_server_context_1.routerServerGlobal[router_server_context_1.RouterServerContextSymbol]) {
                router_server_context_1.routerServerGlobal[router_server_context_1.RouterServerContextSymbol] = {};
            }
            const relativeProjectDir = (0, path_1.relative)(process.cwd(), this.dir);
            const existingServerContext = router_server_context_1.routerServerGlobal[router_server_context_1.RouterServerContextSymbol][relativeProjectDir];
            if (!existingServerContext) {
                router_server_context_1.routerServerGlobal[router_server_context_1.RouterServerContextSymbol][relativeProjectDir] = {
                    render404: this.render404.bind(this),
                };
            }
            router_server_context_1.routerServerGlobal[router_server_context_1.RouterServerContextSymbol][relativeProjectDir].nextConfig = this.nextConfig;
            try {
                // next.js core assumes page path without trailing slash
                pathname = (0, remove_trailing_slash_1.removeTrailingSlash)(pathname);
                const options = {
                    i18n: this.i18nProvider?.fromRequest(req, pathname),
                };
                const match = await this.matchers.match(pathname, options);
                // If we don't have a match, try to render it anyways.
                if (!match) {
                    await this.render(req, res, pathname, query, parsedUrl, true);
                    return true;
                }
                // Add the match to the request so we don't have to re-run the matcher
                // for the same request.
                (0, request_meta_1.addRequestMeta)(req, 'match', match);
                // TODO-APP: move this to a route handler
                const edgeFunctionsPages = this.getEdgeFunctionsPages();
                for (const edgeFunctionsPage of edgeFunctionsPages) {
                    // If the page doesn't match the edge function page, skip it.
                    if (edgeFunctionsPage !== match.definition.page)
                        continue;
                    if (this.nextConfig.output === 'export') {
                        await this.render404(req, res, parsedUrl);
                        return true;
                    }
                    delete query[app_router_headers_1.NEXT_RSC_UNION_QUERY];
                    // If we handled the request, we can return early.
                    // For api routes edge runtime
                    try {
                        const handled = await this.runEdgeFunction({
                            req,
                            res,
                            query,
                            params: match.params,
                            page: match.definition.page,
                            match,
                            appPaths: null,
                        });
                        if (handled)
                            return true;
                    }
                    catch (apiError) {
                        const silenceLog = false;
                        await this.instrumentationOnRequestError(apiError, req, {
                            routePath: match.definition.page,
                            routerKind: 'Pages Router',
                            routeType: 'route',
                            // Edge runtime does not support ISR
                            revalidateReason: undefined,
                        }, silenceLog);
                        throw apiError;
                    }
                }
                // If the route was detected as being a Pages API route, then handle
                // it.
                // TODO: move this behavior into a route handler.
                if ((0, pages_api_route_match_1.isPagesAPIRouteMatch)(match)) {
                    if (this.nextConfig.output === 'export') {
                        await this.render404(req, res, parsedUrl);
                        return true;
                    }
                    const handled = await this.handleApiRequest(req, res, query, match);
                    if (handled)
                        return true;
                }
                await this.render(req, res, pathname, query, parsedUrl, true);
                return true;
            }
            catch (err) {
                if (err instanceof no_fallback_error_external_1.NoFallbackError) {
                    throw err;
                }
                try {
                    if (this.renderOpts.dev) {
                        const { formatServerError } = require('../lib/format-server-error');
                        formatServerError(err);
                        this.logErrorWithOriginalStack(err);
                    }
                    else {
                        this.logError(err);
                    }
                    res.statusCode = 500;
                    await this.renderError(err, req, res, pathname, query);
                    return true;
                }
                catch { }
                throw err;
            }
        };
        this.handleCatchallMiddlewareRequest = async (req, res, parsed) => {
            const isMiddlewareInvoke = (0, request_meta_1.getRequestMeta)(req, 'middlewareInvoke');
            if (!isMiddlewareInvoke) {
                return false;
            }
            const handleFinished = () => {
                (0, request_meta_1.addRequestMeta)(req, 'middlewareInvoke', true);
                res.body('').send();
                return true;
            };
            const middleware = await this.getMiddleware();
            if (!middleware) {
                return handleFinished();
            }
            const initUrl = (0, request_meta_1.getRequestMeta)(req, 'initURL');
            const parsedUrl = (0, parse_url_1.parseUrl)(initUrl);
            const pathnameInfo = (0, get_next_pathname_info_1.getNextPathnameInfo)(parsedUrl.pathname, {
                nextConfig: this.nextConfig,
                i18nProvider: this.i18nProvider,
            });
            parsedUrl.pathname = pathnameInfo.pathname;
            const normalizedPathname = (0, remove_trailing_slash_1.removeTrailingSlash)(parsed.pathname || '');
            let maybeDecodedPathname = normalizedPathname;
            try {
                maybeDecodedPathname = decodeURIComponent(normalizedPathname);
            }
            catch {
                /* non-fatal we can't decode so can't match it */
            }
            if (!(middleware.match(normalizedPathname, req, parsedUrl.query) ||
                middleware.match(maybeDecodedPathname, req, parsedUrl.query))) {
                return handleFinished();
            }
            let result;
            let bubblingResult = false;
            try {
                await this.ensureMiddleware(req.url);
                result = await this.runMiddleware({
                    request: req,
                    response: res,
                    parsedUrl: parsedUrl,
                    parsed: parsed,
                });
                if ('response' in result) {
                    if (isMiddlewareInvoke) {
                        bubblingResult = true;
                        throw new tracer_1.BubbledError(true, result);
                    }
                    for (const [key, value] of Object.entries((0, utils_2.toNodeOutgoingHttpHeaders)(result.response.headers))) {
                        if (key !== 'content-encoding' && value !== undefined) {
                            res.setHeader(key, value);
                        }
                    }
                    res.statusCode = result.response.status;
                    const { originalResponse } = res;
                    if (result.response.body) {
                        await (0, pipe_readable_1.pipeToNodeResponse)(result.response.body, originalResponse);
                    }
                    else {
                        originalResponse.end();
                    }
                    return true;
                }
            }
            catch (err) {
                if (bubblingResult) {
                    throw err;
                }
                if ((0, is_error_1.default)(err) && err.code === 'ENOENT') {
                    await this.render404(req, res, parsed);
                    return true;
                }
                if (err instanceof utils_1.DecodeError) {
                    res.statusCode = 400;
                    await this.renderError(err, req, res, parsed.pathname || '');
                    return true;
                }
                const error = (0, is_error_1.getProperError)(err);
                console.error(error);
                res.statusCode = 500;
                await this.renderError(error, req, res, parsed.pathname || '');
                return true;
            }
            return result.finished;
        };
        (0, global_behaviors_1.installGlobalBehaviors)(this.nextConfig);
        const isDev = options.dev ?? false;
        this.isDev = isDev;
        this.sriEnabled = Boolean(options.conf.experimental?.sri?.algorithm);
        /**
         * This sets environment variable to be used at the time of SSR by head.tsx.
         * Using this from process.env allows targeting SSR by calling
         * `process.env.__NEXT_OPTIMIZE_CSS`.
         */
        if (this.renderOpts.optimizeCss) {
            process.env.__NEXT_OPTIMIZE_CSS = JSON.stringify(true);
        }
        if (this.renderOpts.nextScriptWorkers) {
            process.env.__NEXT_SCRIPT_WORKERS = JSON.stringify(true);
        }
        if (!this.minimalMode) {
            this.imageResponseCache = new response_cache_1.default(this.minimalMode);
        }
        if (!options.dev &&
            !this.minimalMode &&
            this.nextConfig.experimental.preloadEntriesOnStart) {
            this.unstable_preloadEntries();
        }
        if (!options.dev) {
            const { dynamicRoutes = [] } = this.getRoutesManifest() ?? {};
            this.dynamicRoutes = dynamicRoutes.map((r) => {
                // TODO: can we just re-use the regex from the manifest?
                const regex = (0, route_regex_1.getRouteRegex)(r.page);
                const match = (0, route_matcher_1.getRouteMatcher)(regex);
                return {
                    match,
                    page: r.page,
                    re: regex.re,
                };
            });
        }
        // ensure options are set when loadConfig isn't called
        (0, setup_http_agent_env_1.setHttpClientAndAgentOptions)(this.nextConfig);
        // Intercept fetch and other testmode apis.
        if (this.serverOptions.experimentalTestProxy) {
            process.env.NEXT_PRIVATE_TEST_PROXY = 'true';
            const { interceptTestApis } = 
            // eslint-disable-next-line @next/internal/typechecked-require -- experimental/testmode is not built ins next/dist/esm
            require('next/dist/experimental/testmode/server');
            interceptTestApis();
        }
        this.middlewareManifestPath = (0, path_1.join)(
        /* turbopackIgnore: true */ this.serverDistDir, constants_1.MIDDLEWARE_MANIFEST);
        // This is just optimization to fire prepare as soon as possible. It will be
        // properly awaited later. We add the catch here to ensure that it does not
        // cause a unhandled promise rejection. The promise rejection will be
        // handled later on via the `await` when the request handler is called.
        if (!options.dev) {
            this.prepare().catch((err) => {
                console.error('Failed to prepare server', err);
            });
        }
        // when using compile mode static env isn't inlined so we
        // need to populate in normal runtime env
        if (this.renderOpts.isExperimentalCompile) {
            (0, static_env_1.populateStaticEnv)(this.nextConfig, this.renderOpts.deploymentId || '');
        }
        const shouldRemoveUncaughtErrorAndRejectionListeners = Boolean(options.conf.experimental?.removeUncaughtErrorAndRejectionListeners);
        installProcessErrorHandlers(shouldRemoveUncaughtErrorAndRejectionListeners);
    }
    async unstable_preloadEntries() {
        // Ensure prepare process will be finished before preloading entries.
        await this.prepare();
        const appPathsManifest = this.getAppPathsManifest();
        const pagesManifest = this.getPagesManifest();
        await this.loadCustomCacheHandlers();
        for (const page of Object.keys(pagesManifest || {})) {
            try {
                await (0, load_components_1.loadComponents)({
                    distDir: this.distDir,
                    page,
                    isAppPath: false,
                    isDev: this.isDev,
                    sriEnabled: this.sriEnabled,
                    needsManifestsForLegacyReasons: false,
                });
            }
            catch (_err) {
                // Intentionally ignored because this is a preload step.
            }
        }
        for (const page of Object.keys(appPathsManifest || {})) {
            try {
                const { ComponentMod } = await (0, load_components_1.loadComponents)({
                    distDir: this.distDir,
                    page,
                    isAppPath: true,
                    isDev: this.isDev,
                    sriEnabled: this.sriEnabled,
                    needsManifestsForLegacyReasons: false,
                });
                // we need to ensure fetch is patched before we require the page,
                // otherwise if the fetch is patched by user code, we will be patching it
                // too late and there won't be any caching behaviors
                ComponentMod.patchFetch();
            }
            catch (_err) {
                // Intentionally ignored because this is a preload step.
            }
        }
    }
    async handleUpgrade() {
        // The web server does not support web sockets, it's only used for HMR in
        // development.
    }
    async loadInstrumentationModule() {
        if (!this.serverOptions.dev) {
            try {
                this.instrumentation = await (0, instrumentation_globals_external_1.getInstrumentationModule)(this.dir, this.nextConfig.distDir);
            }
            catch (err) {
                if (err.code !== 'MODULE_NOT_FOUND') {
                    throw new Error('An error occurred while loading the instrumentation hook', { cause: err });
                }
            }
        }
        return this.instrumentation;
    }
    async prepareImpl() {
        await super.prepareImpl();
        await this.runInstrumentationHookIfAvailable();
    }
    async runInstrumentationHookIfAvailable() {
        await (0, instrumentation_globals_external_1.ensureInstrumentationRegistered)(this.dir, this.nextConfig.distDir);
    }
    loadEnvConfig({ dev, forceReload, }) {
        (0, env_1.loadEnvConfig)(this.dir, dev, Log, forceReload, forceReload
            ? (envFilePath) => {
                Log.info(`Reload env: ${envFilePath}`);
            }
            : undefined);
    }
    async loadCustomCacheHandlers() {
        const { cacheMaxMemorySize, cacheHandlers } = this.nextConfig;
        if (!cacheHandlers)
            return;
        // If we've already initialized the cache handlers interface, don't do it
        // again.
        if (!(0, handlers_1.initializeCacheHandlers)(cacheMaxMemorySize))
            return;
        for (const [kind, handler] of Object.entries(cacheHandlers)) {
            if (!handler)
                continue;
            (0, handlers_1.setCacheHandler)(kind, (0, interop_default_1.interopDefault)(await dynamicImportEsmDefault((0, format_dynamic_import_path_1.formatDynamicImportPath)(this.distDir, handler))));
        }
    }
    async getIncrementalCache({ requestHeaders, }) {
        const dev = !!this.renderOpts.dev;
        let CacheHandler;
        const { cacheHandler } = this.nextConfig;
        if (cacheHandler) {
            CacheHandler = (0, interop_default_1.interopDefault)(await dynamicImportEsmDefault((0, format_dynamic_import_path_1.formatDynamicImportPath)(this.distDir, cacheHandler)));
        }
        await this.loadCustomCacheHandlers();
        // incremental-cache is request specific
        // although can have shared caches in module scope
        // per-cache handler
        return new incremental_cache_1.IncrementalCache({
            fs: this.getCacheFilesystem(),
            dev,
            requestHeaders,
            allowedRevalidateHeaderKeys: this.nextConfig.experimental.allowedRevalidateHeaderKeys,
            minimalMode: this.minimalMode,
            serverDistDir: this.serverDistDir,
            fetchCacheKeyPrefix: this.nextConfig.experimental.fetchCacheKeyPrefix,
            maxMemoryCacheSize: this.nextConfig.cacheMaxMemorySize,
            flushToDisk: !this.minimalMode && this.nextConfig.experimental.isrFlushToDisk,
            getPrerenderManifest: () => this.getPrerenderManifest(),
            CurCacheHandler: CacheHandler,
        });
    }
    getPublicDir() {
        return (0, path_1.join)(/* turbopackIgnore: true */ this.dir, constants_1.CLIENT_PUBLIC_FILES_PATH);
    }
    getHasStaticDir() {
        return fs_1.default.existsSync(
        /* turbopackIgnore: true */ (0, path_1.join)(
        /* turbopackIgnore: true */ this.dir, 'static'));
    }
    getPagesManifest() {
        return (0, load_manifest_external_1.loadManifest)((0, path_1.join)(/* turbopackIgnore: true */ this.serverDistDir, constants_1.PAGES_MANIFEST));
    }
    getAppPathsManifest() {
        if (!this.enabledDirectories.app)
            return undefined;
        return (0, load_manifest_external_1.loadManifest)((0, path_1.join)(/* turbopackIgnore: true */ this.serverDistDir, constants_1.APP_PATHS_MANIFEST));
    }
    getinterceptionRoutePatterns() {
        if (!this.enabledDirectories.app)
            return [];
        const routesManifest = this.getRoutesManifest();
        return (routesManifest?.rewrites.beforeFiles
            .filter(generate_interception_routes_rewrites_1.isInterceptionRouteRewrite)
            .map((rewrite) => new RegExp(rewrite.regex)) ?? []);
    }
    async hasPage(pathname) {
        return !!(0, require_1.getMaybePagePath)(pathname, this.distDir, this.nextConfig.i18n?.locales, this.enabledDirectories.app);
    }
    getBuildId() {
        const buildIdFile = (0, path_1.join)(
        /* turbopackIgnore: true */ this.distDir, constants_1.BUILD_ID_FILE);
        try {
            return fs_1.default
                .readFileSync(/* turbopackIgnore: true */ buildIdFile, 'utf8')
                .trim();
        }
        catch (err) {
            if (err.code === 'ENOENT') {
                throw new Error(`Could not find a production build in the '${this.distDir}' directory. Try building your app with 'next build' before starting the production server. https://nextjs.org/docs/messages/production-start-no-build-id`);
            }
            throw err;
        }
    }
    getEnabledDirectories(dev) {
        const dir = dev ? this.dir : this.serverDistDir;
        return {
            app: (0, find_pages_dir_1.findDir)(dir, 'app') ? true : false,
            pages: (0, find_pages_dir_1.findDir)(dir, 'pages') ? true : false,
        };
    }
    sendRenderResult(req, res, options) {
        return (0, send_payload_1.sendRenderResult)({
            req: req.originalRequest,
            res: res.originalResponse,
            result: options.result,
            generateEtags: options.generateEtags,
            poweredByHeader: options.poweredByHeader,
            cacheControl: options.cacheControl,
        });
    }
    async runApi(req, res, query, match) {
        const edgeFunctionsPages = this.getEdgeFunctionsPages();
        for (const edgeFunctionsPage of edgeFunctionsPages) {
            if (edgeFunctionsPage === match.definition.pathname) {
                const handledAsEdgeFunction = await this.runEdgeFunction({
                    req,
                    res,
                    query,
                    params: match.params,
                    page: match.definition.pathname,
                    appPaths: null,
                });
                if (handledAsEdgeFunction) {
                    return true;
                }
            }
        }
        // The module supports minimal mode, load the minimal module.
        // Restore original URL as the handler handles it's own parsing
        const parsedInitUrl = (0, parse_url_1.parseUrl)((0, request_meta_1.getRequestMeta)(req, 'initURL') || req.url);
        req.url = `${parsedInitUrl.pathname}${parsedInitUrl.search || ''}`;
        const loader = new node_module_loader_1.NodeModuleLoader();
        const module = (await loader.load(match.definition.filename));
        (0, request_meta_1.addRequestMeta)(req.originalRequest, 'relativeProjectDir', (0, path_1.relative)(process.cwd(), this.dir));
        (0, request_meta_1.addRequestMeta)(req.originalRequest, 'distDir', this.distDir);
        await module.handler(req.originalRequest, res.originalResponse, {
            waitUntil: this.getWaitUntil(),
        });
        return true;
    }
    async renderHTML(req, res, pathname, query, renderOpts) {
        return (0, tracer_1.getTracer)().trace(constants_2.NextNodeServerSpan.renderHTML, async () => this.renderHTMLImpl(req, res, pathname, query, renderOpts));
    }
    async renderHTMLImpl(req, res, pathname, query, renderOpts) {
        if (process.env.NEXT_MINIMAL) {
            throw new Error('Invariant: renderHTML should not be called in minimal mode');
            // the `else` branch is needed for tree-shaking
        }
        else {
            // Due to the way we pass data by mutating `renderOpts`, we can't extend the
            // object here but only updating its `nextFontManifest` field.
            // https://github.com/vercel/next.js/blob/df7cbd904c3bd85f399d1ce90680c0ecf92d2752/packages/next/server/render.tsx#L947-L952
            renderOpts.nextFontManifest = this.nextFontManifest;
            if (this.enabledDirectories.app && renderOpts.isAppPath) {
                return (0, module_render_1.lazyRenderAppPage)(req, res, pathname, query, 
                // This code path does not service revalidations for unknown param
                // shells. As a result, we don't need to pass in the unknown params.
                null, renderOpts, this.getServerComponentsHmrCache(), {
                    buildId: this.buildId,
                });
            }
            else {
                // TODO: re-enable this once we've refactored to use implicit matches
                // throw new Error('Invariant: render should have used routeModule')
                return (0, module_render_2.lazyRenderPagesPage)(req.originalRequest, res.originalResponse, pathname, query, renderOpts, {
                    buildId: this.buildId,
                    deploymentId: this.renderOpts.deploymentId,
                    customServer: this.serverOptions.customServer || undefined,
                }, {
                    isFallback: false,
                    isDraftMode: renderOpts.isDraftMode,
                    developmentNotFoundSourcePage: (0, request_meta_1.getRequestMeta)(req, 'developmentNotFoundSourcePage'),
                });
            }
        }
    }
    async imageOptimizer(req, res, paramsResult, previousCacheEntry) {
        if (process.env.NEXT_MINIMAL) {
            throw new Error('invariant: imageOptimizer should not be called in minimal mode');
        }
        else {
            const { imageOptimizer, fetchExternalImage, fetchInternalImage } = require('./image-optimizer');
            const handleInternalReq = async (newReq, newRes) => {
                if (newReq.url === req.url) {
                    throw new Error(`Invariant attempted to optimize _next/image itself`);
                }
                if (!this.routerServerHandler) {
                    throw new Error(`Invariant missing routerServerHandler`);
                }
                await this.routerServerHandler(newReq, newRes);
                return;
            };
            const { isAbsolute, href } = paramsResult;
            const imageUpstream = isAbsolute
                ? await fetchExternalImage(href, this.nextConfig.images.dangerouslyAllowLocalIP, this.nextConfig.images.maximumRedirects)
                : await fetchInternalImage(href, req.originalRequest, res.originalResponse, handleInternalReq);
            return imageOptimizer(imageUpstream, paramsResult, this.nextConfig, {
                isDev: this.renderOpts.dev,
                previousCacheEntry,
            });
        }
    }
    getPagePath(pathname, locales) {
        return (0, require_1.getPagePath)(pathname, this.distDir, locales, this.enabledDirectories.app);
    }
    async renderPageComponent(ctx, bubbleNoFallback) {
        const edgeFunctionsPages = this.getEdgeFunctionsPages() || [];
        if (edgeFunctionsPages.length) {
            const appPaths = this.getOriginalAppPaths(ctx.pathname);
            const isAppPath = Array.isArray(appPaths);
            let page = ctx.pathname;
            if (isAppPath) {
                // When it's an array, we need to pass all parallel routes to the loader.
                page = appPaths[0];
            }
            for (const edgeFunctionsPage of edgeFunctionsPages) {
                if (edgeFunctionsPage === page) {
                    await this.runEdgeFunction({
                        req: ctx.req,
                        res: ctx.res,
                        query: ctx.query,
                        params: ctx.renderOpts.params,
                        page,
                        appPaths,
                    });
                    return null;
                }
            }
        }
        return super.renderPageComponent(ctx, bubbleNoFallback);
    }
    async findPageComponents({ locale, page, query, params, isAppPath, url, }) {
        return (0, tracer_1.getTracer)().trace(constants_2.NextNodeServerSpan.findPageComponents, {
            spanName: 'resolve page components',
            attributes: {
                'next.route': isAppPath ? (0, app_paths_1.normalizeAppPath)(page) : page,
            },
        }, () => this.findPageComponentsImpl({
            locale,
            page,
            query,
            params,
            isAppPath,
            url,
        }));
    }
    async findPageComponentsImpl({ locale, page, query, params, isAppPath, url: _url, }) {
        const pagePaths = [page];
        if (locale) {
            pagePaths.unshift(...pagePaths.map((path) => `/${locale}${path === '/' ? '' : path}`));
        }
        for (const pagePath of pagePaths) {
            try {
                const components = await (0, load_components_1.loadComponents)({
                    distDir: this.distDir,
                    page: pagePath,
                    isAppPath,
                    isDev: this.isDev,
                    sriEnabled: this.sriEnabled,
                    needsManifestsForLegacyReasons: false,
                });
                if (locale &&
                    typeof components.Component === 'string' &&
                    !pagePath.startsWith(`/${locale}/`) &&
                    pagePath !== `/${locale}`) {
                    // if loading an static HTML file the locale is required
                    // to be present since all HTML files are output under their locale
                    continue;
                }
                return {
                    components,
                    query: {
                        ...(!this.renderOpts.isExperimentalCompile &&
                            components.getStaticProps
                            ? {}
                            : query),
                        // For appDir params is excluded.
                        ...((isAppPath ? {} : params) || {}),
                    },
                };
            }
            catch (err) {
                // we should only not throw if we failed to find the page
                // in the pages-manifest
                if (!(err instanceof utils_1.PageNotFoundError)) {
                    throw err;
                }
            }
        }
        return null;
    }
    getNextFontManifest() {
        return (0, load_manifest_external_1.loadManifest)((0, path_1.join)(
        /* turbopackIgnore: true */ this.distDir, 'server', constants_1.NEXT_FONT_MANIFEST + '.json'));
    }
    // Used in development only, overloaded in next-dev-server
    logErrorWithOriginalStack(_err, _type) {
        throw new Error('Invariant: logErrorWithOriginalStack can only be called on the development server');
    }
    // Used in development only, overloaded in next-dev-server
    async ensurePage(_opts) {
        throw new Error('Invariant: ensurePage can only be called on the development server');
    }
    /**
     * Resolves `API` request, in development builds on demand
     * @param req http request
     * @param res http response
     * @param pathname path of request
     */
    async handleApiRequest(req, res, query, match) {
        return this.runApi(req, res, query, match);
    }
    getCacheFilesystem() {
        return node_fs_methods_1.nodeFs;
    }
    normalizeReq(req) {
        return !(req instanceof node_1.NodeNextRequest) ? new node_1.NodeNextRequest(req) : req;
    }
    normalizeRes(res) {
        return !(res instanceof node_1.NodeNextResponse) ? new node_1.NodeNextResponse(res) : res;
    }
    getRequestHandler() {
        const handler = this.makeRequestHandler();
        if (this.serverOptions.experimentalTestProxy) {
            const { wrapRequestHandlerNode } = 
            // eslint-disable-next-line @next/internal/typechecked-require -- experimental/testmode is not built ins next/dist/esm
            require('next/dist/experimental/testmode/server');
            return wrapRequestHandlerNode(handler);
        }
        return handler;
    }
    /**
     * @internal - this method is internal to Next.js and should not be used directly by end-users
     */
    getRequestHandlerWithMetadata(meta) {
        const handler = this.makeRequestHandler();
        return (req, res, parsedUrl) => {
            (0, request_meta_1.setRequestMeta)(req, meta);
            return handler(req, res, parsedUrl);
        };
    }
    makeRequestHandler() {
        // This is just optimization to fire prepare as soon as possible. It will be
        // properly awaited later. We add the catch here to ensure that it does not
        // cause an unhandled promise rejection. The promise rejection will be
        // handled later on via the `await` when the request handler is called.
        this.prepare().catch((err) => {
            console.error('Failed to prepare server', err);
        });
        const handler = super.getRequestHandler();
        return (req, res, parsedUrl) => handler(this.normalizeReq(req), this.normalizeRes(res), parsedUrl);
    }
    async revalidate({ urlPath, revalidateHeaders, opts, }) {
        const mocked = (0, mock_request_1.createRequestResponseMocks)({
            url: urlPath,
            headers: revalidateHeaders,
        });
        const handler = this.getRequestHandler();
        await handler(new node_1.NodeNextRequest(mocked.req), new node_1.NodeNextResponse(mocked.res));
        await mocked.res.hasStreamed;
        if (mocked.res.getHeader('x-nextjs-cache') !== 'REVALIDATED' &&
            mocked.res.statusCode !== 200 &&
            !(mocked.res.statusCode === 404 && opts.unstable_onlyGenerated)) {
            throw new Error(`Invalid response ${mocked.res.statusCode}`);
        }
    }
    async render(req, res, pathname, query, parsedUrl, internal = false) {
        return super.render(this.normalizeReq(req), this.normalizeRes(res), pathname, query, parsedUrl, internal);
    }
    async renderToHTML(req, res, pathname, query) {
        return super.renderToHTML(this.normalizeReq(req), this.normalizeRes(res), pathname, query);
    }
    async renderErrorToResponseImpl(ctx, err) {
        const { req, res, query } = ctx;
        const is404 = res.statusCode === 404;
        if (is404 && this.enabledDirectories.app) {
            if (this.renderOpts.dev) {
                await this.ensurePage({
                    page: constants_1.UNDERSCORE_NOT_FOUND_ROUTE_ENTRY,
                    clientOnly: false,
                    url: req.url,
                }).catch(() => { });
            }
            if (this.getEdgeFunctionsPages().includes(constants_1.UNDERSCORE_NOT_FOUND_ROUTE_ENTRY)) {
                await this.runEdgeFunction({
                    req,
                    res,
                    query: query || {},
                    params: {},
                    page: constants_1.UNDERSCORE_NOT_FOUND_ROUTE_ENTRY,
                    appPaths: null,
                });
                return null;
            }
        }
        return super.renderErrorToResponseImpl(ctx, err);
    }
    async renderError(err, req, res, pathname, query, setHeaders) {
        return super.renderError(err, this.normalizeReq(req), this.normalizeRes(res), pathname, query, setHeaders);
    }
    async renderErrorToHTML(err, req, res, pathname, query) {
        return super.renderErrorToHTML(err, this.normalizeReq(req), this.normalizeRes(res), pathname, query);
    }
    async render404(req, res, parsedUrl, setHeaders) {
        return super.render404(this.normalizeReq(req), this.normalizeRes(res), parsedUrl, setHeaders);
    }
    getMiddlewareManifest() {
        if (this.minimalMode) {
            return null;
        }
        else {
            const manifest = require(this.middlewareManifestPath);
            return manifest;
        }
    }
    /** Returns the middleware routing item if there is one. */
    async getMiddleware() {
        const manifest = this.getMiddlewareManifest();
        const middleware = manifest?.middleware?.['/'];
        if (!middleware) {
            const middlewareModule = await this.loadNodeMiddleware();
            if (middlewareModule) {
                return {
                    match: (0, middleware_route_matcher_1.getMiddlewareRouteMatcher)(middlewareModule.config?.matchers || [
                        { regexp: '.*', originalSource: '/:path*' },
                    ]),
                    page: '/',
                };
            }
            return;
        }
        return {
            match: getMiddlewareMatcher(middleware),
            page: '/',
        };
    }
    getEdgeFunctionsPages() {
        const manifest = this.getMiddlewareManifest();
        if (!manifest) {
            return [];
        }
        return Object.keys(manifest.functions);
    }
    /**
     * Get information for the edge function located in the provided page
     * folder. If the edge function info can't be found it will throw
     * an error.
     */
    getEdgeFunctionInfo(params) {
        const manifest = this.getMiddlewareManifest();
        if (!manifest) {
            return null;
        }
        let foundPage;
        try {
            foundPage = (0, denormalize_page_path_1.denormalizePagePath)((0, normalize_page_path_1.normalizePagePath)(params.page));
        }
        catch (err) {
            return null;
        }
        let pageInfo = params.middleware
            ? manifest.middleware[foundPage]
            : manifest.functions[foundPage];
        if (!pageInfo) {
            if (!params.middleware) {
                throw new utils_1.PageNotFoundError(foundPage);
            }
            return null;
        }
        return {
            name: pageInfo.name,
            paths: pageInfo.files.map((file) => (0, path_1.join)(/* turbopackIgnore: true */ this.distDir, file)),
            wasm: (pageInfo.wasm ?? []).map((binding) => ({
                ...binding,
                filePath: (0, path_1.join)(
                /* turbopackIgnore: true */ this.distDir, binding.filePath),
            })),
            assets: pageInfo.assets &&
                pageInfo.assets.map((binding) => {
                    return {
                        ...binding,
                        filePath: (0, path_1.join)(
                        /* turbopackIgnore: true */ this.distDir, binding.filePath),
                    };
                }),
            env: pageInfo.env,
        };
    }
    async loadNodeMiddleware() {
        if (!process.env.NEXT_MINIMAL) {
            try {
                const functionsConfig = this.renderOpts.dev
                    ? {}
                    : require((0, path_1.join)(
                    /* turbopackIgnore: true */ this.distDir, 'server', constants_1.FUNCTIONS_CONFIG_MANIFEST));
                if (this.renderOpts.dev ||
                    functionsConfig?.functions?.['/_middleware']) {
                    // if used with top level await, this will be a promise
                    return require((0, path_1.join)(
                    /* turbopackIgnore: true */ this.distDir, 'server', 'middleware.js'));
                }
            }
            catch (err) {
                if ((0, is_error_1.default)(err) &&
                    err.code !== 'ENOENT' &&
                    err.code !== 'MODULE_NOT_FOUND') {
                    throw err;
                }
            }
        }
    }
    /**
     * Checks if a middleware exists. This method is useful for the development
     * server where we need to check the filesystem. Here we just check the
     * middleware manifest.
     */
    async hasMiddleware(pathname) {
        const info = this.getEdgeFunctionInfo({ page: pathname, middleware: true });
        const nodeMiddleware = await this.loadNodeMiddleware();
        if (!info && nodeMiddleware) {
            return true;
        }
        return Boolean(info && info.paths.length > 0);
    }
    /**
     * A placeholder for a function to be defined in the development server.
     * It will make sure that the root middleware or an edge function has been compiled
     * so that we can run it.
     */
    async ensureMiddleware(_url) { }
    async ensureEdgeFunction(_params) { }
    /**
     * This method gets all middleware matchers and execute them when the request
     * matches. It will make sure that each middleware exists and is compiled and
     * ready to be invoked. The development server will decorate it to add warns
     * and errors with rich traces.
     */
    async runMiddleware(params) {
        if (process.env.NEXT_MINIMAL) {
            throw new Error('invariant: runMiddleware should not be called in minimal mode');
        }
        // Middleware is skipped for on-demand revalidate requests
        if ((0, api_utils_1.checkIsOnDemandRevalidate)(params.request, this.renderOpts.previewProps)
            .isOnDemandRevalidate) {
            return {
                response: new Response(null, { headers: { 'x-middleware-next': '1' } }),
            };
        }
        let url;
        if (this.nextConfig.skipProxyUrlNormalize) {
            url = (0, request_meta_1.getRequestMeta)(params.request, 'initURL');
        }
        else {
            // For middleware to "fetch" we must always provide an absolute URL
            const query = (0, querystring_1.urlQueryToSearchParams)(params.parsed.query).toString();
            const locale = (0, request_meta_1.getRequestMeta)(params.request, 'locale');
            url = `${(0, request_meta_1.getRequestMeta)(params.request, 'initProtocol')}://${this.fetchHostname || 'localhost'}:${this.port}${locale ? `/${locale}` : ''}${params.parsed.pathname}${query ? `?${query}` : ''}`;
        }
        if (!url.startsWith('http')) {
            throw new Error('To use middleware you must provide a `hostname` and `port` to the Next.js Server');
        }
        const page = {};
        const middleware = await this.getMiddleware();
        if (!middleware) {
            return { finished: false };
        }
        if (!(await this.hasMiddleware(middleware.page))) {
            return { finished: false };
        }
        await this.ensureMiddleware(params.request.url);
        const middlewareInfo = this.getEdgeFunctionInfo({
            page: middleware.page,
            middleware: true,
        });
        const method = (params.request.method || 'GET').toUpperCase();
        const requestData = {
            headers: params.request.headers,
            method,
            nextConfig: {
                basePath: this.nextConfig.basePath,
                i18n: this.nextConfig.i18n,
                trailingSlash: this.nextConfig.trailingSlash,
                experimental: this.nextConfig.experimental,
            },
            url: url,
            page,
            body: method !== 'GET' && method !== 'HEAD'
                ? (0, request_meta_1.getRequestMeta)(params.request, 'clonableBody')
                : undefined,
            signal: (0, next_request_1.signalFromNodeResponse)(params.response.originalResponse),
            waitUntil: this.getWaitUntil(),
        };
        let result;
        // if no middleware info check for Node.js middleware
        // this is not in the middleware-manifest as that historically
        // has only included edge-functions, we need to do a breaking
        // version bump for that manifest to write this info there if
        // we decide we want to
        if (!middlewareInfo) {
            let middlewareModule;
            middlewareModule = await this.loadNodeMiddleware();
            if (!middlewareModule) {
                throw new utils_1.MiddlewareNotFoundError();
            }
            const adapterFn = middlewareModule.default || middlewareModule;
            const hasRequestBody = !['HEAD', 'GET'].includes(params.request.method) &&
                Boolean(requestData.body);
            try {
                result = await adapterFn({
                    handler: middlewareModule.proxy ||
                        middlewareModule.middleware ||
                        middlewareModule,
                    request: {
                        ...requestData,
                        body: hasRequestBody
                            ? requestData.body.cloneBodyStream()
                            : undefined,
                    },
                    page: 'middleware',
                });
            }
            finally {
                if (hasRequestBody) {
                    await requestData.body.finalize();
                }
            }
        }
        else {
            const { run } = require('./web/sandbox');
            result = await run({
                distDir: this.distDir,
                name: middlewareInfo.name,
                paths: middlewareInfo.paths,
                edgeFunctionEntry: middlewareInfo,
                request: requestData,
                useCache: true,
                onWarning: params.onWarning,
            });
        }
        if (!this.renderOpts.dev) {
            result.waitUntil.catch((error) => {
                console.error(`Uncaught: middleware waitUntil errored`, error);
            });
        }
        if (!result) {
            this.render404(params.request, params.response, params.parsed);
            return { finished: true };
        }
        // Split compound (comma-separated) set-cookie headers
        if (result.response.headers.has('set-cookie')) {
            const cookies = result.response.headers
                .getSetCookie()
                .flatMap((maybeCompoundCookie) => (0, utils_2.splitCookiesString)(maybeCompoundCookie));
            // Clear existing header(s)
            result.response.headers.delete('set-cookie');
            // Append each cookie individually.
            for (const cookie of cookies) {
                result.response.headers.append('set-cookie', cookie);
            }
            // Add cookies to request meta.
            (0, request_meta_1.addRequestMeta)(params.request, 'middlewareCookie', cookies);
        }
        return result;
    }
    getPrerenderManifest() {
        if (this._cachedPreviewManifest) {
            return this._cachedPreviewManifest;
        }
        this._cachedPreviewManifest = (0, load_manifest_external_1.loadManifest)((0, path_1.join)(/* turbopackIgnore: true */ this.distDir, constants_1.PRERENDER_MANIFEST));
        return this._cachedPreviewManifest;
    }
    getRoutesManifest() {
        return (0, tracer_1.getTracer)().trace(constants_2.NextNodeServerSpan.getRoutesManifest, () => (0, load_manifest_external_1.loadManifest)((0, path_1.join)(/* turbopackIgnore: true */ this.distDir, constants_1.ROUTES_MANIFEST)));
    }
    attachRequestMeta(req, parsedUrl, isUpgradeReq) {
        // Injected in base-server.ts
        const protocol = req.headers['x-forwarded-proto']?.includes('https')
            ? 'https'
            : 'http';
        // When there are hostname and port we build an absolute URL
        const initUrl = this.fetchHostname && this.port
            ? `${protocol}://${this.fetchHostname}:${this.port}${req.url}`
            : this.nextConfig.experimental.trustHostHeader
                ? `https://${req.headers.host || 'localhost'}${req.url}`
                : req.url;
        (0, request_meta_1.addRequestMeta)(req, 'initURL', initUrl);
        (0, request_meta_1.addRequestMeta)(req, 'initQuery', { ...parsedUrl.query });
        (0, request_meta_1.addRequestMeta)(req, 'initProtocol', protocol);
        if (!isUpgradeReq) {
            const bodySizeLimit = this.nextConfig.experimental
                ?.proxyClientMaxBodySize;
            (0, request_meta_1.addRequestMeta)(req, 'clonableBody', (0, body_streams_1.getCloneableBody)(req.originalRequest, bodySizeLimit));
        }
    }
    async runEdgeFunction(params) {
        if (process.env.NEXT_MINIMAL) {
            throw new Error('Middleware is not supported in minimal mode. Please remove the `NEXT_MINIMAL` environment variable.');
        }
        let edgeInfo;
        const { query, page, match } = params;
        if (!match)
            await this.ensureEdgeFunction({
                page,
                appPaths: params.appPaths,
                url: params.req.url,
            });
        edgeInfo = this.getEdgeFunctionInfo({
            page,
            middleware: false,
        });
        if (!edgeInfo) {
            return null;
        }
        // For edge to "fetch" we must always provide an absolute URL
        const isNextDataRequest = (0, request_meta_1.getRequestMeta)(params.req, 'isNextDataReq');
        const initialUrl = new URL((0, request_meta_1.getRequestMeta)(params.req, 'initURL') || '/', 'http://n');
        const queryString = (0, querystring_1.urlQueryToSearchParams)({
            ...Object.fromEntries(initialUrl.searchParams),
            ...query,
            ...params.params,
        }).toString();
        if (isNextDataRequest) {
            params.req.headers['x-nextjs-data'] = '1';
        }
        initialUrl.search = queryString;
        const url = initialUrl.toString();
        if (!url.startsWith('http')) {
            throw new Error('To use middleware you must provide a `hostname` and `port` to the Next.js Server');
        }
        const { run } = require('./web/sandbox');
        const result = await run({
            distDir: this.distDir,
            name: edgeInfo.name,
            paths: edgeInfo.paths,
            edgeFunctionEntry: edgeInfo,
            request: {
                headers: params.req.headers,
                method: params.req.method,
                nextConfig: {
                    basePath: this.nextConfig.basePath,
                    i18n: this.nextConfig.i18n,
                    trailingSlash: this.nextConfig.trailingSlash,
                },
                url,
                page: {
                    name: params.page,
                    ...(params.params && { params: params.params }),
                },
                body: (0, request_meta_1.getRequestMeta)(params.req, 'clonableBody'),
                signal: (0, next_request_1.signalFromNodeResponse)(params.res.originalResponse),
                waitUntil: this.getWaitUntil(),
            },
            useCache: true,
            onError: params.onError,
            onWarning: params.onWarning,
            incrementalCache: globalThis.__incrementalCache ||
                (0, request_meta_1.getRequestMeta)(params.req, 'incrementalCache'),
            serverComponentsHmrCache: (0, request_meta_1.getRequestMeta)(params.req, 'serverComponentsHmrCache'),
        });
        if (result.fetchMetrics) {
            params.req.fetchMetrics = result.fetchMetrics;
        }
        if (!params.res.statusCode || params.res.statusCode < 400) {
            params.res.statusCode = result.response.status;
            params.res.statusMessage = result.response.statusText;
        }
        // TODO: (wyattjoh) investigate improving this
        result.response.headers.forEach((value, key) => {
            // The append handling is special cased for `set-cookie`.
            if (key.toLowerCase() === 'set-cookie') {
                // TODO: (wyattjoh) replace with native response iteration when we can upgrade undici
                for (const cookie of (0, utils_2.splitCookiesString)(value)) {
                    params.res.appendHeader(key, cookie);
                }
            }
            else {
                params.res.appendHeader(key, value);
            }
        });
        const { originalResponse } = params.res;
        if (result.response.body) {
            await (0, pipe_readable_1.pipeToNodeResponse)(result.response.body, originalResponse);
        }
        else {
            originalResponse.end();
        }
        return result;
    }
    get serverDistDir() {
        if (this._serverDistDir) {
            return this._serverDistDir;
        }
        const serverDistDir = (0, path_1.join)(
        /* turbopackIgnore: true */ this.distDir, constants_1.SERVER_DIRECTORY);
        this._serverDistDir = serverDistDir;
        return serverDistDir;
    }
    async getFallbackErrorComponents(_url) {
        // Not implemented for production use cases, this is implemented on the
        // development server.
        return null;
    }
    async instrumentationOnRequestError(...args) {
        await super.instrumentationOnRequestError(...args);
        // For Node.js runtime production logs, in dev it will be overridden by next-dev-server
        if (!this.renderOpts.dev) {
            const [err, , , silenceLog] = args;
            if (!silenceLog) {
                this.logError(err);
            }
        }
    }
    onServerClose(listener) {
        this.cleanupListeners.add(listener);
    }
    async close() {
        await this.cleanupListeners.runAll();
    }
    getInternalWaitUntil() {
        this.internalWaitUntil ?? (this.internalWaitUntil = this.createInternalWaitUntil());
        return this.internalWaitUntil;
    }
    createInternalWaitUntil() {
        if (this.minimalMode) {
            throw new invariant_error_1.InvariantError('createInternalWaitUntil should never be called in minimal mode');
        }
        const awaiter = new awaiter_1.AwaiterOnce({ onError: console.error });
        // TODO(after): warn if the process exits before these are awaited
        this.onServerClose(() => awaiter.awaiting());
        return awaiter.waitUntil;
    }
}
exports.default = NextNodeServer;
