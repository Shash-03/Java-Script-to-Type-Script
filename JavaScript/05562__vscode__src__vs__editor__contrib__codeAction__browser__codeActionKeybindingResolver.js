"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeActionKeybindingResolver = void 0;
const hierarchicalKind_js_1 = require("../../../../base/common/hierarchicalKind.js");
const lazy_js_1 = require("../../../../base/common/lazy.js");
const codeAction_js_1 = require("./codeAction.js");
const types_js_1 = require("../common/types.js");
class CodeActionKeybindingResolver {
    constructor(keybindingService) {
        this.keybindingService = keybindingService;
    }
    getResolver() {
        // Lazy since we may not actually ever read the value
        const allCodeActionBindings = new lazy_js_1.Lazy(() => this.keybindingService.getKeybindings()
            .filter(item => CodeActionKeybindingResolver.codeActionCommands.indexOf(item.command) >= 0)
            .filter(item => item.resolvedKeybinding)
            .map((item) => {
            // Special case these commands since they come built-in with VS Code and don't use 'commandArgs'
            let commandArgs = item.commandArgs;
            if (item.command === codeAction_js_1.organizeImportsCommandId) {
                commandArgs = { kind: types_js_1.CodeActionKind.SourceOrganizeImports.value };
            }
            else if (item.command === codeAction_js_1.fixAllCommandId) {
                commandArgs = { kind: types_js_1.CodeActionKind.SourceFixAll.value };
            }
            return {
                resolvedKeybinding: item.resolvedKeybinding,
                ...types_js_1.CodeActionCommandArgs.fromUser(commandArgs, {
                    kind: hierarchicalKind_js_1.HierarchicalKind.None,
                    apply: types_js_1.CodeActionAutoApply.Never
                })
            };
        }));
        return (action) => {
            if (action.kind) {
                const binding = this.bestKeybindingForCodeAction(action, allCodeActionBindings.value);
                return binding?.resolvedKeybinding;
            }
            return undefined;
        };
    }
    bestKeybindingForCodeAction(action, candidates) {
        if (!action.kind) {
            return undefined;
        }
        const kind = new hierarchicalKind_js_1.HierarchicalKind(action.kind);
        return candidates
            .filter(candidate => candidate.kind.contains(kind))
            .filter(candidate => {
            if (candidate.preferred) {
                // If the candidate keybinding only applies to preferred actions, the this action must also be preferred
                return action.isPreferred;
            }
            return true;
        })
            .reduceRight((currentBest, candidate) => {
            if (!currentBest) {
                return candidate;
            }
            // Select the more specific binding
            return currentBest.kind.contains(candidate.kind) ? candidate : currentBest;
        }, undefined);
    }
}
exports.CodeActionKeybindingResolver = CodeActionKeybindingResolver;
CodeActionKeybindingResolver.codeActionCommands = [
    codeAction_js_1.refactorCommandId,
    codeAction_js_1.codeActionCommandId,
    codeAction_js_1.sourceActionCommandId,
    codeAction_js_1.organizeImportsCommandId,
    codeAction_js_1.fixAllCommandId
];
