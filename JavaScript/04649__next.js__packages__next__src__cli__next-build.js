#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.nextBuild = void 0;
require("../server/lib/cpu-profile");
const fs_1 = require("fs");
const picocolors_1 = require("../lib/picocolors");
const build_1 = __importDefault(require("../build"));
const log_1 = require("../build/output/log");
const utils_1 = require("../server/lib/utils");
const is_error_1 = __importDefault(require("../lib/is-error"));
const get_project_dir_1 = require("../lib/get-project-dir");
const startup_1 = require("../lib/memory/startup");
const shutdown_1 = require("../lib/memory/shutdown");
const bundler_1 = require("../lib/bundler");
const resolve_build_paths_1 = require("../lib/resolve-build-paths");
const nextBuild = async (options, directory) => {
    process.on('SIGTERM', () => process.exit(143));
    process.on('SIGINT', () => process.exit(130));
    const { experimentalAnalyze, debug, debugPrerender, experimentalDebugMemoryUsage, profile, mangling, experimentalAppOnly, experimentalBuildMode, experimentalUploadTrace, debugBuildPaths, } = options;
    let traceUploadUrl;
    if (experimentalUploadTrace && !process.env.NEXT_TRACE_UPLOAD_DISABLED) {
        traceUploadUrl = experimentalUploadTrace;
    }
    const bundler = (0, bundler_1.parseBundlerArgs)(options);
    if (experimentalAnalyze && bundler !== bundler_1.Bundler.Turbopack) {
        (0, utils_1.printAndExit)('--experimental-analyze is only compatible with the Turbopack bundler.');
    }
    if (!mangling) {
        (0, log_1.warn)(`Mangling is disabled. ${(0, picocolors_1.italic)('Note: This may affect performance and should only be used for debugging purposes.')}`);
    }
    if (profile) {
        (0, log_1.warn)(`Profiling is enabled. ${(0, picocolors_1.italic)('Note: This may affect performance.')}`);
    }
    if (debugPrerender) {
        (0, log_1.warn)(`Prerendering is running in debug mode. ${(0, picocolors_1.italic)('Note: This may affect performance and should not be used for production.')}`);
    }
    if (experimentalDebugMemoryUsage) {
        process.env.EXPERIMENTAL_DEBUG_MEMORY_USAGE = '1';
        (0, startup_1.enableMemoryDebuggingMode)();
    }
    const dir = (0, get_project_dir_1.getProjectDir)(directory);
    if (!(0, fs_1.existsSync)(dir)) {
        (0, utils_1.printAndExit)(`> No such directory exists as the project root: ${dir}`);
    }
    // Resolve selective build paths
    let resolvedAppPaths;
    let resolvedPagePaths;
    if (debugBuildPaths) {
        try {
            const patterns = (0, resolve_build_paths_1.parseBuildPathsInput)(debugBuildPaths);
            if (patterns.length > 0) {
                const resolved = await (0, resolve_build_paths_1.resolveBuildPaths)(patterns, dir);
                // Pass empty arrays to indicate "build nothing" vs undefined for "build everything"
                resolvedAppPaths = resolved.appPaths;
                resolvedPagePaths = resolved.pagePaths;
            }
        }
        catch (err) {
            (0, utils_1.printAndExit)(`Failed to resolve build paths: ${(0, is_error_1.default)(err) ? err.message : String(err)}`);
        }
    }
    return (0, build_1.default)(dir, experimentalAnalyze, profile, debug || Boolean(process.env.NEXT_DEBUG_BUILD), debugPrerender, !mangling, experimentalAppOnly, bundler, experimentalBuildMode, traceUploadUrl, resolvedAppPaths, resolvedPagePaths)
        .catch((err) => {
        if (experimentalDebugMemoryUsage) {
            (0, shutdown_1.disableMemoryDebuggingMode)();
        }
        console.error('');
        if ((0, is_error_1.default)(err) &&
            (err.code === 'INVALID_RESOLVE_ALIAS' ||
                err.code === 'WEBPACK_ERRORS' ||
                err.code === 'BUILD_OPTIMIZATION_FAILED' ||
                err.code === 'NEXT_EXPORT_ERROR' ||
                err.code === 'NEXT_STATIC_GEN_BAILOUT' ||
                err.code === 'EDGE_RUNTIME_UNSUPPORTED_API')) {
            (0, utils_1.printAndExit)(`> ${err.message}`);
        }
        else {
            console.error('> Build error occurred');
            (0, utils_1.printAndExit)(err);
        }
    })
        .finally(() => {
        if (experimentalDebugMemoryUsage) {
            (0, shutdown_1.disableMemoryDebuggingMode)();
        }
    });
};
exports.nextBuild = nextBuild;
