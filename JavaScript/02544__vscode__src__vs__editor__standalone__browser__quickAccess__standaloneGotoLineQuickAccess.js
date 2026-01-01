"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.GotoLineAction = exports.StandaloneGotoLineQuickAccessProvider = void 0;
const gotoLineQuickAccess_js_1 = require("../../../contrib/quickAccess/browser/gotoLineQuickAccess.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const quickAccess_js_1 = require("../../../../platform/quickinput/common/quickAccess.js");
const standaloneStrings_js_1 = require("../../../common/standaloneStrings.js");
const event_js_1 = require("../../../../base/common/event.js");
const editorExtensions_js_1 = require("../../../browser/editorExtensions.js");
const editorContextKeys_js_1 = require("../../../common/editorContextKeys.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
class StandaloneGotoLineQuickAccessProvider extends gotoLineQuickAccess_js_1.AbstractGotoLineQuickAccessProvider {
    constructor(editorService, storageService) {
        super();
        this.editorService = editorService;
        this.storageService = storageService;
        this.onDidActiveTextEditorControlChange = event_js_1.Event.None;
    }
    get activeTextEditorControl() {
        return this.editorService.getFocusedCodeEditor() ?? undefined;
    }
}
exports.StandaloneGotoLineQuickAccessProvider = StandaloneGotoLineQuickAccessProvider;
class GotoLineAction extends editorExtensions_js_1.EditorAction {
    constructor() {
        super({
            id: GotoLineAction.ID,
            label: standaloneStrings_js_1.GoToLineNLS.gotoLineActionLabel,
            alias: 'Go to Line/Column...',
            precondition: undefined,
            kbOpts: {
                kbExpr: editorContextKeys_js_1.EditorContextKeys.focus,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyG,
                mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyG },
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            }
        });
    }
    run(accessor) {
        accessor.get(quickInput_js_1.IQuickInputService).quickAccess.show(StandaloneGotoLineQuickAccessProvider.GO_TO_LINE_PREFIX);
    }
}
exports.GotoLineAction = GotoLineAction;
GotoLineAction.ID = 'editor.action.gotoLine';
(0, editorExtensions_js_1.registerEditorAction)(GotoLineAction);
platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess).registerQuickAccessProvider({
    ctor: StandaloneGotoLineQuickAccessProvider,
    prefix: StandaloneGotoLineQuickAccessProvider.GO_TO_LINE_PREFIX,
    helpEntries: [{ description: standaloneStrings_js_1.GoToLineNLS.gotoLineActionLabel, commandId: GotoLineAction.ID }]
});
class GotoOffsetAction extends editorExtensions_js_1.EditorAction {
    constructor() {
        super({
            id: GotoOffsetAction.ID,
            label: standaloneStrings_js_1.GoToLineNLS.gotoOffsetActionLabel,
            alias: 'Go to Offset...',
            precondition: undefined,
        });
    }
    run(accessor) {
        accessor.get(quickInput_js_1.IQuickInputService).quickAccess.show(StandaloneGotoLineQuickAccessProvider.GO_TO_OFFSET_PREFIX);
    }
}
GotoOffsetAction.ID = 'editor.action.gotoOffset';
(0, editorExtensions_js_1.registerEditorAction)(GotoOffsetAction);
platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess).registerQuickAccessProvider({
    ctor: StandaloneGotoLineQuickAccessProvider,
    prefix: StandaloneGotoLineQuickAccessProvider.GO_TO_OFFSET_PREFIX,
    helpEntries: [{ description: standaloneStrings_js_1.GoToLineNLS.gotoOffsetActionLabel, commandId: GotoOffsetAction.ID }]
});
