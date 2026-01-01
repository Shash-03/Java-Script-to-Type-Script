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
const nls_js_1 = require("../../../../../nls.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const viewsService_js_1 = require("../../../../services/views/common/viewsService.js");
const notebookContextKeys_js_1 = require("../../common/notebookContextKeys.js");
const notebookVariableContextKeys_js_1 = require("../contrib/notebookVariables/notebookVariableContextKeys.js");
const icons = __importStar(require("../notebookIcons.js"));
const coreActions_js_1 = require("./coreActions.js");
const OPEN_VARIABLES_VIEW_COMMAND_ID = 'notebook.openVariablesView';
(0, actions_js_1.registerAction2)(class OpenVariablesViewAction extends coreActions_js_1.NotebookAction {
    constructor() {
        super({
            id: OPEN_VARIABLES_VIEW_COMMAND_ID,
            title: (0, nls_js_1.localize2)('notebookActions.openVariablesView', "Variables"),
            icon: icons.variablesViewIcon,
            menu: [
                {
                    id: actions_js_1.MenuId.InteractiveToolbar,
                    group: 'navigation',
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.KERNEL_HAS_VARIABLE_PROVIDER, 
                    // jupyter extension currently contributes their own goto variables button
                    contextkey_js_1.ContextKeyExpr.notEquals('jupyter.kernel.isjupyter', true), notebookVariableContextKeys_js_1.NOTEBOOK_VARIABLE_VIEW_ENABLED)
                },
                {
                    id: actions_js_1.MenuId.EditorTitle,
                    order: -1,
                    group: 'navigation',
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.KERNEL_HAS_VARIABLE_PROVIDER, 
                    // jupyter extension currently contributes their own goto variables button
                    contextkey_js_1.ContextKeyExpr.notEquals('jupyter.kernel.isjupyter', true), contextkey_js_1.ContextKeyExpr.notEquals('config.notebook.globalToolbar', true), notebookVariableContextKeys_js_1.NOTEBOOK_VARIABLE_VIEW_ENABLED)
                },
                {
                    id: actions_js_1.MenuId.NotebookToolbar,
                    order: -1,
                    group: 'navigation',
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.KERNEL_HAS_VARIABLE_PROVIDER, 
                    // jupyter extension currently contributes their own goto variables button
                    contextkey_js_1.ContextKeyExpr.notEquals('jupyter.kernel.isjupyter', true), contextkey_js_1.ContextKeyExpr.equals('config.notebook.globalToolbar', true), notebookVariableContextKeys_js_1.NOTEBOOK_VARIABLE_VIEW_ENABLED)
                }
            ]
        });
    }
    async runWithContext(accessor, context) {
        const variableViewId = 'workbench.notebook.variables';
        accessor.get(viewsService_js_1.IViewsService).openView(variableViewId, true);
    }
});
