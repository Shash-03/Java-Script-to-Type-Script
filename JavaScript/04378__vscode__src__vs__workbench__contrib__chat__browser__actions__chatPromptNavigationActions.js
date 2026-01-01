"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerChatPromptNavigationActions = registerChatPromptNavigationActions;
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const nls_js_1 = require("../../../../../nls.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const chatActions_js_1 = require("./chatActions.js");
const chat_js_1 = require("../chat.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const chatViewModel_js_1 = require("../../common/model/chatViewModel.js");
function registerChatPromptNavigationActions() {
    (0, actions_js_1.registerAction2)(class NextUserPromptAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: 'workbench.action.chat.nextUserPrompt',
                title: (0, nls_js_1.localize2)('interactive.nextUserPrompt.label', "Next User Prompt"),
                keybinding: {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.DownArrow,
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                    when: chatContextKeys_js_1.ChatContextKeys.inChatSession,
                },
                precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
                f1: true,
                category: chatActions_js_1.CHAT_CATEGORY,
            });
        }
        run(accessor, ...args) {
            navigateUserPrompts(accessor, false);
        }
    });
    (0, actions_js_1.registerAction2)(class PreviousUserPromptAction extends actions_js_1.Action2 {
        constructor() {
            super({
                id: 'workbench.action.chat.previousUserPrompt',
                title: (0, nls_js_1.localize2)('interactive.previousUserPrompt.label', "Previous User Prompt"),
                keybinding: {
                    primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.UpArrow,
                    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                    when: chatContextKeys_js_1.ChatContextKeys.inChatSession,
                },
                precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
                f1: true,
                category: chatActions_js_1.CHAT_CATEGORY,
            });
        }
        run(accessor, ...args) {
            navigateUserPrompts(accessor, true);
        }
    });
}
function navigateUserPrompts(accessor, reverse) {
    const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
    const widget = chatWidgetService.lastFocusedWidget;
    if (!widget) {
        return;
    }
    const items = widget.viewModel?.getItems();
    if (!items || items.length === 0) {
        return;
    }
    // Get all user prompts (requests) in the conversation
    const userPrompts = items.filter((item) => (0, chatViewModel_js_1.isRequestVM)(item));
    if (userPrompts.length === 0) {
        return;
    }
    // Find the currently focused item
    const focused = widget.getFocus();
    let currentIndex = -1;
    if (focused) {
        if ((0, chatViewModel_js_1.isRequestVM)(focused)) {
            // If a request is focused, find its index in the user prompts array
            currentIndex = userPrompts.findIndex(prompt => prompt.id === focused.id);
        }
        else if ((0, chatViewModel_js_1.isResponseVM)(focused)) {
            // If a response is focused, find the associated request's index
            // Response view models have a requestId property
            currentIndex = userPrompts.findIndex(prompt => prompt.id === focused.requestId);
        }
    }
    // Calculate next index
    let nextIndex;
    if (currentIndex === -1) {
        // No current focus, go to first or last prompt based on direction
        nextIndex = reverse ? userPrompts.length - 1 : 0;
    }
    else {
        // Navigate to next/previous prompt
        nextIndex = reverse ? currentIndex - 1 : currentIndex + 1;
        // Clamp instead of wrap and stay at boundaries when trying to navigate past ends
        if (nextIndex < 0) {
            nextIndex = 0; // already at first, do not move further
        }
        else if (nextIndex >= userPrompts.length) {
            nextIndex = userPrompts.length - 1; // already at last, do not move further
        }
        // avoid re-focusing if we didn't actually move
        if (nextIndex === currentIndex) {
            return; // no change in focus
        }
    }
    // Focus and reveal the selected user prompt
    const targetPrompt = userPrompts[nextIndex];
    if (targetPrompt) {
        widget.focus(targetPrompt);
        widget.reveal(targetPrompt);
    }
}
