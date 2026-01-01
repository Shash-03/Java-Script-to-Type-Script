"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToggleBetweenInputs = exports.AcceptMerge = exports.AcceptAllCombination = exports.ResetCloseWithConflictsChoice = exports.ResetToBaseAndAutoMergeCommand = exports.AcceptAllInput2 = exports.AcceptAllInput1 = exports.OpenBaseFile = exports.CompareInput2WithBaseCommand = exports.CompareInput1WithBaseCommand = exports.ToggleActiveConflictInput2 = exports.ToggleActiveConflictInput1 = exports.GoToPreviousUnhandledConflict = exports.GoToNextUnhandledConflict = exports.OpenResultResource = exports.ShowHideCenterBase = exports.ShowHideTopBase = exports.ShowHideBase = exports.ShowNonConflictingChanges = exports.SetColumnLayout = exports.SetMixedLayout = exports.OpenMergeEditor = void 0;
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const nls_js_1 = require("../../../../../nls.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const dialogs_js_1 = require("../../../../../platform/dialogs/common/dialogs.js");
const opener_js_1 = require("../../../../../platform/opener/common/opener.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const mergeEditorInput_js_1 = require("../mergeEditorInput.js");
const mergeEditor_js_1 = require("../view/mergeEditor.js");
const mergeEditor_js_2 = require("../../common/mergeEditor.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const modifiedBaseRange_js_1 = require("../model/modifiedBaseRange.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
class MergeEditorAction extends actions_js_1.Action2 {
    constructor(desc) {
        super(desc);
    }
    run(accessor) {
        const { activeEditorPane } = accessor.get(editorService_js_1.IEditorService);
        if (activeEditorPane instanceof mergeEditor_js_1.MergeEditor) {
            const vm = activeEditorPane.viewModel.get();
            if (!vm) {
                return;
            }
            this.runWithViewModel(vm, accessor);
        }
    }
}
class MergeEditorAction2 extends actions_js_1.Action2 {
    constructor(desc) {
        super(desc);
    }
    run(accessor, ...args) {
        const { activeEditorPane } = accessor.get(editorService_js_1.IEditorService);
        if (activeEditorPane instanceof mergeEditor_js_1.MergeEditor) {
            const vm = activeEditorPane.viewModel.get();
            if (!vm) {
                return;
            }
            // eslint-disable-next-line local/code-no-any-casts
            return this.runWithMergeEditor({
                viewModel: vm,
                inputModel: activeEditorPane.inputModel.get(),
                input: activeEditorPane.input,
                editorIdentifier: {
                    editor: activeEditorPane.input,
                    groupId: activeEditorPane.group.id,
                }
            }, accessor, ...args);
        }
    }
}
class OpenMergeEditor extends actions_js_1.Action2 {
    constructor() {
        super({
            id: '_open.mergeEditor',
            title: (0, nls_js_1.localize2)('title', 'Open Merge Editor'),
        });
    }
    run(accessor, ...args) {
        const validatedArgs = IRelaxedOpenArgs.validate(args[0]);
        const input = {
            base: { resource: validatedArgs.base },
            input1: { resource: validatedArgs.input1.uri, label: validatedArgs.input1.title, description: validatedArgs.input1.description, detail: validatedArgs.input1.detail },
            input2: { resource: validatedArgs.input2.uri, label: validatedArgs.input2.title, description: validatedArgs.input2.description, detail: validatedArgs.input2.detail },
            result: { resource: validatedArgs.output },
            options: { preserveFocus: true }
        };
        accessor.get(editorService_js_1.IEditorService).openEditor(input);
    }
}
exports.OpenMergeEditor = OpenMergeEditor;
var IRelaxedOpenArgs;
(function (IRelaxedOpenArgs) {
    function validate(obj) {
        if (!obj || typeof obj !== 'object') {
            throw new TypeError('invalid argument');
        }
        const o = obj;
        const base = toUri(o.base);
        const output = toUri(o.output);
        const input1 = toInputData(o.input1);
        const input2 = toInputData(o.input2);
        return { base, input1, input2, output };
    }
    IRelaxedOpenArgs.validate = validate;
    function toInputData(obj) {
        if (typeof obj === 'string') {
            return new mergeEditorInput_js_1.MergeEditorInputData(uri_js_1.URI.parse(obj, true), undefined, undefined, undefined);
        }
        if (!obj || typeof obj !== 'object') {
            throw new TypeError('invalid argument');
        }
        if (isUriComponents(obj)) {
            return new mergeEditorInput_js_1.MergeEditorInputData(uri_js_1.URI.revive(obj), undefined, undefined, undefined);
        }
        const o = obj;
        const title = o.title;
        const uri = toUri(o.uri);
        const detail = o.detail;
        const description = o.description;
        return new mergeEditorInput_js_1.MergeEditorInputData(uri, title, detail, description);
    }
    function toUri(obj) {
        if (typeof obj === 'string') {
            return uri_js_1.URI.parse(obj, true);
        }
        else if (obj && typeof obj === 'object') {
            return uri_js_1.URI.revive(obj);
        }
        throw new TypeError('invalid argument');
    }
    function isUriComponents(obj) {
        if (!obj || typeof obj !== 'object') {
            return false;
        }
        const o = obj;
        return typeof o.scheme === 'string'
            && typeof o.authority === 'string'
            && typeof o.path === 'string'
            && typeof o.query === 'string'
            && typeof o.fragment === 'string';
    }
})(IRelaxedOpenArgs || (IRelaxedOpenArgs = {}));
class SetMixedLayout extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'merge.mixedLayout',
            title: (0, nls_js_1.localize2)('layout.mixed', "Mixed Layout"),
            toggled: mergeEditor_js_2.ctxMergeEditorLayout.isEqualTo('mixed'),
            menu: [
                {
                    id: actions_js_1.MenuId.EditorTitle,
                    when: mergeEditor_js_2.ctxIsMergeEditor,
                    group: '1_merge',
                    order: 9,
                },
            ],
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
        });
    }
    run(accessor) {
        const { activeEditorPane } = accessor.get(editorService_js_1.IEditorService);
        if (activeEditorPane instanceof mergeEditor_js_1.MergeEditor) {
            activeEditorPane.setLayoutKind('mixed');
        }
    }
}
exports.SetMixedLayout = SetMixedLayout;
class SetColumnLayout extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'merge.columnLayout',
            title: (0, nls_js_1.localize2)('layout.column', 'Column Layout'),
            toggled: mergeEditor_js_2.ctxMergeEditorLayout.isEqualTo('columns'),
            menu: [{
                    id: actions_js_1.MenuId.EditorTitle,
                    when: mergeEditor_js_2.ctxIsMergeEditor,
                    group: '1_merge',
                    order: 10,
                }],
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
        });
    }
    run(accessor) {
        const { activeEditorPane } = accessor.get(editorService_js_1.IEditorService);
        if (activeEditorPane instanceof mergeEditor_js_1.MergeEditor) {
            activeEditorPane.setLayoutKind('columns');
        }
    }
}
exports.SetColumnLayout = SetColumnLayout;
class ShowNonConflictingChanges extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'merge.showNonConflictingChanges',
            title: (0, nls_js_1.localize2)('showNonConflictingChanges', "Show Non-Conflicting Changes"),
            toggled: mergeEditor_js_2.ctxMergeEditorShowNonConflictingChanges.isEqualTo(true),
            menu: [
                {
                    id: actions_js_1.MenuId.EditorTitle,
                    when: mergeEditor_js_2.ctxIsMergeEditor,
                    group: '3_merge',
                    order: 9,
                },
            ],
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
        });
    }
    run(accessor) {
        const { activeEditorPane } = accessor.get(editorService_js_1.IEditorService);
        if (activeEditorPane instanceof mergeEditor_js_1.MergeEditor) {
            activeEditorPane.toggleShowNonConflictingChanges();
        }
    }
}
exports.ShowNonConflictingChanges = ShowNonConflictingChanges;
class ShowHideBase extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'merge.showBase',
            title: (0, nls_js_1.localize2)('layout.showBase', "Show Base"),
            toggled: mergeEditor_js_2.ctxMergeEditorShowBase.isEqualTo(true),
            menu: [
                {
                    id: actions_js_1.MenuId.EditorTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(mergeEditor_js_2.ctxIsMergeEditor, mergeEditor_js_2.ctxMergeEditorLayout.isEqualTo('columns')),
                    group: '2_merge',
                    order: 9,
                },
            ]
        });
    }
    run(accessor) {
        const { activeEditorPane } = accessor.get(editorService_js_1.IEditorService);
        if (activeEditorPane instanceof mergeEditor_js_1.MergeEditor) {
            activeEditorPane.toggleBase();
        }
    }
}
exports.ShowHideBase = ShowHideBase;
class ShowHideTopBase extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'merge.showBaseTop',
            title: (0, nls_js_1.localize2)('layout.showBaseTop', "Show Base Top"),
            toggled: contextkey_js_1.ContextKeyExpr.and(mergeEditor_js_2.ctxMergeEditorShowBase, mergeEditor_js_2.ctxMergeEditorShowBaseAtTop),
            menu: [
                {
                    id: actions_js_1.MenuId.EditorTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(mergeEditor_js_2.ctxIsMergeEditor, mergeEditor_js_2.ctxMergeEditorLayout.isEqualTo('mixed')),
                    group: '2_merge',
                    order: 10,
                },
            ],
        });
    }
    run(accessor) {
        const { activeEditorPane } = accessor.get(editorService_js_1.IEditorService);
        if (activeEditorPane instanceof mergeEditor_js_1.MergeEditor) {
            activeEditorPane.toggleShowBaseTop();
        }
    }
}
exports.ShowHideTopBase = ShowHideTopBase;
class ShowHideCenterBase extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'merge.showBaseCenter',
            title: (0, nls_js_1.localize2)('layout.showBaseCenter', "Show Base Center"),
            toggled: contextkey_js_1.ContextKeyExpr.and(mergeEditor_js_2.ctxMergeEditorShowBase, mergeEditor_js_2.ctxMergeEditorShowBaseAtTop.negate()),
            menu: [
                {
                    id: actions_js_1.MenuId.EditorTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(mergeEditor_js_2.ctxIsMergeEditor, mergeEditor_js_2.ctxMergeEditorLayout.isEqualTo('mixed')),
                    group: '2_merge',
                    order: 11,
                },
            ],
        });
    }
    run(accessor) {
        const { activeEditorPane } = accessor.get(editorService_js_1.IEditorService);
        if (activeEditorPane instanceof mergeEditor_js_1.MergeEditor) {
            activeEditorPane.toggleShowBaseCenter();
        }
    }
}
exports.ShowHideCenterBase = ShowHideCenterBase;
const mergeEditorCategory = (0, nls_js_1.localize2)('mergeEditor', "Merge Editor");
class OpenResultResource extends MergeEditorAction {
    constructor() {
        super({
            id: 'merge.openResult',
            icon: codicons_js_1.Codicon.goToFile,
            title: (0, nls_js_1.localize2)('openfile', "Open File"),
            category: mergeEditorCategory,
            menu: [{
                    id: actions_js_1.MenuId.EditorTitle,
                    when: mergeEditor_js_2.ctxIsMergeEditor,
                    group: 'navigation',
                    order: 1,
                }],
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
        });
    }
    runWithViewModel(viewModel, accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        editorService.openEditor({ resource: viewModel.model.resultTextModel.uri });
    }
}
exports.OpenResultResource = OpenResultResource;
class GoToNextUnhandledConflict extends MergeEditorAction {
    constructor() {
        super({
            id: 'merge.goToNextUnhandledConflict',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('merge.goToNextUnhandledConflict', "Go to Next Unhandled Conflict"),
            icon: codicons_js_1.Codicon.arrowDown,
            menu: [
                {
                    id: actions_js_1.MenuId.EditorTitle,
                    when: mergeEditor_js_2.ctxIsMergeEditor,
                    group: 'navigation',
                    order: 3
                },
            ],
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
        });
    }
    runWithViewModel(viewModel) {
        viewModel.model.telemetry.reportNavigationToNextConflict();
        viewModel.goToNextModifiedBaseRange(r => !viewModel.model.isHandled(r).get());
    }
}
exports.GoToNextUnhandledConflict = GoToNextUnhandledConflict;
class GoToPreviousUnhandledConflict extends MergeEditorAction {
    constructor() {
        super({
            id: 'merge.goToPreviousUnhandledConflict',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('merge.goToPreviousUnhandledConflict', "Go to Previous Unhandled Conflict"),
            icon: codicons_js_1.Codicon.arrowUp,
            menu: [
                {
                    id: actions_js_1.MenuId.EditorTitle,
                    when: mergeEditor_js_2.ctxIsMergeEditor,
                    group: 'navigation',
                    order: 2
                },
            ],
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
        });
    }
    runWithViewModel(viewModel) {
        viewModel.model.telemetry.reportNavigationToPreviousConflict();
        viewModel.goToPreviousModifiedBaseRange(r => !viewModel.model.isHandled(r).get());
    }
}
exports.GoToPreviousUnhandledConflict = GoToPreviousUnhandledConflict;
class ToggleActiveConflictInput1 extends MergeEditorAction {
    constructor() {
        super({
            id: 'merge.toggleActiveConflictInput1',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('merge.toggleCurrentConflictFromLeft', "Toggle Current Conflict from Left"),
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
        });
    }
    runWithViewModel(viewModel) {
        viewModel.toggleActiveConflict(1);
    }
}
exports.ToggleActiveConflictInput1 = ToggleActiveConflictInput1;
class ToggleActiveConflictInput2 extends MergeEditorAction {
    constructor() {
        super({
            id: 'merge.toggleActiveConflictInput2',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('merge.toggleCurrentConflictFromRight', "Toggle Current Conflict from Right"),
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
        });
    }
    runWithViewModel(viewModel) {
        viewModel.toggleActiveConflict(2);
    }
}
exports.ToggleActiveConflictInput2 = ToggleActiveConflictInput2;
class CompareInput1WithBaseCommand extends MergeEditorAction {
    constructor() {
        super({
            id: 'mergeEditor.compareInput1WithBase',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('mergeEditor.compareInput1WithBase', "Compare Input 1 With Base"),
            shortTitle: (0, nls_js_1.localize)('mergeEditor.compareWithBase', 'Compare With Base'),
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
            menu: { id: actions_js_1.MenuId.MergeInput1Toolbar, group: 'primary' },
            icon: codicons_js_1.Codicon.compareChanges,
        });
    }
    runWithViewModel(viewModel, accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        mergeEditorCompare(viewModel, editorService, 1);
    }
}
exports.CompareInput1WithBaseCommand = CompareInput1WithBaseCommand;
class CompareInput2WithBaseCommand extends MergeEditorAction {
    constructor() {
        super({
            id: 'mergeEditor.compareInput2WithBase',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('mergeEditor.compareInput2WithBase', "Compare Input 2 With Base"),
            shortTitle: (0, nls_js_1.localize)('mergeEditor.compareWithBase', 'Compare With Base'),
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
            menu: { id: actions_js_1.MenuId.MergeInput2Toolbar, group: 'primary' },
            icon: codicons_js_1.Codicon.compareChanges,
        });
    }
    runWithViewModel(viewModel, accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        mergeEditorCompare(viewModel, editorService, 2);
    }
}
exports.CompareInput2WithBaseCommand = CompareInput2WithBaseCommand;
async function mergeEditorCompare(viewModel, editorService, inputNumber) {
    editorService.openEditor(editorService.activeEditor, { pinned: true });
    const model = viewModel.model;
    const base = model.base;
    const input = inputNumber === 1 ? viewModel.inputCodeEditorView1.editor : viewModel.inputCodeEditorView2.editor;
    const lineNumber = input.getPosition().lineNumber;
    await editorService.openEditor({
        original: { resource: base.uri },
        modified: { resource: input.getModel().uri },
        options: {
            selection: {
                startLineNumber: lineNumber,
                startColumn: 1,
            },
            revealIfOpened: true,
            revealIfVisible: true,
        }
    });
}
class OpenBaseFile extends MergeEditorAction {
    constructor() {
        super({
            id: 'merge.openBaseEditor',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('merge.openBaseEditor', "Open Base File"),
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
        });
    }
    runWithViewModel(viewModel, accessor) {
        const openerService = accessor.get(opener_js_1.IOpenerService);
        openerService.open(viewModel.model.base.uri);
    }
}
exports.OpenBaseFile = OpenBaseFile;
class AcceptAllInput1 extends MergeEditorAction {
    constructor() {
        super({
            id: 'merge.acceptAllInput1',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('merge.acceptAllInput1', "Accept All Incoming Changes from Left"),
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
            menu: { id: actions_js_1.MenuId.MergeInput1Toolbar, group: 'primary' },
            icon: codicons_js_1.Codicon.checkAll,
        });
    }
    runWithViewModel(viewModel) {
        viewModel.acceptAll(1);
    }
}
exports.AcceptAllInput1 = AcceptAllInput1;
class AcceptAllInput2 extends MergeEditorAction {
    constructor() {
        super({
            id: 'merge.acceptAllInput2',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('merge.acceptAllInput2', "Accept All Current Changes from Right"),
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
            menu: { id: actions_js_1.MenuId.MergeInput2Toolbar, group: 'primary' },
            icon: codicons_js_1.Codicon.checkAll,
        });
    }
    runWithViewModel(viewModel) {
        viewModel.acceptAll(2);
    }
}
exports.AcceptAllInput2 = AcceptAllInput2;
class ResetToBaseAndAutoMergeCommand extends MergeEditorAction {
    constructor() {
        super({
            id: 'mergeEditor.resetResultToBaseAndAutoMerge',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('mergeEditor.resetResultToBaseAndAutoMerge', "Reset Result"),
            shortTitle: (0, nls_js_1.localize)('mergeEditor.resetResultToBaseAndAutoMerge.short', 'Reset'),
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
            menu: { id: actions_js_1.MenuId.MergeInputResultToolbar, group: 'primary' },
            icon: codicons_js_1.Codicon.discard,
        });
    }
    runWithViewModel(viewModel, accessor) {
        viewModel.model.reset();
    }
}
exports.ResetToBaseAndAutoMergeCommand = ResetToBaseAndAutoMergeCommand;
class ResetCloseWithConflictsChoice extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'mergeEditor.resetCloseWithConflictsChoice',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('mergeEditor.resetChoice', "Reset Choice for \'Close with Conflicts\'"),
            f1: true,
        });
    }
    run(accessor) {
        accessor.get(storage_js_1.IStorageService).remove(mergeEditor_js_2.StorageCloseWithConflicts, storage_js_1.StorageScope.PROFILE);
    }
}
exports.ResetCloseWithConflictsChoice = ResetCloseWithConflictsChoice;
class AcceptAllCombination extends MergeEditorAction2 {
    constructor() {
        super({
            id: 'mergeEditor.acceptAllCombination',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('mergeEditor.acceptAllCombination', "Accept All Combination"),
            f1: true,
        });
    }
    runWithMergeEditor(context, accessor, ...args) {
        const { viewModel } = context;
        const modifiedBaseRanges = viewModel.model.modifiedBaseRanges.get();
        const model = viewModel.model;
        (0, observable_js_1.transaction)((tx) => {
            for (const m of modifiedBaseRanges) {
                const state = model.getState(m).get();
                if (state.kind !== modifiedBaseRange_js_1.ModifiedBaseRangeStateKind.unrecognized && !state.isInputIncluded(1) && (!state.isInputIncluded(2) || !viewModel.shouldUseAppendInsteadOfAccept.get()) && m.canBeCombined) {
                    model.setState(m, state
                        .withInputValue(1, true)
                        .withInputValue(2, true, true), true, tx);
                    model.telemetry.reportSmartCombinationInvoked(state.includesInput(2));
                }
            }
        });
        return { success: true };
    }
}
exports.AcceptAllCombination = AcceptAllCombination;
// this is an API command
class AcceptMerge extends MergeEditorAction2 {
    constructor() {
        super({
            id: 'mergeEditor.acceptMerge',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('mergeEditor.acceptMerge', "Complete Merge"),
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
            keybinding: [
                {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Enter,
                    weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib,
                    when: mergeEditor_js_2.ctxIsMergeEditor,
                }
            ]
        });
    }
    async runWithMergeEditor({ inputModel, editorIdentifier, viewModel }, accessor) {
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const editorService = accessor.get(editorService_js_1.IEditorService);
        if (viewModel.model.unhandledConflictsCount.get() > 0) {
            const { confirmed } = await dialogService.confirm({
                message: (0, nls_js_1.localize)('mergeEditor.acceptMerge.unhandledConflicts.message', "Do you want to complete the merge of {0}?", (0, resources_js_1.basename)(inputModel.resultUri)),
                detail: (0, nls_js_1.localize)('mergeEditor.acceptMerge.unhandledConflicts.detail', "The file contains unhandled conflicts."),
                primaryButton: (0, nls_js_1.localize)({ key: 'mergeEditor.acceptMerge.unhandledConflicts.accept', comment: ['&& denotes a mnemonic'] }, "&&Complete with Conflicts")
            });
            if (!confirmed) {
                return {
                    successful: false
                };
            }
        }
        await inputModel.accept();
        await editorService.closeEditor(editorIdentifier);
        return {
            successful: true
        };
    }
}
exports.AcceptMerge = AcceptMerge;
class ToggleBetweenInputs extends MergeEditorAction2 {
    constructor() {
        super({
            id: 'mergeEditor.toggleBetweenInputs',
            category: mergeEditorCategory,
            title: (0, nls_js_1.localize2)('mergeEditor.toggleBetweenInputs', "Toggle Between Merge Editor Inputs"),
            f1: true,
            precondition: mergeEditor_js_2.ctxIsMergeEditor,
            keybinding: [
                {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyT,
                    // Override reopen closed editor
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 10,
                    when: mergeEditor_js_2.ctxIsMergeEditor,
                }
            ]
        });
    }
    runWithMergeEditor({ viewModel }, accessor) {
        const input1IsFocused = viewModel.inputCodeEditorView1.editor.hasWidgetFocus();
        // Toggle focus between inputs
        if (input1IsFocused) {
            viewModel.inputCodeEditorView2.editor.focus();
        }
        else {
            viewModel.inputCodeEditorView1.editor.focus();
        }
    }
}
exports.ToggleBetweenInputs = ToggleBetweenInputs;
