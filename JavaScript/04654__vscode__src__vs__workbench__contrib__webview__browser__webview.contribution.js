"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.PreventDefaultContextMenuItemsContextKeyName = void 0;
const dom_js_1 = require("../../../../base/browser/dom.js");
const editorExtensions_js_1 = require("../../../../editor/browser/editorExtensions.js");
const clipboard_js_1 = require("../../../../editor/contrib/clipboard/browser/clipboard.js");
const nls = __importStar(require("../../../../nls.js"));
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const webview_js_1 = require("./webview.js");
const webviewEditorInput_js_1 = require("../../webviewPanel/browser/webviewEditorInput.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const PRIORITY = 100;
function overrideCommandForWebview(command, f) {
    command?.addImplementation(PRIORITY, 'webview', accessor => {
        const webviewService = accessor.get(webview_js_1.IWebviewService);
        const webview = webviewService.activeWebview;
        if (webview?.isFocused) {
            f(webview);
            return true;
        }
        // When focused in a custom menu try to fallback to the active webview
        // This is needed for context menu actions and the menubar
        if ((0, dom_js_1.getActiveElement)()?.classList.contains('action-menu-item')) {
            const editorService = accessor.get(editorService_js_1.IEditorService);
            if (editorService.activeEditor instanceof webviewEditorInput_js_1.WebviewInput) {
                f(editorService.activeEditor.webview);
                return true;
            }
        }
        return false;
    });
}
overrideCommandForWebview(editorExtensions_js_1.UndoCommand, webview => webview.undo());
overrideCommandForWebview(editorExtensions_js_1.RedoCommand, webview => webview.redo());
overrideCommandForWebview(editorExtensions_js_1.SelectAllCommand, webview => webview.selectAll());
overrideCommandForWebview(clipboard_js_1.CopyAction, webview => webview.copy());
overrideCommandForWebview(clipboard_js_1.PasteAction, webview => webview.paste());
overrideCommandForWebview(clipboard_js_1.CutAction, webview => webview.cut());
exports.PreventDefaultContextMenuItemsContextKeyName = 'preventDefaultContextMenuItems';
if (clipboard_js_1.CutAction) {
    actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.WebviewContext, {
        command: {
            id: clipboard_js_1.CutAction.id,
            title: nls.localize('cut', "Cut"),
        },
        group: '5_cutcopypaste',
        order: 1,
        when: contextkey_js_1.ContextKeyExpr.not(exports.PreventDefaultContextMenuItemsContextKeyName),
    });
}
if (clipboard_js_1.CopyAction) {
    actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.WebviewContext, {
        command: {
            id: clipboard_js_1.CopyAction.id,
            title: nls.localize('copy', "Copy"),
        },
        group: '5_cutcopypaste',
        order: 2,
        when: contextkey_js_1.ContextKeyExpr.not(exports.PreventDefaultContextMenuItemsContextKeyName),
    });
}
if (clipboard_js_1.PasteAction) {
    actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.WebviewContext, {
        command: {
            id: clipboard_js_1.PasteAction.id,
            title: nls.localize('paste', "Paste"),
        },
        group: '5_cutcopypaste',
        order: 3,
        when: contextkey_js_1.ContextKeyExpr.not(exports.PreventDefaultContextMenuItemsContextKeyName),
    });
}
