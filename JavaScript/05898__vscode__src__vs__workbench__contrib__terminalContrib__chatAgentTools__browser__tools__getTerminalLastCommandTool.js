"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetTerminalLastCommandTool = exports.GetTerminalLastCommandToolData = void 0;
const codicons_js_1 = require("../../../../../../base/common/codicons.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../../../nls.js");
const capabilities_js_1 = require("../../../../../../platform/terminal/common/capabilities/capabilities.js");
const languageModelToolsService_js_1 = require("../../../../chat/common/tools/languageModelToolsService.js");
exports.GetTerminalLastCommandToolData = {
    id: 'terminal_last_command',
    toolReferenceName: 'terminalLastCommand',
    legacyToolReferenceFullNames: ['runCommands/terminalLastCommand'],
    displayName: (0, nls_js_1.localize)('terminalLastCommandTool.displayName', 'Get Terminal Last Command'),
    modelDescription: 'Get the last command run in the active terminal.',
    source: languageModelToolsService_js_1.ToolDataSource.Internal,
    icon: codicons_js_1.Codicon.terminal,
};
class GetTerminalLastCommandTool extends lifecycle_js_1.Disposable {
    constructor(_terminalService) {
        super();
        this._terminalService = _terminalService;
    }
    async prepareToolInvocation(context, token) {
        return {
            invocationMessage: (0, nls_js_1.localize)('getTerminalLastCommand.progressive', "Getting last terminal command"),
            pastTenseMessage: (0, nls_js_1.localize)('getTerminalLastCommand.past', "Got last terminal command"),
        };
    }
    async invoke(invocation, _countTokens, _progress, token) {
        const activeInstance = this._terminalService.activeInstance;
        if (!activeInstance) {
            return {
                content: [{
                        kind: 'text',
                        value: 'No active terminal instance found.'
                    }]
            };
        }
        const commandDetection = activeInstance.capabilities.get(capabilities_js_1.TerminalCapability.CommandDetection);
        if (!commandDetection) {
            return {
                content: [{
                        kind: 'text',
                        value: 'No command detection capability available in the active terminal.'
                    }]
            };
        }
        const executingCommand = commandDetection.executingCommand;
        if (executingCommand) {
            const userPrompt = [];
            userPrompt.push('The following command is currently executing in the terminal:');
            userPrompt.push(executingCommand);
            const cwd = commandDetection.cwd;
            if (cwd) {
                userPrompt.push('It is running in the directory:');
                userPrompt.push(cwd);
            }
            return {
                content: [{
                        kind: 'text',
                        value: userPrompt.join('\n')
                    }]
            };
        }
        const commands = commandDetection.commands;
        if (!commands || commands.length === 0) {
            return {
                content: [{
                        kind: 'text',
                        value: 'No command has been run in the active terminal.'
                    }]
            };
        }
        const lastCommand = commands[commands.length - 1];
        const userPrompt = [];
        if (lastCommand.command) {
            userPrompt.push('The following is the last command run in the terminal:');
            userPrompt.push(lastCommand.command);
        }
        if (lastCommand.cwd) {
            userPrompt.push('It was run in the directory:');
            userPrompt.push(lastCommand.cwd);
        }
        if (lastCommand.exitCode !== undefined) {
            userPrompt.push(`It exited with code: ${lastCommand.exitCode}`);
        }
        if (lastCommand.hasOutput() && lastCommand.getOutput) {
            const output = lastCommand.getOutput();
            if (output && output.trim().length > 0) {
                userPrompt.push('It has the following output:');
                userPrompt.push(output);
            }
        }
        return {
            content: [{
                    kind: 'text',
                    value: userPrompt.join('\n')
                }]
        };
    }
}
exports.GetTerminalLastCommandTool = GetTerminalLastCommandTool;
