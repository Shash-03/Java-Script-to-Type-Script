"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.baseHrefs = exports.sourceLocale = exports.langTranslations = exports.baseDir = void 0;
exports.browserCheck = browserCheck;
exports.externalServer = externalServer;
exports.setupI18nConfig = setupI18nConfig;
const express_1 = __importDefault(require("express"));
const node_path_1 = require("node:path");
const env_1 = require("../../utils/env");
const fs_1 = require("../../utils/fs");
const packages_1 = require("../../utils/packages");
const project_1 = require("../../utils/project");
const version_1 = require("../../utils/version");
// Configurations for each locale.
const translationFile = 'src/locale/messages.xlf';
exports.baseDir = 'dist/test-project/browser';
exports.langTranslations = [
    {
        lang: 'en-US',
        outputPath: `${exports.baseDir}/en-US`,
        translation: {
            helloPartial: 'Hello',
            hello: 'Hello i18n!',
            plural: 'Updated 3 minutes ago',
            date: 'January',
        },
    },
    {
        lang: 'fr',
        outputPath: `${exports.baseDir}/fr`,
        translation: {
            helloPartial: 'Bonjour',
            hello: 'Bonjour i18n!',
            plural: 'Mis à jour il y a 3 minutes',
            date: 'janvier',
        },
        translationReplacements: [
            ['Hello', 'Bonjour'],
            ['Updated', 'Mis à jour'],
            ['just now', 'juste maintenant'],
            ['one minute ago', 'il y a une minute'],
            [/other {/g, 'other {il y a '],
            ['minutes ago', 'minutes'],
        ],
    },
    {
        lang: 'de',
        outputPath: `${exports.baseDir}/de`,
        translation: {
            helloPartial: 'Hallo',
            hello: 'Hallo i18n!',
            plural: 'Aktualisiert vor 3 Minuten',
            date: 'Januar',
        },
        translationReplacements: [
            ['Hello', 'Hallo'],
            ['Updated', 'Aktualisiert'],
            ['just now', 'gerade jetzt'],
            ['one minute ago', 'vor einer Minute'],
            [/other {/g, 'other {vor '],
            ['minutes ago', 'Minuten'],
        ],
    },
];
exports.sourceLocale = exports.langTranslations[0].lang;
async function browserCheck(page, lang) {
    const translation = exports.langTranslations.find((t) => t.lang === lang)?.translation;
    if (!translation) {
        throw new Error(`Could not find translation for language '${lang}'`);
    }
    const getParagraph = async (id) => page.$eval(`p#${id}`, (el) => el.textContent?.trim());
    const hello = await getParagraph('hello');
    if (hello !== translation.hello) {
        throw new Error(`Expected 'hello' to be '${translation.hello}', but got '${hello}'.`);
    }
    const locale = await getParagraph('locale');
    if (locale !== lang) {
        throw new Error(`Expected 'locale' to be '${lang}', but got '${locale}'.`);
    }
    const date = await getParagraph('date');
    if (date !== translation.date) {
        throw new Error(`Expected 'date' to be '${translation.date}', but got '${date}'.`);
    }
    const plural = await getParagraph('plural');
    if (plural !== translation.plural) {
        throw new Error(`Expected 'plural' to be '${translation.plural}', but got '${plural}'.`);
    }
}
/**
 * Create an `express` `http.Server` listening on a random port.
 *
 * Call .close() on the server return value to close the server.
 */
async function externalServer(outputPath, baseUrl = '/') {
    const app = (0, express_1.default)();
    app.use(baseUrl, express_1.default.static((0, node_path_1.resolve)(outputPath)));
    return new Promise((resolve) => {
        const server = app.listen(0, 'localhost', () => {
            const { port } = server.address();
            resolve({
                server,
                port,
                url: `http://localhost:${port}${baseUrl}`,
            });
        });
    });
}
exports.baseHrefs = {
    'en-US': '/en/',
    fr: '/fr-FR/',
    de: '',
};
async function setupI18nConfig() {
    // Add component with i18n content, both translations and localeData (plural, dates).
    await (0, fs_1.writeFile)('src/app/app.ts', `
    import { Component, Inject, LOCALE_ID } from '@angular/core';
    import { DatePipe } from '@angular/common';
    import { RouterOutlet } from '@angular/router';

    @Component({
      selector: 'app-root',
      imports: [DatePipe, RouterOutlet],
      templateUrl: './app.html'
    })
    export class App {
      constructor(@Inject(LOCALE_ID) public locale: string) { }
      title = 'i18n';
      jan = new Date(2000, 0, 1);
      minutes = 3;
    }
  `);
    await (0, fs_1.writeFile)(`src/app/app.html`, `
    <p id="hello" i18n="An introduction header for this sample">Hello {{ title }}! </p>
    <p id="locale">{{ locale }}</p>
    <p id="date">{{ jan | date : 'LLLL' }}</p>
    <p id="plural" i18n>Updated {minutes, plural, =0 {just now} =1 {one minute ago} other {{{minutes}} minutes ago}}</p>
    <router-outlet></router-outlet>
  `);
    await (0, fs_1.createDir)((0, node_path_1.dirname)(translationFile));
    await (0, fs_1.writeFile)(translationFile, `
    <?xml version="1.0" encoding="UTF-8" ?>
    <xliff version="1.2" xmlns="urn:oasis:names:tc:xliff:document:1.2">
      <file source-language="en-US" datatype="plaintext" original="ng2.template">
        <body>
          <trans-unit id="4286451273117902052" datatype="html">
            <source>Hello <x id="INTERPOLATION" equiv-text="{{ title }}"/>! </source>
            <context-group purpose="location">
              <context context-type="sourcefile">src/app/app.html</context>
              <context context-type="linenumber">2,3</context>
            </context-group>
            <note priority="1" from="description">An introduction header for this sample</note>
          </trans-unit>
          <trans-unit id="4606963464835766483" datatype="html">
            <source>Updated <x id="ICU" equiv-text="{minutes, plural, =0 {just now} =1 {one minute ago} other {{{minutes}} minutes ago}}" xid="1887283401472369100"/></source>
            <context-group purpose="location">
              <context context-type="sourcefile">src/app/app.html</context>
              <context context-type="linenumber">5,6</context>
            </context-group>
          </trans-unit>
          <trans-unit id="2002272803511843863" datatype="html">
            <source>{VAR_PLURAL, plural, =0 {just now} =1 {one minute ago} other {<x id="INTERPOLATION"/> minutes ago}}</source>
            <context-group purpose="location">
              <context context-type="sourcefile">src/app/app.html</context>
              <context context-type="linenumber">5,6</context>
            </context-group>
          </trans-unit>
        </body>
      </file>
    </xliff>`);
    // Add a dynamic import to ensure syntax is supported
    // ng serve support: https://github.com/angular/angular-cli/issues/16248
    await (0, fs_1.writeFile)('src/app/dynamic.ts', `export const abc = 5;`);
    await (0, fs_1.appendToFile)('src/app/app.ts', `
    (async () => { await import('./dynamic'); })();
  `);
    // Update angular.json to build, serve, and test each locale.
    await (0, project_1.updateJsonFile)('angular.json', (workspaceJson) => {
        const appProject = workspaceJson.projects['test-project'];
        const appArchitect = workspaceJson.projects['test-project'].architect;
        const buildConfigs = appArchitect['build'].configurations;
        const serveConfigs = appArchitect['serve'].configurations;
        appArchitect['build'].defaultConfiguration = undefined;
        // Always error on missing translations.
        appArchitect['build'].options.optimization = true;
        appArchitect['build'].options.aot = true;
        appArchitect['build'].options.i18nMissingTranslation = 'error';
        appArchitect['build'].options.sourceMap = true;
        appArchitect['build'].options.outputHashing = 'none';
        const useWebpackBuilder = !(0, env_1.getGlobalVariable)('argv')['esbuild'];
        if (useWebpackBuilder) {
            appArchitect['build'].options.buildOptimizer = true;
            appArchitect['build'].options.vendorChunk = true;
        }
        // Enable localization for all locales
        appArchitect['build'].options.localize = true;
        // Add i18n config items (app, build, serve, e2e).
        // tslint:disable-next-line: no-any
        const i18n = (appProject.i18n = { locales: {} });
        for (const { lang } of exports.langTranslations) {
            if (lang === exports.sourceLocale) {
                i18n.sourceLocale = lang;
            }
            else {
                i18n.locales[lang] = `src/locale/messages.${lang}.xlf`;
            }
            buildConfigs[lang] = { localize: [lang] };
            serveConfigs[lang] = { buildTarget: `test-project:build:${lang}` };
        }
    });
    // Install the localize package if using ivy
    let localizeVersion = '@angular/localize@' + (0, version_1.readNgVersion)();
    if ((0, env_1.getGlobalVariable)('argv')['ng-snapshots']) {
        localizeVersion = require('../../ng-snapshot/package.json').dependencies['@angular/localize'];
    }
    await (0, packages_1.installPackage)(localizeVersion);
    // Make translations for each language.
    for (const { lang, translationReplacements } of exports.langTranslations) {
        if (lang != exports.sourceLocale) {
            await (0, fs_1.copyFile)(translationFile, `src/locale/messages.${lang}.xlf`);
            for (const replacements of translationReplacements) {
                await (0, fs_1.replaceInFile)(`src/locale/messages.${lang}.xlf`, new RegExp(replacements[0], 'g'), replacements[1]);
            }
            for (const replacement of [[/source/g, 'target']]) {
                await (0, fs_1.replaceInFile)(`src/locale/messages.${lang}.xlf`, new RegExp(replacement[0], 'g'), replacement[1]);
            }
        }
    }
}
