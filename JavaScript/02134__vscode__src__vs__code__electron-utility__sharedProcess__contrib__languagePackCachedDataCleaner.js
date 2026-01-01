"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.LanguagePackCachedDataCleaner = void 0;
const fs_1 = require("fs");
const async_js_1 = require("../../../../base/common/async.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const path_js_1 = require("../../../../base/common/path.js");
const pfs_js_1 = require("../../../../base/node/pfs.js");
class LanguagePackCachedDataCleaner extends lifecycle_js_1.Disposable {
    constructor(environmentService, logService, productService) {
        super();
        this.environmentService = environmentService;
        this.logService = logService;
        this.dataMaxAge = productService.quality !== 'stable'
            ? 1000 * 60 * 60 * 24 * 7 // roughly 1 week (insiders)
            : 1000 * 60 * 60 * 24 * 30 * 3; // roughly 3 months (stable)
        // We have no Language pack support for dev version (run from source)
        // So only cleanup when we have a build version.
        if (this.environmentService.isBuilt) {
            const scheduler = this._register(new async_js_1.RunOnceScheduler(() => {
                this.cleanUpLanguagePackCache();
            }, 40 * 1000 /* after 40s */));
            scheduler.schedule();
        }
    }
    async cleanUpLanguagePackCache() {
        this.logService.trace('[language pack cache cleanup]: Starting to clean up unused language packs.');
        try {
            const installed = Object.create(null);
            const metaData = JSON.parse(await fs_1.promises.readFile((0, path_js_1.join)(this.environmentService.userDataPath, 'languagepacks.json'), 'utf8'));
            for (const locale of Object.keys(metaData)) {
                const entry = metaData[locale];
                installed[`${entry.hash}.${locale}`] = true;
            }
            // Cleanup entries for language packs that aren't installed anymore
            const cacheDir = (0, path_js_1.join)(this.environmentService.userDataPath, 'clp');
            const cacheDirExists = await pfs_js_1.Promises.exists(cacheDir);
            if (!cacheDirExists) {
                return;
            }
            const entries = await pfs_js_1.Promises.readdir(cacheDir);
            for (const entry of entries) {
                if (installed[entry]) {
                    this.logService.trace(`[language pack cache cleanup]: Skipping folder ${entry}. Language pack still in use.`);
                    continue;
                }
                this.logService.trace(`[language pack cache cleanup]: Removing unused language pack: ${entry}`);
                await pfs_js_1.Promises.rm((0, path_js_1.join)(cacheDir, entry));
            }
            const now = Date.now();
            for (const packEntry of Object.keys(installed)) {
                const folder = (0, path_js_1.join)(cacheDir, packEntry);
                const entries = await pfs_js_1.Promises.readdir(folder);
                for (const entry of entries) {
                    if (entry === 'tcf.json') {
                        continue;
                    }
                    const candidate = (0, path_js_1.join)(folder, entry);
                    const stat = await fs_1.promises.stat(candidate);
                    if (stat.isDirectory() && (now - stat.mtime.getTime()) > this.dataMaxAge) {
                        this.logService.trace(`[language pack cache cleanup]: Removing language pack cache folder: ${(0, path_js_1.join)(packEntry, entry)}`);
                        await pfs_js_1.Promises.rm(candidate);
                    }
                }
            }
        }
        catch (error) {
            (0, errors_js_1.onUnexpectedError)(error);
        }
    }
}
exports.LanguagePackCachedDataCleaner = LanguagePackCachedDataCleaner;
