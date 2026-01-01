"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiffEditorAccessibilityHelp = void 0;
const codeEditorService_js_1 = require("../../../../editor/browser/services/codeEditorService.js");
const commands_js_1 = require("../../../../editor/browser/widget/diffEditor/commands.js");
const diffEditorWidget_js_1 = require("../../../../editor/browser/widget/diffEditor/diffEditorWidget.js");
const nls_js_1 = require("../../../../nls.js");
const accessibleView_js_1 = require("../../../../platform/accessibility/browser/accessibleView.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const keybinding_js_1 = require("../../../../platform/keybinding/common/keybinding.js");
const accessibilityConfiguration_js_1 = require("../../accessibility/browser/accessibilityConfiguration.js");
const editorAccessibilityHelp_js_1 = require("../../accessibility/browser/editorAccessibilityHelp.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
class DiffEditorAccessibilityHelp {
    constructor() {
        this.priority = 105;
        this.name = 'diff-editor';
        this.when = contextkey_js_1.ContextKeyEqualsExpr.create('isInDiffEditor', true);
        this.type = accessibleView_js_1.AccessibleViewType.Help;
    }
    getProvider(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const codeEditorService = accessor.get(codeEditorService_js_1.ICodeEditorService);
        const keybindingService = accessor.get(keybinding_js_1.IKeybindingService);
        const contextKeyService = accessor.get(contextkey_js_1.IContextKeyService);
        if (!(editorService.activeTextEditorControl instanceof diffEditorWidget_js_1.DiffEditorWidget)) {
            return;
        }
        const codeEditor = codeEditorService.getActiveCodeEditor() || codeEditorService.getFocusedCodeEditor();
        if (!codeEditor) {
            return;
        }
        const switchSides = (0, nls_js_1.localize)('msg3', "Run the command Diff Editor: Switch Side{0} to toggle between the original and modified editors.", '<keybinding:diffEditor.switchSide>');
        const diffEditorActiveAnnouncement = (0, nls_js_1.localize)('msg5', "The setting, accessibility.verbosity.diffEditorActive, controls if a diff editor announcement is made when it becomes the active editor.");
        const keys = ['accessibility.signals.diffLineDeleted', 'accessibility.signals.diffLineInserted', 'accessibility.signals.diffLineModified'];
        const content = [
            (0, nls_js_1.localize)('msg1', "You are in a diff editor."),
            (0, nls_js_1.localize)('msg2', "View the next{0} or previous{1} diff in diff review mode, which is optimized for screen readers.", '<keybinding:' + commands_js_1.AccessibleDiffViewerNext.id + '>', '<keybinding:' + commands_js_1.AccessibleDiffViewerPrev.id + '>'),
            switchSides,
            diffEditorActiveAnnouncement,
            (0, nls_js_1.localize)('msg4', "To control which accessibility signals should be played, the following settings can be configured: {0}.", keys.join(', ')),
        ];
        const commentCommandInfo = (0, editorAccessibilityHelp_js_1.getCommentCommandInfo)(keybindingService, contextKeyService, codeEditor);
        if (commentCommandInfo) {
            content.push(commentCommandInfo);
        }
        return new accessibleView_js_1.AccessibleContentProvider(accessibleView_js_1.AccessibleViewProviderId.DiffEditor, { type: accessibleView_js_1.AccessibleViewType.Help }, () => content.join('\n'), () => codeEditor.focus(), accessibilityConfiguration_js_1.AccessibilityVerbositySettingId.DiffEditor);
    }
}
exports.DiffEditorAccessibilityHelp = DiffEditorAccessibilityHelp;
