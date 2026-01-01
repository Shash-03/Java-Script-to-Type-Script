"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.GotoLineQuickAccessProvider = void 0;
const nls_js_1 = require("../../../../../nls.js");
const quickInput_js_1 = require("../../../../../platform/quickinput/common/quickInput.js");
const gotoLineQuickAccess_js_1 = require("../../../../../editor/contrib/quickAccess/browser/gotoLineQuickAccess.js");
const platform_js_1 = require("../../../../../platform/registry/common/platform.js");
const quickAccess_js_1 = require("../../../../../platform/quickinput/common/quickAccess.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
class GotoLineQuickAccessProvider extends gotoLineQuickAccess_js_1.AbstractGotoLineQuickAccessProvider {
    constructor(editorService, editorGroupService, configurationService, storageService) {
        super();
        this.editorService = editorService;
        this.editorGroupService = editorGroupService;
        this.configurationService = configurationService;
        this.storageService = storageService;
        this.onDidActiveTextEditorControlChange = this.editorService.onDidActiveEditorChange;
    }
    get configuration() {
        const editorConfig = this.configurationService.getValue().workbench?.editor;
        return {
            openEditorPinned: !editorConfig?.enablePreviewFromQuickOpen || !editorConfig?.enablePreview
        };
    }
    get activeTextEditorControl() {
        return this.editorService.activeTextEditorControl;
    }
    gotoLocation(context, options) {
        // Check for sideBySide use
        if ((options.keyMods.alt || (this.configuration.openEditorPinned && options.keyMods.ctrlCmd) || options.forceSideBySide) && this.editorService.activeEditor) {
            context.restoreViewState?.(); // since we open to the side, restore view state in this editor
            const editorOptions = {
                selection: options.range,
                pinned: options.keyMods.ctrlCmd || this.configuration.openEditorPinned,
                preserveFocus: options.preserveFocus
            };
            this.editorGroupService.sideGroup.openEditor(this.editorService.activeEditor, editorOptions);
        }
        // Otherwise let parent handle it
        else {
            super.gotoLocation(context, options);
        }
    }
}
exports.GotoLineQuickAccessProvider = GotoLineQuickAccessProvider;
class GotoLineAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: GotoLineAction.ID,
            title: (0, nls_js_1.localize2)('gotoLine', 'Go to Line/Column...'),
            f1: true,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                when: null,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyG,
                mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyG }
            }
        });
    }
    async run(accessor) {
        accessor.get(quickInput_js_1.IQuickInputService).quickAccess.show(GotoLineQuickAccessProvider.GO_TO_LINE_PREFIX);
    }
}
GotoLineAction.ID = 'workbench.action.gotoLine';
(0, actions_js_1.registerAction2)(GotoLineAction);
platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess).registerQuickAccessProvider({
    ctor: GotoLineQuickAccessProvider,
    prefix: gotoLineQuickAccess_js_1.AbstractGotoLineQuickAccessProvider.GO_TO_LINE_PREFIX,
    placeholder: (0, nls_js_1.localize)('gotoLineQuickAccessPlaceholder', "Type the line number and optional column to go to (e.g. :42:5 for line 42, column 5). Type :: to go to a character offset (e.g. ::1024 for character 1024 from the start of the file). Use negative values to navigate backwards."),
    helpEntries: [{ description: (0, nls_js_1.localize)('gotoLineQuickAccess', "Go to Line/Column"), commandId: GotoLineAction.ID }]
});
class GotoOffsetAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: GotoOffsetAction.ID,
            title: (0, nls_js_1.localize2)('gotoOffset', 'Go to Offset...'),
            f1: true
        });
    }
    async run(accessor) {
        accessor.get(quickInput_js_1.IQuickInputService).quickAccess.show(GotoLineQuickAccessProvider.GO_TO_OFFSET_PREFIX);
    }
}
GotoOffsetAction.ID = 'workbench.action.gotoOffset';
(0, actions_js_1.registerAction2)(GotoOffsetAction);
platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess).registerQuickAccessProvider({
    ctor: GotoLineQuickAccessProvider,
    prefix: GotoLineQuickAccessProvider.GO_TO_OFFSET_PREFIX,
    placeholder: (0, nls_js_1.localize)('gotoLineQuickAccessPlaceholder', "Type the line number and optional column to go to (e.g. :42:5 for line 42, column 5). Type :: to go to a character offset (e.g. ::1024 for character 1024 from the start of the file). Use negative values to navigate backwards."),
    helpEntries: [{ description: (0, nls_js_1.localize)('gotoOffsetQuickAccess', "Go to Offset"), commandId: GotoOffsetAction.ID }]
});
