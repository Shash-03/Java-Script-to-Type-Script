"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.GotoSymbolAction = exports.StandaloneGotoSymbolQuickAccessProvider = void 0;
require("../../../../base/browser/ui/codicons/codiconStyles.js"); // The codicon symbol styles are defined here and must be loaded
require("../../../contrib/symbolIcons/browser/symbolIcons.js"); // The codicon symbol colors are defined here and must be loaded to get colors
const gotoSymbolQuickAccess_js_1 = require("../../../contrib/quickAccess/browser/gotoSymbolQuickAccess.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const quickAccess_js_1 = require("../../../../platform/quickinput/common/quickAccess.js");
const standaloneStrings_js_1 = require("../../../common/standaloneStrings.js");
const event_js_1 = require("../../../../base/common/event.js");
const editorExtensions_js_1 = require("../../../browser/editorExtensions.js");
const editorContextKeys_js_1 = require("../../../common/editorContextKeys.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
class StandaloneGotoSymbolQuickAccessProvider extends gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider {
    constructor(editorService, languageFeaturesService, outlineModelService) {
        super(languageFeaturesService, outlineModelService);
        this.editorService = editorService;
        this.onDidActiveTextEditorControlChange = event_js_1.Event.None;
    }
    get activeTextEditorControl() {
        return this.editorService.getFocusedCodeEditor() ?? undefined;
    }
}
exports.StandaloneGotoSymbolQuickAccessProvider = StandaloneGotoSymbolQuickAccessProvider;
class GotoSymbolAction extends editorExtensions_js_1.EditorAction {
    constructor() {
        super({
            id: GotoSymbolAction.ID,
            label: standaloneStrings_js_1.QuickOutlineNLS.quickOutlineActionLabel,
            alias: 'Go to Symbol...',
            precondition: editorContextKeys_js_1.EditorContextKeys.hasDocumentSymbolProvider,
            kbOpts: {
                kbExpr: editorContextKeys_js_1.EditorContextKeys.focus,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyO,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            },
            contextMenuOpts: {
                group: 'navigation',
                order: 3
            }
        });
    }
    run(accessor) {
        accessor.get(quickInput_js_1.IQuickInputService).quickAccess.show(gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider.PREFIX, { itemActivation: quickInput_js_1.ItemActivation.NONE });
    }
}
exports.GotoSymbolAction = GotoSymbolAction;
GotoSymbolAction.ID = 'editor.action.quickOutline';
(0, editorExtensions_js_1.registerEditorAction)(GotoSymbolAction);
platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess).registerQuickAccessProvider({
    ctor: StandaloneGotoSymbolQuickAccessProvider,
    prefix: gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider.PREFIX,
    helpEntries: [
        { description: standaloneStrings_js_1.QuickOutlineNLS.quickOutlineActionLabel, prefix: gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider.PREFIX, commandId: GotoSymbolAction.ID },
        { description: standaloneStrings_js_1.QuickOutlineNLS.quickOutlineByCategoryActionLabel, prefix: gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider.PREFIX_BY_CATEGORY }
    ]
});
