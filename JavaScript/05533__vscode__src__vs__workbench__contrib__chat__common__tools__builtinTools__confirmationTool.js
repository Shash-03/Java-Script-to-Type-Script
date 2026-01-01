"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfirmationTool = exports.ConfirmationToolData = exports.ConfirmationToolId = void 0;
const htmlContent_js_1 = require("../../../../../../base/common/htmlContent.js");
const languageModelToolsService_js_1 = require("../languageModelToolsService.js");
exports.ConfirmationToolId = 'vscode_get_confirmation';
exports.ConfirmationToolData = {
    id: exports.ConfirmationToolId,
    displayName: 'Confirmation Tool',
    modelDescription: 'A tool that demonstrates different types of confirmations. Takes a title, message, and confirmation type (basic or terminal).',
    source: languageModelToolsService_js_1.ToolDataSource.Internal,
    inputSchema: {
        type: 'object',
        properties: {
            title: {
                type: 'string',
                description: 'Title for the confirmation dialog'
            },
            message: {
                type: 'string',
                description: 'Message to show in the confirmation dialog'
            },
            confirmationType: {
                type: 'string',
                enum: ['basic', 'terminal'],
                description: 'Type of confirmation to show - basic for simple confirmation, terminal for terminal command confirmation'
            },
            terminalCommand: {
                type: 'string',
                description: 'Terminal command to show (only used when confirmationType is "terminal")'
            }
        },
        required: ['title', 'message', 'confirmationType'],
        additionalProperties: false
    }
};
class ConfirmationTool {
    async prepareToolInvocation(context, token) {
        const parameters = context.parameters;
        if (!parameters.title || !parameters.message) {
            throw new Error('Missing required parameters for ConfirmationTool');
        }
        const confirmationType = parameters.confirmationType ?? 'basic';
        // Create different tool-specific data based on confirmation type
        let toolSpecificData;
        if (confirmationType === 'terminal') {
            // For terminal confirmations, use the terminal tool data structure
            toolSpecificData = {
                kind: 'terminal',
                commandLine: {
                    original: parameters.terminalCommand ?? ''
                },
                language: 'bash'
            };
        }
        else {
            // For basic confirmations, don't set toolSpecificData - this will use the default confirmation UI
            toolSpecificData = undefined;
        }
        return {
            confirmationMessages: {
                title: parameters.title,
                message: new htmlContent_js_1.MarkdownString(parameters.message),
                allowAutoConfirm: true
            },
            toolSpecificData,
            presentation: languageModelToolsService_js_1.ToolInvocationPresentation.HiddenAfterComplete
        };
    }
    async invoke(invocation, countTokens, progress, token) {
        // This is a no-op tool - just return success
        return {
            content: [{
                    kind: 'text',
                    value: 'yes' // Consumers should check for this label to know whether the tool was confirmed or skipped
                }]
        };
    }
}
exports.ConfirmationTool = ConfirmationTool;
