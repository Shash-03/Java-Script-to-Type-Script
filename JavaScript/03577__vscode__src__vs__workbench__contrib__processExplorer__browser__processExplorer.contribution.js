"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const nls_js_1 = require("../../../../nls.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const contributions_js_1 = require("../../../common/contributions.js");
const editor_js_1 = require("../../../common/editor.js");
const editorResolverService_js_1 = require("../../../services/editor/common/editorResolverService.js");
const processExplorerEditorInput_js_1 = require("./processExplorerEditorInput.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const auxiliaryWindowService_js_1 = require("../../../services/auxiliaryWindow/browser/auxiliaryWindowService.js");
const editorGroupsService_js_1 = require("../../../services/editor/common/editorGroupsService.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
const contextkeys_js_2 = require("../../../../platform/contextkey/common/contextkeys.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
//#region --- process explorer
class ProcessExplorerEditorContribution {
    constructor(editorResolverService, instantiationService) {
        editorResolverService.registerEditor(`${processExplorerEditorInput_js_1.ProcessExplorerEditorInput.RESOURCE.scheme}:**/**`, {
            id: processExplorerEditorInput_js_1.ProcessExplorerEditorInput.ID,
            label: (0, nls_js_1.localize)('promptOpenWith.processExplorer.displayName', "Process Explorer"),
            priority: editorResolverService_js_1.RegisteredEditorPriority.exclusive
        }, {
            singlePerResource: true,
            canSupportResource: resource => resource.scheme === processExplorerEditorInput_js_1.ProcessExplorerEditorInput.RESOURCE.scheme
        }, {
            createEditorInput: () => {
                return {
                    editor: instantiationService.createInstance(processExplorerEditorInput_js_1.ProcessExplorerEditorInput),
                    options: {
                        pinned: true
                    }
                };
            }
        });
    }
}
ProcessExplorerEditorContribution.ID = 'workbench.contrib.processExplorerEditor';
(0, contributions_js_1.registerWorkbenchContribution2)(ProcessExplorerEditorContribution.ID, ProcessExplorerEditorContribution, contributions_js_1.WorkbenchPhase.BlockStartup);
class ProcessExplorerEditorInputSerializer {
    canSerialize(editorInput) {
        return true;
    }
    serialize(editorInput) {
        return '';
    }
    deserialize(instantiationService) {
        return processExplorerEditorInput_js_1.ProcessExplorerEditorInput.instance;
    }
}
platform_js_1.Registry.as(editor_js_1.EditorExtensions.EditorFactory).registerEditorSerializer(processExplorerEditorInput_js_1.ProcessExplorerEditorInput.ID, ProcessExplorerEditorInputSerializer);
//#endregion
//#region --- process explorer commands
const supported = contextkey_js_1.ContextKeyExpr.or(contextkeys_js_2.IsWebContext.negate(), contextkeys_js_1.RemoteNameContext.notEqualsTo('')); // only on desktop or in web with a remote
class OpenProcessExplorer extends actions_js_1.Action2 {
    constructor() {
        super({
            id: OpenProcessExplorer.ID,
            title: (0, nls_js_1.localize2)('openProcessExplorer', 'Open Process Explorer'),
            category: actionCommonCategories_js_1.Categories.Developer,
            precondition: supported,
            f1: true
        });
    }
    async run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const editorGroupService = accessor.get(editorGroupsService_js_1.IEditorGroupsService);
        const auxiliaryWindowService = accessor.get(auxiliaryWindowService_js_1.IAuxiliaryWindowService);
        const storageService = accessor.get(storage_js_1.IStorageService);
        const pane = await editorService.openEditor({
            resource: processExplorerEditorInput_js_1.ProcessExplorerEditorInput.RESOURCE,
            options: {
                pinned: true,
                revealIfOpened: true,
                auxiliary: {
                    ...this.loadState(storageService),
                    compact: true,
                    alwaysOnTop: true
                }
            }
        }, editorService_js_1.AUX_WINDOW_GROUP);
        if (pane) {
            const listener = pane.input?.onWillDispose(() => {
                listener?.dispose();
                this.saveState(pane.group.id, storageService, editorGroupService, auxiliaryWindowService);
            });
        }
    }
    loadState(storageService) {
        const stateRaw = storageService.get(OpenProcessExplorer.STATE_KEY, storage_js_1.StorageScope.APPLICATION);
        if (!stateRaw) {
            return OpenProcessExplorer.DEFAULT_STATE;
        }
        try {
            return JSON.parse(stateRaw);
        }
        catch {
            return OpenProcessExplorer.DEFAULT_STATE;
        }
    }
    saveState(group, storageService, editorGroupService, auxiliaryWindowService) {
        const auxiliaryWindow = auxiliaryWindowService.getWindow(editorGroupService.getPart(group).windowId);
        if (!auxiliaryWindow) {
            return;
        }
        const bounds = auxiliaryWindow.createState().bounds;
        if (!bounds) {
            return;
        }
        storageService.store(OpenProcessExplorer.STATE_KEY, JSON.stringify({ bounds }), storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
    }
}
OpenProcessExplorer.ID = 'workbench.action.openProcessExplorer';
OpenProcessExplorer.STATE_KEY = 'workbench.processExplorerWindowState';
OpenProcessExplorer.DEFAULT_STATE = { bounds: { width: 800, height: 500 } };
(0, actions_js_1.registerAction2)(OpenProcessExplorer);
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarHelpMenu, {
    group: '5_tools',
    command: {
        id: OpenProcessExplorer.ID,
        title: (0, nls_js_1.localize)({ key: 'miOpenProcessExplorerer', comment: ['&& denotes a mnemonic'] }, "Open &&Process Explorer")
    },
    when: supported,
    order: 2
});
//#endregion
