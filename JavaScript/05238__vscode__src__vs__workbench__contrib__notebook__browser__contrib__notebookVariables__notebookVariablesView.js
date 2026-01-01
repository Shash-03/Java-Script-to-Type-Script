"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotebookVariablesView = void 0;
const async_js_1 = require("../../../../../../base/common/async.js");
const menuEntryActionViewItem_js_1 = require("../../../../../../platform/actions/browser/menuEntryActionViewItem.js");
const actions_js_1 = require("../../../../../../platform/actions/common/actions.js");
const listService_js_1 = require("../../../../../../platform/list/browser/listService.js");
const viewPane_js_1 = require("../../../../../browser/parts/views/viewPane.js");
const debug_js_1 = require("../../../../debug/common/debug.js");
const notebookVariablesDataSource_js_1 = require("./notebookVariablesDataSource.js");
const notebookVariablesTree_js_1 = require("./notebookVariablesTree.js");
const notebookBrowser_js_1 = require("../../notebookBrowser.js");
const notebookEditorInput_js_1 = require("../../../common/notebookEditorInput.js");
class NotebookVariablesView extends viewPane_js_1.ViewPane {
    constructor(options, editorService, notebookKernelService, notebookExecutionStateService, keybindingService, contextMenuService, contextKeyService, configurationService, instantiationService, viewDescriptorService, openerService, quickInputService, commandService, themeService, hoverService, menuService) {
        super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);
        this.editorService = editorService;
        this.notebookKernelService = notebookKernelService;
        this.notebookExecutionStateService = notebookExecutionStateService;
        this.quickInputService = quickInputService;
        this.commandService = commandService;
        this.menuService = menuService;
        this._register(this.editorService.onDidActiveEditorChange(() => this.handleActiveEditorChange()));
        this._register(this.notebookKernelService.onDidNotebookVariablesUpdate(this.handleVariablesChanged.bind(this)));
        this._register(this.notebookExecutionStateService.onDidChangeExecution(this.handleExecutionStateChange.bind(this)));
        this._register(this.editorService.onDidCloseEditor((e) => this.handleCloseEditor(e)));
        this.accessibilityProvider = new notebookVariablesTree_js_1.NotebookVariableAccessibilityProvider();
        this.handleActiveEditorChange(false);
        this.dataSource = new notebookVariablesDataSource_js_1.NotebookVariableDataSource(this.notebookKernelService);
        this.updateScheduler = new async_js_1.RunOnceScheduler(() => this.tree?.updateChildren(), 100);
    }
    renderBody(container) {
        super.renderBody(container);
        this.element.classList.add('debug-pane');
        this.tree = this.instantiationService.createInstance((listService_js_1.WorkbenchAsyncDataTree), 'notebookVariablesTree', container, new notebookVariablesTree_js_1.NotebookVariablesDelegate(), [this.instantiationService.createInstance(notebookVariablesTree_js_1.NotebookVariableRenderer)], this.dataSource, {
            accessibilityProvider: this.accessibilityProvider,
            identityProvider: { getId: (e) => e.id },
        });
        this.tree.layout();
        if (this.activeNotebook) {
            this.tree.setInput({ kind: 'root', notebook: this.activeNotebook });
        }
        this._register(this.tree.onContextMenu(e => this.onContextMenu(e)));
    }
    onContextMenu(e) {
        if (!e.element) {
            return;
        }
        const element = e.element;
        const arg = {
            source: element.notebook.uri.toString(),
            name: element.name,
            value: element.value,
            type: element.type,
            expression: element.expression,
            language: element.language,
            extensionId: element.extensionId
        };
        const overlayedContext = this.contextKeyService.createOverlay([
            [debug_js_1.CONTEXT_VARIABLE_NAME.key, element.name],
            [debug_js_1.CONTEXT_VARIABLE_VALUE.key, element.value],
            [debug_js_1.CONTEXT_VARIABLE_TYPE.key, element.type],
            [debug_js_1.CONTEXT_VARIABLE_INTERFACES.key, element.interfaces],
            [debug_js_1.CONTEXT_VARIABLE_LANGUAGE.key, element.language],
            [debug_js_1.CONTEXT_VARIABLE_EXTENSIONID.key, element.extensionId]
        ]);
        const menuActions = this.menuService.getMenuActions(actions_js_1.MenuId.NotebookVariablesContext, overlayedContext, { arg, shouldForwardArgs: true });
        const actions = (0, menuEntryActionViewItem_js_1.getFlatContextMenuActions)(menuActions);
        this.contextMenuService.showContextMenu({
            getAnchor: () => e.anchor,
            getActions: () => actions
        });
    }
    focus() {
        super.focus();
        this.tree?.domFocus();
    }
    layoutBody(height, width) {
        super.layoutBody(height, width);
        this.tree?.layout(height, width);
    }
    setActiveNotebook(notebookDocument, editor, doUpdate = true) {
        this.activeNotebook = notebookDocument;
        if ((0, notebookEditorInput_js_1.isCompositeNotebookEditorInput)(editor.input)) {
            this.updateTitle(notebookVariablesTree_js_1.REPL_TITLE.value);
            this.accessibilityProvider.updateWidgetAriaLabel(notebookVariablesTree_js_1.REPL_TITLE.value);
        }
        else {
            this.updateTitle(notebookVariablesTree_js_1.NOTEBOOK_TITLE.value);
            this.accessibilityProvider.updateWidgetAriaLabel(notebookVariablesTree_js_1.NOTEBOOK_TITLE.value);
        }
        if (doUpdate) {
            this.tree?.setInput({ kind: 'root', notebook: notebookDocument });
            this.updateScheduler.schedule();
        }
    }
    getActiveNotebook() {
        const notebookEditor = this.editorService.activeEditorPane;
        const notebookDocument = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(notebookEditor)?.textModel;
        return notebookDocument && notebookEditor ? { notebookDocument, notebookEditor } : undefined;
    }
    handleCloseEditor(e) {
        if (e.editor.resource && e.editor.resource.toString() === this.activeNotebook?.uri.toString()) {
            this.tree?.setInput({ kind: 'empty' });
            this.updateScheduler.schedule();
        }
    }
    handleActiveEditorChange(doUpdate = true) {
        const found = this.getActiveNotebook();
        if (found && found.notebookDocument !== this.activeNotebook) {
            this.setActiveNotebook(found.notebookDocument, found.notebookEditor, doUpdate);
        }
    }
    handleExecutionStateChange(event) {
        if (this.activeNotebook && event.affectsNotebook(this.activeNotebook.uri)) {
            // new execution state means either new variables or the kernel is busy so we shouldn't ask
            this.dataSource.cancel();
            // changed === undefined -> excecution ended
            if (event.changed === undefined) {
                this.updateScheduler.schedule();
            }
            else {
                this.updateScheduler.cancel();
            }
        }
        else if (!this.getActiveNotebook()) {
            // check if the updated variables are for a visible notebook
            this.editorService.visibleEditorPanes.forEach(editor => {
                const notebookDocument = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editor)?.textModel;
                if (notebookDocument && event.affectsNotebook(notebookDocument.uri)) {
                    this.setActiveNotebook(notebookDocument, editor);
                }
            });
        }
    }
    handleVariablesChanged(notebookUri) {
        if (this.activeNotebook && notebookUri.toString() === this.activeNotebook.uri.toString()) {
            this.updateScheduler.schedule();
        }
        else if (!this.getActiveNotebook()) {
            // check if the updated variables are for a visible notebook
            this.editorService.visibleEditorPanes.forEach(editor => {
                const notebookDocument = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editor)?.textModel;
                if (notebookDocument && notebookDocument.uri.toString() === notebookUri.toString()) {
                    this.setActiveNotebook(notebookDocument, editor);
                }
            });
        }
    }
}
exports.NotebookVariablesView = NotebookVariablesView;
NotebookVariablesView.ID = 'notebookVariablesView';
