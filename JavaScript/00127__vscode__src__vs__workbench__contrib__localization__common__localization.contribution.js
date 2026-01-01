"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseLocalizationWorkbenchContribution = void 0;
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../nls.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const localizationsActions_js_1 = require("./localizationsActions.js");
const extensionFeatures_js_1 = require("../../../services/extensionManagement/common/extensionFeatures.js");
const extensionsRegistry_js_1 = require("../../../services/extensions/common/extensionsRegistry.js");
class BaseLocalizationWorkbenchContribution extends lifecycle_js_1.Disposable {
    constructor() {
        super();
        // Register action to configure locale and related settings
        (0, actions_js_1.registerAction2)(localizationsActions_js_1.ConfigureDisplayLanguageAction);
        (0, actions_js_1.registerAction2)(localizationsActions_js_1.ClearDisplayLanguageAction);
        extensionsRegistry_js_1.ExtensionsRegistry.registerExtensionPoint({
            extensionPoint: 'localizations',
            defaultExtensionKind: ['ui', 'workspace'],
            jsonSchema: {
                description: (0, nls_js_1.localize)('vscode.extension.contributes.localizations', "Contributes localizations to the editor"),
                type: 'array',
                default: [],
                items: {
                    type: 'object',
                    required: ['languageId', 'translations'],
                    defaultSnippets: [{ body: { languageId: '', languageName: '', localizedLanguageName: '', translations: [{ id: 'vscode', path: '' }] } }],
                    properties: {
                        languageId: {
                            description: (0, nls_js_1.localize)('vscode.extension.contributes.localizations.languageId', 'Id of the language into which the display strings are translated.'),
                            type: 'string'
                        },
                        languageName: {
                            description: (0, nls_js_1.localize)('vscode.extension.contributes.localizations.languageName', 'Name of the language in English.'),
                            type: 'string'
                        },
                        localizedLanguageName: {
                            description: (0, nls_js_1.localize)('vscode.extension.contributes.localizations.languageNameLocalized', 'Name of the language in contributed language.'),
                            type: 'string'
                        },
                        translations: {
                            description: (0, nls_js_1.localize)('vscode.extension.contributes.localizations.translations', 'List of translations associated to the language.'),
                            type: 'array',
                            default: [{ id: 'vscode', path: '' }],
                            items: {
                                type: 'object',
                                required: ['id', 'path'],
                                properties: {
                                    id: {
                                        type: 'string',
                                        description: (0, nls_js_1.localize)('vscode.extension.contributes.localizations.translations.id', "Id of VS Code or Extension for which this translation is contributed to. Id of VS Code is always `vscode` and of extension should be in format `publisherId.extensionName`."),
                                        pattern: '^((vscode)|([a-z0-9A-Z][a-z0-9A-Z-]*)\\.([a-z0-9A-Z][a-z0-9A-Z-]*))$',
                                        patternErrorMessage: (0, nls_js_1.localize)('vscode.extension.contributes.localizations.translations.id.pattern', "Id should be `vscode` or in format `publisherId.extensionName` for translating VS code or an extension respectively.")
                                    },
                                    path: {
                                        type: 'string',
                                        description: (0, nls_js_1.localize)('vscode.extension.contributes.localizations.translations.path', "A relative path to a file containing translations for the language.")
                                    }
                                },
                                defaultSnippets: [{ body: { id: '', path: '' } }],
                            },
                        }
                    }
                }
            }
        });
    }
}
exports.BaseLocalizationWorkbenchContribution = BaseLocalizationWorkbenchContribution;
class LocalizationsDataRenderer extends lifecycle_js_1.Disposable {
    constructor() {
        super(...arguments);
        this.type = 'table';
    }
    shouldRender(manifest) {
        return !!manifest.contributes?.localizations;
    }
    render(manifest) {
        const localizations = manifest.contributes?.localizations || [];
        if (!localizations.length) {
            return { data: { headers: [], rows: [] }, dispose: () => { } };
        }
        const headers = [
            (0, nls_js_1.localize)('language id', "Language ID"),
            (0, nls_js_1.localize)('localizations language name', "Language Name"),
            (0, nls_js_1.localize)('localizations localized language name', "Language Name (Localized)"),
        ];
        const rows = localizations
            .sort((a, b) => a.languageId.localeCompare(b.languageId))
            .map(localization => {
            return [
                localization.languageId,
                localization.languageName ?? '',
                localization.localizedLanguageName ?? ''
            ];
        });
        return {
            data: {
                headers,
                rows
            },
            dispose: () => { }
        };
    }
}
platform_js_1.Registry.as(extensionFeatures_js_1.Extensions.ExtensionFeaturesRegistry).registerExtensionFeature({
    id: 'localizations',
    label: (0, nls_js_1.localize)('localizations', "Language Packs"),
    access: {
        canToggle: false
    },
    renderer: new descriptors_js_1.SyncDescriptor(LocalizationsDataRenderer),
});
