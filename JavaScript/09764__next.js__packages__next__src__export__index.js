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
exports.ExportError = void 0;
exports.default = exportApp;
const build_1 = require("../build");
const picocolors_1 = require("../lib/picocolors");
const find_up_1 = __importDefault(require("next/dist/compiled/find-up"));
const fs_1 = require("fs");
require("../server/require-hook");
const path_1 = require("path");
const Log = __importStar(require("../build/output/log"));
const constants_1 = require("../lib/constants");
const recursive_copy_1 = require("../lib/recursive-copy");
const constants_2 = require("../shared/lib/constants");
const config_1 = __importDefault(require("../server/config"));
const events_1 = require("../telemetry/events");
const ci_info_1 = require("../server/ci-info");
const storage_1 = require("../telemetry/storage");
const normalize_page_path_1 = require("../shared/lib/page-path/normalize-page-path");
const denormalize_page_path_1 = require("../shared/lib/page-path/denormalize-page-path");
const env_1 = require("@next/env");
const is_api_route_1 = require("../lib/is-api-route");
const require_1 = require("../server/require");
const is_app_route_route_1 = require("../lib/is-app-route-route");
const is_app_page_route_1 = require("../lib/is-app-page-route");
const is_error_1 = __importDefault(require("../lib/is-error"));
const format_manifest_1 = require("../build/manifests/formatter/format-manifest");
const turborepo_access_trace_1 = require("../build/turborepo-access-trace");
const progress_1 = require("../build/progress");
const generate_interception_routes_rewrites_1 = require("../lib/generate-interception-routes-rewrites");
const server_reference_info_1 = require("../shared/lib/server-reference-info");
const segment_value_encoding_1 = require("../shared/lib/segment-cache/segment-value-encoding");
const worker_1 = require("../lib/worker");
class ExportError extends Error {
    constructor() {
        super(...arguments);
        this.code = 'NEXT_EXPORT_ERROR';
    }
}
exports.ExportError = ExportError;
async function exportAppImpl(dir, options, span, staticWorker) {
    dir = (0, path_1.resolve)(dir);
    // attempt to load global env values so they are available in next.config.js
    span.traceChild('load-dotenv').traceFn(() => (0, env_1.loadEnvConfig)(dir, false, Log));
    const { enabledDirectories } = options;
    const nextConfig = options.nextConfig ||
        (await span.traceChild('load-next-config').traceAsyncFn(() => (0, config_1.default)(constants_2.PHASE_EXPORT, dir, {
            debugPrerender: options.debugPrerender,
        })));
    const distDir = (0, path_1.join)(dir, nextConfig.distDir);
    const telemetry = options.buildExport ? null : new storage_1.Telemetry({ distDir });
    if (telemetry) {
        telemetry.record((0, events_1.eventCliSession)(nextConfig, {
            webpackVersion: null,
            cliCommand: 'export',
            isSrcDir: null,
            hasNowJson: !!(await (0, find_up_1.default)('now.json', { cwd: dir })),
            isCustomServer: null,
            turboFlag: false,
            pagesDir: null,
            appDir: null,
        }));
    }
    const subFolders = nextConfig.trailingSlash && !options.buildExport;
    if (!options.silent && !options.buildExport) {
        Log.info(`using build directory: ${distDir}`);
    }
    const buildIdFile = (0, path_1.join)(distDir, constants_2.BUILD_ID_FILE);
    if (!(0, fs_1.existsSync)(buildIdFile)) {
        throw new ExportError(`Could not find a production build in the '${distDir}' directory. Try building your app with 'next build' before starting the static export. https://nextjs.org/docs/messages/next-export-no-build-id`);
    }
    const customRoutes = ['rewrites', 'redirects', 'headers'].filter((config) => typeof nextConfig[config] === 'function');
    if (!ci_info_1.hasNextSupport && !options.buildExport && customRoutes.length > 0) {
        Log.warn(`rewrites, redirects, and headers are not applied when exporting your application, detected (${customRoutes.join(', ')}). See more info here: https://nextjs.org/docs/messages/export-no-custom-routes`);
    }
    const buildId = await fs_1.promises.readFile(buildIdFile, 'utf8');
    const pagesManifest = !options.pages &&
        require((0, path_1.join)(distDir, constants_2.SERVER_DIRECTORY, constants_2.PAGES_MANIFEST));
    let prerenderManifest;
    try {
        prerenderManifest = require((0, path_1.join)(distDir, constants_2.PRERENDER_MANIFEST));
    }
    catch { }
    let appRoutePathManifest;
    try {
        appRoutePathManifest = require((0, path_1.join)(distDir, constants_2.APP_PATH_ROUTES_MANIFEST));
    }
    catch (err) {
        if ((0, is_error_1.default)(err) &&
            (err.code === 'ENOENT' || err.code === 'MODULE_NOT_FOUND')) {
            // the manifest doesn't exist which will happen when using
            // "pages" dir instead of "app" dir.
            appRoutePathManifest = undefined;
        }
        else {
            // the manifest is malformed (invalid json)
            throw err;
        }
    }
    const excludedPrerenderRoutes = new Set();
    const pages = options.pages || Object.keys(pagesManifest);
    const defaultPathMap = {};
    let hasApiRoutes = false;
    for (const page of pages) {
        // _document and _app are not real pages
        // _error is exported as 404.html later on
        // API Routes are Node.js functions
        if ((0, is_api_route_1.isAPIRoute)(page)) {
            hasApiRoutes = true;
            continue;
        }
        if (page === '/_document' || page === '/_app' || page === '/_error') {
            continue;
        }
        // iSSG pages that are dynamic should not export templated version by
        // default. In most cases, this would never work. There is no server that
        // could run `getStaticProps`. If users make their page work lazily, they
        // can manually add it to the `exportPathMap`.
        if (prerenderManifest?.dynamicRoutes[page]) {
            excludedPrerenderRoutes.add(page);
            continue;
        }
        defaultPathMap[page] = { page };
    }
    const mapAppRouteToPage = new Map();
    if (!options.buildExport && appRoutePathManifest) {
        for (const [pageName, routePath] of Object.entries(appRoutePathManifest)) {
            mapAppRouteToPage.set(routePath, pageName);
            if ((0, is_app_page_route_1.isAppPageRoute)(pageName) &&
                !prerenderManifest?.routes[routePath] &&
                !prerenderManifest?.dynamicRoutes[routePath]) {
                defaultPathMap[routePath] = {
                    page: pageName,
                    _isAppDir: true,
                };
            }
        }
    }
    // Initialize the output directory
    const outDir = options.outdir;
    if (outDir === (0, path_1.join)(dir, 'public')) {
        throw new ExportError(`The 'public' directory is reserved in Next.js and can not be used as the export out directory. https://nextjs.org/docs/messages/can-not-output-to-public`);
    }
    if (outDir === (0, path_1.join)(dir, 'static')) {
        throw new ExportError(`The 'static' directory is reserved in Next.js and can not be used as the export out directory. https://nextjs.org/docs/messages/can-not-output-to-static`);
    }
    await fs_1.promises.rm(outDir, { recursive: true, force: true });
    await fs_1.promises.mkdir((0, path_1.join)(outDir, '_next', buildId), { recursive: true });
    await fs_1.promises.writeFile((0, path_1.join)(distDir, constants_2.EXPORT_DETAIL), (0, format_manifest_1.formatManifest)({
        version: 1,
        outDirectory: outDir,
        success: false,
    }), 'utf8');
    // Copy static directory
    if (!options.buildExport && (0, fs_1.existsSync)((0, path_1.join)(dir, 'static'))) {
        if (!options.silent) {
            Log.info('Copying "static" directory');
        }
        await span
            .traceChild('copy-static-directory')
            .traceAsyncFn(() => (0, recursive_copy_1.recursiveCopy)((0, path_1.join)(dir, 'static'), (0, path_1.join)(outDir, 'static')));
    }
    // Copy .next/static directory
    if (!options.buildExport &&
        (0, fs_1.existsSync)((0, path_1.join)(distDir, constants_2.CLIENT_STATIC_FILES_PATH))) {
        if (!options.silent) {
            Log.info('Copying "static build" directory');
        }
        await span
            .traceChild('copy-next-static-directory')
            .traceAsyncFn(() => (0, recursive_copy_1.recursiveCopy)((0, path_1.join)(distDir, constants_2.CLIENT_STATIC_FILES_PATH), (0, path_1.join)(outDir, '_next', constants_2.CLIENT_STATIC_FILES_PATH)));
    }
    // Get the exportPathMap from the config file
    if (typeof nextConfig.exportPathMap !== 'function') {
        nextConfig.exportPathMap = async (defaultMap) => {
            return defaultMap;
        };
    }
    const { i18n, images: { loader = 'default', unoptimized }, } = nextConfig;
    if (i18n && !options.buildExport) {
        throw new ExportError(`i18n support is not compatible with next export. See here for more info on deploying: https://nextjs.org/docs/messages/export-no-custom-routes`);
    }
    if (!options.buildExport) {
        const { isNextImageImported } = await span
            .traceChild('is-next-image-imported')
            .traceAsyncFn(() => fs_1.promises
            .readFile((0, path_1.join)(distDir, constants_2.EXPORT_MARKER), 'utf8')
            .then((text) => JSON.parse(text))
            .catch(() => ({})));
        if (isNextImageImported &&
            loader === 'default' &&
            !unoptimized &&
            !ci_info_1.hasNextSupport) {
            throw new ExportError(`Image Optimization using the default loader is not compatible with export.
  Possible solutions:
    - Use \`next start\` to run a server, which includes the Image Optimization API.
    - Configure \`images.unoptimized = true\` in \`next.config.js\` to disable the Image Optimization API.
  Read more: https://nextjs.org/docs/messages/export-image-api`);
        }
    }
    let serverActionsManifest;
    if (enabledDirectories.app) {
        serverActionsManifest = require((0, path_1.join)(distDir, constants_2.SERVER_DIRECTORY, constants_2.SERVER_REFERENCE_MANIFEST + '.json'));
        if (nextConfig.output === 'export') {
            const routesManifest = require((0, path_1.join)(distDir, constants_2.ROUTES_MANIFEST));
            // We already prevent rewrites earlier in the process, however Next.js will insert rewrites
            // for interception routes so we need to check for that here.
            if (routesManifest?.rewrites?.beforeFiles?.length > 0) {
                const hasInterceptionRouteRewrite = routesManifest.rewrites.beforeFiles.some(generate_interception_routes_rewrites_1.isInterceptionRouteRewrite);
                if (hasInterceptionRouteRewrite) {
                    throw new ExportError(`Intercepting routes are not supported with static export.\nRead more: https://nextjs.org/docs/app/building-your-application/deploying/static-exports#unsupported-features`);
                }
            }
            const actionIds = [
                ...Object.keys(serverActionsManifest.node),
                ...Object.keys(serverActionsManifest.edge),
            ];
            if (actionIds.some((actionId) => (0, server_reference_info_1.extractInfoFromServerReferenceId)(actionId).type === 'server-action')) {
                throw new ExportError(`Server Actions are not supported with static export.\nRead more: https://nextjs.org/docs/app/building-your-application/deploying/static-exports#unsupported-features`);
            }
        }
    }
    // Start the rendering process
    const renderOpts = {
        previewProps: prerenderManifest?.preview,
        nextExport: true,
        assetPrefix: nextConfig.assetPrefix.replace(/\/$/, ''),
        distDir,
        dev: false,
        basePath: nextConfig.basePath,
        cacheComponents: nextConfig.cacheComponents ?? false,
        trailingSlash: nextConfig.trailingSlash,
        locales: i18n?.locales,
        locale: i18n?.defaultLocale,
        defaultLocale: i18n?.defaultLocale,
        domainLocales: i18n?.domains,
        disableOptimizedLoading: nextConfig.experimental.disableOptimizedLoading,
        // Exported pages do not currently support dynamic HTML.
        supportsDynamicResponse: false,
        crossOrigin: nextConfig.crossOrigin,
        optimizeCss: nextConfig.experimental.optimizeCss,
        nextConfigOutput: nextConfig.output,
        nextScriptWorkers: nextConfig.experimental.nextScriptWorkers,
        largePageDataBytes: nextConfig.experimental.largePageDataBytes,
        serverActions: nextConfig.experimental.serverActions,
        serverComponents: enabledDirectories.app,
        cacheLifeProfiles: nextConfig.cacheLife,
        nextFontManifest: require((0, path_1.join)(distDir, 'server', `${constants_2.NEXT_FONT_MANIFEST}.json`)),
        images: nextConfig.images,
        deploymentId: nextConfig.deploymentId,
        htmlLimitedBots: nextConfig.htmlLimitedBots.source,
        experimental: {
            clientTraceMetadata: nextConfig.experimental.clientTraceMetadata,
            expireTime: nextConfig.expireTime,
            staleTimes: nextConfig.experimental.staleTimes,
            clientParamParsingOrigins: nextConfig.experimental.clientParamParsingOrigins,
            dynamicOnHover: nextConfig.experimental.dynamicOnHover ?? false,
            inlineCss: nextConfig.experimental.inlineCss ?? false,
            authInterrupts: !!nextConfig.experimental.authInterrupts,
        },
        reactMaxHeadersLength: nextConfig.reactMaxHeadersLength,
        hasReadableErrorStacks: nextConfig.experimental.serverSourceMaps === true &&
            // TODO(NDX-531): Checking (and setting) the minify flags should be
            // unnecessary once name mapping is fixed.
            (process.env.TURBOPACK
                ? nextConfig.experimental.turbopackMinify === false
                : nextConfig.experimental.serverMinification === false) &&
            nextConfig.enablePrerenderSourceMaps === true,
    };
    globalThis.__NEXT_DATA__ = {
        nextExport: true,
    };
    const exportPathMap = await span
        .traceChild('run-export-path-map')
        .traceAsyncFn(async () => {
        const exportMap = await nextConfig.exportPathMap(defaultPathMap, {
            dev: false,
            dir,
            outDir,
            distDir,
            buildId,
        });
        return exportMap;
    });
    // During static export, remove export 404/500 of pages router
    // when only app router presents
    if (!options.buildExport && options.appDirOnly) {
        delete exportPathMap['/404'];
        delete exportPathMap['/500'];
    }
    // only add missing 404 page when `buildExport` is false
    if (!options.buildExport && !options.appDirOnly) {
        // only add missing /404 if not specified in `exportPathMap`
        if (!exportPathMap['/404']) {
            exportPathMap['/404'] = { page: '/_error' };
        }
        /**
         * exports 404.html for backwards compat
         * E.g. GitHub Pages, GitLab Pages, Cloudflare Pages, Netlify
         */
        if (!exportPathMap['/404.html'] && exportPathMap['/404']) {
            // alias /404.html to /404 to be compatible with custom 404 / _error page
            exportPathMap['/404.html'] = exportPathMap['/404'];
        }
    }
    const allExportPaths = [];
    const seenExportPaths = new Set();
    const fallbackEnabledPages = new Set();
    for (const [path, entry] of Object.entries(exportPathMap)) {
        // make sure to prevent duplicates
        const normalizedPath = (0, denormalize_page_path_1.denormalizePagePath)((0, normalize_page_path_1.normalizePagePath)(path));
        if (seenExportPaths.has(normalizedPath)) {
            continue;
        }
        seenExportPaths.add(normalizedPath);
        if (!entry._isAppDir && (0, is_api_route_1.isAPIRoute)(entry.page)) {
            hasApiRoutes = true;
            continue;
        }
        allExportPaths.push({ ...entry, path: normalizedPath });
        if (prerenderManifest && !options.buildExport) {
            const prerenderInfo = prerenderManifest.dynamicRoutes[entry.page];
            if (prerenderInfo && prerenderInfo.fallback !== false) {
                fallbackEnabledPages.add(entry.page);
            }
        }
    }
    if (allExportPaths.length === 0) {
        if (!prerenderManifest) {
            return null;
        }
    }
    if (fallbackEnabledPages.size > 0) {
        throw new ExportError(`Found pages with \`fallback\` enabled:\n${[...fallbackEnabledPages].join('\n')}\n${constants_1.SSG_FALLBACK_EXPORT_ERROR}\n`);
    }
    let hasMiddleware = false;
    if (!options.buildExport) {
        try {
            const middlewareManifest = require((0, path_1.join)(distDir, constants_2.SERVER_DIRECTORY, constants_2.MIDDLEWARE_MANIFEST));
            const functionsConfigManifest = require((0, path_1.join)(distDir, constants_2.SERVER_DIRECTORY, constants_2.FUNCTIONS_CONFIG_MANIFEST));
            hasMiddleware =
                Object.keys(middlewareManifest.middleware).length > 0 ||
                    Boolean(functionsConfigManifest.functions?.['/_middleware']);
        }
        catch { }
        // Warn if the user defines a path for an API page
        if (hasApiRoutes || hasMiddleware) {
            if (nextConfig.output === 'export') {
                Log.warn((0, picocolors_1.yellow)(`Statically exporting a Next.js application via \`next export\` disables API routes and middleware.`) +
                    `\n` +
                    (0, picocolors_1.yellow)(`This command is meant for static-only hosts, and is` +
                        ' ' +
                        (0, picocolors_1.bold)(`not necessary to make your application static.`)) +
                    `\n` +
                    (0, picocolors_1.yellow)(`Pages in your application without server-side data dependencies will be automatically statically exported by \`next build\`, including pages powered by \`getStaticProps\`.`) +
                    `\n` +
                    (0, picocolors_1.yellow)(`Learn more: https://nextjs.org/docs/messages/api-routes-static-export`));
            }
        }
    }
    const pagesDataDir = options.buildExport
        ? outDir
        : (0, path_1.join)(outDir, '_next/data', buildId);
    const publicDir = (0, path_1.join)(dir, constants_2.CLIENT_PUBLIC_FILES_PATH);
    // Copy public directory
    if (!options.buildExport && (0, fs_1.existsSync)(publicDir)) {
        if (!options.silent) {
            Log.info('Copying "public" directory');
        }
        await span.traceChild('copy-public-directory').traceAsyncFn(() => (0, recursive_copy_1.recursiveCopy)(publicDir, outDir, {
            filter(path) {
                // Exclude paths used by pages
                return !exportPathMap[path];
            },
        }));
    }
    const exportPagesInBatches = async (worker, exportPaths, renderResumeDataCachesByPage) => {
        // Batch filtered pages into smaller batches, and call the export worker on
        // each batch. We've set a default minimum of 25 pages per batch to ensure
        // that even setups with only a few static pages can leverage a shared
        // incremental cache, however this value can be configured.
        const minPageCountPerBatch = nextConfig.experimental.staticGenerationMinPagesPerWorker ?? 25;
        // Calculate the number of workers needed to ensure each batch has at least
        // minPageCountPerBatch pages.
        const numWorkers = Math.min(options.numWorkers, Math.ceil(exportPaths.length / minPageCountPerBatch));
        // Calculate the page count per batch based on the number of workers.
        const pageCountPerBatch = Math.ceil(exportPaths.length / numWorkers);
        const batches = Array.from({ length: numWorkers }, (_, i) => exportPaths.slice(i * pageCountPerBatch, (i + 1) * pageCountPerBatch));
        // Distribute remaining pages.
        const remainingPages = exportPaths.slice(numWorkers * pageCountPerBatch);
        remainingPages.forEach((page, index) => {
            batches[index % batches.length].push(page);
        });
        return (await Promise.all(batches.map(async (batch) => worker.exportPages({
            buildId,
            exportPaths: batch,
            parentSpanId: span.getId(),
            pagesDataDir,
            renderOpts,
            options,
            dir,
            distDir,
            outDir,
            nextConfig,
            cacheHandler: nextConfig.cacheHandler,
            cacheMaxMemorySize: nextConfig.cacheMaxMemorySize,
            fetchCache: true,
            fetchCacheKeyPrefix: nextConfig.experimental.fetchCacheKeyPrefix,
            renderResumeDataCachesByPage,
        })))).flat();
    };
    let initialPhaseExportPaths = [];
    const finalPhaseExportPaths = [];
    if (renderOpts.cacheComponents) {
        for (const exportPath of allExportPaths) {
            if (exportPath._allowEmptyStaticShell) {
                finalPhaseExportPaths.push(exportPath);
            }
            else {
                initialPhaseExportPaths.push(exportPath);
            }
        }
    }
    else {
        initialPhaseExportPaths = allExportPaths;
    }
    const totalExportPaths = initialPhaseExportPaths.length + finalPhaseExportPaths.length;
    let worker = null;
    let results = [];
    if (totalExportPaths > 0) {
        const progress = (0, progress_1.createProgress)(totalExportPaths, options.statusMessage ??
            `Exporting using ${options.numWorkers} worker${options.numWorkers > 1 ? 's' : ''}`);
        if (staticWorker) {
            // TODO: progress shouldn't rely on "activity" event sent from `exportPage`.
            staticWorker.setOnActivity(progress.run);
            staticWorker.setOnActivityAbort(progress.clear);
            worker = staticWorker;
        }
        else {
            worker = (0, build_1.createStaticWorker)(nextConfig, {
                debuggerPortOffset: (0, worker_1.getNextBuildDebuggerPortOffset)({
                    kind: 'export-page',
                }),
                numberOfWorkers: options.numWorkers,
                progress,
            });
        }
        results = await exportPagesInBatches(worker, initialPhaseExportPaths);
        if (finalPhaseExportPaths.length > 0) {
            const renderResumeDataCachesByPage = {};
            for (const { page, result } of results) {
                if (!result) {
                    continue;
                }
                if ('renderResumeDataCache' in result && result.renderResumeDataCache) {
                    // The last RDC for each page is used. We only need one. It should have
                    // all the entries that the fallback shell also needs. We don't need to
                    // merge them per page.
                    renderResumeDataCachesByPage[page] = result.renderResumeDataCache;
                    // Remove the RDC string from the result so that it can be garbage
                    // collected, when there are more results for the same page.
                    result.renderResumeDataCache = undefined;
                }
            }
            const finalPhaseResults = await exportPagesInBatches(worker, finalPhaseExportPaths, renderResumeDataCachesByPage);
            results.push(...finalPhaseResults);
        }
    }
    const collector = {
        byPath: new Map(),
        byPage: new Map(),
        ssgNotFoundPaths: new Set(),
        turborepoAccessTraceResults: new Map(),
    };
    const failedExportAttemptsByPage = new Map();
    for (const { result, path, page, pageKey } of results) {
        if (!result)
            continue;
        if ('error' in result) {
            failedExportAttemptsByPage.set(pageKey, true);
            continue;
        }
        if (result.turborepoAccessTraceResult) {
            collector.turborepoAccessTraceResults?.set(path, turborepo_access_trace_1.TurborepoAccessTraceResult.fromSerialized(result.turborepoAccessTraceResult));
        }
        if (options.buildExport) {
            // Update path info by path.
            const info = collector.byPath.get(path) ?? {};
            if (result.cacheControl) {
                info.cacheControl = result.cacheControl;
            }
            if (typeof result.metadata !== 'undefined') {
                info.metadata = result.metadata;
            }
            if (typeof result.hasEmptyStaticShell !== 'undefined') {
                info.hasEmptyStaticShell = result.hasEmptyStaticShell;
            }
            if (typeof result.hasPostponed !== 'undefined') {
                info.hasPostponed = result.hasPostponed;
            }
            if (typeof result.fetchMetrics !== 'undefined') {
                info.fetchMetrics = result.fetchMetrics;
            }
            collector.byPath.set(path, info);
            // Update not found.
            if (result.ssgNotFound === true) {
                collector.ssgNotFoundPaths.add(path);
            }
            // Update durations.
            const durations = collector.byPage.get(page) ?? {
                durationsByPath: new Map(),
            };
            durations.durationsByPath.set(path, result.duration);
            collector.byPage.set(page, durations);
        }
    }
    // Export mode provide static outputs that are not compatible with PPR mode.
    if (!options.buildExport && nextConfig.experimental.ppr) {
        // TODO: add message
        throw new Error('Invariant: PPR cannot be enabled in export mode');
    }
    // copy prerendered routes to outDir
    if (!options.buildExport && prerenderManifest) {
        await Promise.all(Object.keys(prerenderManifest.routes).map(async (unnormalizedRoute) => {
            // Special handling: map app /_not-found to 404.html (and 404/index.html when trailingSlash)
            if (unnormalizedRoute === '/_not-found') {
                const { srcRoute } = prerenderManifest.routes[unnormalizedRoute];
                const appPageName = mapAppRouteToPage.get(srcRoute || '');
                const pageName = appPageName || srcRoute || unnormalizedRoute;
                const isAppPath = Boolean(appPageName);
                const route = (0, normalize_page_path_1.normalizePagePath)(unnormalizedRoute);
                const pagePath = (0, require_1.getPagePath)(pageName, distDir, undefined, isAppPath);
                const distPagesDir = (0, path_1.join)(pagePath, pageName
                    .slice(1)
                    .split('/')
                    .map(() => '..')
                    .join('/'));
                const orig = (0, path_1.join)(distPagesDir, route);
                const htmlSrc = `${orig}.html`;
                // write 404.html at root
                const htmlDest404 = (0, path_1.join)(outDir, '404.html');
                await fs_1.promises.mkdir((0, path_1.dirname)(htmlDest404), { recursive: true });
                await fs_1.promises.copyFile(htmlSrc, htmlDest404);
                // When trailingSlash, also write 404/index.html
                if (subFolders) {
                    const htmlDest404Index = (0, path_1.join)(outDir, '404', 'index.html');
                    await fs_1.promises.mkdir((0, path_1.dirname)(htmlDest404Index), { recursive: true });
                    await fs_1.promises.copyFile(htmlSrc, htmlDest404Index);
                }
            }
            // Skip 500.html in static export
            if (unnormalizedRoute === '/_global-error') {
                return;
            }
            const { srcRoute } = prerenderManifest.routes[unnormalizedRoute];
            const appPageName = mapAppRouteToPage.get(srcRoute || '');
            const pageName = appPageName || srcRoute || unnormalizedRoute;
            const isAppPath = Boolean(appPageName);
            const isAppRouteHandler = appPageName && (0, is_app_route_route_1.isAppRouteRoute)(appPageName);
            // returning notFound: true from getStaticProps will not
            // output html/json files during the build
            if (prerenderManifest.notFoundRoutes.includes(unnormalizedRoute)) {
                return;
            }
            // TODO: This rewrites /index/foo to /index/index/foo. Investigate and
            // fix. I presume this was because normalizePagePath was designed for
            // some other use case and then reused here for static exports without
            // realizing the implications.
            const route = (0, normalize_page_path_1.normalizePagePath)(unnormalizedRoute);
            const pagePath = (0, require_1.getPagePath)(pageName, distDir, undefined, isAppPath);
            const distPagesDir = (0, path_1.join)(pagePath, 
            // strip leading / and then recurse number of nested dirs
            // to place from base folder
            pageName
                .slice(1)
                .split('/')
                .map(() => '..')
                .join('/'));
            const orig = (0, path_1.join)(distPagesDir, route);
            const handlerSrc = `${orig}.body`;
            const handlerDest = (0, path_1.join)(outDir, route);
            if (isAppRouteHandler && (0, fs_1.existsSync)(handlerSrc)) {
                await fs_1.promises.mkdir((0, path_1.dirname)(handlerDest), { recursive: true });
                await fs_1.promises.copyFile(handlerSrc, handlerDest);
                return;
            }
            const htmlDest = (0, path_1.join)(outDir, `${route}${subFolders && route !== '/index' ? `${path_1.sep}index` : ''}.html`);
            const jsonDest = isAppPath
                ? (0, path_1.join)(outDir, `${route}${subFolders && route !== '/index' ? `${path_1.sep}index` : ''}.txt`)
                : (0, path_1.join)(pagesDataDir, `${route}.json`);
            await fs_1.promises.mkdir((0, path_1.dirname)(htmlDest), { recursive: true });
            await fs_1.promises.mkdir((0, path_1.dirname)(jsonDest), { recursive: true });
            const htmlSrc = `${orig}.html`;
            const jsonSrc = `${orig}${isAppPath ? constants_1.RSC_SUFFIX : '.json'}`;
            await fs_1.promises.copyFile(htmlSrc, htmlDest);
            await fs_1.promises.copyFile(jsonSrc, jsonDest);
            const segmentsDir = `${orig}${constants_1.RSC_SEGMENTS_DIR_SUFFIX}`;
            if (isAppPath && (0, fs_1.existsSync)(segmentsDir)) {
                // Output a data file for each of this page's segments
                //
                // These files are requested by the client router's internal
                // prefetcher, not the user directly. So we don't need to account for
                // things like trailing slash handling.
                //
                // To keep the protocol simple, we can use the non-normalized route
                // path instead of the normalized one (which, among other things,
                // rewrites `/` to `/index`).
                const segmentsDirDest = (0, path_1.join)(outDir, unnormalizedRoute);
                const segmentPaths = await collectSegmentPaths(segmentsDir);
                await Promise.all(segmentPaths.map(async (segmentFileSrc) => {
                    const segmentPath = '/' + segmentFileSrc.slice(0, -constants_1.RSC_SEGMENT_SUFFIX.length);
                    const segmentFilename = (0, segment_value_encoding_1.convertSegmentPathToStaticExportFilename)(segmentPath);
                    const segmentFileDest = (0, path_1.join)(segmentsDirDest, segmentFilename);
                    await fs_1.promises.mkdir((0, path_1.dirname)(segmentFileDest), { recursive: true });
                    await fs_1.promises.copyFile((0, path_1.join)(segmentsDir, segmentFileSrc), segmentFileDest);
                }));
            }
        }));
    }
    if (failedExportAttemptsByPage.size > 0) {
        const failedPages = Array.from(failedExportAttemptsByPage.keys());
        throw new ExportError(`Export encountered errors on following paths:\n\t${failedPages
            .sort()
            .join('\n\t')}`);
    }
    await fs_1.promises.writeFile((0, path_1.join)(distDir, constants_2.EXPORT_DETAIL), (0, format_manifest_1.formatManifest)({
        version: 1,
        outDirectory: outDir,
        success: true,
    }), 'utf8');
    if (telemetry) {
        await telemetry.flush();
    }
    // Clean up activity listeners for progress.
    if (staticWorker) {
        staticWorker.setOnActivity(undefined);
        staticWorker.setOnActivityAbort(undefined);
    }
    if (!staticWorker && worker) {
        await worker.end();
    }
    return collector;
}
async function collectSegmentPaths(segmentsDirectory) {
    const results = [];
    await collectSegmentPathsImpl(segmentsDirectory, segmentsDirectory, results);
    return results;
}
async function collectSegmentPathsImpl(segmentsDirectory, directory, results) {
    const segmentFiles = await fs_1.promises.readdir(directory, {
        withFileTypes: true,
    });
    await Promise.all(segmentFiles.map(async (segmentFile) => {
        if (segmentFile.isDirectory()) {
            await collectSegmentPathsImpl(segmentsDirectory, (0, path_1.join)(directory, segmentFile.name), results);
            return;
        }
        if (!segmentFile.name.endsWith(constants_1.RSC_SEGMENT_SUFFIX)) {
            return;
        }
        results.push((0, path_1.relative)(segmentsDirectory, (0, path_1.join)(directory, segmentFile.name)));
    }));
}
async function exportApp(dir, options, span, staticWorker) {
    const nextExportSpan = span.traceChild('next-export');
    return nextExportSpan.traceAsyncFn(async () => {
        return await exportAppImpl(dir, options, nextExportSpan, staticWorker);
    });
}
