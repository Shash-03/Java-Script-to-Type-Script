"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findPageFile = findPageFile;
exports.createValidFileMatcher = createValidFileMatcher;
const file_exists_1 = require("../../lib/file-exists");
const get_page_paths_1 = require("../../shared/lib/page-path/get-page-paths");
const non_nullable_1 = require("../../lib/non-nullable");
const path_1 = require("path");
const fs_1 = require("fs");
const log_1 = require("../../build/output/log");
const picocolors_1 = require("../../lib/picocolors");
const is_metadata_route_1 = require("../../lib/metadata/is-metadata-route");
async function isTrueCasePagePath(pagePath, pagesDir) {
    const pageSegments = (0, path_1.normalize)(pagePath).split(path_1.sep).filter(Boolean);
    const segmentExistsPromises = pageSegments.map(async (segment, i) => {
        const segmentParentDir = (0, path_1.join)(pagesDir, ...pageSegments.slice(0, i));
        const parentDirEntries = await fs_1.promises.readdir(segmentParentDir);
        return parentDirEntries.includes(segment);
    });
    return (await Promise.all(segmentExistsPromises)).every(Boolean);
}
/**
 * Finds a page file with the given parameters. If the page is duplicated with
 * multiple extensions it will throw, otherwise it will return the *relative*
 * path to the page file or null if it is not found.
 *
 * @param pagesDir Absolute path to the pages folder with trailing `/pages`.
 * @param normalizedPagePath The page normalized (it will be denormalized).
 * @param pageExtensions Array of page extensions.
 */
async function findPageFile(pagesDir, normalizedPagePath, pageExtensions, isAppDir) {
    const pagePaths = (0, get_page_paths_1.getPagePaths)(normalizedPagePath, pageExtensions, isAppDir);
    const [existingPath, ...others] = (await Promise.all(pagePaths.map(async (path) => {
        const filePath = (0, path_1.join)(pagesDir, path);
        try {
            return (await (0, file_exists_1.fileExists)(filePath)) ? path : null;
        }
        catch (err) {
            if (!err?.code?.includes('ENOTDIR'))
                throw err;
        }
        return null;
    }))).filter(non_nullable_1.nonNullable);
    if (!existingPath) {
        return null;
    }
    if (!(await isTrueCasePagePath(existingPath, pagesDir))) {
        return null;
    }
    if (others.length > 0) {
        (0, log_1.warn)(`Duplicate page detected. ${(0, picocolors_1.cyan)((0, path_1.join)('pages', existingPath))} and ${(0, picocolors_1.cyan)((0, path_1.join)('pages', others[0]))} both resolve to ${(0, picocolors_1.cyan)(normalizedPagePath)}.`);
    }
    return existingPath;
}
/**
 *
 * createValidFileMatcher receives configured page extensions and return helpers to determine:
 * `isLayoutsLeafPage`: if a file is a valid page file or routes file under app directory
 * `isTrackedFiles`: if it's a tracked file for webpack watcher
 *
 */
function createValidFileMatcher(pageExtensions, appDirPath) {
    const getExtensionRegexString = (extensions) => `(?:${extensions.join('|')})`;
    const validExtensionFileRegex = new RegExp('\\.' + getExtensionRegexString(pageExtensions) + '$');
    const leafOnlyPageFileRegex = new RegExp(`(^(page|route)|[\\\\/](page|route))\\.${getExtensionRegexString(pageExtensions)}$`);
    const leafOnlyRouteFileRegex = new RegExp(`(^route|[\\\\/]route)\\.${getExtensionRegexString(pageExtensions)}$`);
    const leafOnlyLayoutFileRegex = new RegExp(`(^(layout)|[\\\\/](layout))\\.${getExtensionRegexString(pageExtensions)}$`);
    const rootNotFoundFileRegex = new RegExp(`^not-found\\.${getExtensionRegexString(pageExtensions)}$`);
    const leafOnlyDefaultFileRegex = new RegExp(`(^(default)|[\\\\/](default))\\.${getExtensionRegexString(pageExtensions)}$`);
    /** TODO-METADATA: support other metadata routes
     *  regex for:
     *
     * /robots.txt|<ext>
     * /sitemap.xml|<ext>
     * /favicon.ico
     * /manifest.json|<ext>
     * <route>/icon.png|jpg|<ext>
     * <route>/apple-touch-icon.png|jpg|<ext>
     *
     */
    /**
     * Match the file if it's a metadata route file, static: if the file is a static metadata file.
     * It needs to be a file which doesn't match the custom metadata routes e.g. `app/robots.txt/route.js`
     */
    function isMetadataFile(filePath) {
        const appDirRelativePath = appDirPath
            ? filePath.replace(appDirPath, '')
            : filePath;
        return (0, is_metadata_route_1.isMetadataRouteFile)(appDirRelativePath, pageExtensions, true);
    }
    // Determine if the file is leaf node page file or route file under layouts,
    // 'page.<extension>' | 'route.<extension>'
    function isAppRouterPage(filePath) {
        return leafOnlyPageFileRegex.test(filePath) || isMetadataFile(filePath);
    }
    // Determine if the file is leaf node route file under app directory
    function isAppRouterRoute(filePath) {
        return leafOnlyRouteFileRegex.test(filePath);
    }
    function isAppLayoutPage(filePath) {
        return leafOnlyLayoutFileRegex.test(filePath);
    }
    function isAppDefaultPage(filePath) {
        return leafOnlyDefaultFileRegex.test(filePath);
    }
    function isPageFile(filePath) {
        return validExtensionFileRegex.test(filePath) || isMetadataFile(filePath);
    }
    function isRootNotFound(filePath) {
        if (!appDirPath) {
            return false;
        }
        if (!filePath.startsWith(appDirPath + path_1.sep)) {
            return false;
        }
        const rest = filePath.slice(appDirPath.length + 1);
        return rootNotFoundFileRegex.test(rest);
    }
    return {
        isPageFile,
        isAppRouterPage,
        isAppRouterRoute,
        isAppLayoutPage,
        isAppDefaultPage,
        isMetadataFile,
        isRootNotFound,
    };
}
