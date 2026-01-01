"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInvalidator = exports.getEntries = exports.BUILT = exports.BUILDING = exports.ADDED = void 0;
exports.getEntryKey = getEntryKey;
exports.findPagePathData = findPagePathData;
exports.onDemandEntryHandler = onDemandEntryHandler;
const debug_1 = __importDefault(require("next/dist/compiled/debug"));
const events_1 = require("events");
const find_page_file_1 = require("../lib/find-page-file");
const entries_1 = require("../../build/entries");
const get_static_info_including_layouts_1 = require("../../build/get-static-info-including-layouts");
const path_1 = require("path");
const normalize_path_sep_1 = require("../../shared/lib/page-path/normalize-path-sep");
const normalize_page_path_1 = require("../../shared/lib/page-path/normalize-page-path");
const ensure_leading_slash_1 = require("../../shared/lib/page-path/ensure-leading-slash");
const remove_page_path_tail_1 = require("../../shared/lib/page-path/remove-page-path-tail");
const output_1 = require("../../build/output");
const get_route_from_entrypoint_1 = __importDefault(require("../get-route-from-entrypoint"));
const utils_1 = require("../../build/utils");
const utils_2 = require("../../shared/lib/utils");
const constants_1 = require("../../shared/lib/constants");
const segment_1 = require("../../shared/lib/segment");
const hot_reloader_types_1 = require("./hot-reloader-types");
const app_page_route_definition_1 = require("../route-definitions/app-page-route-definition");
const scheduler_1 = require("../../lib/scheduler");
const batcher_1 = require("../../lib/batcher");
const app_paths_1 = require("../../shared/lib/router/utils/app-paths");
const page_types_1 = require("../../lib/page-types");
const flight_data_helpers_1 = require("../../client/flight-data-helpers");
const get_errors_1 = require("../mcp/tools/get-errors");
const get_page_metadata_1 = require("../mcp/tools/get-page-metadata");
const debug = (0, debug_1.default)('next:on-demand-entry-handler');
/**
 * Returns object keys with type inferred from the object key
 */
const keys = Object.keys;
const COMPILER_KEYS = keys(constants_1.COMPILER_INDEXES);
function treePathToEntrypoint(segmentPath, parentPath) {
    const [parallelRouteKey, segment] = segmentPath;
    // TODO-APP: modify this path to cover parallelRouteKey convention
    const path = (parentPath ? parentPath + '/' : '') +
        (parallelRouteKey !== 'children' && !segment.startsWith('@')
            ? `@${parallelRouteKey}/`
            : '') +
        (segment === '' ? 'page' : segment);
    // Last segment
    if (segmentPath.length === 2) {
        return path;
    }
    const childSegmentPath = (0, flight_data_helpers_1.getNextFlightSegmentPath)(segmentPath);
    return treePathToEntrypoint(childSegmentPath, path);
}
function convertDynamicParamTypeToSyntax(dynamicParamTypeShort, param) {
    switch (dynamicParamTypeShort) {
        case 'c':
        case 'ci(..)(..)':
        case 'ci(.)':
        case 'ci(..)':
        case 'ci(...)':
            return `[...${param}]`;
        case 'oc':
            return `[[...${param}]]`;
        case 'd':
        case 'di(..)(..)':
        case 'di(.)':
        case 'di(..)':
        case 'di(...)':
            return `[${param}]`;
        default:
            throw new Error('Unknown dynamic param type');
    }
}
/**
 * format: {compiler type}@{page type}@{page path}
 * e.g. client@pages@/index
 * e.g. server@app@app/page
 *
 * This guarantees the uniqueness for each page, to avoid conflicts between app/ and pages/
 */
function getEntryKey(compilerType, pageBundleType, page) {
    // TODO: handle the /children slot better
    // this is a quick hack to handle when children is provided as children/page instead of /page
    const pageKey = page.replace(/(@[^/]+)\/children/g, '$1');
    return `${compilerType}@${pageBundleType}@${pageKey}`;
}
function getPageBundleType(pageBundlePath) {
    // Handle special case for /_error
    if (pageBundlePath === '/_error')
        return page_types_1.PAGE_TYPES.PAGES;
    if ((0, utils_1.isMiddlewareFilename)(pageBundlePath))
        return page_types_1.PAGE_TYPES.ROOT;
    return pageBundlePath.startsWith('pages/')
        ? page_types_1.PAGE_TYPES.PAGES
        : pageBundlePath.startsWith('app/')
            ? page_types_1.PAGE_TYPES.APP
            : page_types_1.PAGE_TYPES.ROOT;
}
function getEntrypointsFromTree(tree, isFirst, parentPath = []) {
    const [segment, parallelRoutes] = tree;
    const currentSegment = Array.isArray(segment)
        ? convertDynamicParamTypeToSyntax(segment[2], segment[0])
        : segment;
    const isPageSegment = currentSegment.startsWith(segment_1.PAGE_SEGMENT_KEY);
    const currentPath = [...parentPath, isPageSegment ? '' : currentSegment];
    if (!isFirst && isPageSegment) {
        // TODO get rid of '' at the start of tree
        return [treePathToEntrypoint(currentPath.slice(1))];
    }
    return Object.keys(parallelRoutes).reduce((paths, key) => {
        const childTree = parallelRoutes[key];
        const childPages = getEntrypointsFromTree(childTree, false, [
            ...currentPath,
            key,
        ]);
        return [...paths, ...childPages];
    }, []);
}
exports.ADDED = Symbol('added');
exports.BUILDING = Symbol('building');
exports.BUILT = Symbol('built');
const entriesMap = new Map();
// remove /server from end of output for server compiler
const normalizeOutputPath = (dir) => dir.replace(/[/\\]server$/, '');
const getEntries = (dir) => {
    dir = normalizeOutputPath(dir);
    const entries = entriesMap.get(dir) || {};
    entriesMap.set(dir, entries);
    return entries;
};
exports.getEntries = getEntries;
const invalidators = new Map();
const getInvalidator = (dir) => {
    dir = normalizeOutputPath(dir);
    return invalidators.get(dir);
};
exports.getInvalidator = getInvalidator;
const doneCallbacks = new events_1.EventEmitter();
const lastClientAccessPages = [''];
const lastServerAccessPagesForAppDir = [''];
// Make sure only one invalidation happens at a time
// Otherwise, webpack hash gets changed and it'll force the client to reload.
class Invalidator {
    constructor(multiCompiler) {
        this.building = new Set();
        this.rebuildAgain = new Set();
        this.multiCompiler = multiCompiler;
    }
    shouldRebuildAll() {
        return this.rebuildAgain.size > 0;
    }
    invalidate(compilerKeys = COMPILER_KEYS) {
        for (const key of compilerKeys) {
            // If there's a current build is processing, we won't abort it by invalidating.
            // (If aborted, it'll cause a client side hard reload)
            // But let it to invalidate just after the completion.
            // So, it can re-build the queued pages at once.
            if (this.building.has(key)) {
                this.rebuildAgain.add(key);
                continue;
            }
            this.building.add(key);
            this.multiCompiler.compilers[constants_1.COMPILER_INDEXES[key]].watching?.invalidate();
        }
    }
    startBuilding(compilerKey) {
        this.building.add(compilerKey);
    }
    doneBuilding(compilerKeys = []) {
        const rebuild = [];
        for (const key of compilerKeys) {
            this.building.delete(key);
            if (this.rebuildAgain.has(key)) {
                rebuild.push(key);
                this.rebuildAgain.delete(key);
            }
        }
        if (rebuild.length > 0) {
            this.invalidate(rebuild);
        }
    }
    willRebuild(compilerKey) {
        return this.rebuildAgain.has(compilerKey);
    }
}
function disposeInactiveEntries(entries, maxInactiveAge) {
    Object.keys(entries).forEach((entryKey) => {
        const entryData = entries[entryKey];
        const { lastActiveTime, status, dispose, bundlePath } = entryData;
        // TODO-APP: implement disposing of CHILD_ENTRY
        if (entryData.type === 1 /* EntryTypes.CHILD_ENTRY */) {
            return;
        }
        // For the root middleware and the instrumentation hook files,
        // we don't dispose them periodically as it's needed for every request.
        if ((0, utils_1.isMiddlewareFilename)(bundlePath) ||
            (0, utils_1.isInstrumentationHookFilename)(bundlePath)) {
            return;
        }
        if (dispose)
            // Skip pages already scheduled for disposing
            return;
        // This means this entry is currently building or just added
        // We don't need to dispose those entries.
        if (status !== exports.BUILT)
            return;
        // We should not build the last accessed page even we didn't get any pings
        // Sometimes, it's possible our XHR ping to wait before completing other requests.
        // In that case, we should not dispose the current viewing page
        if (lastClientAccessPages.includes(entryKey) ||
            lastServerAccessPagesForAppDir.includes(entryKey))
            return;
        if (lastActiveTime && Date.now() - lastActiveTime > maxInactiveAge) {
            entries[entryKey].dispose = true;
        }
    });
}
// Normalize both app paths and page paths
function tryToNormalizePagePath(page) {
    try {
        return (0, normalize_page_path_1.normalizePagePath)(page);
    }
    catch (err) {
        console.error(err);
        throw new utils_2.PageNotFoundError(page);
    }
}
/**
 * Attempts to find a page file path from the given pages absolute directory,
 * a page and allowed extensions. If the page can't be found it will throw an
 * error. It defaults the `/_error` page to Next.js internal error page.
 *
 * @param rootDir Absolute path to the project root.
 * @param page The page normalized (it will be denormalized).
 * @param extensions Array of page extensions.
 * @param pagesDir Absolute path to the pages folder with trailing `/pages`.
 * @param appDir Absolute path to the app folder with trailing `/app`.
 */
async function findPagePathData(rootDir, page, extensions, pagesDir, appDir, isGlobalNotFoundEnabled) {
    const normalizedPagePath = tryToNormalizePagePath(page);
    let pagePath = null;
    const isInstrumentation = (0, utils_1.isInstrumentationHookFile)(normalizedPagePath);
    if ((0, utils_1.isMiddlewareFile)(normalizedPagePath) || isInstrumentation) {
        pagePath = await (0, find_page_file_1.findPageFile)(rootDir, normalizedPagePath, extensions, false);
        if (!pagePath) {
            throw new utils_2.PageNotFoundError(normalizedPagePath);
        }
        const pageUrl = (0, ensure_leading_slash_1.ensureLeadingSlash)((0, remove_page_path_tail_1.removePagePathTail)((0, normalize_path_sep_1.normalizePathSep)(pagePath), {
            extensions,
        }));
        let bundlePath = normalizedPagePath;
        let pageKey = path_1.posix.normalize(pageUrl);
        if (isInstrumentation || (0, utils_1.isMiddlewareFile)(normalizedPagePath)) {
            bundlePath = bundlePath.replace('/src', '');
            pageKey = page.replace('/src', '');
        }
        return {
            filename: (0, path_1.join)(rootDir, pagePath),
            bundlePath: bundlePath.slice(1),
            page: pageKey,
        };
    }
    // Check appDir first falling back to pagesDir
    if (appDir) {
        if (page === constants_1.UNDERSCORE_NOT_FOUND_ROUTE_ENTRY) {
            // Load `global-not-found` when global-not-found is enabled.
            // Prefer to load it when both `global-not-found` and root `not-found` present.
            if (isGlobalNotFoundEnabled) {
                const globalNotFoundPath = await (0, find_page_file_1.findPageFile)(appDir, 'global-not-found', extensions, true);
                if (globalNotFoundPath) {
                    return {
                        filename: (0, path_1.join)(appDir, globalNotFoundPath),
                        bundlePath: `app${constants_1.UNDERSCORE_NOT_FOUND_ROUTE_ENTRY}`,
                        page: constants_1.UNDERSCORE_NOT_FOUND_ROUTE_ENTRY,
                    };
                }
            }
            else {
                // Then if global-not-found.js doesn't exist then load not-found.js
                const notFoundPath = await (0, find_page_file_1.findPageFile)(appDir, 'not-found', extensions, true);
                if (notFoundPath) {
                    return {
                        filename: (0, path_1.join)(appDir, notFoundPath),
                        bundlePath: `app${constants_1.UNDERSCORE_NOT_FOUND_ROUTE_ENTRY}`,
                        page: constants_1.UNDERSCORE_NOT_FOUND_ROUTE_ENTRY,
                    };
                }
            }
            // If they're not presented, then fallback to global-not-found
            return {
                filename: require.resolve('next/dist/client/components/builtin/global-not-found'),
                bundlePath: `app${constants_1.UNDERSCORE_NOT_FOUND_ROUTE_ENTRY}`,
                page: constants_1.UNDERSCORE_NOT_FOUND_ROUTE_ENTRY,
            };
        }
        pagePath = await (0, find_page_file_1.findPageFile)(appDir, normalizedPagePath, extensions, true);
        if (pagePath) {
            const pageUrl = (0, ensure_leading_slash_1.ensureLeadingSlash)((0, remove_page_path_tail_1.removePagePathTail)((0, normalize_path_sep_1.normalizePathSep)(pagePath), {
                keepIndex: true,
                extensions,
            }));
            return {
                filename: (0, path_1.join)(appDir, pagePath),
                bundlePath: path_1.posix.join('app', pageUrl),
                page: path_1.posix.normalize(pageUrl),
            };
        }
    }
    if (!pagePath && pagesDir) {
        pagePath = await (0, find_page_file_1.findPageFile)(pagesDir, normalizedPagePath, extensions, false);
    }
    if (pagePath !== null && pagesDir) {
        const pageUrl = (0, ensure_leading_slash_1.ensureLeadingSlash)((0, remove_page_path_tail_1.removePagePathTail)((0, normalize_path_sep_1.normalizePathSep)(pagePath), {
            extensions,
        }));
        return {
            filename: (0, path_1.join)(pagesDir, pagePath),
            bundlePath: path_1.posix.join('pages', (0, normalize_page_path_1.normalizePagePath)(pageUrl)),
            page: path_1.posix.normalize(pageUrl),
        };
    }
    if (page === '/_error') {
        return {
            filename: require.resolve('next/dist/pages/_error'),
            bundlePath: page,
            page: (0, normalize_path_sep_1.normalizePathSep)(page),
        };
    }
    else {
        throw new utils_2.PageNotFoundError(normalizedPagePath);
    }
}
function onDemandEntryHandler({ hotReloader, maxInactiveAge, multiCompiler, nextConfig, pagesBufferLength, pagesDir, rootDir, appDir, }) {
    const hasAppDir = !!appDir;
    let curInvalidator = (0, exports.getInvalidator)(multiCompiler.outputPath);
    const curEntries = (0, exports.getEntries)(multiCompiler.outputPath);
    if (!curInvalidator) {
        curInvalidator = new Invalidator(multiCompiler);
        invalidators.set(multiCompiler.outputPath, curInvalidator);
    }
    const startBuilding = (compilation) => {
        const compilationName = compilation.name;
        curInvalidator.startBuilding(compilationName);
    };
    for (const compiler of multiCompiler.compilers) {
        compiler.hooks.make.tap('NextJsOnDemandEntries', startBuilding);
    }
    function getPagePathsFromEntrypoints(type, entrypoints) {
        const pagePaths = [];
        for (const entrypoint of entrypoints.values()) {
            const page = (0, get_route_from_entrypoint_1.default)(entrypoint.name, hasAppDir);
            if (page) {
                const pageBundleType = entrypoint.name?.startsWith('app/')
                    ? page_types_1.PAGE_TYPES.APP
                    : page_types_1.PAGE_TYPES.PAGES;
                pagePaths.push(getEntryKey(type, pageBundleType, page));
            }
            else if ((0, utils_1.isMiddlewareFilename)(entrypoint.name) ||
                (0, utils_1.isInstrumentationHookFilename)(entrypoint.name)) {
                pagePaths.push(getEntryKey(type, page_types_1.PAGE_TYPES.ROOT, `/${entrypoint.name}`));
            }
        }
        return pagePaths;
    }
    for (const compiler of multiCompiler.compilers) {
        compiler.hooks.done.tap('NextJsOnDemandEntries', () => (0, exports.getInvalidator)(compiler.outputPath)?.doneBuilding([
            compiler.name,
        ]));
    }
    multiCompiler.hooks.done.tap('NextJsOnDemandEntries', (multiStats) => {
        const [clientStats, serverStats, edgeServerStats] = multiStats.stats;
        const entryNames = [
            ...getPagePathsFromEntrypoints(constants_1.COMPILER_NAMES.client, clientStats.compilation.entrypoints),
            ...getPagePathsFromEntrypoints(constants_1.COMPILER_NAMES.server, serverStats.compilation.entrypoints),
            ...(edgeServerStats
                ? getPagePathsFromEntrypoints(constants_1.COMPILER_NAMES.edgeServer, edgeServerStats.compilation.entrypoints)
                : []),
        ];
        for (const name of entryNames) {
            const entry = curEntries[name];
            if (!entry) {
                continue;
            }
            if (entry.status !== exports.BUILDING) {
                continue;
            }
            entry.status = exports.BUILT;
            doneCallbacks.emit(name);
        }
        (0, exports.getInvalidator)(multiCompiler.outputPath)?.doneBuilding([...COMPILER_KEYS]);
    });
    const pingIntervalTime = Math.max(1000, Math.min(5000, maxInactiveAge));
    setInterval(function () {
        disposeInactiveEntries(curEntries, maxInactiveAge);
    }, pingIntervalTime + 1000).unref();
    function handleAppDirPing(tree) {
        const pages = getEntrypointsFromTree(tree, true);
        for (const page of pages) {
            for (const compilerType of [
                constants_1.COMPILER_NAMES.client,
                constants_1.COMPILER_NAMES.server,
                constants_1.COMPILER_NAMES.edgeServer,
            ]) {
                const entryKey = getEntryKey(compilerType, page_types_1.PAGE_TYPES.APP, `/${page}`);
                const entryInfo = curEntries[entryKey];
                // If there's no entry, it may have been invalidated and needs to be re-built.
                if (!entryInfo) {
                    // if (page !== lastEntry) client pings, but there's no entry for page
                    continue;
                }
                // We don't need to maintain active state of anything other than BUILT entries
                if (entryInfo.status !== exports.BUILT)
                    continue;
                // If there's an entryInfo
                if (!lastServerAccessPagesForAppDir.includes(entryKey)) {
                    lastServerAccessPagesForAppDir.unshift(entryKey);
                    // Maintain the buffer max length
                    // TODO: verify that the current pageKey is not at the end of the array as multiple entrypoints can exist
                    if (lastServerAccessPagesForAppDir.length > pagesBufferLength) {
                        lastServerAccessPagesForAppDir.pop();
                    }
                }
                entryInfo.lastActiveTime = Date.now();
                entryInfo.dispose = false;
            }
        }
    }
    function handlePing(pg) {
        const page = (0, normalize_path_sep_1.normalizePathSep)(pg);
        for (const compilerType of [
            constants_1.COMPILER_NAMES.client,
            constants_1.COMPILER_NAMES.server,
            constants_1.COMPILER_NAMES.edgeServer,
        ]) {
            const entryKey = getEntryKey(compilerType, page_types_1.PAGE_TYPES.PAGES, page);
            const entryInfo = curEntries[entryKey];
            // If there's no entry, it may have been invalidated and needs to be re-built.
            if (!entryInfo) {
                // if (page !== lastEntry) client pings, but there's no entry for page
                if (compilerType === constants_1.COMPILER_NAMES.client) {
                    return;
                }
                continue;
            }
            // We don't need to maintain active state of anything other than BUILT entries
            if (entryInfo.status !== exports.BUILT)
                continue;
            // If there's an entryInfo
            if (!lastClientAccessPages.includes(entryKey)) {
                lastClientAccessPages.unshift(entryKey);
                // Maintain the buffer max length
                if (lastClientAccessPages.length > pagesBufferLength) {
                    lastClientAccessPages.pop();
                }
            }
            entryInfo.lastActiveTime = Date.now();
            entryInfo.dispose = false;
        }
        return;
    }
    async function ensurePageImpl({ page, appPaths, definition, isApp, url, }) {
        const stalledTime = 60;
        const stalledEnsureTimeout = setTimeout(() => {
            debug(`Ensuring ${page} has taken longer than ${stalledTime}s, if this continues to stall this may be a bug`);
        }, stalledTime * 1000);
        try {
            let route;
            if (definition) {
                route = definition;
            }
            else {
                route = await findPagePathData(rootDir, page, nextConfig.pageExtensions, pagesDir, appDir, !!nextConfig.experimental.globalNotFound);
            }
            const isInsideAppDir = !!appDir && route.filename.startsWith(appDir);
            if (typeof isApp === 'boolean' && isApp !== isInsideAppDir) {
                Error.stackTraceLimit = 15;
                throw new Error(`Ensure bailed, found path "${route.page}" does not match ensure type (${isApp ? 'app' : 'pages'})`);
            }
            const pageBundleType = getPageBundleType(route.bundlePath);
            const addEntry = (compilerType) => {
                const entryKey = getEntryKey(compilerType, pageBundleType, route.page);
                if (curEntries[entryKey] &&
                    // there can be an overlap in the entryKey for the instrumentation hook file and a page named the same
                    // this is a quick fix to support this scenario by overwriting the instrumentation hook entry, since we only use it one time
                    // any changes to the instrumentation hook file will require a restart of the dev server anyway
                    !(0, utils_1.isInstrumentationHookFilename)(curEntries[entryKey].bundlePath)) {
                    curEntries[entryKey].dispose = false;
                    curEntries[entryKey].lastActiveTime = Date.now();
                    if (curEntries[entryKey].status === exports.BUILT) {
                        return {
                            entryKey,
                            newEntry: false,
                            shouldInvalidate: false,
                        };
                    }
                    return {
                        entryKey,
                        newEntry: false,
                        shouldInvalidate: true,
                    };
                }
                curEntries[entryKey] = {
                    type: 0 /* EntryTypes.ENTRY */,
                    appPaths,
                    absolutePagePath: route.filename,
                    request: route.filename,
                    bundlePath: route.bundlePath,
                    dispose: false,
                    lastActiveTime: Date.now(),
                    status: exports.ADDED,
                };
                return {
                    entryKey: entryKey,
                    newEntry: true,
                    shouldInvalidate: true,
                };
            };
            const staticInfo = await (0, get_static_info_including_layouts_1.getStaticInfoIncludingLayouts)({
                page,
                pageFilePath: route.filename,
                isInsideAppDir,
                pageExtensions: nextConfig.pageExtensions,
                isDev: true,
                config: nextConfig,
                appDir,
            });
            const added = new Map();
            const isServerComponent = isInsideAppDir && staticInfo.rsc !== constants_1.RSC_MODULE_TYPES.client;
            let pageRuntime = staticInfo.runtime;
            (0, entries_1.runDependingOnPageType)({
                page: route.page,
                pageRuntime,
                pageType: pageBundleType,
                onClient: () => {
                    // Skip adding the client entry for app / Server Components.
                    if (isServerComponent || isInsideAppDir) {
                        return;
                    }
                    added.set(constants_1.COMPILER_NAMES.client, addEntry(constants_1.COMPILER_NAMES.client));
                },
                onServer: () => {
                    added.set(constants_1.COMPILER_NAMES.server, addEntry(constants_1.COMPILER_NAMES.server));
                    const edgeServerEntry = getEntryKey(constants_1.COMPILER_NAMES.edgeServer, pageBundleType, route.page);
                    if (curEntries[edgeServerEntry] &&
                        !(0, utils_1.isInstrumentationHookFile)(route.page)) {
                        // Runtime switched from edge to server
                        delete curEntries[edgeServerEntry];
                    }
                },
                onEdgeServer: () => {
                    added.set(constants_1.COMPILER_NAMES.edgeServer, addEntry(constants_1.COMPILER_NAMES.edgeServer));
                    const serverEntry = getEntryKey(constants_1.COMPILER_NAMES.server, pageBundleType, route.page);
                    if (curEntries[serverEntry] &&
                        !(0, utils_1.isInstrumentationHookFile)(route.page)) {
                        // Runtime switched from server to edge
                        delete curEntries[serverEntry];
                    }
                },
            });
            const addedValues = [...added.values()];
            const entriesThatShouldBeInvalidated = [...added.entries()].filter(([, entry]) => entry.shouldInvalidate);
            const hasNewEntry = addedValues.some((entry) => entry.newEntry);
            if (hasNewEntry) {
                const routePage = isApp ? route.page : (0, app_paths_1.normalizeAppPath)(route.page);
                // If proxy file, remove the leading slash from "/proxy" to "proxy".
                (0, output_1.reportTrigger)((0, utils_1.isMiddlewareFile)(routePage) ? routePage.slice(1) : routePage, url);
            }
            if (entriesThatShouldBeInvalidated.length > 0) {
                const invalidatePromise = Promise.all(entriesThatShouldBeInvalidated.map(([compilerKey, { entryKey }]) => {
                    return new Promise((resolve, reject) => {
                        doneCallbacks.once(entryKey, (err) => {
                            if (err) {
                                return reject(err);
                            }
                            // If the invalidation also triggers a rebuild, we need to
                            // wait for that additional build to prevent race conditions.
                            const needsRebuild = curInvalidator.willRebuild(compilerKey);
                            if (needsRebuild) {
                                doneCallbacks.once(entryKey, (rebuildErr) => {
                                    if (rebuildErr) {
                                        return reject(rebuildErr);
                                    }
                                    resolve();
                                });
                            }
                            else {
                                resolve();
                            }
                        });
                    });
                }));
                curInvalidator.invalidate([...added.keys()]);
                await invalidatePromise;
            }
        }
        finally {
            clearTimeout(stalledEnsureTimeout);
        }
    }
    // Make sure that we won't have multiple invalidations ongoing concurrently.
    const batcher = batcher_1.Batcher.create({
        // The cache key here is composed of the elements that affect the
        // compilation, namely, the page, whether it's client only, and whether
        // it's an app page. This ensures that we don't have multiple compilations
        // for the same page happening concurrently.
        //
        // We don't include the whole match because it contains match specific
        // parameters (like route params) that would just bust this cache. Any
        // details that would possibly bust the cache should be listed here.
        cacheKeyFn: (options) => JSON.stringify(options),
        // Schedule the invocation of the ensurePageImpl function on the next tick.
        schedulerFn: scheduler_1.scheduleOnNextTick,
    });
    return {
        async ensurePage({ page, appPaths = null, definition, isApp, url, }) {
            // If the route is actually an app page route, then we should have access
            // to the app route definition, and therefore, the appPaths from it.
            if (!appPaths && definition && (0, app_page_route_definition_1.isAppPageRouteDefinition)(definition)) {
                appPaths = definition.appPaths;
            }
            // Wrap the invocation of the ensurePageImpl function in the pending
            // wrapper, which will ensure that we don't have multiple compilations
            // for the same page happening concurrently.
            return batcher.batch({ page, appPaths, definition, isApp }, async () => {
                await ensurePageImpl({
                    page,
                    appPaths,
                    definition,
                    isApp,
                    url,
                });
            });
        },
        onHMR(client, getHmrServerError) {
            let bufferedHmrServerError = null;
            client.addEventListener('close', () => {
                bufferedHmrServerError = null;
            });
            client.addEventListener('message', ({ data }) => {
                try {
                    const error = getHmrServerError();
                    // New error occurred: buffered error is flushed and new error occurred
                    if (!bufferedHmrServerError && error) {
                        hotReloader.send({
                            type: hot_reloader_types_1.HMR_MESSAGE_SENT_TO_BROWSER.SERVER_ERROR,
                            errorJSON: (0, utils_2.stringifyError)(error),
                        });
                        bufferedHmrServerError = null;
                    }
                    const parsedData = JSON.parse(typeof data !== 'string' ? data.toString() : data);
                    if (parsedData.event === hot_reloader_types_1.HMR_MESSAGE_SENT_TO_SERVER.PING) {
                        if (parsedData.appDirRoute) {
                            handleAppDirPing(parsedData.tree);
                        }
                        else {
                            handlePing(parsedData.page);
                        }
                    }
                    else if (parsedData.event ===
                        hot_reloader_types_1.HMR_MESSAGE_SENT_TO_SERVER.MCP_ERROR_STATE_RESPONSE) {
                        (0, get_errors_1.handleErrorStateResponse)(parsedData.requestId, parsedData.errorState, parsedData.url);
                    }
                    else if (parsedData.event ===
                        hot_reloader_types_1.HMR_MESSAGE_SENT_TO_SERVER.MCP_PAGE_METADATA_RESPONSE) {
                        (0, get_page_metadata_1.handlePageMetadataResponse)(parsedData.requestId, parsedData.segmentTrieData, parsedData.url);
                    }
                }
                catch { }
            });
        },
    };
}
