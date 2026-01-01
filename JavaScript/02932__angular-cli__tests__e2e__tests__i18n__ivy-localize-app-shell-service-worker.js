"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const env_1 = require("../../utils/env");
const fs_1 = require("../../utils/fs");
const packages_1 = require("../../utils/packages");
const process_1 = require("../../utils/process");
const project_1 = require("../../utils/project");
const version_1 = require("../../utils/version");
const snapshots = require('../../ng-snapshot/package.json');
async function default_1() {
    const isSnapshotBuild = (0, env_1.getGlobalVariable)('argv')['ng-snapshots'];
    await (0, project_1.updateJsonFile)('package.json', (packageJson) => {
        const dependencies = packageJson['dependencies'];
        dependencies['@angular/localize'] = isSnapshotBuild
            ? snapshots.dependencies['@angular/localize']
            : (0, version_1.readNgVersion)();
    });
    await (0, fs_1.appendToFile)('src/app/app.html', '<router-outlet></router-outlet>');
    // Add app-shell and service-worker
    await (0, process_1.silentNg)('generate', 'app-shell');
    await (0, process_1.silentNg)('generate', 'service-worker');
    if (isSnapshotBuild) {
        await (0, project_1.updateJsonFile)('package.json', (packageJson) => {
            const dependencies = packageJson['dependencies'];
            dependencies['@angular/platform-server'] = snapshots.dependencies['@angular/platform-server'];
            dependencies['@angular/service-worker'] = snapshots.dependencies['@angular/service-worker'];
            dependencies['@angular/router'] = snapshots.dependencies['@angular/router'];
        });
    }
    await (0, packages_1.installWorkspacePackages)();
    // Set configurations for each locale.
    const langTranslations = [
        { lang: 'en-US', translation: 'Hello i18n!' },
        { lang: 'fr', translation: 'Bonjour i18n!' },
    ];
    await (0, project_1.updateJsonFile)('angular.json', (workspaceJson) => {
        const appProject = workspaceJson.projects['test-project'];
        const appArchitect = appProject.architect;
        const buildOptions = appArchitect['build'].options;
        // Enable localization for all locales
        buildOptions.localize = true;
        // Add locale definitions to the project
        const i18n = (appProject.i18n = { locales: {} });
        for (const { lang } of langTranslations) {
            if (lang == 'en-US') {
                i18n.sourceLocale = lang;
            }
            else {
                i18n.locales[lang] = `src/locale/messages.${lang}.xlf`;
            }
        }
    });
    await (0, fs_1.createDir)('src/locale');
    for (const { lang } of langTranslations) {
        // dummy translation file.
        await (0, fs_1.writeFile)(`src/locale/messages.${lang}.xlf`, `
        <?xml version='1.0' encoding='utf-8'?>
        <xliff xmlns="urn:oasis:names:tc:xliff:document:1.2" version="1.2">
        </xliff>
      `);
    }
    // Build each locale and verify the SW output.
    await (0, process_1.ng)('build', '--output-hashing=none');
    for (const { lang } of langTranslations) {
        await Promise.all([
            (0, fs_1.expectFileToMatch)(`dist/test-project/browser/${lang}/ngsw.json`, `/${lang}/main.js`),
            (0, fs_1.expectFileToMatch)(`dist/test-project/browser/${lang}/ngsw.json`, `/${lang}/index.html`),
        ]);
    }
}
