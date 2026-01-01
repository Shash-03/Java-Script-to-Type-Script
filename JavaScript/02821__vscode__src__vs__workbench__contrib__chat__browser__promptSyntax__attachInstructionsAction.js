"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatInstructionsPickerPick = void 0;
exports.registerAttachPromptActions = registerAttachPromptActions;
const chat_js_1 = require("../chat.js");
const chatActions_js_1 = require("../actions/chatActions.js");
const nls_js_1 = require("../../../../../nls.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const promptFilePickers_js_1 = require("./pickers/promptFilePickers.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const instantiation_js_1 = require("../../../../../platform/instantiation/common/instantiation.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const promptFileLocations_js_1 = require("../../common/promptSyntax/config/promptFileLocations.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const promptTypes_js_1 = require("../../common/promptSyntax/promptTypes.js");
const strings_js_1 = require("../../../../../base/common/strings.js");
const chatVariableEntries_js_1 = require("../../common/attachments/chatVariableEntries.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const opener_js_1 = require("../../../../../platform/opener/common/opener.js");
/**
 * Action ID for the `Attach Instruction` action.
 */
const ATTACH_INSTRUCTIONS_ACTION_ID = 'workbench.action.chat.attach.instructions';
/**
 * Action ID for the `Configure Instruction` action.
 */
const CONFIGURE_INSTRUCTIONS_ACTION_ID = 'workbench.action.chat.configure.instructions';
class ManageInstructionsFilesAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: CONFIGURE_INSTRUCTIONS_ACTION_ID,
            title: (0, nls_js_1.localize2)('configure-instructions', "Configure Instructions..."),
            shortTitle: (0, nls_js_1.localize2)('configure-instructions.short', "Chat Instructions"),
            icon: codicons_js_1.Codicon.bookmark,
            f1: true,
            precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
            category: chatActions_js_1.CHAT_CATEGORY,
            menu: {
                id: chatActions_js_1.CHAT_CONFIG_MENU_ID,
                when: contextkey_js_1.ContextKeyExpr.and(chatContextKeys_js_1.ChatContextKeys.enabled, contextkey_js_1.ContextKeyExpr.equals('view', chat_js_1.ChatViewId)),
                order: 10,
                group: '1_level'
            }
        });
    }
    async run(accessor) {
        const openerService = accessor.get(opener_js_1.IOpenerService);
        const instaService = accessor.get(instantiation_js_1.IInstantiationService);
        const pickers = instaService.createInstance(promptFilePickers_js_1.PromptFilePickers);
        const placeholder = (0, nls_js_1.localize)('commands.prompt.manage-dialog.placeholder', 'Select the instructions file to open');
        const result = await pickers.selectPromptFile({ placeholder, type: promptTypes_js_1.PromptsType.instructions, optionEdit: false });
        if (result !== undefined) {
            await openerService.open(result.promptFile);
        }
    }
}
/**
 * Helper to register the `Attach Prompt` action.
 */
function registerAttachPromptActions() {
    (0, actions_js_1.registerAction2)(ManageInstructionsFilesAction);
}
class ChatInstructionsPickerPick {
    constructor(promptsService) {
        this.promptsService = promptsService;
        this.type = 'pickerPick';
        this.label = (0, nls_js_1.localize)('chatContext.attach.instructions.label', 'Instructions...');
        this.icon = codicons_js_1.Codicon.bookmark;
        this.commandId = ATTACH_INSTRUCTIONS_ACTION_ID;
    }
    isEnabled(widget) {
        return !!widget.attachmentCapabilities.supportsInstructionAttachments;
    }
    asPicker() {
        const picks = this.promptsService.listPromptFiles(promptTypes_js_1.PromptsType.instructions, cancellation_js_1.CancellationToken.None).then(value => {
            const result = [];
            value = value.slice(0).sort((a, b) => (0, strings_js_1.compare)(a.storage, b.storage));
            let storageType;
            for (const promptsPath of value) {
                if (storageType !== promptsPath.storage) {
                    storageType = promptsPath.storage;
                    result.push({
                        type: 'separator',
                        label: this.promptsService.getPromptLocationLabel(promptsPath)
                    });
                }
                result.push({
                    label: promptsPath.name ?? (0, promptFileLocations_js_1.getCleanPromptName)(promptsPath.uri),
                    asAttachment: () => {
                        return (0, chatVariableEntries_js_1.toPromptFileVariableEntry)(promptsPath.uri, chatVariableEntries_js_1.PromptFileVariableKind.Instruction);
                    }
                });
            }
            return result;
        });
        return {
            placeholder: (0, nls_js_1.localize)('placeholder', 'Select instructions files to attach'),
            picks,
            configure: {
                label: (0, nls_js_1.localize)('configureInstructions', 'Configure Instructions...'),
                commandId: CONFIGURE_INSTRUCTIONS_ACTION_ID
            }
        };
    }
}
exports.ChatInstructionsPickerPick = ChatInstructionsPickerPick;
