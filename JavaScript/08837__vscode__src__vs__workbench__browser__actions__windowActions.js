"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReloadWindowAction = exports.OpenRecentAction = exports.inRecentFilesPickerContextKey = void 0;
const nls_js_1 = require("../../../nls.js");
const dialogs_js_1 = require("../../../platform/dialogs/common/dialogs.js");
const actions_js_1 = require("../../../platform/actions/common/actions.js");
const keyCodes_js_1 = require("../../../base/common/keyCodes.js");
const contextkeys_js_1 = require("../../common/contextkeys.js");
const contextkeys_js_2 = require("../../../platform/contextkey/common/contextkeys.js");
const actionCommonCategories_js_1 = require("../../../platform/action/common/actionCommonCategories.js");
const keybindingsRegistry_js_1 = require("../../../platform/keybinding/common/keybindingsRegistry.js");
const quickInput_js_1 = require("../../../platform/quickinput/common/quickInput.js");
const workspace_js_1 = require("../../../platform/workspace/common/workspace.js");
const label_js_1 = require("../../../platform/label/common/label.js");
const keybinding_js_1 = require("../../../platform/keybinding/common/keybinding.js");
const model_js_1 = require("../../../editor/common/services/model.js");
const language_js_1 = require("../../../editor/common/languages/language.js");
const workspaces_js_1 = require("../../../platform/workspaces/common/workspaces.js");
const getIconClasses_js_1 = require("../../../editor/common/services/getIconClasses.js");
const files_js_1 = require("../../../platform/files/common/files.js");
const labels_js_1 = require("../../../base/common/labels.js");
const platform_js_1 = require("../../../base/common/platform.js");
const contextkey_js_1 = require("../../../platform/contextkey/common/contextkey.js");
const quickaccess_js_1 = require("../quickaccess.js");
const host_js_1 = require("../../services/host/browser/host.js");
const map_js_1 = require("../../../base/common/map.js");
const codicons_js_1 = require("../../../base/common/codicons.js");
const themables_js_1 = require("../../../base/common/themables.js");
const commands_js_1 = require("../../../platform/commands/common/commands.js");
const configuration_js_1 = require("../../../platform/configuration/common/configuration.js");
const backup_js_1 = require("../../../platform/backup/common/backup.js");
const dom_js_1 = require("../../../base/browser/dom.js");
exports.inRecentFilesPickerContextKey = 'inRecentFilesPicker';
class BaseOpenRecentAction extends actions_js_1.Action2 {
    constructor() {
        super(...arguments);
        this.removeFromRecentlyOpened = {
            iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.removeClose),
            tooltip: (0, nls_js_1.localize)('remove', "Remove from Recently Opened")
        };
        this.dirtyRecentlyOpenedFolder = {
            iconClass: 'dirty-workspace ' + themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.closeDirty),
            tooltip: (0, nls_js_1.localize)('dirtyRecentlyOpenedFolder', "Folder With Unsaved Files"),
            alwaysVisible: true
        };
        this.dirtyRecentlyOpenedWorkspace = {
            ...this.dirtyRecentlyOpenedFolder,
            tooltip: (0, nls_js_1.localize)('dirtyRecentlyOpenedWorkspace', "Workspace With Unsaved Files"),
        };
        this.windowOpenedRecentlyOpenedFolder = {
            iconClass: 'opened-workspace ' + themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.window),
            tooltip: (0, nls_js_1.localize)('openedRecentlyOpenedFolder', "Folder Opened in a Window"),
            alwaysVisible: true
        };
        this.windowOpenedRecentlyOpenedWorkspace = {
            ...this.windowOpenedRecentlyOpenedFolder,
            tooltip: (0, nls_js_1.localize)('openedRecentlyOpenedWorkspace', "Workspace Opened in a Window"),
        };
        this.activeWindowOpenedRecentlyOpenedFolder = {
            iconClass: 'opened-workspace ' + themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.windowActive),
            tooltip: (0, nls_js_1.localize)('activeOpenedRecentlyOpenedFolder', "Folder Opened in Active Window"),
            alwaysVisible: true
        };
        this.activeWindowOpenedRecentlyOpenedWorkspace = {
            ...this.activeWindowOpenedRecentlyOpenedFolder,
            tooltip: (0, nls_js_1.localize)('activeOpenedRecentlyOpenedWorkspace', "Workspace Opened in Active Window"),
        };
    }
    async run(accessor) {
        const workspacesService = accessor.get(workspaces_js_1.IWorkspacesService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const contextService = accessor.get(workspace_js_1.IWorkspaceContextService);
        const labelService = accessor.get(label_js_1.ILabelService);
        const keybindingService = accessor.get(keybinding_js_1.IKeybindingService);
        const modelService = accessor.get(model_js_1.IModelService);
        const languageService = accessor.get(language_js_1.ILanguageService);
        const hostService = accessor.get(host_js_1.IHostService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const [mainWindows, recentlyOpened, dirtyWorkspacesAndFolders] = await Promise.all([
            hostService.getWindows({ includeAuxiliaryWindows: false }),
            workspacesService.getRecentlyOpened(),
            workspacesService.getDirtyWorkspaces()
        ]);
        let hasWorkspaces = false;
        // Identify all folders and workspaces with unsaved files
        const dirtyFolders = new map_js_1.ResourceMap();
        const dirtyWorkspaces = new map_js_1.ResourceMap();
        for (const dirtyWorkspace of dirtyWorkspacesAndFolders) {
            if ((0, backup_js_1.isFolderBackupInfo)(dirtyWorkspace)) {
                dirtyFolders.set(dirtyWorkspace.folderUri, true);
            }
            else {
                dirtyWorkspaces.set(dirtyWorkspace.workspace.configPath, dirtyWorkspace.workspace);
                hasWorkspaces = true;
            }
        }
        // Identify all folders and workspaces opened in main windows
        const activeWindowId = (0, dom_js_1.getActiveWindow)().vscodeWindowId;
        const openedInWindows = new map_js_1.ResourceMap();
        for (const window of mainWindows) {
            const isActive = window.id === activeWindowId;
            if ((0, workspace_js_1.isSingleFolderWorkspaceIdentifier)(window.workspace)) {
                openedInWindows.set(window.workspace.uri, { isActive });
            }
            else if ((0, workspace_js_1.isWorkspaceIdentifier)(window.workspace)) {
                openedInWindows.set(window.workspace.configPath, { isActive });
            }
        }
        // Identify all recently opened folders and workspaces
        const recentFolders = new map_js_1.ResourceMap();
        const recentWorkspaces = new map_js_1.ResourceMap();
        for (const recent of recentlyOpened.workspaces) {
            if ((0, workspaces_js_1.isRecentFolder)(recent)) {
                recentFolders.set(recent.folderUri, true);
            }
            else {
                recentWorkspaces.set(recent.workspace.configPath, recent.workspace);
                hasWorkspaces = true;
            }
        }
        // Fill in all known recently opened workspaces
        const workspacePicks = [];
        for (const recent of recentlyOpened.workspaces) {
            const isDirty = (0, workspaces_js_1.isRecentFolder)(recent) ? dirtyFolders.has(recent.folderUri) : dirtyWorkspaces.has(recent.workspace.configPath);
            const windowState = (0, workspaces_js_1.isRecentFolder)(recent) ? openedInWindows.get(recent.folderUri) : openedInWindows.get(recent.workspace.configPath);
            workspacePicks.push(this.toQuickPick(modelService, languageService, labelService, recent, { isDirty, windowState }));
        }
        // Fill any backup workspace that is not yet shown at the end
        for (const dirtyWorkspaceOrFolder of dirtyWorkspacesAndFolders) {
            if ((0, backup_js_1.isFolderBackupInfo)(dirtyWorkspaceOrFolder) && !recentFolders.has(dirtyWorkspaceOrFolder.folderUri)) {
                workspacePicks.push(this.toQuickPick(modelService, languageService, labelService, dirtyWorkspaceOrFolder, { isDirty: true, windowState: undefined }));
            }
            else if ((0, backup_js_1.isWorkspaceBackupInfo)(dirtyWorkspaceOrFolder) && !recentWorkspaces.has(dirtyWorkspaceOrFolder.workspace.configPath)) {
                workspacePicks.push(this.toQuickPick(modelService, languageService, labelService, dirtyWorkspaceOrFolder, { isDirty: true, windowState: undefined }));
            }
        }
        const filePicks = recentlyOpened.files.map(p => this.toQuickPick(modelService, languageService, labelService, p, { isDirty: false, windowState: undefined }));
        // focus second entry if the first recent workspace is the current workspace
        const firstEntry = recentlyOpened.workspaces[0];
        const autoFocusSecondEntry = firstEntry && contextService.isCurrentWorkspace((0, workspaces_js_1.isRecentWorkspace)(firstEntry) ? firstEntry.workspace : firstEntry.folderUri);
        let keyMods;
        const workspaceSeparator = { type: 'separator', label: hasWorkspaces ? (0, nls_js_1.localize)('workspacesAndFolders', "folders & workspaces") : (0, nls_js_1.localize)('folders', "folders") };
        const fileSeparator = { type: 'separator', label: (0, nls_js_1.localize)('files', "files") };
        const picks = [workspaceSeparator, ...workspacePicks, fileSeparator, ...filePicks];
        const pick = await quickInputService.pick(picks, {
            contextKey: exports.inRecentFilesPickerContextKey,
            activeItem: [...workspacePicks, ...filePicks][autoFocusSecondEntry ? 1 : 0],
            placeHolder: platform_js_1.isMacintosh ? (0, nls_js_1.localize)('openRecentPlaceholderMac', "Select to open (hold Cmd-key to force new window or Option-key for same window)") : (0, nls_js_1.localize)('openRecentPlaceholder', "Select to open (hold Ctrl-key to force new window or Alt-key for same window)"),
            matchOnDescription: true,
            sortByLabel: false,
            onKeyMods: mods => keyMods = mods,
            quickNavigate: this.isQuickNavigate() ? { keybindings: keybindingService.lookupKeybindings(this.desc.id) } : undefined,
            hideInput: this.isQuickNavigate(),
            onDidTriggerItemButton: async (context) => {
                // Remove
                if (context.button === this.removeFromRecentlyOpened || context.button === this.windowOpenedRecentlyOpenedFolder || context.button === this.windowOpenedRecentlyOpenedWorkspace) {
                    await workspacesService.removeRecentlyOpened([context.item.resource]);
                    context.removeItem();
                }
                // Dirty Folder/Workspace
                else if (context.button === this.dirtyRecentlyOpenedFolder || context.button === this.dirtyRecentlyOpenedWorkspace) {
                    const isDirtyWorkspace = context.button === this.dirtyRecentlyOpenedWorkspace;
                    const { confirmed } = await dialogService.confirm({
                        title: isDirtyWorkspace ? (0, nls_js_1.localize)('dirtyWorkspace', "Workspace with Unsaved Files") : (0, nls_js_1.localize)('dirtyFolder', "Folder with Unsaved Files"),
                        message: isDirtyWorkspace ? (0, nls_js_1.localize)('dirtyWorkspaceConfirm', "Do you want to open the workspace to review the unsaved files?") : (0, nls_js_1.localize)('dirtyFolderConfirm', "Do you want to open the folder to review the unsaved files?"),
                        detail: isDirtyWorkspace ? (0, nls_js_1.localize)('dirtyWorkspaceConfirmDetail', "Workspaces with unsaved files cannot be removed until all unsaved files have been saved or reverted.") : (0, nls_js_1.localize)('dirtyFolderConfirmDetail', "Folders with unsaved files cannot be removed until all unsaved files have been saved or reverted.")
                    });
                    if (confirmed) {
                        hostService.openWindow([context.item.openable], {
                            remoteAuthority: context.item.remoteAuthority || null // local window if remoteAuthority is not set or can not be deducted from the openable
                        });
                        quickInputService.cancel();
                    }
                }
            }
        });
        if (pick) {
            return hostService.openWindow([pick.openable], {
                forceNewWindow: keyMods?.ctrlCmd,
                forceReuseWindow: keyMods?.alt,
                remoteAuthority: pick.remoteAuthority || null // local window if remoteAuthority is not set or can not be deducted from the openable
            });
        }
    }
    toQuickPick(modelService, languageService, labelService, recent, kind) {
        let openable;
        let iconClasses;
        let fullLabel;
        let resource;
        let isWorkspace = false;
        // Folder
        if ((0, workspaces_js_1.isRecentFolder)(recent)) {
            resource = recent.folderUri;
            iconClasses = (0, getIconClasses_js_1.getIconClasses)(modelService, languageService, resource, files_js_1.FileKind.FOLDER);
            openable = { folderUri: resource };
            fullLabel = recent.label || labelService.getWorkspaceLabel(resource, { verbose: label_js_1.Verbosity.LONG });
        }
        // Workspace
        else if ((0, workspaces_js_1.isRecentWorkspace)(recent)) {
            resource = recent.workspace.configPath;
            iconClasses = (0, getIconClasses_js_1.getIconClasses)(modelService, languageService, resource, files_js_1.FileKind.ROOT_FOLDER);
            openable = { workspaceUri: resource };
            fullLabel = recent.label || labelService.getWorkspaceLabel(recent.workspace, { verbose: label_js_1.Verbosity.LONG });
            isWorkspace = true;
        }
        // File
        else {
            resource = recent.fileUri;
            iconClasses = (0, getIconClasses_js_1.getIconClasses)(modelService, languageService, resource, files_js_1.FileKind.FILE);
            openable = { fileUri: resource };
            fullLabel = recent.label || labelService.getUriLabel(resource, { appendWorkspaceSuffix: true });
        }
        const { name, parentPath } = (0, labels_js_1.splitRecentLabel)(fullLabel);
        const buttons = [];
        if (kind.isDirty) {
            buttons.push(isWorkspace ? this.dirtyRecentlyOpenedWorkspace : this.dirtyRecentlyOpenedFolder);
        }
        else if (kind.windowState) {
            if (kind.windowState.isActive) {
                buttons.push(isWorkspace ? this.activeWindowOpenedRecentlyOpenedWorkspace : this.activeWindowOpenedRecentlyOpenedFolder);
            }
            else {
                buttons.push(isWorkspace ? this.windowOpenedRecentlyOpenedWorkspace : this.windowOpenedRecentlyOpenedFolder);
            }
        }
        else {
            buttons.push(this.removeFromRecentlyOpened);
        }
        return {
            iconClasses,
            label: name,
            ariaLabel: kind.isDirty ? isWorkspace ? (0, nls_js_1.localize)('recentDirtyWorkspaceAriaLabel', "{0}, workspace with unsaved changes", name) : (0, nls_js_1.localize)('recentDirtyFolderAriaLabel', "{0}, folder with unsaved changes", name) : name,
            description: parentPath,
            buttons,
            openable,
            resource,
            remoteAuthority: recent.remoteAuthority
        };
    }
}
class OpenRecentAction extends BaseOpenRecentAction {
    constructor() {
        super({
            id: OpenRecentAction.ID,
            title: {
                ...(0, nls_js_1.localize2)('openRecent', "Open Recent..."),
                mnemonicTitle: (0, nls_js_1.localize)({ key: 'miMore', comment: ['&& denotes a mnemonic'] }, "&&More..."),
            },
            category: actionCommonCategories_js_1.Categories.File,
            f1: true,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyR,
                mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyR }
            },
            menu: {
                id: actions_js_1.MenuId.MenubarRecentMenu,
                group: 'y_more',
                order: 1
            }
        });
    }
    isQuickNavigate() {
        return false;
    }
}
exports.OpenRecentAction = OpenRecentAction;
OpenRecentAction.ID = 'workbench.action.openRecent';
class QuickPickRecentAction extends BaseOpenRecentAction {
    constructor() {
        super({
            id: 'workbench.action.quickOpenRecent',
            title: (0, nls_js_1.localize2)('quickOpenRecent', 'Quick Open Recent...'),
            category: actionCommonCategories_js_1.Categories.File,
            f1: false // hide quick pickers from command palette to not confuse with the other entry that shows a input field
        });
    }
    isQuickNavigate() {
        return true;
    }
}
class ToggleFullScreenAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.toggleFullScreen',
            title: {
                ...(0, nls_js_1.localize2)('toggleFullScreen', "Toggle Full Screen"),
                mnemonicTitle: (0, nls_js_1.localize)({ key: 'miToggleFullScreen', comment: ['&& denotes a mnemonic'] }, "&&Full Screen"),
            },
            category: actionCommonCategories_js_1.Categories.View,
            f1: true,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyCode.F11,
                mac: {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyF
                }
            },
            precondition: contextkeys_js_2.IsIOSContext.toNegated(),
            toggled: contextkeys_js_1.IsMainWindowFullscreenContext,
            menu: [{
                    id: actions_js_1.MenuId.MenubarAppearanceMenu,
                    group: '1_toggle_view',
                    order: 1
                }]
        });
    }
    run(accessor) {
        const hostService = accessor.get(host_js_1.IHostService);
        return hostService.toggleFullScreen((0, dom_js_1.getActiveWindow)());
    }
}
class ReloadWindowAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: ReloadWindowAction.ID,
            title: (0, nls_js_1.localize2)('reloadWindow', 'Reload Window'),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 50,
                when: contextkeys_js_2.IsDevelopmentContext,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyR
            }
        });
    }
    async run(accessor) {
        const hostService = accessor.get(host_js_1.IHostService);
        return hostService.reload();
    }
}
exports.ReloadWindowAction = ReloadWindowAction;
ReloadWindowAction.ID = 'workbench.action.reloadWindow';
class ShowAboutDialogAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.showAboutDialog',
            title: {
                ...(0, nls_js_1.localize2)('about', "About"),
                mnemonicTitle: (0, nls_js_1.localize)({ key: 'miAbout', comment: ['&& denotes a mnemonic'] }, "&&About"),
            },
            category: actionCommonCategories_js_1.Categories.Help,
            f1: true,
            menu: {
                id: actions_js_1.MenuId.MenubarHelpMenu,
                group: 'z_about',
                order: 1,
                when: contextkeys_js_2.IsMacNativeContext.toNegated()
            }
        });
    }
    run(accessor) {
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        return dialogService.about();
    }
}
class NewWindowAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.newWindow',
            title: {
                ...(0, nls_js_1.localize2)('newWindow', "New Window"),
                mnemonicTitle: (0, nls_js_1.localize)({ key: 'miNewWindow', comment: ['&& denotes a mnemonic'] }, "New &&Window"),
            },
            f1: true,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: platform_js_1.isWeb ? (platform_js_1.isWindows ? (0, keyCodes_js_1.KeyChord)(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyK, keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyN) : keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyN) : keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyN,
                secondary: platform_js_1.isWeb ? [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyN] : undefined
            },
            menu: {
                id: actions_js_1.MenuId.MenubarFileMenu,
                group: '1_new',
                order: 3
            }
        });
    }
    run(accessor) {
        const hostService = accessor.get(host_js_1.IHostService);
        return hostService.openWindow({ remoteAuthority: null });
    }
}
class BlurAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.blur',
            title: (0, nls_js_1.localize2)('blur', 'Remove keyboard focus from focused element')
        });
    }
    run() {
        const activeElement = (0, dom_js_1.getActiveElement)();
        if ((0, dom_js_1.isHTMLElement)(activeElement)) {
            activeElement.blur();
        }
    }
}
// --- Actions Registration
(0, actions_js_1.registerAction2)(NewWindowAction);
(0, actions_js_1.registerAction2)(ToggleFullScreenAction);
(0, actions_js_1.registerAction2)(QuickPickRecentAction);
(0, actions_js_1.registerAction2)(OpenRecentAction);
(0, actions_js_1.registerAction2)(ReloadWindowAction);
(0, actions_js_1.registerAction2)(ShowAboutDialogAction);
(0, actions_js_1.registerAction2)(BlurAction);
// --- Commands/Keybindings Registration
const recentFilesPickerContext = contextkey_js_1.ContextKeyExpr.and(quickaccess_js_1.inQuickPickContext, contextkey_js_1.ContextKeyExpr.has(exports.inRecentFilesPickerContextKey));
const quickPickNavigateNextInRecentFilesPickerId = 'workbench.action.quickOpenNavigateNextInRecentFilesPicker';
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: quickPickNavigateNextInRecentFilesPickerId,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 50,
    handler: (0, quickaccess_js_1.getQuickNavigateHandler)(quickPickNavigateNextInRecentFilesPickerId, true),
    when: recentFilesPickerContext,
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyR,
    mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyR }
});
const quickPickNavigatePreviousInRecentFilesPicker = 'workbench.action.quickOpenNavigatePreviousInRecentFilesPicker';
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: quickPickNavigatePreviousInRecentFilesPicker,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 50,
    handler: (0, quickaccess_js_1.getQuickNavigateHandler)(quickPickNavigatePreviousInRecentFilesPicker, false),
    when: recentFilesPickerContext,
    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyR,
    mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyR }
});
commands_js_1.CommandsRegistry.registerCommand('workbench.action.toggleConfirmBeforeClose', accessor => {
    const configurationService = accessor.get(configuration_js_1.IConfigurationService);
    const setting = configurationService.inspect('window.confirmBeforeClose').userValue;
    return configurationService.updateValue('window.confirmBeforeClose', setting === 'never' ? 'keyboardOnly' : 'never');
});
// --- Menu Registration
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarFileMenu, {
    group: 'z_ConfirmClose',
    command: {
        id: 'workbench.action.toggleConfirmBeforeClose',
        title: (0, nls_js_1.localize)('miConfirmClose', "Confirm Before Close"),
        toggled: contextkey_js_1.ContextKeyExpr.notEquals('config.window.confirmBeforeClose', 'never')
    },
    order: 1,
    when: contextkeys_js_2.IsWebContext
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarFileMenu, {
    title: (0, nls_js_1.localize)({ key: 'miOpenRecent', comment: ['&& denotes a mnemonic'] }, "Open &&Recent"),
    submenu: actions_js_1.MenuId.MenubarRecentMenu,
    group: '2_open',
    order: 4
});
