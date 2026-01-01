"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptFilePickers = void 0;
const nls_js_1 = require("../../../../../../nls.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const codicons_js_1 = require("../../../../../../base/common/codicons.js");
const themables_js_1 = require("../../../../../../base/common/themables.js");
const promptsService_js_1 = require("../../../common/promptSyntax/service/promptsService.js");
const resources_js_1 = require("../../../../../../base/common/resources.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const promptFileLocations_js_1 = require("../../../common/promptSyntax/config/promptFileLocations.js");
const promptTypes_js_1 = require("../../../common/promptSyntax/promptTypes.js");
const newPromptFileActions_js_1 = require("../newPromptFileActions.js");
const askForPromptName_js_1 = require("./askForPromptName.js");
const cancellation_js_1 = require("../../../../../../base/common/cancellation.js");
const askForPromptSourceFolder_js_1 = require("./askForPromptSourceFolder.js");
const config_js_1 = require("../../../common/promptSyntax/config/config.js");
const promptFileRewriter_js_1 = require("../promptFileRewriter.js");
/**
 * Button that opens the documentation.
 */
function newHelpButton(type) {
    const iconClass = themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.question);
    switch (type) {
        case promptTypes_js_1.PromptsType.prompt:
            return {
                tooltip: (0, nls_js_1.localize)('help.prompt', "Show help on prompt files"),
                helpURI: uri_js_1.URI.parse(promptTypes_js_1.PROMPT_DOCUMENTATION_URL),
                iconClass
            };
        case promptTypes_js_1.PromptsType.instructions:
            return {
                tooltip: (0, nls_js_1.localize)('help.instructions', "Show help on instruction files"),
                helpURI: uri_js_1.URI.parse(promptTypes_js_1.INSTRUCTIONS_DOCUMENTATION_URL),
                iconClass
            };
        case promptTypes_js_1.PromptsType.agent:
            return {
                tooltip: (0, nls_js_1.localize)('help.agent', "Show help on custom agent files"),
                helpURI: uri_js_1.URI.parse(promptTypes_js_1.AGENT_DOCUMENTATION_URL),
                iconClass
            };
    }
}
function isHelpButton(button) {
    return button.helpURI !== undefined;
}
function isPromptFileItem(item) {
    return item.type === 'item' && !!item.promptFileUri;
}
/**
 * A quick pick item that starts the 'New Prompt File' command.
 */
const NEW_PROMPT_FILE_OPTION = {
    type: 'item',
    label: `$(plus) ${(0, nls_js_1.localize)('commands.new-promptfile.select-dialog.label', 'New prompt file...')}`,
    pickable: false,
    alwaysShow: true,
    buttons: [newHelpButton(promptTypes_js_1.PromptsType.prompt)],
    commandId: newPromptFileActions_js_1.NEW_PROMPT_COMMAND_ID,
};
/**
 * A quick pick item that starts the 'New Instructions File' command.
 */
const NEW_INSTRUCTIONS_FILE_OPTION = {
    type: 'item',
    label: `$(plus) ${(0, nls_js_1.localize)('commands.new-instructionsfile.select-dialog.label', 'New instruction file...')}`,
    pickable: false,
    alwaysShow: true,
    buttons: [newHelpButton(promptTypes_js_1.PromptsType.instructions)],
    commandId: newPromptFileActions_js_1.NEW_INSTRUCTIONS_COMMAND_ID,
};
/**
 * A quick pick item that starts the 'Update Instructions' command.
 */
const UPDATE_INSTRUCTIONS_OPTION = {
    type: 'item',
    label: `$(refresh) ${(0, nls_js_1.localize)('commands.update-instructions.select-dialog.label', 'Generate agent instructions...')}`,
    pickable: false,
    alwaysShow: true,
    buttons: [newHelpButton(promptTypes_js_1.PromptsType.instructions)],
    commandId: 'workbench.action.chat.generateInstructions',
};
/**
 * A quick pick item that starts the 'New Agent File' command.
 */
const NEW_AGENT_FILE_OPTION = {
    type: 'item',
    label: `$(plus) ${(0, nls_js_1.localize)('commands.new-agentfile.select-dialog.label', 'Create new custom agent...')}`,
    pickable: false,
    alwaysShow: true,
    buttons: [newHelpButton(promptTypes_js_1.PromptsType.agent)],
    commandId: newPromptFileActions_js_1.NEW_AGENT_COMMAND_ID,
};
/**
 * Button that opens a prompt file in the editor.
 */
const EDIT_BUTTON = {
    tooltip: (0, nls_js_1.localize)('open', "Open in Editor"),
    iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.fileCode),
};
/**
 * Button that deletes a prompt file.
 */
const DELETE_BUTTON = {
    tooltip: (0, nls_js_1.localize)('delete', "Delete"),
    iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.trash),
};
/**
 * Button that renames a prompt file.
 */
const RENAME_BUTTON = {
    tooltip: (0, nls_js_1.localize)('rename', "Move and/or Rename"),
    iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.replace),
};
/**
 * Button that copies a prompt file.
 */
const COPY_BUTTON = {
    tooltip: (0, nls_js_1.localize)('makeACopy', "Make a Copy"),
    iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.copy),
};
/**
 * Button that sets a prompt file to be visible.
 */
const MAKE_VISIBLE_BUTTON = {
    tooltip: (0, nls_js_1.localize)('makeVisible', "Hidden from chat view agent picker. Click to show."),
    iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.eyeClosed),
    alwaysVisible: true,
};
/**
 * Button that sets a prompt file to be invisible.
 */
const MAKE_INVISIBLE_BUTTON = {
    tooltip: (0, nls_js_1.localize)('makeInvisible', "Hide from agent picker"),
    iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.eyeClosed),
};
class PromptFilePickers {
    constructor(_quickInputService, _openerService, _fileService, _dialogService, _commandService, _instaService, _promptsService, _labelService, _configurationService) {
        this._quickInputService = _quickInputService;
        this._openerService = _openerService;
        this._fileService = _fileService;
        this._dialogService = _dialogService;
        this._commandService = _commandService;
        this._instaService = _instaService;
        this._promptsService = _promptsService;
        this._labelService = _labelService;
        this._configurationService = _configurationService;
    }
    /**
     * Shows the prompt file selection dialog to the user that allows to run a prompt file(s).
     *
     * If {@link ISelectOptions.resource resource} is provided, the dialog will have
     * the resource pre-selected in the prompts list.
     */
    async selectPromptFile(options) {
        const cts = new cancellation_js_1.CancellationTokenSource();
        const quickPick = this._quickInputService.createQuickPick({ useSeparators: true });
        quickPick.busy = true;
        quickPick.placeholder = (0, nls_js_1.localize)('searching', 'Searching file system...');
        try {
            const fileOptions = await this._createPromptPickItems(options, cts.token);
            const activeItem = options.resource && fileOptions.find(f => f.type === 'item' && resources_js_1.extUri.isEqual(f.promptFileUri, options.resource));
            if (activeItem) {
                quickPick.activeItems = [activeItem];
            }
            quickPick.placeholder = options.placeholder;
            quickPick.matchOnDescription = true;
            quickPick.items = fileOptions;
        }
        finally {
            quickPick.busy = false;
        }
        return new Promise(resolve => {
            const disposables = new lifecycle_js_1.DisposableStore();
            let isResolved = false;
            let isClosed = false;
            disposables.add(quickPick);
            disposables.add(cts);
            const refreshItems = async () => {
                const active = quickPick.activeItems;
                const newItems = await this._createPromptPickItems(options, cancellation_js_1.CancellationToken.None);
                quickPick.items = newItems;
                quickPick.activeItems = active;
            };
            // handle the prompt `accept` event
            disposables.add(quickPick.onDidAccept(async () => {
                const { selectedItems } = quickPick;
                const { keyMods } = quickPick;
                const selectedItem = selectedItems[0];
                if (isPromptFileItem(selectedItem)) {
                    resolve({ promptFile: selectedItem.promptFileUri, keyMods: { ...keyMods } });
                    isResolved = true;
                }
                else {
                    if (selectedItem.commandId) {
                        await this._commandService.executeCommand(selectedItem.commandId);
                        return;
                    }
                }
                quickPick.hide();
            }));
            // handle the `button click` event on a list item (edit, delete, etc.)
            disposables.add(quickPick.onDidTriggerItemButton(async (e) => {
                const shouldRefresh = await this._handleButtonClick(quickPick, e, options);
                if (!isClosed && shouldRefresh) {
                    await refreshItems();
                }
            }));
            disposables.add(quickPick.onDidHide(() => {
                if (!quickPick.ignoreFocusOut) {
                    disposables.dispose();
                    isClosed = true;
                    if (!isResolved) {
                        resolve(undefined);
                        isResolved = true;
                    }
                }
            }));
            // finally, reveal the dialog
            quickPick.show();
        });
    }
    async _createPromptPickItems(options, token) {
        const buttons = [];
        if (options.optionEdit !== false) {
            buttons.push(EDIT_BUTTON);
        }
        if (options.optionCopy !== false) {
            buttons.push(COPY_BUTTON);
        }
        if (options.optionRename !== false) {
            buttons.push(RENAME_BUTTON);
        }
        if (options.optionDelete !== false) {
            buttons.push(DELETE_BUTTON);
        }
        const result = [];
        if (options.optionNew !== false) {
            result.push(...this._getNewItems(options.type));
        }
        let getVisibility = () => undefined;
        if (options.optionVisibility) {
            const disabled = this._promptsService.getDisabledPromptFiles(options.type);
            getVisibility = p => !disabled.has(p.uri);
        }
        const locals = await this._promptsService.listPromptFilesForStorage(options.type, promptsService_js_1.PromptsStorage.local, token);
        if (locals.length) {
            result.push({ type: 'separator', label: (0, nls_js_1.localize)('separator.workspace', "Workspace") });
            result.push(...await Promise.all(locals.map(l => this._createPromptPickItem(l, buttons, getVisibility(l), token))));
        }
        // Agent instruction files (copilot-instructions.md and AGENTS.md) are added here and not included in the output of
        // listPromptFilesForStorage() because that function only handles *.instructions.md files (under `.github/instructions/`, etc.)
        let agentInstructionFiles = [];
        if (options.type === promptTypes_js_1.PromptsType.instructions) {
            const useNestedAgentMD = this._configurationService.getValue(config_js_1.PromptsConfig.USE_NESTED_AGENT_MD);
            const agentInstructionUris = [
                ...await this._promptsService.listCopilotInstructionsMDs(token),
                ...await this._promptsService.listAgentMDs(token, !!useNestedAgentMD)
            ];
            agentInstructionFiles = agentInstructionUris.map(uri => {
                const folderName = this._labelService.getUriLabel((0, resources_js_1.dirname)(uri), { relative: true });
                // Don't show the folder path for files under .github folder (namely, copilot-instructions.md) since that is only defined once per repo.
                const shouldShowFolderPath = folderName?.toLowerCase() !== '.github';
                return {
                    uri,
                    description: shouldShowFolderPath ? folderName : undefined,
                    storage: promptsService_js_1.PromptsStorage.local,
                    type: options.type
                };
            });
        }
        if (agentInstructionFiles.length) {
            const agentButtons = buttons.filter(b => b !== RENAME_BUTTON);
            result.push({ type: 'separator', label: (0, nls_js_1.localize)('separator.workspace-agent-instructions', "Agent Instructions") });
            result.push(...await Promise.all(agentInstructionFiles.map(l => this._createPromptPickItem(l, agentButtons, getVisibility(l), token))));
        }
        const exts = await this._promptsService.listPromptFilesForStorage(options.type, promptsService_js_1.PromptsStorage.extension, token);
        if (exts.length) {
            result.push({ type: 'separator', label: (0, nls_js_1.localize)('separator.extensions', "Extensions") });
            const extButtons = [];
            if (options.optionEdit !== false) {
                extButtons.push(EDIT_BUTTON);
            }
            if (options.optionCopy !== false) {
                extButtons.push(COPY_BUTTON);
            }
            result.push(...await Promise.all(exts.map(e => this._createPromptPickItem(e, extButtons, getVisibility(e), token))));
        }
        const users = await this._promptsService.listPromptFilesForStorage(options.type, promptsService_js_1.PromptsStorage.user, token);
        if (users.length) {
            result.push({ type: 'separator', label: (0, nls_js_1.localize)('separator.user', "User Data") });
            result.push(...await Promise.all(users.map(u => this._createPromptPickItem(u, buttons, getVisibility(u), token))));
        }
        return result;
    }
    _getNewItems(type) {
        switch (type) {
            case promptTypes_js_1.PromptsType.prompt:
                return [NEW_PROMPT_FILE_OPTION];
            case promptTypes_js_1.PromptsType.instructions:
                return [NEW_INSTRUCTIONS_FILE_OPTION, UPDATE_INSTRUCTIONS_OPTION];
            case promptTypes_js_1.PromptsType.agent:
                return [NEW_AGENT_FILE_OPTION];
            default:
                throw new Error(`Unknown prompt type '${type}'.`);
        }
    }
    async _createPromptPickItem(promptFile, buttons, visibility, token) {
        const parsedPromptFile = await this._promptsService.parseNew(promptFile.uri, token).catch(() => undefined);
        let promptName = parsedPromptFile?.header?.name ?? promptFile.name ?? (0, promptFileLocations_js_1.getCleanPromptName)(promptFile.uri);
        const promptDescription = parsedPromptFile?.header?.description ?? promptFile.description;
        let tooltip;
        switch (promptFile.storage) {
            case promptsService_js_1.PromptsStorage.extension:
                tooltip = promptFile.extension.displayName ?? promptFile.extension.id;
                break;
            case promptsService_js_1.PromptsStorage.local:
                tooltip = this._labelService.getUriLabel((0, resources_js_1.dirname)(promptFile.uri), { relative: true });
                break;
            case promptsService_js_1.PromptsStorage.user:
                tooltip = undefined;
                break;
        }
        let iconClass;
        if (visibility === false) {
            buttons = (buttons ?? []).concat(MAKE_VISIBLE_BUTTON);
            promptName = (0, nls_js_1.localize)('hiddenLabelInfo', "{0} (hidden)", promptName);
            tooltip = (0, nls_js_1.localize)('hiddenInAgentPicker', "Hidden from chat view agent picker");
        }
        else if (visibility === true) {
            buttons = (buttons ?? []).concat(MAKE_INVISIBLE_BUTTON);
        }
        return {
            id: promptFile.uri.toString(),
            type: 'item',
            label: promptName,
            description: promptDescription,
            iconClass,
            tooltip,
            promptFileUri: promptFile.uri,
            buttons,
        };
    }
    async keepQuickPickOpen(quickPick, work) {
        const previousIgnoreFocusOut = quickPick.ignoreFocusOut;
        quickPick.ignoreFocusOut = true;
        try {
            return await work();
        }
        finally {
            quickPick.ignoreFocusOut = previousIgnoreFocusOut;
            quickPick.show();
        }
    }
    async _handleButtonClick(quickPick, context, options) {
        const { item, button } = context;
        if (!isPromptFileItem(item)) {
            if (isHelpButton(button)) {
                await this._openerService.open(button.helpURI);
                return false;
            }
            throw new Error(`Unknown button '${JSON.stringify(button)}'.`);
        }
        const value = item.promptFileUri;
        // `edit` button was pressed, open the prompt file in editor
        if (button === EDIT_BUTTON) {
            await this._openerService.open(value);
            return false;
        }
        // `copy` button was pressed, make a copy of the prompt file, open the copy in editor
        if (button === RENAME_BUTTON || button === COPY_BUTTON) {
            return await this.keepQuickPickOpen(quickPick, async () => {
                const currentFolder = (0, resources_js_1.dirname)(value);
                const isMove = button === RENAME_BUTTON && quickPick.keyMods.ctrlCmd;
                const newFolder = await this._instaService.invokeFunction(askForPromptSourceFolder_js_1.askForPromptSourceFolder, options.type, currentFolder, isMove);
                if (!newFolder) {
                    return false;
                }
                const newName = await this._instaService.invokeFunction(askForPromptName_js_1.askForPromptFileName, options.type, newFolder.uri, item.label);
                if (!newName) {
                    return false;
                }
                const newFile = (0, resources_js_1.joinPath)(newFolder.uri, newName);
                if (isMove) {
                    await this._fileService.move(value, newFile);
                }
                else {
                    await this._fileService.copy(value, newFile);
                }
                await this._openerService.open(newFile);
                await this._instaService.createInstance(promptFileRewriter_js_1.PromptFileRewriter).openAndRewriteName(newFile, (0, promptFileLocations_js_1.getCleanPromptName)(newFile), cancellation_js_1.CancellationToken.None);
                return true;
            });
        }
        // `delete` button was pressed, delete the prompt file
        if (button === DELETE_BUTTON) {
            // don't close the main prompt selection dialog by the confirmation dialog
            return await this.keepQuickPickOpen(quickPick, async () => {
                const filename = (0, promptFileLocations_js_1.getCleanPromptName)(value);
                const message = (0, nls_js_1.localize)('commands.prompts.use.select-dialog.delete-prompt.confirm.message', "Are you sure you want to delete '{0}'?", filename);
                const { confirmed } = await this._dialogService.confirm({ message });
                // if prompt deletion was not confirmed, nothing to do
                if (!confirmed) {
                    return false;
                }
                // prompt deletion was confirmed so delete the prompt file
                await this._fileService.del(value);
                return true;
            });
        }
        if (button === MAKE_VISIBLE_BUTTON || button === MAKE_INVISIBLE_BUTTON) {
            const disabled = this._promptsService.getDisabledPromptFiles(options.type);
            if (button === MAKE_VISIBLE_BUTTON) {
                disabled.delete(value);
            }
            else {
                disabled.add(value);
            }
            this._promptsService.setDisabledPromptFiles(options.type, disabled);
            return true;
        }
        throw new Error(`Unknown button '${JSON.stringify(button)}'.`);
    }
    // --- Enablement Configuration -------------------------------------------------------
    /**
     * Shows a multi-select (checkbox) quick pick to configure which prompt files of the given
     * type are enabled. Currently only used for agent prompt files.
     */
    async managePromptFiles(type, placeholder) {
        const cts = new cancellation_js_1.CancellationTokenSource();
        const quickPick = this._quickInputService.createQuickPick({ useSeparators: true });
        quickPick.placeholder = placeholder;
        quickPick.canSelectMany = true;
        quickPick.matchOnDescription = true;
        quickPick.sortByLabel = false;
        quickPick.busy = true;
        const options = {
            placeholder: '',
            type,
            optionNew: true,
            optionEdit: true,
            optionDelete: true,
            optionRename: true,
            optionCopy: true,
            optionVisibility: false
        };
        try {
            const items = await this._createPromptPickItems(options, cts.token);
            quickPick.items = items;
        }
        finally {
            quickPick.busy = false;
        }
        return new Promise(resolve => {
            const disposables = new lifecycle_js_1.DisposableStore();
            disposables.add(quickPick);
            disposables.add(cts);
            let isClosed = false;
            let isResolved = false;
            const refreshItems = async () => {
                const active = quickPick.activeItems;
                const newItems = await this._createPromptPickItems(options, cancellation_js_1.CancellationToken.None);
                quickPick.items = newItems;
                quickPick.activeItems = active;
            };
            disposables.add(quickPick.onDidAccept(async () => {
                const clickedItem = quickPick.activeItems;
                if (clickedItem.length === 1 && clickedItem[0].commandId) {
                    const commandId = clickedItem[0].commandId;
                    await this.keepQuickPickOpen(quickPick, async () => {
                        await this._commandService.executeCommand(commandId);
                    });
                    if (!isClosed) {
                        await refreshItems();
                    }
                    return;
                }
                isResolved = true;
                resolve(true);
                quickPick.hide();
            }));
            disposables.add(quickPick.onDidTriggerItemButton(async (e) => {
                const shouldRefresh = await this._handleButtonClick(quickPick, e, options);
                if (!isClosed && shouldRefresh) {
                    await refreshItems();
                }
            }));
            disposables.add(quickPick.onDidHide(() => {
                if (!quickPick.ignoreFocusOut) {
                    disposables.dispose();
                    isClosed = true;
                    if (!isResolved) {
                        resolve(false);
                        isResolved = true;
                    }
                }
            }));
            quickPick.show();
        });
    }
}
exports.PromptFilePickers = PromptFilePickers;
