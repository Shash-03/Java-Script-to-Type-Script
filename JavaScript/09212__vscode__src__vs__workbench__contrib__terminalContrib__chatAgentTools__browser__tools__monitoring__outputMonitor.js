"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutputMonitor = void 0;
exports.detectsInputRequiredPattern = detectsInputRequiredPattern;
exports.detectsNonInteractiveHelpPattern = detectsNonInteractiveHelpPattern;
const async_js_1 = require("../../../../../../../base/common/async.js");
const event_js_1 = require("../../../../../../../base/common/event.js");
const htmlContent_js_1 = require("../../../../../../../base/common/htmlContent.js");
const lifecycle_js_1 = require("../../../../../../../base/common/lifecycle.js");
const types_js_1 = require("../../../../../../../base/common/types.js");
const nls_js_1 = require("../../../../../../../nls.js");
const extensions_js_1 = require("../../../../../../../platform/extensions/common/extensions.js");
const chatElicitationRequestPart_js_1 = require("../../../../../chat/common/model/chatProgressTypes/chatElicitationRequestPart.js");
const chatModel_js_1 = require("../../../../../chat/common/model/chatModel.js");
const chatService_js_1 = require("../../../../../chat/common/chatService/chatService.js");
const constants_js_1 = require("../../../../../chat/common/constants.js");
const languageModels_js_1 = require("../../../../../chat/common/languageModels.js");
const types_js_2 = require("./types.js");
const utils_js_1 = require("./utils.js");
const terminalChatAgentToolsConfiguration_js_1 = require("../../../common/terminalChatAgentToolsConfiguration.js");
const chatUri_js_1 = require("../../../../../chat/common/model/chatUri.js");
class OutputMonitor extends lifecycle_js_1.Disposable {
    get state() { return this._state; }
    get pollingResult() { return this._pollingResult; }
    get outputMonitorTelemetryCounters() { return this._outputMonitorTelemetryCounters; }
    constructor(_execution, _pollFn, invocationContext, token, command, _languageModelsService, _taskService, _chatService, _chatWidgetService, _configurationService, _logService, _terminalService) {
        super();
        this._execution = _execution;
        this._pollFn = _pollFn;
        this._languageModelsService = _languageModelsService;
        this._taskService = _taskService;
        this._chatService = _chatService;
        this._chatWidgetService = _chatWidgetService;
        this._configurationService = _configurationService;
        this._logService = _logService;
        this._terminalService = _terminalService;
        this._state = types_js_2.OutputMonitorState.PollingForIdle;
        this._outputMonitorTelemetryCounters = {
            inputToolManualAcceptCount: 0,
            inputToolManualRejectCount: 0,
            inputToolManualChars: 0,
            inputToolAutoAcceptCount: 0,
            inputToolAutoChars: 0,
            inputToolManualShownCount: 0,
            inputToolFreeFormInputShownCount: 0,
            inputToolFreeFormInputCount: 0,
        };
        this._onDidFinishCommand = this._register(new event_js_1.Emitter());
        this.onDidFinishCommand = this._onDidFinishCommand.event;
        // Start async to ensure listeners are set up
        (0, async_js_1.timeout)(0).then(() => {
            this._startMonitoring(command, invocationContext, token);
        });
    }
    async _startMonitoring(command, invocationContext, token) {
        const pollStartTime = Date.now();
        let modelOutputEvalResponse;
        let resources;
        let output;
        let extended = false;
        try {
            while (!token.isCancellationRequested) {
                switch (this._state) {
                    case types_js_2.OutputMonitorState.PollingForIdle: {
                        this._state = await this._waitForIdle(this._execution, extended, token);
                        continue;
                    }
                    case types_js_2.OutputMonitorState.Timeout: {
                        const shouldContinuePolling = await this._handleTimeoutState(command, invocationContext, extended, token);
                        if (shouldContinuePolling) {
                            extended = true;
                            continue;
                        }
                        else {
                            this._promptPart?.hide();
                            this._promptPart = undefined;
                            break;
                        }
                    }
                    case types_js_2.OutputMonitorState.Cancelled:
                        break;
                    case types_js_2.OutputMonitorState.Idle: {
                        const idleResult = await this._handleIdleState(token);
                        if (idleResult.shouldContinuePollling) {
                            this._state = types_js_2.OutputMonitorState.PollingForIdle;
                            continue;
                        }
                        else {
                            resources = idleResult.resources;
                            modelOutputEvalResponse = idleResult.modelOutputEvalResponse;
                            output = idleResult.output;
                        }
                        break;
                    }
                }
                if (this._state === types_js_2.OutputMonitorState.Idle || this._state === types_js_2.OutputMonitorState.Cancelled || this._state === types_js_2.OutputMonitorState.Timeout) {
                    break;
                }
            }
            if (token.isCancellationRequested) {
                this._state = types_js_2.OutputMonitorState.Cancelled;
            }
        }
        finally {
            this._pollingResult = {
                state: this._state,
                output: output ?? this._execution.getOutput(),
                modelOutputEvalResponse: token.isCancellationRequested ? 'Cancelled' : modelOutputEvalResponse,
                pollDurationMs: Date.now() - pollStartTime,
                resources
            };
            const promptPart = this._promptPart;
            this._promptPart = undefined;
            if (promptPart) {
                try {
                    promptPart.hide();
                }
                catch (err) {
                    this._logService.error('OutputMonitor: Failed to hide prompt', err);
                }
            }
            this._onDidFinishCommand.fire();
        }
    }
    async _handleIdleState(token) {
        const output = this._execution.getOutput(this._lastPromptMarker);
        if (detectsNonInteractiveHelpPattern(output)) {
            return { shouldContinuePollling: false, output };
        }
        const confirmationPrompt = await this._determineUserInputOptions(this._execution, token);
        if (confirmationPrompt?.detectedRequestForFreeFormInput) {
            this._outputMonitorTelemetryCounters.inputToolFreeFormInputShownCount++;
            const receivedTerminalInput = await this._requestFreeFormTerminalInput(token, this._execution, confirmationPrompt);
            if (receivedTerminalInput) {
                // Small delay to ensure input is processed
                await (0, async_js_1.timeout)(200);
                // Continue polling as we sent the input
                return { shouldContinuePollling: true };
            }
            else {
                // User declined
                return { shouldContinuePollling: false };
            }
        }
        if (confirmationPrompt?.options.length) {
            const suggestedOptionResult = await this._selectAndHandleOption(confirmationPrompt, token);
            if (suggestedOptionResult?.sentToTerminal) {
                // Continue polling as we sent the input
                return { shouldContinuePollling: true };
            }
            const confirmed = await this._confirmRunInTerminal(token, suggestedOptionResult?.suggestedOption ?? confirmationPrompt.options[0], this._execution, confirmationPrompt);
            if (confirmed) {
                // Continue polling as we sent the input
                return { shouldContinuePollling: true };
            }
            else {
                // User declined
                this._execution.instance.focus(true);
                return { shouldContinuePollling: false };
            }
        }
        // Let custom poller override if provided
        const custom = await this._pollFn?.(this._execution, token, this._taskService);
        const resources = custom?.resources;
        const modelOutputEvalResponse = await this._assessOutputForErrors(this._execution.getOutput(), token);
        return { resources, modelOutputEvalResponse, shouldContinuePollling: false, output: custom?.output ?? output };
    }
    async _handleTimeoutState(command, invocationContext, extended, token) {
        let continuePollingPart;
        if (extended) {
            this._state = types_js_2.OutputMonitorState.Cancelled;
            return false;
        }
        extended = true;
        const { promise: p, part } = await this._promptForMorePolling(command, token, invocationContext);
        let continuePollingDecisionP = p;
        continuePollingPart = part;
        // Start another polling pass and race it against the user's decision
        const nextPollP = this._waitForIdle(this._execution, extended, token)
            .catch(() => ({
            state: types_js_2.OutputMonitorState.Cancelled,
            output: this._execution.getOutput(),
            modelOutputEvalResponse: 'Cancelled'
        }));
        const race = await Promise.race([
            continuePollingDecisionP.then(v => ({ kind: 'decision', v })),
            nextPollP.then(r => ({ kind: 'poll', r }))
        ]);
        if (race.kind === 'decision') {
            try {
                continuePollingPart?.hide();
            }
            catch { /* noop */ }
            continuePollingPart = undefined;
            // User explicitly declined to keep waiting, so finish with the timed-out result
            if (race.v === false) {
                this._state = types_js_2.OutputMonitorState.Cancelled;
                return false;
            }
            // User accepted; keep polling (the loop iterates again).
            // Clear the decision so we don't race on a resolved promise.
            continuePollingDecisionP = undefined;
            return true;
        }
        else {
            // A background poll completed while waiting for a decision
            const r = race.r;
            // r can be either an OutputMonitorState or an IPollingResult object (from catch)
            const state = (typeof r === 'object' && r !== null) ? r.state : r;
            if (state === types_js_2.OutputMonitorState.Idle || state === types_js_2.OutputMonitorState.Cancelled || state === types_js_2.OutputMonitorState.Timeout) {
                try {
                    continuePollingPart?.hide();
                }
                catch { /* noop */ }
                continuePollingPart = undefined;
                continuePollingDecisionP = undefined;
                this._promptPart = undefined;
                return false;
            }
            // Still timing out; loop and race again with the same prompt.
            return true;
        }
    }
    /**
     * Single bounded polling pass that returns when:
     *  - terminal becomes inactive/idle, or
     *  - timeout window elapses.
     */
    async _waitForIdle(execution, extendedPolling, token) {
        const maxWaitMs = extendedPolling ? types_js_2.PollingConsts.ExtendedPollingMaxDuration : types_js_2.PollingConsts.FirstPollingMaxDuration;
        const maxInterval = types_js_2.PollingConsts.MaxPollingIntervalDuration;
        let currentInterval = types_js_2.PollingConsts.MinPollingDuration;
        let waited = 0;
        let consecutiveIdleEvents = 0;
        let hasReceivedData = false;
        const onDataDisposable = execution.instance.onData((_data) => {
            hasReceivedData = true;
        });
        try {
            while (!token.isCancellationRequested && waited < maxWaitMs) {
                const waitTime = Math.min(currentInterval, maxWaitMs - waited);
                await (0, async_js_1.timeout)(waitTime, token);
                waited += waitTime;
                currentInterval = Math.min(currentInterval * 2, maxInterval);
                const currentOutput = execution.getOutput();
                if (detectsNonInteractiveHelpPattern(currentOutput)) {
                    this._state = types_js_2.OutputMonitorState.Idle;
                    return this._state;
                }
                const promptResult = detectsInputRequiredPattern(currentOutput);
                if (promptResult) {
                    this._state = types_js_2.OutputMonitorState.Idle;
                    return this._state;
                }
                if (hasReceivedData) {
                    consecutiveIdleEvents = 0;
                    hasReceivedData = false;
                }
                else {
                    consecutiveIdleEvents++;
                }
                const recentlyIdle = consecutiveIdleEvents >= types_js_2.PollingConsts.MinIdleEvents;
                const isActive = execution.isActive ? await execution.isActive() : undefined;
                this._logService.trace(`OutputMonitor: waitForIdle check: waited=${waited}ms, recentlyIdle=${recentlyIdle}, isActive=${isActive}`);
                if (recentlyIdle && isActive !== true) {
                    this._state = types_js_2.OutputMonitorState.Idle;
                    return this._state;
                }
            }
        }
        finally {
            onDataDisposable.dispose();
        }
        if (token.isCancellationRequested) {
            return types_js_2.OutputMonitorState.Cancelled;
        }
        return types_js_2.OutputMonitorState.Timeout;
    }
    async _promptForMorePolling(command, token, context) {
        if (token.isCancellationRequested || this._state === types_js_2.OutputMonitorState.Cancelled) {
            return { promise: Promise.resolve(false) };
        }
        const result = this._createElicitationPart(token, context?.sessionId, new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('poll.terminal.waiting', "Continue waiting for `{0}`?", command)), new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('poll.terminal.polling', "This will continue to poll for output to determine when the terminal becomes idle for up to 2 minutes.")), '', (0, nls_js_1.localize)('poll.terminal.accept', 'Yes'), (0, nls_js_1.localize)('poll.terminal.reject', 'No'), async () => true, async () => { this._state = types_js_2.OutputMonitorState.Cancelled; return false; });
        return { promise: result.promise.then(p => p ?? false), part: result.part };
    }
    async _assessOutputForErrors(buffer, token) {
        const model = await this._getLanguageModel();
        if (!model) {
            return 'No models available';
        }
        const response = await this._languageModelsService.sendChatRequest(model, new extensions_js_1.ExtensionIdentifier('core'), [{ role: languageModels_js_1.ChatMessageRole.User, content: [{ type: 'text', value: `Evaluate this terminal output to determine if there were errors. If there are errors, return them. Otherwise, return undefined: ${buffer}.` }] }], {}, token);
        try {
            const responseFromStream = (0, utils_js_1.getTextResponseFromStream)(response);
            await Promise.all([response.result, responseFromStream]);
            return await responseFromStream;
        }
        catch (err) {
            return 'Error occurred ' + err;
        }
    }
    async _determineUserInputOptions(execution, token) {
        if (token.isCancellationRequested) {
            return;
        }
        const model = await this._getLanguageModel();
        if (!model) {
            return undefined;
        }
        const lastLines = execution.getOutput(this._lastPromptMarker).trimEnd().split('\n').slice(-15).join('\n');
        if (detectsNonInteractiveHelpPattern(lastLines)) {
            return undefined;
        }
        const promptText = `Analyze the following terminal output. If it contains a prompt requesting user input (such as a confirmation, selection, or yes/no question) and that prompt has NOT already been answered, extract the prompt text. The prompt may ask to choose from a set. If so, extract the possible options as a JSON object with keys 'prompt', 'options' (an array of strings or an object with option to description mappings), and 'freeFormInput': false. If no options are provided, and free form input is requested, for example: Password:, return the word freeFormInput. For example, if the options are "[Y] Yes  [A] Yes to All  [N] No  [L] No to All  [C] Cancel", the option to description mappings would be {"Y": "Yes", "A": "Yes to All", "N": "No", "L": "No to All", "C": "Cancel"}. If there is no such prompt, return null. If the option is ambiguous, return null.
			Examples:
			1. Output: "Do you want to overwrite? (y/n)"
				Response: {"prompt": "Do you want to overwrite?", "options": ["y", "n"], "freeFormInput": false}

			2. Output: "Confirm: [Y] Yes  [A] Yes to All  [N] No  [L] No to All  [C] Cancel"
				Response: {"prompt": "Confirm", "options": ["Y", "A", "N", "L", "C"], "freeFormInput": false}

			3. Output: "Accept license terms? (yes/no)"
				Response: {"prompt": "Accept license terms?", "options": ["yes", "no"], "freeFormInput": false}

			4. Output: "Press Enter to continue"
				Response: {"prompt": "Press Enter to continue", "options": ["Enter"], "freeFormInput": false}

			5. Output: "Type Yes to proceed"
				Response: {"prompt": "Type Yes to proceed", "options": ["Yes"], "freeFormInput": false}

			6. Output: "Continue [y/N]"
				Response: {"prompt": "Continue", "options": ["y", "N"], "freeFormInput": false}

			7. Output: "Press any key to close the terminal."
				Response: null

			8. Output: "Terminal will be reused by tasks, press any key to close it."
				Response: null

			9. Output: "Password:"
				Response: {"prompt": "Password:", "freeFormInput": true, "options": []}
			10. Output: "press ctrl-c to detach, ctrl-d to kill"
				Response: null

			Alternatively, the prompt may request free form input, for example:
			1. Output: "Enter your username:"
				Response: {"prompt": "Enter your username:", "freeFormInput": true, "options": []}
			2. Output: "Password:"
				Response: {"prompt": "Password:", "freeFormInput": true, "options": []}
			Now, analyze this output:
			${lastLines}
			`;
        const response = await this._languageModelsService.sendChatRequest(model, new extensions_js_1.ExtensionIdentifier('core'), [{ role: languageModels_js_1.ChatMessageRole.User, content: [{ type: 'text', value: promptText }] }], {}, token);
        const responseText = await (0, utils_js_1.getTextResponseFromStream)(response);
        try {
            const match = responseText.match(/\{[\s\S]*\}/);
            if (match) {
                const obj = JSON.parse(match[0]);
                if ((0, types_js_1.isObject)(obj) &&
                    'prompt' in obj && (0, types_js_1.isString)(obj.prompt) &&
                    'options' in obj &&
                    'options' in obj &&
                    'freeFormInput' in obj && typeof obj.freeFormInput === 'boolean') {
                    if (this._lastPrompt === obj.prompt) {
                        return;
                    }
                    if (obj.freeFormInput === true) {
                        return { prompt: obj.prompt, options: [], detectedRequestForFreeFormInput: true };
                    }
                    if (Array.isArray(obj.options) && obj.options.every(types_js_1.isString)) {
                        return { prompt: obj.prompt, options: obj.options, detectedRequestForFreeFormInput: obj.freeFormInput };
                    }
                    else if ((0, types_js_1.isObject)(obj.options) && Object.values(obj.options).every(types_js_1.isString)) {
                        const keys = Object.keys(obj.options);
                        if (keys.length === 0) {
                            return undefined;
                        }
                        const descriptions = keys.map(key => obj.options[key]);
                        return { prompt: obj.prompt, options: keys, descriptions, detectedRequestForFreeFormInput: obj.freeFormInput };
                    }
                }
            }
        }
        catch (err) {
            console.error('Failed to parse confirmation prompt from language model response:', err);
        }
        return undefined;
    }
    async _selectAndHandleOption(confirmationPrompt, token) {
        if (!confirmationPrompt?.options.length) {
            return undefined;
        }
        const model = this._chatWidgetService.getWidgetsByLocations(constants_js_1.ChatAgentLocation.Chat)[0]?.input.currentLanguageModel;
        if (!model) {
            return undefined;
        }
        const models = await this._languageModelsService.selectLanguageModels({ vendor: 'copilot', family: model.replaceAll('copilot/', '') });
        if (!models.length) {
            return undefined;
        }
        const prompt = confirmationPrompt.prompt;
        const options = confirmationPrompt.options;
        const currentMarker = this._execution.instance.registerMarker();
        if (!currentMarker) {
            // Unable to register marker, so cannot track prompt location
            return undefined;
        }
        this._lastPromptMarker = currentMarker;
        this._lastPrompt = prompt;
        const promptText = `Given the following confirmation prompt and options from a terminal output, which option is the default?\nPrompt: "${prompt}"\nOptions: ${JSON.stringify(options)}\nRespond with only the option string.`;
        const response = await this._languageModelsService.sendChatRequest(models[0], new extensions_js_1.ExtensionIdentifier('core'), [
            { role: languageModels_js_1.ChatMessageRole.User, content: [{ type: 'text', value: promptText }] }
        ], {}, token);
        const suggestedOption = (await (0, utils_js_1.getTextResponseFromStream)(response)).trim();
        if (!suggestedOption) {
            return;
        }
        const parsed = suggestedOption.replace(/['"`]/g, '').trim();
        const index = confirmationPrompt.options.indexOf(parsed);
        const validOption = confirmationPrompt.options.find(opt => parsed === opt.replace(/['"`]/g, '').trim());
        if (!validOption || index === -1) {
            return;
        }
        let sentToTerminal = false;
        if (this._configurationService.getValue(terminalChatAgentToolsConfiguration_js_1.TerminalChatAgentToolsSettingId.AutoReplyToPrompts)) {
            await this._execution.instance.sendText(validOption, true);
            this._outputMonitorTelemetryCounters.inputToolAutoAcceptCount++;
            this._outputMonitorTelemetryCounters.inputToolAutoChars += validOption?.length || 0;
            sentToTerminal = true;
        }
        const description = confirmationPrompt.descriptions?.[index];
        return description ? { suggestedOption: { description, option: validOption }, sentToTerminal } : { suggestedOption: validOption, sentToTerminal };
    }
    async _requestFreeFormTerminalInput(token, execution, confirmationPrompt) {
        const focusTerminalSelection = Symbol('focusTerminalSelection');
        const { promise: userPrompt, part } = this._createElicitationPart(token, execution.sessionId, new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('poll.terminal.inputRequest', "The terminal is awaiting input.")), new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('poll.terminal.requireInput', "{0}\nPlease provide the required input to the terminal.\n\n", confirmationPrompt.prompt)), '', (0, nls_js_1.localize)('poll.terminal.enterInput', 'Focus terminal'), undefined, () => {
            this._showInstance(execution.instance.instanceId);
            return focusTerminalSelection;
        });
        let inputDataDisposable = lifecycle_js_1.Disposable.None;
        let instanceDisposedDisposable = lifecycle_js_1.Disposable.None;
        const inputPromise = new Promise(resolve => {
            let settled = false;
            const settle = (value, state) => {
                if (settled) {
                    return;
                }
                settled = true;
                part.hide();
                inputDataDisposable.dispose();
                instanceDisposedDisposable.dispose();
                this._state = state;
                resolve(value);
            };
            inputDataDisposable = this._register(execution.instance.onDidInputData((data) => {
                if (!data || data === '\r' || data === '\n' || data === '\r\n') {
                    this._outputMonitorTelemetryCounters.inputToolFreeFormInputCount++;
                    settle(true, types_js_2.OutputMonitorState.PollingForIdle);
                }
            }));
            instanceDisposedDisposable = this._register(execution.instance.onDisposed(() => {
                settle(false, types_js_2.OutputMonitorState.Cancelled);
            }));
        });
        const disposeListeners = () => {
            inputDataDisposable.dispose();
            instanceDisposedDisposable.dispose();
        };
        const result = await Promise.race([userPrompt, inputPromise]);
        if (result === focusTerminalSelection) {
            execution.instance.focus(true);
            return await inputPromise;
        }
        if (result === undefined) {
            disposeListeners();
            // Prompt was dismissed without providing input
            return false;
        }
        disposeListeners();
        return !!result;
    }
    async _confirmRunInTerminal(token, suggestedOption, execution, confirmationPrompt) {
        const suggestedOptionValue = (0, types_js_1.isString)(suggestedOption) ? suggestedOption : suggestedOption.option;
        if (suggestedOptionValue === 'any key') {
            return;
        }
        const focusTerminalSelection = Symbol('focusTerminalSelection');
        let inputDataDisposable = lifecycle_js_1.Disposable.None;
        let instanceDisposedDisposable = lifecycle_js_1.Disposable.None;
        const { promise: userPrompt, part } = this._createElicitationPart(token, execution.sessionId, new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('poll.terminal.confirmRequired', "The terminal is awaiting input.")), new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('poll.terminal.confirmRunDetail', "{0}\n Do you want to send `{1}`{2} followed by `Enter` to the terminal?", confirmationPrompt.prompt, suggestedOptionValue, (0, types_js_1.isString)(suggestedOption) ? '' : suggestedOption.description ? ' (' + suggestedOption.description + ')' : '')), '', (0, nls_js_1.localize)('poll.terminal.acceptRun', 'Allow'), (0, nls_js_1.localize)('poll.terminal.rejectRun', 'Focus Terminal'), async (value) => {
            let option = undefined;
            if (value === true) {
                option = suggestedOptionValue;
            }
            else if (typeof value === 'object' && 'label' in value) {
                option = value.label.split(' (')[0];
            }
            this._outputMonitorTelemetryCounters.inputToolManualAcceptCount++;
            this._outputMonitorTelemetryCounters.inputToolManualChars += option?.length || 0;
            return option;
        }, () => {
            this._showInstance(execution.instance.instanceId);
            this._outputMonitorTelemetryCounters.inputToolManualRejectCount++;
            return focusTerminalSelection;
        }, getMoreActions(suggestedOption, confirmationPrompt));
        const inputPromise = new Promise(resolve => {
            let settled = false;
            const settle = (value, state) => {
                if (settled) {
                    return;
                }
                settled = true;
                part.hide();
                inputDataDisposable.dispose();
                instanceDisposedDisposable.dispose();
                this._state = state;
                resolve(value);
            };
            inputDataDisposable = this._register(execution.instance.onDidInputData(() => {
                settle(true, types_js_2.OutputMonitorState.PollingForIdle);
            }));
            instanceDisposedDisposable = this._register(execution.instance.onDisposed(() => {
                settle(false, types_js_2.OutputMonitorState.Cancelled);
            }));
        });
        const disposeListeners = () => {
            inputDataDisposable.dispose();
            instanceDisposedDisposable.dispose();
        };
        const optionToRun = await Promise.race([userPrompt, inputPromise]);
        if (optionToRun === focusTerminalSelection) {
            execution.instance.focus(true);
            return await inputPromise;
        }
        if (optionToRun === true) {
            disposeListeners();
            return true;
        }
        if (typeof optionToRun === 'string' && optionToRun.length) {
            execution.instance.focus(true);
            disposeListeners();
            await execution.instance.sendText(optionToRun, true);
            return optionToRun;
        }
        disposeListeners();
        return optionToRun;
    }
    _showInstance(instanceId) {
        if (!instanceId) {
            return;
        }
        const instance = this._terminalService.getInstanceFromId(instanceId);
        if (!instance) {
            return;
        }
        this._terminalService.setActiveInstance(instance);
        this._terminalService.revealActiveTerminal(true);
    }
    // Helper to create, register, and wire a ChatElicitationRequestPart. Returns the promise that
    // resolves when the part is accepted/rejected and the registered part itself so callers can
    // attach additional listeners (e.g., onDidRequestHide) or compose with other promises.
    _createElicitationPart(token, sessionId, title, detail, subtitle, acceptLabel, rejectLabel, onAccept, onReject, moreActions) {
        const chatModel = sessionId && this._chatService.getSession(chatUri_js_1.LocalChatSessionUri.forSession(sessionId));
        if (!(chatModel instanceof chatModel_js_1.ChatModel)) {
            throw new Error('No model');
        }
        const request = chatModel.getRequests().at(-1);
        if (!request) {
            throw new Error('No request');
        }
        let part;
        const promise = new Promise(resolve => {
            const thePart = part = this._register(new chatElicitationRequestPart_js_1.ChatElicitationRequestPart(title, detail, subtitle, acceptLabel, rejectLabel, async (value) => {
                thePart.hide();
                this._promptPart = undefined;
                try {
                    const r = await (onAccept ? onAccept(value) : undefined);
                    resolve(r);
                }
                catch {
                    resolve(undefined);
                }
                return chatService_js_1.ElicitationState.Accepted;
            }, async () => {
                thePart.hide();
                this._promptPart = undefined;
                try {
                    const r = await (onReject ? onReject() : undefined);
                    resolve(r);
                }
                catch {
                    resolve(undefined);
                }
                return chatService_js_1.ElicitationState.Rejected;
            }, undefined, // source
            moreActions, () => this._outputMonitorTelemetryCounters.inputToolManualShownCount++));
            chatModel.acceptResponseProgress(request, thePart);
            this._promptPart = thePart;
        });
        this._register(token.onCancellationRequested(() => part.hide()));
        return { promise, part };
    }
    async _getLanguageModel() {
        let models = await this._languageModelsService.selectLanguageModels({ vendor: 'copilot', id: 'copilot-fast' });
        // Fallback to gpt-4o-mini if copilot-fast is not available for backwards compatibility
        if (!models.length) {
            models = await this._languageModelsService.selectLanguageModels({ vendor: 'copilot', family: 'gpt-4o-mini' });
        }
        return models.length ? models[0] : undefined;
    }
}
exports.OutputMonitor = OutputMonitor;
function getMoreActions(suggestedOption, confirmationPrompt) {
    const moreActions = [];
    const moreOptions = confirmationPrompt.options.filter(a => a !== ((0, types_js_1.isString)(suggestedOption) ? suggestedOption : suggestedOption.option));
    let i = 0;
    for (const option of moreOptions) {
        const label = option + (confirmationPrompt.descriptions ? ' (' + confirmationPrompt.descriptions[i] + ')' : '');
        const action = {
            label,
            tooltip: label,
            id: `terminal.poll.send.${option}`,
            class: undefined,
            enabled: true,
            run: async () => { }
        };
        i++;
        moreActions.push(action);
    }
    return moreActions.length ? moreActions : undefined;
}
function detectsInputRequiredPattern(cursorLine) {
    return [
        // PowerShell-style multi-option line (supports [?] Help and optional default suffix) ending
        // in whitespace
        /\s*(?:\[[^\]]\]\s+[^\[\s][^\[]*\s*)+(?:\(default is\s+"[^"]+"\):)?\s+$/,
        // Bracketed/parenthesized yes/no pairs at end of line: (y/n), [Y/n], (yes/no), [no/yes]
        /(?:\(|\[)\s*(?:y(?:es)?\s*\/\s*n(?:o)?|n(?:o)?\s*\/\s*y(?:es)?)\s*(?:\]|\))\s+$/i,
        // Same as above but allows a preceding '?' or ':' and optional wrappers e.g.
        // "Continue? (y/n)" or "Overwrite: [yes/no]"
        /[?:]\s*(?:\(|\[)?\s*y(?:es)?\s*\/\s*n(?:o)?\s*(?:\]|\))?\s+$/i,
        // Confirmation prompts ending with (y) e.g. "Ok to proceed? (y)"
        /\(y\)\s*$/i,
        // Line ends with ':'
        /:\s*$/,
        // Line contains (END) which is common in pagers
        /\(END\)$/,
        // Password prompt
        /password[:]?$/i,
        // Line ends with '?'
        /\?\s*(?:\([a-z\s]+\))?$/i,
        // "Press a key" or "Press any key"
        /press a(?:ny)? key/i,
    ].some(e => e.test(cursorLine));
}
function detectsNonInteractiveHelpPattern(cursorLine) {
    return [
        /press [h?]\s*(?:\+\s*enter)?\s*to (?:show|open|display|get|see)\s*(?:available )?(?:help|commands|options)/i,
        /press h\s*(?:or\s*\?)?\s*(?:\+\s*enter)?\s*for (?:help|commands|options)/i,
        /press \?\s*(?:\+\s*enter)?\s*(?:to|for)?\s*(?:help|commands|options|list)/i,
        /type\s*[h?]\s*(?:\+\s*enter)?\s*(?:for|to see|to show)\s*(?:help|commands|options)/i,
        /hit\s*[h?]\s*(?:\+\s*enter)?\s*(?:for|to see|to show)\s*(?:help|commands|options)/i,
        /press o\s*(?:\+\s*enter)?\s*(?:to|for)?\s*(?:open|launch)(?:\s*(?:the )?(?:app|application|browser)|\s+in\s+(?:the\s+)?browser)?/i,
        /press r\s*(?:\+\s*enter)?\s*(?:to|for)?\s*(?:restart|reload|refresh)(?:\s*(?:the )?(?:server|dev server|service))?/i,
        /press q\s*(?:\+\s*enter)?\s*(?:to|for)?\s*(?:quit|exit|stop)(?:\s*(?:the )?(?:server|app|process))?/i,
        /press u\s*(?:\+\s*enter)?\s*(?:to|for)?\s*(?:show|print|display)\s*(?:the )?(?:server )?urls?/i
    ].some(e => e.test(cursorLine));
}
