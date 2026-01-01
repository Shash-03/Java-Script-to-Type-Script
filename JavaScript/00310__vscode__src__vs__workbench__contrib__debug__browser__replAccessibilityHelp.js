"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReplAccessibilityHelp = void 0;
const accessibleView_js_1 = require("../../../../platform/accessibility/browser/accessibleView.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const repl_js_1 = require("./repl.js");
const viewsService_js_1 = require("../../../services/views/common/viewsService.js");
const accessibilityConfiguration_js_1 = require("../../accessibility/browser/accessibilityConfiguration.js");
const nls_js_1 = require("../../../../nls.js");
class ReplAccessibilityHelp {
    constructor() {
        this.priority = 120;
        this.name = 'replHelp';
        this.when = contextkey_js_1.ContextKeyExpr.equals('focusedView', 'workbench.panel.repl.view');
        this.type = accessibleView_js_1.AccessibleViewType.Help;
    }
    getProvider(accessor) {
        const viewsService = accessor.get(viewsService_js_1.IViewsService);
        const replView = (0, repl_js_1.getReplView)(viewsService);
        if (!replView) {
            return undefined;
        }
        return new ReplAccessibilityHelpProvider(replView);
    }
}
exports.ReplAccessibilityHelp = ReplAccessibilityHelp;
class ReplAccessibilityHelpProvider extends lifecycle_js_1.Disposable {
    constructor(_replView) {
        super();
        this._replView = _replView;
        this.id = accessibleView_js_1.AccessibleViewProviderId.ReplHelp;
        this.verbositySettingKey = accessibilityConfiguration_js_1.AccessibilityVerbositySettingId.Debug;
        this.options = { type: accessibleView_js_1.AccessibleViewType.Help };
        this._treeHadFocus = false;
        this._treeHadFocus = !!_replView.getFocusedElement();
    }
    onClose() {
        if (this._treeHadFocus) {
            return this._replView.focusTree();
        }
        this._replView.getReplInput().focus();
    }
    provideContent() {
        return [
            (0, nls_js_1.localize)('repl.help', "The debug console is a Read-Eval-Print-Loop that allows you to evaluate expressions and run commands and can be focused with{0}.", '<keybinding:workbench.panel.repl.view.focus>'),
            (0, nls_js_1.localize)('repl.output', "The debug console output can be navigated to from the input field with the Focus Previous Widget command{0}.", '<keybinding:widgetNavigation.focusPrevious>'),
            (0, nls_js_1.localize)('repl.input', "The debug console input can be navigated to from the output with the Focus Next Widget command{0}.", '<keybinding:widgetNavigation.focusNext>'),
            (0, nls_js_1.localize)('repl.history', "The debug console output history can be navigated with the up and down arrow keys."),
            (0, nls_js_1.localize)('repl.accessibleView', "The Open Accessible View command{0} will allow character by character navigation of the console output.", '<keybinding:editor.action.accessibleView>'),
            (0, nls_js_1.localize)('repl.showRunAndDebug', "The Show Run and Debug view command{0} will open the Run and Debug view and provides more information about debugging.", '<keybinding:workbench.view.debug>'),
            (0, nls_js_1.localize)('repl.clear', "The Debug: Clear Console command{0} will clear the console output.", '<keybinding:workbench.debug.panel.action.clearReplAction>'),
            (0, nls_js_1.localize)('repl.lazyVariables', "The setting `debug.expandLazyVariables` controls whether variables are evaluated automatically. This is enabled by default when using a screen reader."),
        ].join('\n');
    }
}
