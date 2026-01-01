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
exports.buildCustomRoute = void 0;
exports.setupFsCheck = setupFsCheck;
const path_1 = __importDefault(require("path"));
const promises_1 = __importDefault(require("fs/promises"));
const Log = __importStar(require("../../../build/output/log"));
const debug_1 = __importDefault(require("next/dist/compiled/debug"));
const lru_cache_1 = require("../lru-cache");
const load_custom_routes_1 = __importDefault(require("../../../lib/load-custom-routes"));
const redirect_status_1 = require("../../../lib/redirect-status");
const file_exists_1 = require("../../../lib/file-exists");
const recursive_readdir_1 = require("../../../lib/recursive-readdir");
const utils_1 = require("../../../shared/lib/router/utils");
const escape_regexp_1 = require("../../../shared/lib/escape-regexp");
const path_match_1 = require("../../../shared/lib/router/utils/path-match");
const route_regex_1 = require("../../../shared/lib/router/utils/route-regex");
const route_matcher_1 = require("../../../shared/lib/router/utils/route-matcher");
const path_has_prefix_1 = require("../../../shared/lib/router/utils/path-has-prefix");
const normalize_locale_path_1 = require("../../../shared/lib/i18n/normalize-locale-path");
const remove_path_prefix_1 = require("../../../shared/lib/router/utils/remove-path-prefix");
const middleware_route_matcher_1 = require("../../../shared/lib/router/utils/middleware-route-matcher");
const constants_1 = require("../../../shared/lib/constants");
const normalize_path_sep_1 = require("../../../shared/lib/page-path/normalize-path-sep");
const get_metadata_route_1 = require("../../../lib/metadata/get-metadata-route");
const rsc_1 = require("../../normalizers/request/rsc");
const encode_uri_path_1 = require("../../../shared/lib/encode-uri-path");
const is_metadata_route_1 = require("../../../lib/metadata/is-metadata-route");
const debug = (0, debug_1.default)('next:router-server:filesystem');
const buildCustomRoute = (type, item, basePath, caseSensitive) => {
    const restrictedRedirectPaths = ['/_next'].map((p) => basePath ? `${basePath}${p}` : p);
    let builtRegex = '';
    const match = (0, path_match_1.getPathMatch)(item.source, {
        strict: true,
        removeUnnamedParams: true,
        regexModifier: (regex) => {
            if (!item.internal) {
                regex = (0, redirect_status_1.modifyRouteRegex)(regex, type === 'redirect' ? restrictedRedirectPaths : undefined);
            }
            builtRegex = regex;
            return builtRegex;
        },
        sensitive: caseSensitive,
    });
    return {
        ...item,
        regex: builtRegex,
        ...(type === 'rewrite' ? { check: true } : {}),
        match,
    };
};
exports.buildCustomRoute = buildCustomRoute;
async function setupFsCheck(opts) {
    const getItemsLru = !opts.dev
        ? new lru_cache_1.LRUCache(1024 * 1024, function length(value) {
            if (!value)
                return 0;
            return ((value.fsPath || '').length +
                value.itemPath.length +
                value.type.length);
        })
        : undefined;
    // routes that have _next/data endpoints (SSG/SSP)
    const nextDataRoutes = new Set();
    const publicFolderItems = new Set();
    const nextStaticFolderItems = new Set();
    const legacyStaticFolderItems = new Set();
    const appFiles = new Set();
    const pageFiles = new Set();
    // Map normalized path to the file path. This is essential
    // for parallel and group routes as their original path
    // cannot be restored from the request path.
    // Example:
    // [normalized-path] -> [file-path]
    // /icon-<hash>.png -> .../app/@parallel/icon.png
    // /icon-<hash>.png -> .../app/(group)/icon.png
    // /icon.png -> .../app/icon.png
    const staticMetadataFiles = new Map();
    let dynamicRoutes = [];
    let middlewareMatcher = () => false;
    const distDir = path_1.default.join(opts.dir, opts.config.distDir);
    const publicFolderPath = path_1.default.join(opts.dir, 'public');
    const nextStaticFolderPath = path_1.default.join(distDir, 'static');
    const legacyStaticFolderPath = path_1.default.join(opts.dir, 'static');
    let customRoutes = {
        redirects: [],
        rewrites: {
            beforeFiles: [],
            afterFiles: [],
            fallback: [],
        },
        headers: [],
    };
    let buildId = 'development';
    let prerenderManifest;
    if (!opts.dev) {
        const buildIdPath = path_1.default.join(opts.dir, opts.config.distDir, constants_1.BUILD_ID_FILE);
        try {
            buildId = await promises_1.default.readFile(buildIdPath, 'utf8');
        }
        catch (err) {
            if (err.code !== 'ENOENT')
                throw err;
            throw new Error(`Could not find a production build in the '${opts.config.distDir}' directory. Try building your app with 'next build' before starting the production server. https://nextjs.org/docs/messages/production-start-no-build-id`);
        }
        try {
            for (const file of await (0, recursive_readdir_1.recursiveReadDir)(publicFolderPath)) {
                // Ensure filename is encoded and normalized.
                publicFolderItems.add((0, encode_uri_path_1.encodeURIPath)((0, normalize_path_sep_1.normalizePathSep)(file)));
            }
        }
        catch (err) {
            if (err.code !== 'ENOENT') {
                throw err;
            }
        }
        try {
            for (const file of await (0, recursive_readdir_1.recursiveReadDir)(legacyStaticFolderPath)) {
                // Ensure filename is encoded and normalized.
                legacyStaticFolderItems.add((0, encode_uri_path_1.encodeURIPath)((0, normalize_path_sep_1.normalizePathSep)(file)));
            }
            Log.warn(`The static directory has been deprecated in favor of the public directory. https://nextjs.org/docs/messages/static-dir-deprecated`);
        }
        catch (err) {
            if (err.code !== 'ENOENT') {
                throw err;
            }
        }
        try {
            for (const file of await (0, recursive_readdir_1.recursiveReadDir)(nextStaticFolderPath)) {
                // Ensure filename is encoded and normalized.
                nextStaticFolderItems.add(path_1.default.posix.join('/_next/static', (0, encode_uri_path_1.encodeURIPath)((0, normalize_path_sep_1.normalizePathSep)(file))));
            }
        }
        catch (err) {
            if (opts.config.output !== 'standalone')
                throw err;
        }
        const routesManifestPath = path_1.default.join(distDir, constants_1.ROUTES_MANIFEST);
        const prerenderManifestPath = path_1.default.join(distDir, constants_1.PRERENDER_MANIFEST);
        const middlewareManifestPath = path_1.default.join(distDir, 'server', constants_1.MIDDLEWARE_MANIFEST);
        const functionsConfigManifestPath = path_1.default.join(distDir, 'server', constants_1.FUNCTIONS_CONFIG_MANIFEST);
        const pagesManifestPath = path_1.default.join(distDir, 'server', constants_1.PAGES_MANIFEST);
        const appRoutesManifestPath = path_1.default.join(distDir, constants_1.APP_PATH_ROUTES_MANIFEST);
        const routesManifest = JSON.parse(await promises_1.default.readFile(routesManifestPath, 'utf8'));
        prerenderManifest = JSON.parse(await promises_1.default.readFile(prerenderManifestPath, 'utf8'));
        const middlewareManifest = JSON.parse(await promises_1.default.readFile(middlewareManifestPath, 'utf8').catch(() => '{}'));
        const functionsConfigManifest = JSON.parse(await promises_1.default.readFile(functionsConfigManifestPath, 'utf8').catch(() => '{}'));
        const pagesManifest = JSON.parse(await promises_1.default.readFile(pagesManifestPath, 'utf8'));
        const appRoutesManifest = JSON.parse(await promises_1.default.readFile(appRoutesManifestPath, 'utf8').catch(() => '{}'));
        for (const key of Object.keys(pagesManifest)) {
            // ensure the non-locale version is in the set
            if (opts.config.i18n) {
                pageFiles.add((0, normalize_locale_path_1.normalizeLocalePath)(key, opts.config.i18n.locales).pathname);
            }
            else {
                pageFiles.add(key);
            }
        }
        for (const key of Object.keys(appRoutesManifest)) {
            appFiles.add(appRoutesManifest[key]);
        }
        const escapedBuildId = (0, escape_regexp_1.escapeStringRegexp)(buildId);
        for (const route of routesManifest.dataRoutes) {
            if ((0, utils_1.isDynamicRoute)(route.page)) {
                const routeRegex = (0, route_regex_1.getNamedRouteRegex)(route.page, {
                    prefixRouteKeys: true,
                });
                dynamicRoutes.push({
                    ...route,
                    regex: routeRegex.re.toString(),
                    namedRegex: routeRegex.namedRegex,
                    routeKeys: routeRegex.routeKeys,
                    match: (0, route_matcher_1.getRouteMatcher)({
                        // TODO: fix this in the manifest itself, must also be fixed in
                        // upstream builder that relies on this
                        re: opts.config.i18n
                            ? new RegExp(route.dataRouteRegex.replace(`/${escapedBuildId}/`, `/${escapedBuildId}/(?<nextLocale>[^/]+?)/`))
                            : new RegExp(route.dataRouteRegex),
                        groups: routeRegex.groups,
                    }),
                });
            }
            nextDataRoutes.add(route.page);
        }
        for (const route of routesManifest.dynamicRoutes) {
            // If a route is marked as skipInternalRouting, it's not for the internal
            // router, and instead has been added to support external routers.
            if (route.skipInternalRouting) {
                continue;
            }
            dynamicRoutes.push({
                ...route,
                match: (0, route_matcher_1.getRouteMatcher)((0, route_regex_1.getRouteRegex)(route.page)),
            });
        }
        if (middlewareManifest.middleware?.['/']?.matchers) {
            middlewareMatcher = (0, middleware_route_matcher_1.getMiddlewareRouteMatcher)(middlewareManifest.middleware?.['/']?.matchers);
        }
        else if (functionsConfigManifest?.functions['/_middleware']) {
            middlewareMatcher = (0, middleware_route_matcher_1.getMiddlewareRouteMatcher)(functionsConfigManifest.functions['/_middleware'].matchers ?? [
                { regexp: '.*', originalSource: '/:path*' },
            ]);
        }
        customRoutes = {
            redirects: routesManifest.redirects,
            rewrites: routesManifest.rewrites
                ? Array.isArray(routesManifest.rewrites)
                    ? {
                        beforeFiles: [],
                        afterFiles: routesManifest.rewrites,
                        fallback: [],
                    }
                    : routesManifest.rewrites
                : {
                    beforeFiles: [],
                    afterFiles: [],
                    fallback: [],
                },
            headers: routesManifest.headers,
        };
    }
    else {
        // dev handling
        customRoutes = await (0, load_custom_routes_1.default)(opts.config);
        prerenderManifest = {
            version: 4,
            routes: {},
            dynamicRoutes: {},
            notFoundRoutes: [],
            preview: {
                previewModeId: require('crypto')
                    .randomBytes(16)
                    .toString('hex'),
                previewModeSigningKey: require('crypto')
                    .randomBytes(32)
                    .toString('hex'),
                previewModeEncryptionKey: require('crypto')
                    .randomBytes(32)
                    .toString('hex'),
            },
        };
    }
    const headers = customRoutes.headers.map((item) => (0, exports.buildCustomRoute)('header', item, opts.config.basePath, opts.config.experimental.caseSensitiveRoutes));
    const redirects = customRoutes.redirects.map((item) => (0, exports.buildCustomRoute)('redirect', item, opts.config.basePath, opts.config.experimental.caseSensitiveRoutes));
    const rewrites = {
        beforeFiles: customRoutes.rewrites.beforeFiles.map((item) => (0, exports.buildCustomRoute)('before_files_rewrite', item)),
        afterFiles: customRoutes.rewrites.afterFiles.map((item) => (0, exports.buildCustomRoute)('rewrite', item, opts.config.basePath, opts.config.experimental.caseSensitiveRoutes)),
        fallback: customRoutes.rewrites.fallback.map((item) => (0, exports.buildCustomRoute)('rewrite', item, opts.config.basePath, opts.config.experimental.caseSensitiveRoutes)),
    };
    const { i18n } = opts.config;
    const handleLocale = (pathname, locales) => {
        let locale;
        if (i18n) {
            const i18nResult = (0, normalize_locale_path_1.normalizeLocalePath)(pathname, locales || i18n.locales);
            pathname = i18nResult.pathname;
            locale = i18nResult.detectedLocale;
        }
        return { locale, pathname };
    };
    debug('nextDataRoutes', nextDataRoutes);
    debug('dynamicRoutes', dynamicRoutes);
    debug('customRoutes', customRoutes);
    debug('publicFolderItems', publicFolderItems);
    debug('nextStaticFolderItems', nextStaticFolderItems);
    debug('pageFiles', pageFiles);
    debug('appFiles', appFiles);
    let ensureFn;
    const normalizers = {
        // Because we can't know if the app directory is enabled or not at this
        // stage, we assume that it is.
        rsc: new rsc_1.RSCPathnameNormalizer(),
    };
    return {
        headers,
        rewrites,
        redirects,
        buildId,
        handleLocale,
        appFiles,
        pageFiles,
        staticMetadataFiles,
        dynamicRoutes,
        nextDataRoutes,
        exportPathMapRoutes: undefined,
        devVirtualFsItems: new Set(),
        prerenderManifest,
        middlewareMatcher: middlewareMatcher,
        ensureCallback(fn) {
            ensureFn = fn;
        },
        async getItem(itemPath) {
            const originalItemPath = itemPath;
            const itemKey = originalItemPath;
            const lruResult = getItemsLru?.get(itemKey);
            if (lruResult) {
                return lruResult;
            }
            const { basePath } = opts.config;
            const hasBasePath = (0, path_has_prefix_1.pathHasPrefix)(itemPath, basePath);
            // Return null if path doesn't start with basePath
            if (basePath && !hasBasePath) {
                return null;
            }
            // Remove basePath if it exists.
            if (basePath && hasBasePath) {
                itemPath = (0, remove_path_prefix_1.removePathPrefix)(itemPath, basePath) || '/';
            }
            // Simulate minimal mode requests by normalizing RSC and postponed
            // requests.
            if (opts.minimalMode) {
                if (normalizers.rsc.match(itemPath)) {
                    itemPath = normalizers.rsc.normalize(itemPath, true);
                }
            }
            if (itemPath !== '/' && itemPath.endsWith('/')) {
                itemPath = itemPath.substring(0, itemPath.length - 1);
            }
            let decodedItemPath = itemPath;
            try {
                decodedItemPath = decodeURIComponent(itemPath);
            }
            catch { }
            if (itemPath === '/_next/image') {
                return {
                    itemPath,
                    type: 'nextImage',
                };
            }
            if (opts.dev && (0, is_metadata_route_1.isMetadataRouteFile)(itemPath, [], false)) {
                const fsPath = staticMetadataFiles.get(itemPath);
                if (fsPath) {
                    return {
                        // "nextStaticFolder" sets Cache-Control "no-store" on dev.
                        type: 'nextStaticFolder',
                        fsPath,
                        itemPath: fsPath,
                    };
                }
            }
            const itemsToCheck = [
                [this.devVirtualFsItems, 'devVirtualFsItem'],
                [nextStaticFolderItems, 'nextStaticFolder'],
                [legacyStaticFolderItems, 'legacyStaticFolder'],
                [publicFolderItems, 'publicFolder'],
                [appFiles, 'appFile'],
                [pageFiles, 'pageFile'],
            ];
            for (let [items, type] of itemsToCheck) {
                let locale;
                let curItemPath = itemPath;
                let curDecodedItemPath = decodedItemPath;
                const isDynamicOutput = type === 'pageFile' || type === 'appFile';
                if (i18n) {
                    const localeResult = handleLocale(itemPath, 
                    // legacy behavior allows visiting static assets under
                    // default locale but no other locale
                    isDynamicOutput
                        ? undefined
                        : [
                            i18n?.defaultLocale,
                            // default locales from domains need to be matched too
                            ...(i18n.domains?.map((item) => item.defaultLocale) || []),
                        ]);
                    if (localeResult.pathname !== curItemPath) {
                        curItemPath = localeResult.pathname;
                        locale = localeResult.locale;
                        try {
                            curDecodedItemPath = decodeURIComponent(curItemPath);
                        }
                        catch { }
                    }
                }
                if (type === 'legacyStaticFolder') {
                    if (!(0, path_has_prefix_1.pathHasPrefix)(curItemPath, '/static')) {
                        continue;
                    }
                    curItemPath = curItemPath.substring('/static'.length);
                    try {
                        curDecodedItemPath = decodeURIComponent(curItemPath);
                    }
                    catch { }
                }
                if (type === 'nextStaticFolder' &&
                    !(0, path_has_prefix_1.pathHasPrefix)(curItemPath, '/_next/static')) {
                    continue;
                }
                const nextDataPrefix = `/_next/data/${buildId}/`;
                if (type === 'pageFile' &&
                    curItemPath.startsWith(nextDataPrefix) &&
                    curItemPath.endsWith('.json')) {
                    items = nextDataRoutes;
                    // remove _next/data/<build-id> prefix
                    curItemPath = curItemPath.substring(nextDataPrefix.length - 1);
                    // remove .json postfix
                    curItemPath = curItemPath.substring(0, curItemPath.length - '.json'.length);
                    const curLocaleResult = handleLocale(curItemPath);
                    curItemPath =
                        curLocaleResult.pathname === '/index'
                            ? '/'
                            : curLocaleResult.pathname;
                    locale = curLocaleResult.locale;
                    try {
                        curDecodedItemPath = decodeURIComponent(curItemPath);
                    }
                    catch { }
                }
                let matchedItem = items.has(curItemPath);
                // check decoded variant as well
                if (!matchedItem && !opts.dev) {
                    matchedItem = items.has(curDecodedItemPath);
                    if (matchedItem)
                        curItemPath = curDecodedItemPath;
                    else {
                        // x-ref: https://github.com/vercel/next.js/issues/54008
                        // There're cases that urls get decoded before requests, we should support both encoded and decoded ones.
                        // e.g. nginx could decode the proxy urls, the below ones should be treated as the same:
                        // decoded version: `/_next/static/chunks/pages/blog/[slug]-d4858831b91b69f6.js`
                        // encoded version: `/_next/static/chunks/pages/blog/%5Bslug%5D-d4858831b91b69f6.js`
                        try {
                            // encode the special characters in the path and retrieve again to determine if path exists.
                            const encodedCurItemPath = (0, encode_uri_path_1.encodeURIPath)(curItemPath);
                            matchedItem = items.has(encodedCurItemPath);
                        }
                        catch { }
                    }
                }
                if (matchedItem || opts.dev) {
                    let fsPath;
                    let itemsRoot;
                    switch (type) {
                        case 'nextStaticFolder': {
                            itemsRoot = nextStaticFolderPath;
                            curItemPath = curItemPath.substring('/_next/static'.length);
                            break;
                        }
                        case 'legacyStaticFolder': {
                            itemsRoot = legacyStaticFolderPath;
                            break;
                        }
                        case 'publicFolder': {
                            itemsRoot = publicFolderPath;
                            break;
                        }
                        case 'appFile':
                        case 'pageFile':
                        case 'nextImage':
                        case 'devVirtualFsItem': {
                            break;
                        }
                        default: {
                            ;
                            (type);
                        }
                    }
                    if (itemsRoot && curItemPath) {
                        fsPath = path_1.default.posix.join(itemsRoot, curItemPath);
                    }
                    // dynamically check fs in development so we don't
                    // have to wait on the watcher
                    if (!matchedItem && opts.dev) {
                        const isStaticAsset = [
                            'nextStaticFolder',
                            'publicFolder',
                            'legacyStaticFolder',
                        ].includes(type);
                        if (isStaticAsset && itemsRoot) {
                            let found = fsPath && (await (0, file_exists_1.fileExists)(fsPath, file_exists_1.FileType.File));
                            if (!found) {
                                try {
                                    // In dev, we ensure encoded paths match
                                    // decoded paths on the filesystem so check
                                    // that variation as well
                                    const tempItemPath = decodeURIComponent(curItemPath);
                                    fsPath = path_1.default.posix.join(itemsRoot, tempItemPath);
                                    found = await (0, file_exists_1.fileExists)(fsPath, file_exists_1.FileType.File);
                                }
                                catch { }
                                if (!found) {
                                    continue;
                                }
                            }
                        }
                        else if (type === 'pageFile' || type === 'appFile') {
                            const isAppFile = type === 'appFile';
                            // Attempt to ensure the page/app file is compiled and ready
                            if (ensureFn) {
                                const ensureItemPath = isAppFile
                                    ? (0, get_metadata_route_1.normalizeMetadataRoute)(curItemPath)
                                    : curItemPath;
                                try {
                                    await ensureFn({ type, itemPath: ensureItemPath });
                                }
                                catch (error) {
                                    // If ensure failed, skip this item and continue to the next one
                                    continue;
                                }
                            }
                        }
                        else {
                            continue;
                        }
                    }
                    // i18n locales aren't matched for app dir
                    if (type === 'appFile' && locale && locale !== i18n?.defaultLocale) {
                        continue;
                    }
                    const itemResult = {
                        type,
                        fsPath,
                        locale,
                        itemsRoot,
                        itemPath: curItemPath,
                    };
                    getItemsLru?.set(itemKey, itemResult);
                    return itemResult;
                }
            }
            getItemsLru?.set(itemKey, null);
            return null;
        },
        getDynamicRoutes() {
            // this should include data routes
            return this.dynamicRoutes;
        },
        getMiddlewareMatchers() {
            return this.middlewareMatcher;
        },
    };
}
