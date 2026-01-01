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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.pasteAsCommandId = void 0;
const hierarchicalKind_js_1 = require("../../../../base/common/hierarchicalKind.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const nls = __importStar(require("../../../../nls.js"));
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const editorExtensions_js_1 = require("../../../browser/editorExtensions.js");
const editorContextKeys_js_1 = require("../../../common/editorContextKeys.js");
const editorFeatures_js_1 = require("../../../common/editorFeatures.js");
const copyPasteController_js_1 = require("./copyPasteController.js");
const defaultProviders_js_1 = require("./defaultProviders.js");
exports.pasteAsCommandId = 'editor.action.pasteAs';
(0, editorExtensions_js_1.registerEditorContribution)(copyPasteController_js_1.CopyPasteController.ID, copyPasteController_js_1.CopyPasteController, editorExtensions_js_1.EditorContributionInstantiation.Eager); // eager because it listens to events on the container dom node of the editor
(0, editorFeatures_js_1.registerEditorFeature)(defaultProviders_js_1.DefaultPasteProvidersFeature);
(0, editorExtensions_js_1.registerEditorCommand)(new class extends editorExtensions_js_1.EditorCommand {
    constructor() {
        super({
            id: copyPasteController_js_1.changePasteTypeCommandId,
            precondition: copyPasteController_js_1.pasteWidgetVisibleCtx,
            kbOpts: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Period,
            }
        });
    }
    runEditorCommand(_accessor, editor) {
        return copyPasteController_js_1.CopyPasteController.get(editor)?.changePasteType();
    }
});
(0, editorExtensions_js_1.registerEditorCommand)(new class extends editorExtensions_js_1.EditorCommand {
    constructor() {
        super({
            id: 'editor.hidePasteWidget',
            precondition: copyPasteController_js_1.pasteWidgetVisibleCtx,
            kbOpts: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib,
                primary: keyCodes_js_1.KeyCode.Escape,
            }
        });
    }
    runEditorCommand(_accessor, editor) {
        copyPasteController_js_1.CopyPasteController.get(editor)?.clearWidgets();
    }
});
(0, editorExtensions_js_1.registerEditorAction)((_a = class PasteAsAction extends editorExtensions_js_1.EditorAction {
        constructor() {
            super({
                id: exports.pasteAsCommandId,
                label: nls.localize2('pasteAs', "Paste As..."),
                precondition: editorContextKeys_js_1.EditorContextKeys.writable,
                metadata: {
                    description: 'Paste as',
                    args: [{
                            name: 'args',
                            schema: _a.argsSchema
                        }]
                },
                canTriggerInlineEdits: true,
            });
        }
        run(_accessor, editor, args) {
            let preference;
            if (args) {
                if ('kind' in args) {
                    preference = { only: new hierarchicalKind_js_1.HierarchicalKind(args.kind) };
                }
                else if ('preferences' in args) {
                    preference = { preferences: args.preferences.map(kind => new hierarchicalKind_js_1.HierarchicalKind(kind)) };
                }
            }
            return copyPasteController_js_1.CopyPasteController.get(editor)?.pasteAs(preference);
        }
    },
    _a.argsSchema = {
        oneOf: [
            {
                type: 'object',
                required: ['kind'],
                properties: {
                    kind: {
                        type: 'string',
                        description: nls.localize('pasteAs.kind', "The kind of the paste edit to try pasting with.\nIf there are multiple edits for this kind, the editor will show a picker. If there are no edits of this kind, the editor will show an error message."),
                    }
                },
            },
            {
                type: 'object',
                required: ['preferences'],
                properties: {
                    preferences: {
                        type: 'array',
                        description: nls.localize('pasteAs.preferences', "List of preferred paste edit kind to try applying.\nThe first edit matching the preferences will be applied."),
                        items: { type: 'string' }
                    }
                },
            }
        ]
    },
    _a));
(0, editorExtensions_js_1.registerEditorAction)(class extends editorExtensions_js_1.EditorAction {
    constructor() {
        super({
            id: 'editor.action.pasteAsText',
            label: nls.localize2('pasteAsText', "Paste as Text"),
            precondition: editorContextKeys_js_1.EditorContextKeys.writable,
            canTriggerInlineEdits: true,
        });
    }
    run(_accessor, editor) {
        return copyPasteController_js_1.CopyPasteController.get(editor)?.pasteAs({ providerId: defaultProviders_js_1.DefaultTextPasteOrDropEditProvider.id });
    }
});
