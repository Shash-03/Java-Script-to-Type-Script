"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSimpleEditorOptions = getSimpleEditorOptions;
exports.getSimpleCodeEditorWidgetOptions = getSimpleCodeEditorWidgetOptions;
exports.setupSimpleEditorSelectionStyling = setupSimpleEditorSelectionStyling;
const contextmenu_js_1 = require("../../../../editor/contrib/contextmenu/browser/contextmenu.js");
const snippetController2_js_1 = require("../../../../editor/contrib/snippet/browser/snippetController2.js");
const suggestController_js_1 = require("../../../../editor/contrib/suggest/browser/suggestController.js");
const menuPreventer_js_1 = require("./menuPreventer.js");
const selectionClipboard_js_1 = require("./selectionClipboard.js");
const tabCompletion_js_1 = require("../../snippets/browser/tabCompletion.js");
const editorExtensions_js_1 = require("../../../../editor/browser/editorExtensions.js");
const themeService_js_1 = require("../../../../platform/theme/common/themeService.js");
const colorRegistry_js_1 = require("../../../../platform/theme/common/colorRegistry.js");
function getSimpleEditorOptions(configurationService) {
    return {
        wordWrap: 'on',
        overviewRulerLanes: 0,
        glyphMargin: false,
        lineNumbers: 'off',
        folding: false,
        selectOnLineNumbers: false,
        hideCursorInOverviewRuler: true,
        selectionHighlight: false,
        scrollbar: {
            horizontal: 'hidden',
            alwaysConsumeMouseWheel: false
        },
        lineDecorationsWidth: 0,
        overviewRulerBorder: false,
        scrollBeyondLastLine: false,
        renderLineHighlight: 'none',
        fixedOverflowWidgets: true,
        acceptSuggestionOnEnter: 'smart',
        dragAndDrop: false,
        revealHorizontalRightPadding: 5,
        minimap: {
            enabled: false
        },
        guides: {
            indentation: false
        },
        wordSegmenterLocales: configurationService.getValue('editor.wordSegmenterLocales'),
        accessibilitySupport: configurationService.getValue('editor.accessibilitySupport'),
        cursorBlinking: configurationService.getValue('editor.cursorBlinking'),
        editContext: configurationService.getValue('editor.editContext'),
        defaultColorDecorators: 'never',
        allowVariableLineHeights: false,
        allowVariableFonts: false,
        allowVariableFontsInAccessibilityMode: false,
    };
}
function getSimpleCodeEditorWidgetOptions() {
    return {
        isSimpleWidget: true,
        contributions: editorExtensions_js_1.EditorExtensionsRegistry.getSomeEditorContributions([
            menuPreventer_js_1.MenuPreventer.ID,
            selectionClipboard_js_1.SelectionClipboardContributionID,
            contextmenu_js_1.ContextMenuController.ID,
            suggestController_js_1.SuggestController.ID,
            snippetController2_js_1.SnippetController2.ID,
            tabCompletion_js_1.TabCompletionController.ID,
        ])
    };
}
/**
 * Should be called to set the styling on editors that are appearing as just input boxes
 * @param editorContainerSelector An element selector that will match the container of the editor
 */
function setupSimpleEditorSelectionStyling(editorContainerSelector) {
    // Override styles in selections.ts
    return (0, themeService_js_1.registerThemingParticipant)((theme, collector) => {
        const selectionBackgroundColor = theme.getColor(colorRegistry_js_1.selectionBackground);
        if (selectionBackgroundColor) {
            // Override inactive selection bg
            const inputBackgroundColor = theme.getColor(colorRegistry_js_1.inputBackground);
            if (inputBackgroundColor) {
                collector.addRule(`${editorContainerSelector} .monaco-editor-background { background-color: ${inputBackgroundColor}; } `);
                collector.addRule(`${editorContainerSelector} .monaco-editor .selected-text { background-color: ${inputBackgroundColor.transparent(0.4)}; }`);
            }
            // Override selected fg
            const inputForegroundColor = theme.getColor(colorRegistry_js_1.inputForeground);
            if (inputForegroundColor) {
                collector.addRule(`${editorContainerSelector} .monaco-editor .view-line span.inline-selected-text { color: ${inputForegroundColor}; }`);
            }
            collector.addRule(`${editorContainerSelector} .monaco-editor .focused .selected-text { background-color: ${selectionBackgroundColor}; }`);
        }
        else {
            // Use editor selection color if theme has not set a selection background color
            collector.addRule(`${editorContainerSelector} .monaco-editor .focused .selected-text { background-color: ${theme.getColor(colorRegistry_js_1.editorSelectionBackground)}; }`);
        }
    });
}
