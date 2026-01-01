"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRootPagesLocalized = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const { green } = require("chalk");
const recursiveReadDirSync_1 = require("../../utils/recursiveReadDirSync");
const languageFilter_1 = require("./languageFilter");
const pathsOnSiteTracker_1 = require("../pathsOnSiteTracker");
/**
 * Basically you can have a set of files in src/templates/pages
 * and we'll make a language prefixed version of it when there are languages
 * in the copy dir.
 */
const createRootPagesLocalized = async (graphql, createPage) => {
    console.log(`${green("success")} Creating Internationalized Pages`);
    // prettier-ignore
    const rootPagesDir = path_1.default.join(__dirname, "..", "..", "..", "src", "templates", "pages");
    const languageRootDir = path_1.default.join(__dirname, "..", "..", "..", "src", "copy");
    const langs = fs_1.default
        .readdirSync(languageRootDir)
        .filter(f => !(f.endsWith(".ts") ||
        f.endsWith(".ts") ||
        f.endsWith(".md") ||
        f.startsWith(".")));
    const files = (0, recursiveReadDirSync_1.recursiveReadDirSync)(rootPagesDir)
        .filter(f => !f.startsWith(".")) // only useful files
        .filter(f => !f.includes("dev") && !f.includes("css")); // skip these
    files.forEach(f => {
        const fullpath = path_1.default
            .join(__dirname, "..", "..", "..", "..", f)
            .replace("..//", "../");
        let originalSitePath = path_1.default
            .relative(rootPagesDir, fullpath)
            .replace(/.tsx$/g, "");
        // Remove the index files
        if (originalSitePath.endsWith("index")) {
            // prettier-ignore
            originalSitePath = originalSitePath.substring(0, originalSitePath.length - 5);
        }
        // If they have .en then just drop that completely
        if (originalSitePath.endsWith(".en")) {
            // prettier-ignore
            originalSitePath = originalSitePath.substring(0, originalSitePath.length - 3);
        }
        // Always use /s for the path, because the join above in windows would be \
        originalSitePath = originalSitePath.split("\\").join("/");
        langs.forEach(lang => {
            if (!languageFilter_1.isMultiLingual && lang !== "en")
                return;
            const prefix = lang === "en" ? "/" : `/${lang}/`;
            const sitePath = `${prefix}${originalSitePath}`;
            const pageOpts = {
                path: sitePath,
                component: fullpath,
                context: {
                    lang: lang === "" ? "en" : lang,
                },
            };
            (0, pathsOnSiteTracker_1.addPathToSite)(sitePath);
            createPage(pageOpts);
        });
    });
};
exports.createRootPagesLocalized = createRootPagesLocalized;
