"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const node_fs_1 = require("node:fs");
const env_1 = require("../../utils/env");
const packages_1 = require("../../utils/packages");
const process_1 = require("../../utils/process");
const project_1 = require("../../utils/project");
const setup_1 = require("./setup");
async function default_1() {
    const useWebpackBuilder = !(0, env_1.getGlobalVariable)('argv')['esbuild'];
    if (useWebpackBuilder) {
        // This test is for the `application` builder only
        return;
    }
    // Setup i18n tests and config.
    await (0, setup_1.setupI18nConfig)();
    // Update angular.json
    await (0, project_1.updateJsonFile)('angular.json', (workspaceJson) => {
        const appProject = workspaceJson.projects['test-project'];
        // tslint:disable-next-line: no-any
        const i18n = appProject.i18n;
        i18n.sourceLocale = {
            baseHref: '',
        };
        i18n.locales['fr'] = {
            translation: i18n.locales['fr'],
            baseHref: '',
        };
        i18n.locales['de'] = {
            translation: i18n.locales['de'],
            baseHref: '',
        };
    });
    // forcibly remove in case another test doesn't clean itself up
    await (0, packages_1.uninstallPackage)('@angular/ssr');
    await (0, process_1.ng)('add', '@angular/ssr', '--skip-confirmation', '--skip-install');
    await (0, project_1.useSha)();
    await (0, packages_1.installWorkspacePackages)();
    // Build each locale and verify the output.
    await (0, process_1.ng)('build', '--output-hashing=none');
    for (const { lang, translation } of setup_1.langTranslations) {
        let foundTranslation = false;
        let foundLocaleData = false;
        // The translation may be in any of the lazy-loaded generated chunks
        for (const entry of (0, node_fs_1.readdirSync)(`dist/test-project/server/${lang}/`)) {
            if (!entry.endsWith('.mjs')) {
                continue;
            }
            const contents = (0, node_fs_1.readFileSync)(`dist/test-project/server/${lang}/${entry}`, 'utf-8');
            // Check for translated content
            foundTranslation || (foundTranslation = contents.includes(translation.helloPartial));
            // Check for the locale data month name to be present
            foundLocaleData || (foundLocaleData = contents.includes(translation.date));
            if (foundTranslation && foundLocaleData) {
                break;
            }
        }
        if (!foundTranslation) {
            throw new Error(`Translation not found in 'dist/test-project/server/${lang}/'`);
        }
        if (!foundLocaleData) {
            throw new Error(`Locale data not found in 'dist/test-project/server/${lang}/'`);
        }
    }
}
