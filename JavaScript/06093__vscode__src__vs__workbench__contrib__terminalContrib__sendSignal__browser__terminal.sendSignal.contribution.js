"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const platform_js_1 = require("../../../../../base/common/platform.js");
const types_js_1 = require("../../../../../base/common/types.js");
const nls_js_1 = require("../../../../../nls.js");
const quickInput_js_1 = require("../../../../../platform/quickinput/common/quickInput.js");
const terminalActions_js_1 = require("../../../terminal/browser/terminalActions.js");
function toOptionalString(obj) {
    return (0, types_js_1.isString)(obj) ? obj : undefined;
}
const sendSignalString = (0, nls_js_1.localize2)('sendSignal', "Send Signal");
(0, terminalActions_js_1.registerTerminalAction)({
    id: "workbench.action.terminal.sendSignal" /* TerminalSendSignalCommandId.SendSignal */,
    title: sendSignalString,
    f1: !platform_js_1.isWindows,
    metadata: {
        description: sendSignalString.value,
        args: [{
                name: 'args',
                schema: {
                    type: 'object',
                    required: ['signal'],
                    properties: {
                        signal: {
                            description: (0, nls_js_1.localize)('sendSignal.signal.desc', "The signal to send to the terminal process (e.g., 'SIGTERM', 'SIGINT', 'SIGKILL')"),
                            type: 'string'
                        }
                    },
                }
            }]
    },
    run: async (c, accessor, args) => {
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const instance = c.service.activeInstance;
        if (!instance) {
            return;
        }
        function isSignalArg(obj) {
            return (0, types_js_1.isObject)(obj) && 'signal' in obj;
        }
        let signal = isSignalArg(args) ? toOptionalString(args.signal) : undefined;
        if (!signal) {
            const signalOptions = [
                { label: 'SIGINT', description: (0, nls_js_1.localize)('SIGINT', 'Interrupt process (Ctrl+C)') },
                { label: 'SIGTERM', description: (0, nls_js_1.localize)('SIGTERM', 'Terminate process gracefully') },
                { label: 'SIGKILL', description: (0, nls_js_1.localize)('SIGKILL', 'Force kill process') },
                { label: 'SIGSTOP', description: (0, nls_js_1.localize)('SIGSTOP', 'Stop process') },
                { label: 'SIGCONT', description: (0, nls_js_1.localize)('SIGCONT', 'Continue process') },
                { label: 'SIGHUP', description: (0, nls_js_1.localize)('SIGHUP', 'Hangup') },
                { label: 'SIGQUIT', description: (0, nls_js_1.localize)('SIGQUIT', 'Quit process') },
                { label: 'SIGUSR1', description: (0, nls_js_1.localize)('SIGUSR1', 'User-defined signal 1') },
                { label: 'SIGUSR2', description: (0, nls_js_1.localize)('SIGUSR2', 'User-defined signal 2') },
                { type: 'separator' },
                { label: (0, nls_js_1.localize)('manualSignal', 'Manually enter signal') }
            ];
            const selected = await quickInputService.pick(signalOptions, {
                placeHolder: (0, nls_js_1.localize)('selectSignal', 'Select signal to send to terminal process')
            });
            if (!selected) {
                return;
            }
            if (selected.label === (0, nls_js_1.localize)('manualSignal', 'Manually enter signal')) {
                const inputSignal = await quickInputService.input({
                    prompt: (0, nls_js_1.localize)('enterSignal', 'Enter signal name (e.g., SIGTERM, SIGKILL)'),
                });
                if (!inputSignal) {
                    return;
                }
                signal = inputSignal;
            }
            else {
                signal = selected.label;
            }
        }
        await instance.sendSignal(signal);
    }
});
