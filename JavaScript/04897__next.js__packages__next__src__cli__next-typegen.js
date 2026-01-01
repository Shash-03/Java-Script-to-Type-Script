#!/usr/bin/env node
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
exports.nextTypegen = void 0;
const fs_1 = require("fs");
const path_1 = __importStar(require("path"));
const promises_1 = require("fs/promises");
const config_1 = __importDefault(require("../server/config"));
const utils_1 = require("../server/lib/utils");
const constants_1 = require("../shared/lib/constants");
const get_project_dir_1 = require("../lib/get-project-dir");
const find_pages_dir_1 = require("../lib/find-pages-dir");
const verify_typescript_setup_1 = require("../lib/verify-typescript-setup");
const entries_1 = require("../build/entries");
const page_types_1 = require("../lib/page-types");
const route_types_utils_1 = require("../server/lib/router-utils/route-types-utils");
const cache_life_type_utils_1 = require("../server/lib/router-utils/cache-life-type-utils");
const find_page_file_1 = require("../server/lib/find-page-file");
const install_bindings_1 = require("../build/swc/install-bindings");
const nextTypegen = async (_options, directory) => {
    const baseDir = (0, get_project_dir_1.getProjectDir)(directory);
    // Check if the provided directory exists
    if (!(0, fs_1.existsSync)(baseDir)) {
        (0, utils_1.printAndExit)(`> No such directory exists as the project root: ${baseDir}`);
    }
    const nextConfig = await (0, config_1.default)(constants_1.PHASE_PRODUCTION_BUILD, baseDir);
    await (0, install_bindings_1.installBindings)(nextConfig.experimental?.useWasmBinary);
    const distDir = (0, path_1.join)(baseDir, nextConfig.distDir);
    const { pagesDir, appDir } = (0, find_pages_dir_1.findPagesDir)(baseDir);
    await (0, verify_typescript_setup_1.verifyTypeScriptSetup)({
        dir: baseDir,
        distDir: nextConfig.distDir,
        typeCheckPreflight: false,
        tsconfigPath: nextConfig.typescript.tsconfigPath,
        disableStaticImages: nextConfig.images.disableStaticImages,
        hasAppDir: !!appDir,
        hasPagesDir: !!pagesDir,
        isolatedDevBuild: nextConfig.experimental.isolatedDevBuild,
        appDir: appDir || undefined,
        pagesDir: pagesDir || undefined,
    });
    console.log('Generating route types...');
    const routeTypesFilePath = (0, path_1.join)(distDir, 'types', 'routes.d.ts');
    const validatorFilePath = (0, path_1.join)(distDir, 'types', 'validator.ts');
    await (0, promises_1.mkdir)((0, path_1.join)(distDir, 'types'), { recursive: true });
    let pageRoutes = [];
    let appRoutes = [];
    let appRouteHandlers = [];
    let layoutRoutes = [];
    let slots = [];
    let pageApiRoutes = [];
    let mappedPages = {};
    let mappedAppPages = {};
    let mappedAppLayouts = {};
    // Helper function to reduce createPagesMapping duplication
    const createMapping = (pagePaths, pagesType) => (0, entries_1.createPagesMapping)({
        pagePaths,
        isDev: false,
        pagesType,
        pageExtensions: nextConfig.pageExtensions,
        pagesDir,
        appDir,
        appDirOnly: !!appDir && !pagesDir,
    });
    const validFileMatcher = (0, find_page_file_1.createValidFileMatcher)(nextConfig.pageExtensions, appDir);
    const isSrcDir = path_1.default
        .relative(baseDir, pagesDir || appDir || '')
        .startsWith('src');
    // Build pages routes
    if (pagesDir) {
        const pagePaths = await (0, entries_1.collectPagesFiles)(pagesDir, validFileMatcher);
        mappedPages = await createMapping(pagePaths, page_types_1.PAGE_TYPES.PAGES);
        // Process pages routes
        const processedPages = (0, entries_1.processPageRoutes)(mappedPages, baseDir, isSrcDir);
        pageRoutes = processedPages.pageRoutes;
        pageApiRoutes = processedPages.pageApiRoutes;
    }
    // Build app routes
    if (appDir) {
        // Collect app pages, layouts, and default files in a single directory traversal
        const { appPaths, layoutPaths, defaultPaths } = await (0, entries_1.collectAppFiles)(appDir, validFileMatcher);
        mappedAppPages = await createMapping(appPaths, page_types_1.PAGE_TYPES.APP);
        mappedAppLayouts = await createMapping(layoutPaths, page_types_1.PAGE_TYPES.APP);
        const mappedDefaultFiles = await createMapping(defaultPaths, page_types_1.PAGE_TYPES.APP);
        // Process app routes and extract slots from both pages and default files
        const slotsFromPages = (0, entries_1.extractSlotsFromAppRoutes)(mappedAppPages);
        const slotsFromDefaults = (0, entries_1.extractSlotsFromDefaultFiles)(mappedDefaultFiles);
        // Combine slots and deduplicate using Set
        slots = (0, entries_1.combineSlots)(slotsFromPages, slotsFromDefaults);
        const result = (0, entries_1.processAppRoutes)(mappedAppPages, validFileMatcher, baseDir, isSrcDir);
        appRoutes = result.appRoutes;
        appRouteHandlers = result.appRouteHandlers;
        // Process layout routes
        layoutRoutes = (0, entries_1.processLayoutRoutes)(mappedAppLayouts, baseDir, isSrcDir);
    }
    const routeTypesManifest = await (0, route_types_utils_1.createRouteTypesManifest)({
        dir: baseDir,
        pageRoutes,
        appRoutes,
        appRouteHandlers,
        pageApiRoutes,
        layoutRoutes,
        slots,
        redirects: nextConfig.redirects,
        rewrites: nextConfig.rewrites,
        validatorFilePath,
    });
    await (0, route_types_utils_1.writeRouteTypesManifest)(routeTypesManifest, routeTypesFilePath, nextConfig);
    await (0, route_types_utils_1.writeValidatorFile)(routeTypesManifest, validatorFilePath, Boolean(nextConfig.experimental.strictRouteTypes));
    // Generate cache-life types if cacheLife config exists
    const cacheLifeFilePath = (0, path_1.join)(distDir, 'types', 'cache-life.d.ts');
    (0, cache_life_type_utils_1.writeCacheLifeTypes)(nextConfig.cacheLife, cacheLifeFilePath);
    console.log('✓ Types generated successfully');
};
exports.nextTypegen = nextTypegen;
