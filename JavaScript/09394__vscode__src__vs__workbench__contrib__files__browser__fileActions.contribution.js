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
exports.revealInSideBarCommand = void 0;
exports.appendEditorTitleContextMenuItem = appendEditorTitleContextMenuItem;
exports.appendToCommandPalette = appendToCommandPalette;
const nls = __importStar(require("../../../../nls.js"));
const fileActions_js_1 = require("./fileActions.js");
const textFileSaveErrorHandler_js_1 = require("./editors/textFileSaveErrorHandler.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const fileCommands_js_1 = require("./fileCommands.js");
const fileConstants_js_1 = require("./fileConstants.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const files_js_1 = require("../common/files.js");
const workspaceCommands_js_1 = require("../../../browser/actions/workspaceCommands.js");
const editorCommands_js_1 = require("../../../browser/parts/editor/editorCommands.js");
const filesConfigurationService_js_1 = require("../../../services/filesConfiguration/common/filesConfigurationService.js");
const listService_js_1 = require("../../../../platform/list/browser/listService.js");
const network_js_1 = require("../../../../base/common/network.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
const contextkeys_js_2 = require("../../../../platform/contextkey/common/contextkeys.js");
const files_js_2 = require("./files.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
// Contribute Global Actions
(0, actions_js_1.registerAction2)(fileActions_js_1.GlobalCompareResourcesAction);
(0, actions_js_1.registerAction2)(fileActions_js_1.FocusFilesExplorer);
(0, actions_js_1.registerAction2)(fileActions_js_1.ShowActiveFileInExplorer);
(0, actions_js_1.registerAction2)(fileActions_js_1.CompareWithClipboardAction);
(0, actions_js_1.registerAction2)(fileActions_js_1.CompareNewUntitledTextFilesAction);
(0, actions_js_1.registerAction2)(fileActions_js_1.ToggleAutoSaveAction);
(0, actions_js_1.registerAction2)(fileActions_js_1.OpenActiveFileInEmptyWorkspace);
(0, actions_js_1.registerAction2)(fileActions_js_1.SetActiveEditorReadonlyInSession);
(0, actions_js_1.registerAction2)(fileActions_js_1.SetActiveEditorWriteableInSession);
(0, actions_js_1.registerAction2)(fileActions_js_1.ToggleActiveEditorReadonlyInSession);
(0, actions_js_1.registerAction2)(fileActions_js_1.ResetActiveEditorReadonlyInSession);
// Commands
commands_js_1.CommandsRegistry.registerCommand('_files.windowOpen', fileCommands_js_1.openWindowCommand);
commands_js_1.CommandsRegistry.registerCommand('_files.newWindow', fileCommands_js_1.newWindowCommand);
const explorerCommandsWeightBonus = 10; // give our commands a little bit more weight over other default list/tree commands
const RENAME_ID = 'renameFile';
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: RENAME_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + explorerCommandsWeightBonus,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.FilesExplorerFocusCondition, files_js_1.ExplorerRootContext.toNegated(), files_js_1.ExplorerResourceWritableContext),
    primary: keyCodes_js_1.KeyCode.F2,
    mac: {
        primary: keyCodes_js_1.KeyCode.Enter
    },
    handler: fileActions_js_1.renameHandler
});
const MOVE_FILE_TO_TRASH_ID = 'moveFileToTrash';
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: MOVE_FILE_TO_TRASH_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + explorerCommandsWeightBonus,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.FilesExplorerFocusCondition, files_js_1.ExplorerResourceMoveableToTrash),
    primary: keyCodes_js_1.KeyCode.Delete,
    mac: {
        primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backspace,
        secondary: [keyCodes_js_1.KeyCode.Delete]
    },
    handler: fileActions_js_1.moveFileToTrashHandler
});
const DELETE_FILE_ID = 'deleteFile';
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: DELETE_FILE_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + explorerCommandsWeightBonus,
    when: files_js_1.FilesExplorerFocusCondition,
    primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Delete,
    mac: {
        primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.Backspace
    },
    handler: fileActions_js_1.deleteFileHandler
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: DELETE_FILE_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + explorerCommandsWeightBonus,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.FilesExplorerFocusCondition, files_js_1.ExplorerResourceMoveableToTrash.toNegated()),
    primary: keyCodes_js_1.KeyCode.Delete,
    mac: {
        primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backspace
    },
    handler: fileActions_js_1.deleteFileHandler
});
const CUT_FILE_ID = 'filesExplorer.cut';
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: CUT_FILE_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + explorerCommandsWeightBonus,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.FilesExplorerFocusCondition, files_js_1.ExplorerRootContext.toNegated(), files_js_1.ExplorerResourceWritableContext),
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyX,
    handler: fileActions_js_1.cutFileHandler,
});
const COPY_FILE_ID = 'filesExplorer.copy';
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: COPY_FILE_ID,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + explorerCommandsWeightBonus,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.FilesExplorerFocusCondition, files_js_1.ExplorerRootContext.toNegated()),
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyC,
    handler: fileActions_js_1.copyFileHandler,
});
const PASTE_FILE_ID = 'filesExplorer.paste';
commands_js_1.CommandsRegistry.registerCommand(PASTE_FILE_ID, fileActions_js_1.pasteFileHandler);
keybindingsRegistry_js_1.KeybindingsRegistry.registerKeybindingRule({
    id: `^${PASTE_FILE_ID}`, // the `^` enables pasting files into the explorer by preventing default bubble up
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + explorerCommandsWeightBonus,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.FilesExplorerFocusCondition, files_js_1.ExplorerResourceWritableContext),
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyV,
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: 'filesExplorer.cancelCut',
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + explorerCommandsWeightBonus,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.FilesExplorerFocusCondition, files_js_1.ExplorerResourceCut),
    primary: keyCodes_js_1.KeyCode.Escape,
    handler: async (accessor) => {
        const explorerService = accessor.get(files_js_2.IExplorerService);
        await explorerService.setToCopy([], true);
    }
});
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: 'filesExplorer.openFilePreserveFocus',
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + explorerCommandsWeightBonus,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.FilesExplorerFocusCondition, files_js_1.ExplorerFolderContext.toNegated()),
    primary: keyCodes_js_1.KeyCode.Space,
    handler: fileActions_js_1.openFilePreserveFocusHandler
});
const copyPathCommand = {
    id: fileConstants_js_1.COPY_PATH_COMMAND_ID,
    title: nls.localize('copyPath', "Copy Path")
};
const copyRelativePathCommand = {
    id: fileConstants_js_1.COPY_RELATIVE_PATH_COMMAND_ID,
    title: nls.localize('copyRelativePath', "Copy Relative Path")
};
exports.revealInSideBarCommand = {
    id: fileConstants_js_1.REVEAL_IN_EXPLORER_COMMAND_ID,
    title: nls.localize('revealInSideBar', "Reveal in Explorer View")
};
// Editor Title Context Menu
appendEditorTitleContextMenuItem(fileConstants_js_1.COPY_PATH_COMMAND_ID, copyPathCommand.title, contextkeys_js_1.ResourceContextKey.IsFileSystemResource, '1_cutcopypaste', true);
appendEditorTitleContextMenuItem(fileConstants_js_1.COPY_RELATIVE_PATH_COMMAND_ID, copyRelativePathCommand.title, contextkeys_js_1.ResourceContextKey.IsFileSystemResource, '1_cutcopypaste', true);
appendEditorTitleContextMenuItem(exports.revealInSideBarCommand.id, exports.revealInSideBarCommand.title, contextkeys_js_1.ResourceContextKey.IsFileSystemResource, '2_files', false, 1);
function appendEditorTitleContextMenuItem(id, title, when, group, supportsMultiSelect, order) {
    const precondition = supportsMultiSelect !== true ? contextkeys_js_1.MultipleEditorsSelectedInGroupContext.negate() : undefined;
    // Menu
    actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.EditorTitleContext, {
        command: { id, title, precondition },
        when,
        group,
        order,
    });
}
// Editor Title Menu for Conflict Resolution
appendSaveConflictEditorTitleAction('workbench.files.action.acceptLocalChanges', nls.localize('acceptLocalChanges', "Use your changes and overwrite file contents"), codicons_js_1.Codicon.check, -10, textFileSaveErrorHandler_js_1.acceptLocalChangesCommand);
appendSaveConflictEditorTitleAction('workbench.files.action.revertLocalChanges', nls.localize('revertLocalChanges', "Discard your changes and revert to file contents"), codicons_js_1.Codicon.discard, -9, textFileSaveErrorHandler_js_1.revertLocalChangesCommand);
function appendSaveConflictEditorTitleAction(id, title, icon, order, command) {
    // Command
    commands_js_1.CommandsRegistry.registerCommand(id, command);
    // Action
    actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.EditorTitle, {
        command: { id, title, icon },
        when: contextkey_js_1.ContextKeyExpr.equals(textFileSaveErrorHandler_js_1.CONFLICT_RESOLUTION_CONTEXT, true),
        group: 'navigation',
        order
    });
}
// Menu registration - command palette
function appendToCommandPalette({ id, title, category, metadata }, when) {
    actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.CommandPalette, {
        command: {
            id,
            title,
            category,
            metadata
        },
        when
    });
}
appendToCommandPalette({
    id: fileConstants_js_1.COPY_PATH_COMMAND_ID,
    title: nls.localize2('copyPathOfActive', "Copy Path of Active File"),
    category: actionCommonCategories_js_1.Categories.File
});
appendToCommandPalette({
    id: fileConstants_js_1.COPY_RELATIVE_PATH_COMMAND_ID,
    title: nls.localize2('copyRelativePathOfActive', "Copy Relative Path of Active File"),
    category: actionCommonCategories_js_1.Categories.File
});
appendToCommandPalette({
    id: fileConstants_js_1.SAVE_FILE_COMMAND_ID,
    title: fileConstants_js_1.SAVE_FILE_LABEL,
    category: actionCommonCategories_js_1.Categories.File
});
appendToCommandPalette({
    id: fileConstants_js_1.SAVE_FILE_WITHOUT_FORMATTING_COMMAND_ID,
    title: fileConstants_js_1.SAVE_FILE_WITHOUT_FORMATTING_LABEL,
    category: actionCommonCategories_js_1.Categories.File
});
appendToCommandPalette({
    id: fileConstants_js_1.SAVE_ALL_IN_GROUP_COMMAND_ID,
    title: nls.localize2('saveAllInGroup', "Save All in Group"),
    category: actionCommonCategories_js_1.Categories.File
});
appendToCommandPalette({
    id: fileConstants_js_1.SAVE_FILES_COMMAND_ID,
    title: nls.localize2('saveFiles', "Save All Files"),
    category: actionCommonCategories_js_1.Categories.File
});
appendToCommandPalette({
    id: fileConstants_js_1.REVERT_FILE_COMMAND_ID,
    title: nls.localize2('revert', "Revert File"),
    category: actionCommonCategories_js_1.Categories.File
});
appendToCommandPalette({
    id: fileConstants_js_1.COMPARE_WITH_SAVED_COMMAND_ID,
    title: nls.localize2('compareActiveWithSaved', "Compare Active File with Saved"),
    category: actionCommonCategories_js_1.Categories.File,
    metadata: {
        description: nls.localize2('compareActiveWithSavedMeta', "Opens a new diff editor to compare the active file with the version on disk.")
    }
});
appendToCommandPalette({
    id: fileConstants_js_1.SAVE_FILE_AS_COMMAND_ID,
    title: fileConstants_js_1.SAVE_FILE_AS_LABEL,
    category: actionCommonCategories_js_1.Categories.File
});
appendToCommandPalette({
    id: fileActions_js_1.NEW_FILE_COMMAND_ID,
    title: fileActions_js_1.NEW_FILE_LABEL,
    category: actionCommonCategories_js_1.Categories.File
}, contextkeys_js_1.WorkspaceFolderCountContext.notEqualsTo('0'));
appendToCommandPalette({
    id: fileActions_js_1.NEW_FOLDER_COMMAND_ID,
    title: fileActions_js_1.NEW_FOLDER_LABEL,
    category: actionCommonCategories_js_1.Categories.File,
    metadata: { description: nls.localize2('newFolderDescription', "Create a new folder or directory") }
}, contextkeys_js_1.WorkspaceFolderCountContext.notEqualsTo('0'));
appendToCommandPalette({
    id: fileConstants_js_1.NEW_UNTITLED_FILE_COMMAND_ID,
    title: fileConstants_js_1.NEW_UNTITLED_FILE_LABEL,
    category: actionCommonCategories_js_1.Categories.File
});
// Menu registration - open editors
const isFileOrUntitledResourceContextKey = contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.ResourceContextKey.IsFileSystemResource, contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.untitled));
const openToSideCommand = {
    id: fileConstants_js_1.OPEN_TO_SIDE_COMMAND_ID,
    title: nls.localize('openToSide', "Open to the Side")
};
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: 'navigation',
    order: 10,
    command: openToSideCommand,
    when: isFileOrUntitledResourceContextKey
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '1_open',
    order: 10,
    command: {
        id: editorCommands_js_1.REOPEN_WITH_COMMAND_ID,
        title: nls.localize('reopenWith', "Reopen Editor With...")
    },
    when: contextkey_js_1.ContextKeyExpr.and(
    // Editors with Available Choices to Open With
    contextkeys_js_1.ActiveEditorAvailableEditorIdsContext, 
    // Not: editor groups
    fileConstants_js_1.OpenEditorsGroupContext.toNegated())
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '1_cutcopypaste',
    order: 10,
    command: copyPathCommand,
    when: contextkeys_js_1.ResourceContextKey.IsFileSystemResource
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '1_cutcopypaste',
    order: 20,
    command: copyRelativePathCommand,
    when: contextkeys_js_1.ResourceContextKey.IsFileSystemResource
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '2_save',
    order: 10,
    command: {
        id: fileConstants_js_1.SAVE_FILE_COMMAND_ID,
        title: fileConstants_js_1.SAVE_FILE_LABEL,
        precondition: fileConstants_js_1.OpenEditorsDirtyEditorContext
    },
    when: contextkey_js_1.ContextKeyExpr.or(
    // Untitled Editors
    contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.untitled), 
    // Or:
    contextkey_js_1.ContextKeyExpr.and(
    // Not: editor groups
    fileConstants_js_1.OpenEditorsGroupContext.toNegated(), 
    // Not: readonly editors
    fileConstants_js_1.OpenEditorsReadonlyEditorContext.toNegated(), 
    // Not: auto save after short delay
    filesConfigurationService_js_1.AutoSaveAfterShortDelayContext.toNegated()))
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '2_save',
    order: 20,
    command: {
        id: fileConstants_js_1.REVERT_FILE_COMMAND_ID,
        title: nls.localize('revert', "Revert File"),
        precondition: fileConstants_js_1.OpenEditorsDirtyEditorContext
    },
    when: contextkey_js_1.ContextKeyExpr.and(
    // Not: editor groups
    fileConstants_js_1.OpenEditorsGroupContext.toNegated(), 
    // Not: readonly editors
    fileConstants_js_1.OpenEditorsReadonlyEditorContext.toNegated(), 
    // Not: untitled editors (revert closes them)
    contextkeys_js_1.ResourceContextKey.Scheme.notEqualsTo(network_js_1.Schemas.untitled), 
    // Not: auto save after short delay
    filesConfigurationService_js_1.AutoSaveAfterShortDelayContext.toNegated())
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '2_save',
    order: 30,
    command: {
        id: fileConstants_js_1.SAVE_ALL_IN_GROUP_COMMAND_ID,
        title: nls.localize('saveAll', "Save All"),
        precondition: contextkeys_js_1.DirtyWorkingCopiesContext
    },
    // Editor Group
    when: fileConstants_js_1.OpenEditorsGroupContext
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '3_compare',
    order: 10,
    command: {
        id: fileConstants_js_1.COMPARE_WITH_SAVED_COMMAND_ID,
        title: nls.localize('compareWithSaved', "Compare with Saved"),
        precondition: fileConstants_js_1.OpenEditorsDirtyEditorContext
    },
    when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ResourceContextKey.IsFileSystemResource, filesConfigurationService_js_1.AutoSaveAfterShortDelayContext.toNegated(), listService_js_1.WorkbenchListDoubleSelection.toNegated())
});
const compareResourceCommand = {
    id: fileConstants_js_1.COMPARE_RESOURCE_COMMAND_ID,
    title: nls.localize('compareWithSelected', "Compare with Selected")
};
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '3_compare',
    order: 20,
    command: compareResourceCommand,
    when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ResourceContextKey.HasResource, fileConstants_js_1.ResourceSelectedForCompareContext, isFileOrUntitledResourceContextKey, listService_js_1.WorkbenchListDoubleSelection.toNegated())
});
const selectForCompareCommand = {
    id: fileConstants_js_1.SELECT_FOR_COMPARE_COMMAND_ID,
    title: nls.localize('compareSource', "Select for Compare")
};
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '3_compare',
    order: 30,
    command: selectForCompareCommand,
    when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ResourceContextKey.HasResource, isFileOrUntitledResourceContextKey, listService_js_1.WorkbenchListDoubleSelection.toNegated())
});
const compareSelectedCommand = {
    id: fileConstants_js_1.COMPARE_SELECTED_COMMAND_ID,
    title: nls.localize('compareSelected', "Compare Selected")
};
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '3_compare',
    order: 30,
    command: compareSelectedCommand,
    when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ResourceContextKey.HasResource, listService_js_1.WorkbenchListDoubleSelection, fileConstants_js_1.OpenEditorsSelectedFileOrUntitledContext)
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.EditorTitleContext, {
    group: '1_compare',
    order: 30,
    command: compareSelectedCommand,
    when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ResourceContextKey.HasResource, contextkeys_js_1.TwoEditorsSelectedInGroupContext, contextkeys_js_1.SelectedEditorsInGroupFileOrUntitledResourceContextKey)
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '4_close',
    order: 10,
    command: {
        id: editorCommands_js_1.CLOSE_EDITOR_COMMAND_ID,
        title: nls.localize('close', "Close")
    },
    when: fileConstants_js_1.OpenEditorsGroupContext.toNegated()
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '4_close',
    order: 20,
    command: {
        id: editorCommands_js_1.CLOSE_OTHER_EDITORS_IN_GROUP_COMMAND_ID,
        title: nls.localize('closeOthers', "Close Others")
    },
    when: fileConstants_js_1.OpenEditorsGroupContext.toNegated()
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '4_close',
    order: 30,
    command: {
        id: editorCommands_js_1.CLOSE_SAVED_EDITORS_COMMAND_ID,
        title: nls.localize('closeSaved', "Close Saved")
    }
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.OpenEditorsContext, {
    group: '4_close',
    order: 40,
    command: {
        id: editorCommands_js_1.CLOSE_EDITORS_IN_GROUP_COMMAND_ID,
        title: nls.localize('closeAll', "Close All")
    }
});
// Menu registration - explorer
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: 'navigation',
    order: 4,
    command: {
        id: fileActions_js_1.NEW_FILE_COMMAND_ID,
        title: fileActions_js_1.NEW_FILE_LABEL,
        precondition: files_js_1.ExplorerResourceWritableContext
    },
    when: files_js_1.ExplorerFolderContext
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: 'navigation',
    order: 6,
    command: {
        id: fileActions_js_1.NEW_FOLDER_COMMAND_ID,
        title: fileActions_js_1.NEW_FOLDER_LABEL,
        precondition: files_js_1.ExplorerResourceWritableContext
    },
    when: files_js_1.ExplorerFolderContext
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: 'navigation',
    order: 10,
    command: openToSideCommand,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerFolderContext.toNegated(), contextkeys_js_1.ResourceContextKey.HasResource)
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: 'navigation',
    order: 20,
    command: {
        id: fileConstants_js_1.OPEN_WITH_EXPLORER_COMMAND_ID,
        title: nls.localize('explorerOpenWith', "Open With..."),
    },
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerFolderContext.toNegated(), files_js_1.ExplorerResourceAvailableEditorIdsContext),
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '3_compare',
    order: 20,
    command: compareResourceCommand,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerFolderContext.toNegated(), contextkeys_js_1.ResourceContextKey.HasResource, fileConstants_js_1.ResourceSelectedForCompareContext, listService_js_1.WorkbenchListDoubleSelection.toNegated())
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '3_compare',
    order: 30,
    command: selectForCompareCommand,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerFolderContext.toNegated(), contextkeys_js_1.ResourceContextKey.HasResource, listService_js_1.WorkbenchListDoubleSelection.toNegated())
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '3_compare',
    order: 30,
    command: compareSelectedCommand,
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerFolderContext.toNegated(), contextkeys_js_1.ResourceContextKey.HasResource, listService_js_1.WorkbenchListDoubleSelection)
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '5_cutcopypaste',
    order: 8,
    command: {
        id: CUT_FILE_ID,
        title: nls.localize('cut', "Cut"),
    },
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerRootContext.toNegated(), files_js_1.ExplorerResourceWritableContext)
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '5_cutcopypaste',
    order: 10,
    command: {
        id: COPY_FILE_ID,
        title: fileActions_js_1.COPY_FILE_LABEL,
    },
    when: files_js_1.ExplorerRootContext.toNegated()
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '5_cutcopypaste',
    order: 20,
    command: {
        id: PASTE_FILE_ID,
        title: fileActions_js_1.PASTE_FILE_LABEL,
        precondition: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerResourceWritableContext, fileActions_js_1.FileCopiedContext)
    },
    when: files_js_1.ExplorerFolderContext
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, ({
    group: '5b_importexport',
    order: 10,
    command: {
        id: fileActions_js_1.DOWNLOAD_COMMAND_ID,
        title: fileActions_js_1.DOWNLOAD_LABEL
    },
    when: contextkey_js_1.ContextKeyExpr.or(
    // native: for any remote resource
    contextkey_js_1.ContextKeyExpr.and(contextkeys_js_2.IsWebContext.toNegated(), contextkeys_js_1.ResourceContextKey.Scheme.notEqualsTo(network_js_1.Schemas.file)), 
    // web: for any files
    contextkey_js_1.ContextKeyExpr.and(contextkeys_js_2.IsWebContext, files_js_1.ExplorerFolderContext.toNegated(), files_js_1.ExplorerRootContext.toNegated()), 
    // web: for any folders if file system API support is provided
    contextkey_js_1.ContextKeyExpr.and(contextkeys_js_2.IsWebContext, contextkeys_js_1.HasWebFileSystemAccess))
}));
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, ({
    group: '5b_importexport',
    order: 20,
    command: {
        id: fileActions_js_1.UPLOAD_COMMAND_ID,
        title: fileActions_js_1.UPLOAD_LABEL,
    },
    when: contextkey_js_1.ContextKeyExpr.and(
    // only in web
    contextkeys_js_2.IsWebContext, 
    // only on folders
    files_js_1.ExplorerFolderContext, 
    // only on writable folders
    files_js_1.ExplorerResourceWritableContext)
}));
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '6_copypath',
    order: 10,
    command: copyPathCommand,
    when: contextkeys_js_1.ResourceContextKey.IsFileSystemResource
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '6_copypath',
    order: 20,
    command: copyRelativePathCommand,
    when: contextkeys_js_1.ResourceContextKey.IsFileSystemResource
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '2_workspace',
    order: 10,
    command: {
        id: workspaceCommands_js_1.ADD_ROOT_FOLDER_COMMAND_ID,
        title: workspaceCommands_js_1.ADD_ROOT_FOLDER_LABEL,
    },
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerRootContext, contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.EnterMultiRootWorkspaceSupportContext, contextkeys_js_1.WorkbenchStateContext.isEqualTo('workspace')))
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '2_workspace',
    order: 30,
    command: {
        id: fileConstants_js_1.REMOVE_ROOT_FOLDER_COMMAND_ID,
        title: fileConstants_js_1.REMOVE_ROOT_FOLDER_LABEL,
    },
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerRootContext, files_js_1.ExplorerFolderContext, contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.WorkspaceFolderCountContext.notEqualsTo('0'), contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.EnterMultiRootWorkspaceSupportContext, contextkeys_js_1.WorkbenchStateContext.isEqualTo('workspace'))))
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '7_modification',
    order: 10,
    command: {
        id: RENAME_ID,
        title: fileActions_js_1.TRIGGER_RENAME_LABEL,
        precondition: files_js_1.ExplorerResourceWritableContext,
    },
    when: files_js_1.ExplorerRootContext.toNegated()
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '7_modification',
    order: 20,
    command: {
        id: MOVE_FILE_TO_TRASH_ID,
        title: fileActions_js_1.MOVE_FILE_TO_TRASH_LABEL
    },
    alt: {
        id: DELETE_FILE_ID,
        title: nls.localize('deleteFile', "Delete Permanently")
    },
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerRootContext.toNegated(), files_js_1.ExplorerResourceMoveableToTrash)
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ExplorerContext, {
    group: '7_modification',
    order: 20,
    command: {
        id: DELETE_FILE_ID,
        title: nls.localize('deleteFile', "Delete Permanently")
    },
    when: contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerRootContext.toNegated(), files_js_1.ExplorerResourceMoveableToTrash.toNegated())
});
// Empty Editor Group / Editor Tabs Container Context Menu
for (const menuId of [actions_js_1.MenuId.EmptyEditorGroupContext, actions_js_1.MenuId.EditorTabsBarContext]) {
    actions_js_1.MenuRegistry.appendMenuItem(menuId, { command: { id: fileConstants_js_1.NEW_UNTITLED_FILE_COMMAND_ID, title: nls.localize('newFile', "New Text File") }, group: '1_file', order: 10 });
    actions_js_1.MenuRegistry.appendMenuItem(menuId, { command: { id: 'workbench.action.quickOpen', title: nls.localize('openFile', "Open File...") }, group: '1_file', order: 20 });
}
// File menu
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarFileMenu, {
    group: '1_new',
    command: {
        id: fileConstants_js_1.NEW_UNTITLED_FILE_COMMAND_ID,
        title: nls.localize({ key: 'miNewFile', comment: ['&& denotes a mnemonic'] }, "&&New Text File")
    },
    order: 1
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarFileMenu, {
    group: '4_save',
    command: {
        id: fileConstants_js_1.SAVE_FILE_COMMAND_ID,
        title: nls.localize({ key: 'miSave', comment: ['&& denotes a mnemonic'] }, "&&Save"),
        precondition: contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.ActiveEditorContext, contextkey_js_1.ContextKeyExpr.and(files_js_1.FoldersViewVisibleContext, contextkeys_js_1.SidebarFocusContext))
    },
    order: 1
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarFileMenu, {
    group: '4_save',
    command: {
        id: fileConstants_js_1.SAVE_FILE_AS_COMMAND_ID,
        title: nls.localize({ key: 'miSaveAs', comment: ['&& denotes a mnemonic'] }, "Save &&As..."),
        precondition: contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.ActiveEditorContext, contextkey_js_1.ContextKeyExpr.and(files_js_1.FoldersViewVisibleContext, contextkeys_js_1.SidebarFocusContext))
    },
    order: 2
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarFileMenu, {
    group: '4_save',
    command: {
        id: fileConstants_js_1.SAVE_ALL_COMMAND_ID,
        title: nls.localize({ key: 'miSaveAll', comment: ['&& denotes a mnemonic'] }, "Save A&&ll"),
        precondition: contextkeys_js_1.DirtyWorkingCopiesContext
    },
    order: 3
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarFileMenu, {
    group: '5_autosave',
    command: {
        id: fileActions_js_1.ToggleAutoSaveAction.ID,
        title: nls.localize({ key: 'miAutoSave', comment: ['&& denotes a mnemonic'] }, "A&&uto Save"),
        toggled: contextkey_js_1.ContextKeyExpr.notEquals('config.files.autoSave', 'off')
    },
    order: 1
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarFileMenu, {
    group: '6_close',
    command: {
        id: fileConstants_js_1.REVERT_FILE_COMMAND_ID,
        title: nls.localize({ key: 'miRevert', comment: ['&& denotes a mnemonic'] }, "Re&&vert File"),
        precondition: contextkey_js_1.ContextKeyExpr.or(
        // Active editor can revert
        contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ActiveEditorCanRevertContext), 
        // Explorer focused but not on untitled
        contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ResourceContextKey.Scheme.notEqualsTo(network_js_1.Schemas.untitled), files_js_1.FoldersViewVisibleContext, contextkeys_js_1.SidebarFocusContext)),
    },
    order: 1
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarFileMenu, {
    group: '6_close',
    command: {
        id: editorCommands_js_1.CLOSE_EDITOR_COMMAND_ID,
        title: nls.localize({ key: 'miCloseEditor', comment: ['&& denotes a mnemonic'] }, "&&Close Editor"),
        precondition: contextkey_js_1.ContextKeyExpr.or(contextkeys_js_1.ActiveEditorContext, contextkey_js_1.ContextKeyExpr.and(files_js_1.FoldersViewVisibleContext, contextkeys_js_1.SidebarFocusContext))
    },
    order: 2
});
// Go to menu
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarGoMenu, {
    group: '3_global_nav',
    command: {
        id: 'workbench.action.quickOpen',
        title: nls.localize({ key: 'miGotoFile', comment: ['&& denotes a mnemonic'] }, "Go to &&File...")
    },
    order: 1
});
// Chat used attachment anchor context menu
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ChatAttachmentsContext, {
    group: 'navigation',
    order: 10,
    command: openToSideCommand,
    when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ResourceContextKey.IsFileSystemResource, files_js_1.ExplorerFolderContext.toNegated())
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ChatAttachmentsContext, {
    group: 'navigation',
    order: 20,
    command: exports.revealInSideBarCommand,
    when: contextkeys_js_1.ResourceContextKey.IsFileSystemResource
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ChatAttachmentsContext, {
    group: '1_cutcopypaste',
    order: 10,
    command: copyPathCommand,
    when: contextkeys_js_1.ResourceContextKey.IsFileSystemResource
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ChatAttachmentsContext, {
    group: '1_cutcopypaste',
    order: 20,
    command: copyRelativePathCommand,
    when: contextkeys_js_1.ResourceContextKey.IsFileSystemResource
});
// Chat resource anchor attachments/anchors context menu
for (const menuId of [actions_js_1.MenuId.ChatInlineResourceAnchorContext, actions_js_1.MenuId.ChatInputResourceAttachmentContext]) {
    actions_js_1.MenuRegistry.appendMenuItem(menuId, {
        group: 'navigation',
        order: 10,
        command: openToSideCommand,
        when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ResourceContextKey.HasResource, files_js_1.ExplorerFolderContext.toNegated())
    });
    actions_js_1.MenuRegistry.appendMenuItem(menuId, {
        group: 'navigation',
        order: 20,
        command: exports.revealInSideBarCommand,
        when: contextkeys_js_1.ResourceContextKey.IsFileSystemResource
    });
    actions_js_1.MenuRegistry.appendMenuItem(menuId, {
        group: '1_cutcopypaste',
        order: 10,
        command: copyPathCommand,
        when: contextkeys_js_1.ResourceContextKey.IsFileSystemResource
    });
    actions_js_1.MenuRegistry.appendMenuItem(menuId, {
        group: '1_cutcopypaste',
        order: 20,
        command: copyRelativePathCommand,
        when: contextkeys_js_1.ResourceContextKey.IsFileSystemResource
    });
}
