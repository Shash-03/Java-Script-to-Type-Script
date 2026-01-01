"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const nls_js_1 = require("../../../../../nls.js");
const actionCommonCategories_js_1 = require("../../../../../platform/action/common/actionCommonCategories.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const quickInput_js_1 = require("../../../../../platform/quickinput/common/quickInput.js");
const coreActions_js_1 = require("./coreActions.js");
const notebookBrowser_js_1 = require("../notebookBrowser.js");
const notebookEditorService_js_1 = require("../services/notebookEditorService.js");
const notebookCommon_js_1 = require("../../common/notebookCommon.js");
const notebookContextKeys_js_1 = require("../../common/notebookContextKeys.js");
const notebookService_js_1 = require("../../common/notebookService.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
const preferences_js_1 = require("../../../../services/preferences/common/preferences.js");
(0, actions_js_1.registerAction2)(class NotebookConfigureLayoutAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.notebook.layout.select',
            title: (0, nls_js_1.localize2)('workbench.notebook.layout.select.label', "Select between Notebook Layouts"),
            f1: true,
            precondition: contextkey_js_1.ContextKeyExpr.equals(`config.${notebookCommon_js_1.NotebookSetting.openGettingStarted}`, true),
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            menu: [
                {
                    id: actions_js_1.MenuId.EditorTitle,
                    group: 'notebookLayout',
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, contextkey_js_1.ContextKeyExpr.notEquals('config.notebook.globalToolbar', true), contextkey_js_1.ContextKeyExpr.equals(`config.${notebookCommon_js_1.NotebookSetting.openGettingStarted}`, true)),
                    order: 0
                },
                {
                    id: actions_js_1.MenuId.NotebookToolbar,
                    group: 'notebookLayout',
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('config.notebook.globalToolbar', true), contextkey_js_1.ContextKeyExpr.equals(`config.${notebookCommon_js_1.NotebookSetting.openGettingStarted}`, true)),
                    order: 0
                }
            ]
        });
    }
    run(accessor) {
        accessor.get(commands_js_1.ICommandService).executeCommand('workbench.action.openWalkthrough', { category: 'notebooks', step: 'notebookProfile' }, true);
    }
});
(0, actions_js_1.registerAction2)(class NotebookConfigureLayoutAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.notebook.layout.configure',
            title: (0, nls_js_1.localize2)('workbench.notebook.layout.configure.label', "Customize Notebook Layout"),
            f1: true,
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            menu: [
                {
                    id: actions_js_1.MenuId.NotebookToolbar,
                    group: 'notebookLayout',
                    when: contextkey_js_1.ContextKeyExpr.equals('config.notebook.globalToolbar', true),
                    order: 1
                }
            ]
        });
    }
    run(accessor) {
        accessor.get(preferences_js_1.IPreferencesService).openSettings({ jsonEditor: false, query: '@tag:notebookLayout' });
    }
});
(0, actions_js_1.registerAction2)(class NotebookConfigureLayoutFromEditorTitle extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.notebook.layout.configure.editorTitle',
            title: (0, nls_js_1.localize2)('workbench.notebook.layout.configure.label', "Customize Notebook Layout"),
            f1: false,
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            menu: [
                {
                    id: actions_js_1.MenuId.NotebookEditorLayoutConfigure,
                    group: 'notebookLayout',
                    when: notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR,
                    order: 1
                }
            ]
        });
    }
    run(accessor) {
        accessor.get(preferences_js_1.IPreferencesService).openSettings({ jsonEditor: false, query: '@tag:notebookLayout' });
    }
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.EditorTitle, {
    submenu: actions_js_1.MenuId.NotebookEditorLayoutConfigure,
    title: (0, nls_js_1.localize2)('customizeNotebook', "Customize Notebook..."),
    icon: codicons_js_1.Codicon.gear,
    group: 'navigation',
    order: -1,
    when: notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR
});
(0, actions_js_1.registerAction2)(class ToggleLineNumberFromEditorTitle extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'notebook.toggleLineNumbersFromEditorTitle',
            title: (0, nls_js_1.localize2)('notebook.toggleLineNumbers', 'Toggle Notebook Line Numbers'),
            precondition: notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED,
            menu: [
                {
                    id: actions_js_1.MenuId.NotebookEditorLayoutConfigure,
                    group: 'notebookLayoutDetails',
                    order: 1,
                    when: notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR
                }
            ],
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            f1: true,
            toggled: {
                condition: contextkey_js_1.ContextKeyExpr.notEquals('config.notebook.lineNumbers', 'off'),
                title: (0, nls_js_1.localize)('notebook.showLineNumbers', "Notebook Line Numbers"),
            }
        });
    }
    async run(accessor) {
        return accessor.get(commands_js_1.ICommandService).executeCommand('notebook.toggleLineNumbers');
    }
});
(0, actions_js_1.registerAction2)(class ToggleCellToolbarPositionFromEditorTitle extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'notebook.toggleCellToolbarPositionFromEditorTitle',
            title: (0, nls_js_1.localize2)('notebook.toggleCellToolbarPosition', 'Toggle Cell Toolbar Position'),
            menu: [{
                    id: actions_js_1.MenuId.NotebookEditorLayoutConfigure,
                    group: 'notebookLayoutDetails',
                    order: 3
                }],
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            f1: false
        });
    }
    async run(accessor, ...args) {
        return accessor.get(commands_js_1.ICommandService).executeCommand('notebook.toggleCellToolbarPosition', ...args);
    }
});
(0, actions_js_1.registerAction2)(class ToggleBreadcrumbFromEditorTitle extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'breadcrumbs.toggleFromEditorTitle',
            title: (0, nls_js_1.localize2)('notebook.toggleBreadcrumb', 'Toggle Breadcrumbs'),
            menu: [{
                    id: actions_js_1.MenuId.NotebookEditorLayoutConfigure,
                    group: 'notebookLayoutDetails',
                    order: 2
                }],
            f1: false
        });
    }
    async run(accessor) {
        return accessor.get(commands_js_1.ICommandService).executeCommand('breadcrumbs.toggle');
    }
});
(0, actions_js_1.registerAction2)(class SaveMimeTypeDisplayOrder extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'notebook.saveMimeTypeOrder',
            title: (0, nls_js_1.localize2)('notebook.saveMimeTypeOrder', "Save Mimetype Display Order"),
            f1: true,
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            precondition: notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR,
        });
    }
    run(accessor) {
        const service = accessor.get(notebookService_js_1.INotebookService);
        const disposables = new lifecycle_js_1.DisposableStore();
        const qp = disposables.add(accessor.get(quickInput_js_1.IQuickInputService).createQuickPick());
        qp.placeholder = (0, nls_js_1.localize)('notebook.placeholder', 'Settings file to save in');
        qp.items = [
            { target: configuration_js_1.ConfigurationTarget.USER, label: (0, nls_js_1.localize)('saveTarget.machine', 'User Settings') },
            { target: configuration_js_1.ConfigurationTarget.WORKSPACE, label: (0, nls_js_1.localize)('saveTarget.workspace', 'Workspace Settings') },
        ];
        disposables.add(qp.onDidAccept(() => {
            const target = qp.selectedItems[0]?.target;
            if (target !== undefined) {
                service.saveMimeDisplayOrder(target);
            }
            qp.dispose();
        }));
        disposables.add(qp.onDidHide(() => disposables.dispose()));
        qp.show();
    }
});
(0, actions_js_1.registerAction2)(class NotebookWebviewResetAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.notebook.layout.webview.reset',
            title: (0, nls_js_1.localize2)('workbench.notebook.layout.webview.reset.label', "Reset Notebook Webview"),
            f1: false,
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY
        });
    }
    run(accessor, args) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        if (args) {
            const uri = uri_js_1.URI.revive(args);
            const notebookEditorService = accessor.get(notebookEditorService_js_1.INotebookEditorService);
            const widgets = notebookEditorService.listNotebookEditors().filter(widget => widget.hasModel() && widget.textModel.uri.toString() === uri.toString());
            for (const widget of widgets) {
                if (widget.hasModel()) {
                    widget.getInnerWebview()?.reload();
                }
            }
        }
        else {
            const editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editorService.activeEditorPane);
            if (!editor) {
                return;
            }
            editor.getInnerWebview()?.reload();
        }
    }
});
(0, actions_js_1.registerAction2)(class ToggleNotebookStickyScroll extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'notebook.action.toggleNotebookStickyScroll',
            title: {
                ...(0, nls_js_1.localize2)('toggleStickyScroll', "Toggle Notebook Sticky Scroll"),
                mnemonicTitle: (0, nls_js_1.localize)({ key: 'mitoggleNotebookStickyScroll', comment: ['&& denotes a mnemonic'] }, "&&Toggle Notebook Sticky Scroll"),
            },
            category: actionCommonCategories_js_1.Categories.View,
            toggled: {
                condition: contextkey_js_1.ContextKeyExpr.equals('config.notebook.stickyScroll.enabled', true),
                title: (0, nls_js_1.localize)('notebookStickyScroll', "Toggle Notebook Sticky Scroll"),
                mnemonicTitle: (0, nls_js_1.localize)({ key: 'mitoggleNotebookStickyScroll', comment: ['&& denotes a mnemonic'] }, "&&Toggle Notebook Sticky Scroll"),
            },
            menu: [
                { id: actions_js_1.MenuId.CommandPalette },
                { id: actions_js_1.MenuId.NotebookStickyScrollContext, group: 'notebookView', order: 2 },
                { id: actions_js_1.MenuId.NotebookToolbarContext, group: 'notebookView', order: 2 }
            ]
        });
    }
    async run(accessor) {
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        const newValue = !configurationService.getValue('notebook.stickyScroll.enabled');
        return configurationService.updateValue('notebook.stickyScroll.enabled', newValue);
    }
});
