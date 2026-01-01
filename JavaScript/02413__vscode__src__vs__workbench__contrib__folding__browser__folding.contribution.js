"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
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
Object.defineProperty(exports, "__esModule", { value: true });
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const folding_js_1 = require("../../../../editor/contrib/folding/browser/folding.js");
const nls = __importStar(require("../../../../nls.js"));
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const contributions_js_1 = require("../../../common/contributions.js");
const configurationRegistry_js_1 = require("../../../../platform/configuration/common/configurationRegistry.js");
const editorConfigurationSchema_js_1 = require("../../../../editor/common/config/editorConfigurationSchema.js");
const lifecycle_js_2 = require("../../../services/lifecycle/common/lifecycle.js");
class DefaultFoldingRangeProvider extends lifecycle_js_1.Disposable {
    constructor(_extensionService, _configurationService) {
        super();
        this._extensionService = _extensionService;
        this._configurationService = _configurationService;
        this._store.add(this._extensionService.onDidChangeExtensions(this._updateConfigValues, this));
        this._store.add(folding_js_1.FoldingController.setFoldingRangeProviderSelector(this._selectFoldingRangeProvider.bind(this)));
        this._updateConfigValues();
    }
    async _updateConfigValues() {
        await this._extensionService.whenInstalledExtensionsRegistered();
        DefaultFoldingRangeProvider.extensionIds.length = 0;
        DefaultFoldingRangeProvider.extensionItemLabels.length = 0;
        DefaultFoldingRangeProvider.extensionDescriptions.length = 0;
        DefaultFoldingRangeProvider.extensionIds.push(null);
        DefaultFoldingRangeProvider.extensionItemLabels.push(nls.localize('null', 'All'));
        DefaultFoldingRangeProvider.extensionDescriptions.push(nls.localize('nullFormatterDescription', "All active folding range providers"));
        const languageExtensions = [];
        const otherExtensions = [];
        for (const extension of this._extensionService.extensions) {
            if (extension.main || extension.browser) {
                if (extension.categories?.find(cat => cat === 'Programming Languages')) {
                    languageExtensions.push(extension);
                }
                else {
                    otherExtensions.push(extension);
                }
            }
        }
        const sorter = (a, b) => a.name.localeCompare(b.name);
        for (const extension of languageExtensions.sort(sorter)) {
            DefaultFoldingRangeProvider.extensionIds.push(extension.identifier.value);
            DefaultFoldingRangeProvider.extensionItemLabels.push(extension.displayName ?? '');
            DefaultFoldingRangeProvider.extensionDescriptions.push(extension.description ?? '');
        }
        for (const extension of otherExtensions.sort(sorter)) {
            DefaultFoldingRangeProvider.extensionIds.push(extension.identifier.value);
            DefaultFoldingRangeProvider.extensionItemLabels.push(extension.displayName ?? '');
            DefaultFoldingRangeProvider.extensionDescriptions.push(extension.description ?? '');
        }
    }
    _selectFoldingRangeProvider(providers, document) {
        const value = this._configurationService.getValue(DefaultFoldingRangeProvider.configName, { overrideIdentifier: document.getLanguageId() });
        if (value) {
            return providers.filter(p => p.id === value);
        }
        return undefined;
    }
}
DefaultFoldingRangeProvider.configName = 'editor.defaultFoldingRangeProvider';
DefaultFoldingRangeProvider.extensionIds = [];
DefaultFoldingRangeProvider.extensionItemLabels = [];
DefaultFoldingRangeProvider.extensionDescriptions = [];
platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration).registerConfiguration({
    ...editorConfigurationSchema_js_1.editorConfigurationBaseNode,
    properties: {
        [DefaultFoldingRangeProvider.configName]: {
            description: nls.localize('formatter.default', "Defines a default folding range provider that takes precedence over all other folding range providers. Must be the identifier of an extension contributing a folding range provider."),
            type: ['string', 'null'],
            default: null,
            enum: DefaultFoldingRangeProvider.extensionIds,
            enumItemLabels: DefaultFoldingRangeProvider.extensionItemLabels,
            markdownEnumDescriptions: DefaultFoldingRangeProvider.extensionDescriptions
        }
    }
});
platform_js_1.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(DefaultFoldingRangeProvider, lifecycle_js_2.LifecyclePhase.Restored);
