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
const editorExtensions_js_1 = require("../../../browser/editorExtensions.js");
const editorConfigurationSchema_js_1 = require("../../../common/config/editorConfigurationSchema.js");
const codeActionCommands_js_1 = require("./codeActionCommands.js");
const codeActionController_js_1 = require("./codeActionController.js");
const lightBulbWidget_js_1 = require("./lightBulbWidget.js");
const nls = __importStar(require("../../../../nls.js"));
const configurationRegistry_js_1 = require("../../../../platform/configuration/common/configurationRegistry.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
(0, editorExtensions_js_1.registerEditorContribution)(codeActionController_js_1.CodeActionController.ID, codeActionController_js_1.CodeActionController, editorExtensions_js_1.EditorContributionInstantiation.Eventually);
(0, editorExtensions_js_1.registerEditorContribution)(lightBulbWidget_js_1.LightBulbWidget.ID, lightBulbWidget_js_1.LightBulbWidget, editorExtensions_js_1.EditorContributionInstantiation.Lazy);
(0, editorExtensions_js_1.registerEditorAction)(codeActionCommands_js_1.QuickFixAction);
(0, editorExtensions_js_1.registerEditorAction)(codeActionCommands_js_1.RefactorAction);
(0, editorExtensions_js_1.registerEditorAction)(codeActionCommands_js_1.SourceAction);
(0, editorExtensions_js_1.registerEditorAction)(codeActionCommands_js_1.OrganizeImportsAction);
(0, editorExtensions_js_1.registerEditorAction)(codeActionCommands_js_1.AutoFixAction);
(0, editorExtensions_js_1.registerEditorAction)(codeActionCommands_js_1.FixAllAction);
(0, editorExtensions_js_1.registerEditorCommand)(new codeActionCommands_js_1.CodeActionCommand());
platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration).registerConfiguration({
    ...editorConfigurationSchema_js_1.editorConfigurationBaseNode,
    properties: {
        'editor.codeActionWidget.showHeaders': {
            type: 'boolean',
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            description: nls.localize('showCodeActionHeaders', "Enable/disable showing group headers in the Code Action menu."),
            default: true,
        },
    }
});
platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration).registerConfiguration({
    ...editorConfigurationSchema_js_1.editorConfigurationBaseNode,
    properties: {
        'editor.codeActionWidget.includeNearbyQuickFixes': {
            type: 'boolean',
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            description: nls.localize('includeNearbyQuickFixes', "Enable/disable showing nearest Quick Fix within a line when not currently on a diagnostic."),
            default: true,
        },
    }
});
platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration).registerConfiguration({
    ...editorConfigurationSchema_js_1.editorConfigurationBaseNode,
    properties: {
        'editor.codeActions.triggerOnFocusChange': {
            type: 'boolean',
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: nls.localize('triggerOnFocusChange', 'Enable triggering {0} when {1} is set to {2}. Code Actions must be set to {3} to be triggered for window and focus changes.', '`#editor.codeActionsOnSave#`', '`#files.autoSave#`', '`afterDelay`', '`always`'),
            default: false,
        },
    }
});
