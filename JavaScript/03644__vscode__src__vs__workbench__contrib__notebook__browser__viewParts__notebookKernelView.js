"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotebooKernelActionViewItem = void 0;
const actionViewItems_js_1 = require("../../../../../base/browser/ui/actionbar/actionViewItems.js");
const actions_js_1 = require("../../../../../base/common/actions.js");
const nls_js_1 = require("../../../../../nls.js");
const actions_js_2 = require("../../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const extensions_js_1 = require("../../../../../platform/extensions/common/extensions.js");
const instantiation_js_1 = require("../../../../../platform/instantiation/common/instantiation.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const coreActions_js_1 = require("../controller/coreActions.js");
const notebookBrowser_js_1 = require("../notebookBrowser.js");
const notebookIcons_js_1 = require("../notebookIcons.js");
const notebookKernelQuickPickStrategy_js_1 = require("./notebookKernelQuickPickStrategy.js");
const notebookContextKeys_js_1 = require("../../common/notebookContextKeys.js");
const notebookKernelService_js_1 = require("../../common/notebookKernelService.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
function getEditorFromContext(editorService, context) {
    let editor;
    if (context !== undefined && 'notebookEditorId' in context) {
        const editorId = context.notebookEditorId;
        const matchingEditor = editorService.visibleEditorPanes.find((editorPane) => {
            const notebookEditor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editorPane);
            return notebookEditor?.getId() === editorId;
        });
        editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(matchingEditor);
    }
    else if (context !== undefined && 'notebookEditor' in context) {
        editor = context?.notebookEditor;
    }
    else {
        editor = (0, notebookBrowser_js_1.getNotebookEditorFromEditorPane)(editorService.activeEditorPane);
    }
    return editor;
}
function shouldSkip(selected, controllerId, extensionId, context) {
    return !!(selected && ((context && 'skipIfAlreadySelected' in context && context.skipIfAlreadySelected) ||
        // target kernel is already selected
        (controllerId && selected.id === controllerId && extensions_js_1.ExtensionIdentifier.equals(selected.extension, extensionId))));
}
(0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
    constructor() {
        super({
            id: coreActions_js_1.SELECT_KERNEL_ID,
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            title: (0, nls_js_1.localize2)('notebookActions.selectKernel', 'Select Notebook Kernel'),
            icon: notebookIcons_js_1.selectKernelIcon,
            f1: true,
            precondition: notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR,
            menu: [{
                    id: actions_js_2.MenuId.EditorTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_IS_ACTIVE_EDITOR, contextkey_js_1.ContextKeyExpr.notEquals('config.notebook.globalToolbar', true)),
                    group: 'navigation',
                    order: -10
                }, {
                    id: actions_js_2.MenuId.NotebookToolbar,
                    when: contextkey_js_1.ContextKeyExpr.equals('config.notebook.globalToolbar', true),
                    group: 'status',
                    order: -10
                }, {
                    id: actions_js_2.MenuId.InteractiveToolbar,
                    when: notebookContextKeys_js_1.NOTEBOOK_KERNEL_COUNT.notEqualsTo(0),
                    group: 'status',
                    order: -10
                }],
            metadata: {
                description: (0, nls_js_1.localize)('notebookActions.selectKernel.args', "Notebook Kernel Args"),
                args: [
                    {
                        name: 'kernelInfo',
                        description: 'The kernel info',
                        schema: {
                            'type': 'object',
                            'required': ['id', 'extension'],
                            'properties': {
                                'id': {
                                    'type': 'string'
                                },
                                'extension': {
                                    'type': 'string'
                                },
                                'notebookEditorId': {
                                    'type': 'string'
                                }
                            }
                        }
                    }
                ]
            },
        });
    }
    async run(accessor, context) {
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const editor = getEditorFromContext(editorService, context);
        if (!editor || !editor.hasModel()) {
            return false;
        }
        let controllerId = context && 'id' in context ? context.id : undefined;
        let extensionId = context && 'extension' in context ? context.extension : undefined;
        if (controllerId && (typeof controllerId !== 'string' || typeof extensionId !== 'string')) {
            // validate context: id & extension MUST be strings
            controllerId = undefined;
            extensionId = undefined;
        }
        const notebook = editor.textModel;
        const notebookKernelService = accessor.get(notebookKernelService_js_1.INotebookKernelService);
        const { selected } = notebookKernelService.getMatchingKernel(notebook);
        if (shouldSkip(selected, controllerId, extensionId, context)) {
            return true;
        }
        const wantedKernelId = controllerId ? `${extensionId}/${controllerId}` : undefined;
        const strategy = instantiationService.createInstance(notebookKernelQuickPickStrategy_js_1.KernelPickerMRUStrategy);
        return strategy.showQuickPick(editor, wantedKernelId);
    }
});
class NotebooKernelActionViewItem extends actionViewItems_js_1.ActionViewItem {
    constructor(actualAction, _editor, options, _notebookKernelService, _notebookKernelHistoryService) {
        const action = new actions_js_1.Action('fakeAction', undefined, themables_js_1.ThemeIcon.asClassName(notebookIcons_js_1.selectKernelIcon), true, (event) => actualAction.run(event));
        super(undefined, action, { ...options, label: false, icon: true });
        this._editor = _editor;
        this._notebookKernelService = _notebookKernelService;
        this._notebookKernelHistoryService = _notebookKernelHistoryService;
        this._register(action);
        this._register(_editor.onDidChangeModel(this._update, this));
        this._register(_notebookKernelService.onDidAddKernel(this._update, this));
        this._register(_notebookKernelService.onDidRemoveKernel(this._update, this));
        this._register(_notebookKernelService.onDidChangeNotebookAffinity(this._update, this));
        this._register(_notebookKernelService.onDidChangeSelectedNotebooks(this._update, this));
        this._register(_notebookKernelService.onDidChangeSourceActions(this._update, this));
        this._register(_notebookKernelService.onDidChangeKernelDetectionTasks(this._update, this));
    }
    render(container) {
        this._update();
        super.render(container);
        container.classList.add('kernel-action-view-item');
        this._kernelLabel = document.createElement('a');
        container.appendChild(this._kernelLabel);
        this.updateLabel();
    }
    updateLabel() {
        if (this._kernelLabel) {
            this._kernelLabel.classList.add('kernel-label');
            this._kernelLabel.innerText = this._action.label;
        }
    }
    _update() {
        const notebook = this._editor.textModel;
        if (!notebook) {
            this._resetAction();
            return;
        }
        notebookKernelQuickPickStrategy_js_1.KernelPickerMRUStrategy.updateKernelStatusAction(notebook, this._action, this._notebookKernelService, this._notebookKernelHistoryService);
        this.updateClass();
    }
    _resetAction() {
        this._action.enabled = false;
        this._action.label = '';
        this._action.class = '';
    }
}
exports.NotebooKernelActionViewItem = NotebooKernelActionViewItem;
