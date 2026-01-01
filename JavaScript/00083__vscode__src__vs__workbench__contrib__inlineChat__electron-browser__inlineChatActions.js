"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HoldToSpeak = void 0;
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const inlineChatController_js_1 = require("../browser/inlineChatController.js");
const inlineChatActions_js_1 = require("../browser/inlineChatActions.js");
const async_js_1 = require("../../../../base/common/async.js");
const editorContextKeys_js_1 = require("../../../../editor/common/editorContextKeys.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const keybinding_js_1 = require("../../../../platform/keybinding/common/keybinding.js");
const voiceChatActions_js_1 = require("../../chat/electron-browser/actions/voiceChatActions.js");
const inlineChat_js_1 = require("../common/inlineChat.js");
const speechService_js_1 = require("../../speech/common/speechService.js");
const nls_js_1 = require("../../../../nls.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const editorExtensions_js_1 = require("../../../../editor/browser/editorExtensions.js");
class HoldToSpeak extends editorExtensions_js_1.EditorAction2 {
    constructor() {
        super({
            id: 'inlineChat.holdForSpeech',
            category: inlineChatActions_js_1.AbstractInline1ChatAction.category,
            precondition: contextkey_js_1.ContextKeyExpr.and(speechService_js_1.HasSpeechProvider, inlineChat_js_1.CTX_INLINE_CHAT_VISIBLE),
            title: (0, nls_js_1.localize2)('holdForSpeech', "Hold for Speech"),
            keybinding: {
                when: editorContextKeys_js_1.EditorContextKeys.textInputFocus,
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyI,
            },
        });
    }
    runEditorCommand(accessor, editor, ..._args) {
        const ctrl = inlineChatController_js_1.InlineChatController.get(editor);
        if (ctrl) {
            holdForSpeech(accessor, ctrl, this);
        }
    }
}
exports.HoldToSpeak = HoldToSpeak;
function holdForSpeech(accessor, ctrl, action) {
    const configService = accessor.get(configuration_js_1.IConfigurationService);
    const speechService = accessor.get(speechService_js_1.ISpeechService);
    const keybindingService = accessor.get(keybinding_js_1.IKeybindingService);
    const commandService = accessor.get(commands_js_1.ICommandService);
    // enabled or possible?
    if (!configService.getValue(inlineChat_js_1.InlineChatConfigKeys.HoldToSpeech || !speechService.hasSpeechProvider)) {
        return;
    }
    const holdMode = keybindingService.enableKeybindingHoldMode(action.desc.id);
    if (!holdMode) {
        return;
    }
    let listening = false;
    const handle = (0, async_js_1.disposableTimeout)(() => {
        // start VOICE input
        commandService.executeCommand(voiceChatActions_js_1.StartVoiceChatAction.ID, { voice: { disableTimeout: true } });
        listening = true;
    }, voiceChatActions_js_1.VOICE_KEY_HOLD_THRESHOLD);
    holdMode.finally(() => {
        if (listening) {
            commandService.executeCommand(voiceChatActions_js_1.StopListeningAction.ID).finally(() => {
                ctrl.widget.chatWidget.acceptInput();
            });
        }
        handle.dispose();
    });
}
// make this accessible to the chat actions from the browser layer
(0, inlineChatActions_js_1.setHoldForSpeech)(holdForSpeech);
