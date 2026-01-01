"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeEditorService = void 0;
const editorBrowser_js_1 = require("../../../../editor/browser/editorBrowser.js");
const abstractCodeEditorService_js_1 = require("../../../../editor/browser/services/abstractCodeEditorService.js");
const editorCommon_js_1 = require("../../../../editor/common/editorCommon.js");
const editorService_js_1 = require("../common/editorService.js");
const codeEditorService_js_1 = require("../../../../editor/browser/services/codeEditorService.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const editorOptions_js_1 = require("../../../common/editor/editorOptions.js");
class CodeEditorService extends abstractCodeEditorService_js_1.AbstractCodeEditorService {
    constructor(editorService, themeService, configurationService) {
        super(themeService);
        this.editorService = editorService;
        this.configurationService = configurationService;
        this._register(this.registerCodeEditorOpenHandler(this.doOpenCodeEditor.bind(this)));
        this._register(this.registerCodeEditorOpenHandler(this.doOpenCodeEditorFromDiff.bind(this)));
    }
    getActiveCodeEditor() {
        const activeTextEditorControl = this.editorService.activeTextEditorControl;
        if ((0, editorBrowser_js_1.isCodeEditor)(activeTextEditorControl)) {
            return activeTextEditorControl;
        }
        if ((0, editorBrowser_js_1.isDiffEditor)(activeTextEditorControl)) {
            return activeTextEditorControl.getModifiedEditor();
        }
        const activeControl = this.editorService.activeEditorPane?.getControl();
        if ((0, editorBrowser_js_1.isCompositeEditor)(activeControl) && (0, editorBrowser_js_1.isCodeEditor)(activeControl.activeCodeEditor)) {
            return activeControl.activeCodeEditor;
        }
        return null;
    }
    async doOpenCodeEditorFromDiff(input, source, sideBySide) {
        // Special case: If the active editor is a diff editor and the request to open originates and
        // targets the modified side of it, we just apply the request there to prevent opening the modified
        // side as separate editor.
        const activeTextEditorControl = this.editorService.activeTextEditorControl;
        if (!sideBySide && // we need the current active group to be the target
            (0, editorBrowser_js_1.isDiffEditor)(activeTextEditorControl) && // we only support this for active text diff editors
            input.options && // we need options to apply
            input.resource && // we need a request resource to compare with
            source === activeTextEditorControl.getModifiedEditor() && // we need the source of this request to be the modified side of the diff editor
            activeTextEditorControl.getModel() && // we need a target model to compare with
            (0, resources_js_1.isEqual)(input.resource, activeTextEditorControl.getModel()?.modified.uri) // we need the input resources to match with modified side
        ) {
            const targetEditor = activeTextEditorControl.getModifiedEditor();
            (0, editorOptions_js_1.applyTextEditorOptions)(input.options, targetEditor, editorCommon_js_1.ScrollType.Smooth);
            return targetEditor;
        }
        return null;
    }
    // Open using our normal editor service
    async doOpenCodeEditor(input, source, sideBySide) {
        // Special case: we want to detect the request to open an editor that
        // is different from the current one to decide whether the current editor
        // should be pinned or not. This ensures that the source of a navigation
        // is not being replaced by the target. An example is "Goto definition"
        // that otherwise would replace the editor everytime the user navigates.
        const enablePreviewFromCodeNavigation = this.configurationService.getValue().workbench?.editor?.enablePreviewFromCodeNavigation;
        if (!enablePreviewFromCodeNavigation && // we only need to do this if the configuration requires it
            source && // we need to know the origin of the navigation
            !input.options?.pinned && // we only need to look at preview editors that open
            !sideBySide && // we only need to care if editor opens in same group
            !(0, resources_js_1.isEqual)(source.getModel()?.uri, input.resource) // we only need to do this if the editor is about to change
        ) {
            for (const visiblePane of this.editorService.visibleEditorPanes) {
                if ((0, editorBrowser_js_1.getCodeEditor)(visiblePane.getControl()) === source) {
                    visiblePane.group.pinEditor();
                    break;
                }
            }
        }
        // Open as editor
        const control = await this.editorService.openEditor(input, sideBySide ? editorService_js_1.SIDE_GROUP : editorService_js_1.ACTIVE_GROUP);
        if (control) {
            const widget = control.getControl();
            if ((0, editorBrowser_js_1.isCodeEditor)(widget)) {
                return widget;
            }
            if ((0, editorBrowser_js_1.isCompositeEditor)(widget) && (0, editorBrowser_js_1.isCodeEditor)(widget.activeCodeEditor)) {
                return widget.activeCodeEditor;
            }
        }
        return null;
    }
}
exports.CodeEditorService = CodeEditorService;
(0, extensions_js_1.registerSingleton)(codeEditorService_js_1.ICodeEditorService, CodeEditorService, extensions_js_1.InstantiationType.Delayed);
