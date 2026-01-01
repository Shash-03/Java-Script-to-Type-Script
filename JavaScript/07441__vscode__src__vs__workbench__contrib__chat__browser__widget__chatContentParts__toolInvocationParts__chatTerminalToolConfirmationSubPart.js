"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatTerminalToolConfirmationSubPart = void 0;
const dom_js_1 = require("../../../../../../../base/browser/dom.js");
const hover_js_1 = require("../../../../../../../base/browser/ui/hover/hover.js");
const hoverWidget_js_1 = require("../../../../../../../base/browser/ui/hover/hoverWidget.js");
const actions_js_1 = require("../../../../../../../base/common/actions.js");
const arrays_js_1 = require("../../../../../../../base/common/arrays.js");
const codicons_js_1 = require("../../../../../../../base/common/codicons.js");
const errors_js_1 = require("../../../../../../../base/common/errors.js");
const htmlContent_js_1 = require("../../../../../../../base/common/htmlContent.js");
const lifecycle_js_1 = require("../../../../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../../../../base/common/network.js");
const severity_js_1 = __importDefault(require("../../../../../../../base/common/severity.js"));
const types_js_1 = require("../../../../../../../base/common/types.js");
const uri_js_1 = require("../../../../../../../base/common/uri.js");
const uuid_js_1 = require("../../../../../../../base/common/uuid.js");
const nls_js_1 = require("../../../../../../../nls.js");
const configuration_js_1 = require("../../../../../../../platform/configuration/common/configuration.js");
const storage_js_1 = require("../../../../../../../platform/storage/common/storage.js");
const terminalContribExports_js_1 = require("../../../../../terminal/terminalContribExports.js");
const chat_js_1 = require("../../../../common/chat.js");
const chatContextKeys_js_1 = require("../../../../common/actions/chatContextKeys.js");
const chatService_js_1 = require("../../../../common/chatService/chatService.js");
const chatToolActions_js_1 = require("../../../actions/chatToolActions.js");
const chatConfirmationWidget_js_1 = require("../chatConfirmationWidget.js");
const chatMarkdownContentPart_js_1 = require("../chatMarkdownContentPart.js");
const chatToolInvocationSubPart_js_1 = require("./chatToolInvocationSubPart.js");
class ChatTerminalToolConfirmationSubPart extends chatToolInvocationSubPart_js_1.BaseChatToolInvocationSubPart {
    constructor(toolInvocation, terminalData, context, renderer, editorPool, currentWidthDelegate, codeBlockModelCollection, codeBlockStartIndex, instantiationService, dialogService, keybindingService, modelService, languageService, configurationService, contextKeyService, chatWidgetService, preferencesService, storageService, terminalChatService, textModelService, hoverService) {
        super(toolInvocation);
        this.context = context;
        this.renderer = renderer;
        this.editorPool = editorPool;
        this.currentWidthDelegate = currentWidthDelegate;
        this.codeBlockModelCollection = codeBlockModelCollection;
        this.codeBlockStartIndex = codeBlockStartIndex;
        this.instantiationService = instantiationService;
        this.dialogService = dialogService;
        this.keybindingService = keybindingService;
        this.modelService = modelService;
        this.languageService = languageService;
        this.configurationService = configurationService;
        this.contextKeyService = contextKeyService;
        this.chatWidgetService = chatWidgetService;
        this.preferencesService = preferencesService;
        this.storageService = storageService;
        this.terminalChatService = terminalChatService;
        this.codeblocks = [];
        // Tag for sub-agent styling
        if (toolInvocation.fromSubAgent) {
            context.container.classList.add('from-sub-agent');
        }
        if (!toolInvocation.confirmationMessages?.title) {
            throw new Error('Confirmation messages are missing');
        }
        terminalData = (0, chat_js_1.migrateLegacyTerminalToolSpecificData)(terminalData);
        const { title, message, disclaimer, terminalCustomActions } = toolInvocation.confirmationMessages;
        const autoApproveEnabled = this.configurationService.getValue(terminalContribExports_js_1.TerminalContribSettingId.EnableAutoApprove) === true;
        const autoApproveWarningAccepted = this.storageService.getBoolean("chat.tools.terminal.autoApprove.warningAccepted" /* TerminalToolConfirmationStorageKeys.TerminalAutoApproveWarningAccepted */, storage_js_1.StorageScope.APPLICATION, false);
        let moreActions = undefined;
        if (autoApproveEnabled) {
            moreActions = [];
            if (!autoApproveWarningAccepted) {
                moreActions.push({
                    label: (0, nls_js_1.localize)('autoApprove.enable', 'Enable Auto Approve...'),
                    data: {
                        type: 'enable'
                    }
                });
                moreActions.push(new actions_js_1.Separator());
                if (terminalCustomActions) {
                    for (const action of terminalCustomActions) {
                        if (!(action instanceof actions_js_1.Separator)) {
                            action.disabled = true;
                        }
                    }
                }
            }
            if (terminalCustomActions) {
                moreActions.push(...terminalCustomActions);
            }
            if (moreActions.length === 0) {
                moreActions = undefined;
            }
        }
        const codeBlockRenderOptions = {
            hideToolbar: true,
            reserveWidth: 19,
            verticalPadding: 5,
            editorOptions: {
                wordWrap: 'on',
                readOnly: false,
                tabFocusMode: true,
                ariaLabel: typeof title === 'string' ? title : title.value
            }
        };
        const languageId = this.languageService.getLanguageIdByLanguageName(terminalData.language ?? 'sh') ?? 'shellscript';
        const model = this._register(this.modelService.createModel(terminalData.commandLine.toolEdited ?? terminalData.commandLine.original, this.languageService.createById(languageId), this._getUniqueCodeBlockUri(), true));
        (0, lifecycle_js_1.thenRegisterOrDispose)(textModelService.createModelReference(model.uri), this._store);
        const editor = this._register(this.editorPool.get());
        const renderPromise = editor.object.render({
            codeBlockIndex: this.codeBlockStartIndex,
            codeBlockPartIndex: 0,
            element: this.context.element,
            languageId,
            renderOptions: codeBlockRenderOptions,
            textModel: Promise.resolve(model),
            chatSessionResource: this.context.element.sessionResource
        }, this.currentWidthDelegate());
        this._register((0, lifecycle_js_1.thenIfNotDisposed)(renderPromise, () => this._onDidChangeHeight.fire()));
        this.codeblocks.push({
            codeBlockIndex: this.codeBlockStartIndex,
            codemapperUri: undefined,
            elementId: this.context.element.id,
            focus: () => editor.object.focus(),
            ownerMarkdownPartId: this.codeblocksPartId,
            uri: model.uri,
            uriPromise: Promise.resolve(model.uri),
            chatSessionResource: this.context.element.sessionResource
        });
        this._register(editor.object.onDidChangeContentHeight(() => {
            editor.object.layout(this.currentWidthDelegate());
            this._onDidChangeHeight.fire();
        }));
        this._register(model.onDidChangeContent(e => {
            terminalData.commandLine.userEdited = model.getValue();
        }));
        const elements = (0, dom_js_1.h)('.chat-confirmation-message-terminal', [
            (0, dom_js_1.h)('.chat-confirmation-message-terminal-editor@editor'),
            (0, dom_js_1.h)('.chat-confirmation-message-terminal-disclaimer@disclaimer'),
        ]);
        (0, dom_js_1.append)(elements.editor, editor.object.element);
        this._register(hoverService.setupDelayedHover(elements.editor, {
            content: message || '',
            style: hover_js_1.HoverStyle.Pointer,
            position: { hoverPosition: hoverWidget_js_1.HoverPosition.LEFT },
        }));
        const confirmWidget = this._register(this.instantiationService.createInstance((chatConfirmationWidget_js_1.ChatCustomConfirmationWidget), this.context, {
            title,
            icon: codicons_js_1.Codicon.terminal,
            message: elements.root,
            buttons: this._createButtons(moreActions)
        }));
        if (disclaimer) {
            this._appendMarkdownPart(elements.disclaimer, disclaimer, codeBlockRenderOptions);
        }
        const hasToolConfirmationKey = chatContextKeys_js_1.ChatContextKeys.Editing.hasToolConfirmation.bindTo(this.contextKeyService);
        hasToolConfirmationKey.set(true);
        this._register((0, lifecycle_js_1.toDisposable)(() => hasToolConfirmationKey.reset()));
        this._register(confirmWidget.onDidClick(async (button) => {
            let doComplete = true;
            const data = button.data;
            let toolConfirmKind = chatService_js_1.ToolConfirmKind.Denied;
            if (typeof data === 'boolean') {
                if (data) {
                    toolConfirmKind = chatService_js_1.ToolConfirmKind.UserAction;
                    // Clear out any auto approve info since this was an explicit user action. This
                    // can happen when the auto approve feature is off.
                    if (terminalData.autoApproveInfo) {
                        terminalData.autoApproveInfo = undefined;
                    }
                }
            }
            else if (typeof data !== 'boolean') {
                switch (data.type) {
                    case 'enable': {
                        const optedIn = await this._showAutoApproveWarning();
                        if (optedIn) {
                            this.storageService.store("chat.tools.terminal.autoApprove.warningAccepted" /* TerminalToolConfirmationStorageKeys.TerminalAutoApproveWarningAccepted */, true, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                            // This is good to auto approve immediately
                            if (!terminalCustomActions) {
                                toolConfirmKind = chatService_js_1.ToolConfirmKind.UserAction;
                            }
                            // If this would not have been auto approved, enable the options and
                            // do not complete
                            else {
                                for (const action of terminalCustomActions) {
                                    if (!(action instanceof actions_js_1.Separator)) {
                                        action.disabled = false;
                                    }
                                }
                                confirmWidget.updateButtons(this._createButtons(terminalCustomActions));
                                doComplete = false;
                            }
                        }
                        else {
                            doComplete = false;
                        }
                        break;
                    }
                    case 'skip': {
                        toolConfirmKind = chatService_js_1.ToolConfirmKind.Skipped;
                        break;
                    }
                    case 'newRule': {
                        const newRules = (0, arrays_js_1.asArray)(data.rule);
                        const inspect = this.configurationService.inspect(terminalContribExports_js_1.TerminalContribSettingId.AutoApprove);
                        const oldValue = inspect.user?.value ?? {};
                        let newValue;
                        if ((0, types_js_1.isObject)(oldValue)) {
                            newValue = { ...oldValue };
                            for (const newRule of newRules) {
                                newValue[newRule.key] = newRule.value;
                            }
                        }
                        else {
                            this.preferencesService.openSettings({
                                jsonEditor: true,
                                target: configuration_js_1.ConfigurationTarget.USER,
                                revealSetting: {
                                    key: terminalContribExports_js_1.TerminalContribSettingId.AutoApprove
                                },
                            });
                            throw new errors_js_1.ErrorNoTelemetry(`Cannot add new rule, existing setting is unexpected format`);
                        }
                        await this.configurationService.updateValue(terminalContribExports_js_1.TerminalContribSettingId.AutoApprove, newValue, configuration_js_1.ConfigurationTarget.USER);
                        function formatRuleLinks(newRules) {
                            return newRules.map(e => {
                                const settingsUri = (0, htmlContent_js_1.createCommandUri)(terminalContribExports_js_1.TerminalContribCommandId.OpenTerminalSettingsLink, configuration_js_1.ConfigurationTarget.USER);
                                return `[\`${e.key}\`](${settingsUri.toString()} "${(0, nls_js_1.localize)('ruleTooltip', 'View rule in settings')}")`;
                            }).join(', ');
                        }
                        const mdTrustSettings = {
                            isTrusted: {
                                enabledCommands: [terminalContribExports_js_1.TerminalContribCommandId.OpenTerminalSettingsLink]
                            }
                        };
                        if (newRules.length === 1) {
                            terminalData.autoApproveInfo = new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('newRule', 'Auto approve rule {0} added', formatRuleLinks(newRules)), mdTrustSettings);
                        }
                        else if (newRules.length > 1) {
                            terminalData.autoApproveInfo = new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('newRule.plural', 'Auto approve rules {0} added', formatRuleLinks(newRules)), mdTrustSettings);
                        }
                        toolConfirmKind = chatService_js_1.ToolConfirmKind.UserAction;
                        break;
                    }
                    case 'configure': {
                        this.preferencesService.openSettings({
                            target: configuration_js_1.ConfigurationTarget.USER,
                            query: `@id:${terminalContribExports_js_1.TerminalContribSettingId.AutoApprove}`,
                        });
                        doComplete = false;
                        break;
                    }
                    case 'sessionApproval': {
                        const sessionId = this.context.element.sessionId;
                        this.terminalChatService.setChatSessionAutoApproval(sessionId, true);
                        const disableUri = (0, htmlContent_js_1.createCommandUri)(terminalContribExports_js_1.TerminalContribCommandId.DisableSessionAutoApproval, sessionId);
                        const mdTrustSettings = {
                            isTrusted: {
                                enabledCommands: [terminalContribExports_js_1.TerminalContribCommandId.DisableSessionAutoApproval]
                            }
                        };
                        terminalData.autoApproveInfo = new htmlContent_js_1.MarkdownString(`${(0, nls_js_1.localize)('sessionApproval', 'All commands will be auto approved for this session')} ([${(0, nls_js_1.localize)('sessionApproval.disable', 'Disable')}](${disableUri.toString()}))`, mdTrustSettings);
                        toolConfirmKind = chatService_js_1.ToolConfirmKind.UserAction;
                        break;
                    }
                }
            }
            if (doComplete) {
                chatService_js_1.IChatToolInvocation.confirmWith(toolInvocation, { type: toolConfirmKind });
                this.chatWidgetService.getWidgetBySessionResource(this.context.element.sessionResource)?.focusInput();
            }
        }));
        this._register(confirmWidget.onDidChangeHeight(() => this._onDidChangeHeight.fire()));
        this.domNode = confirmWidget.domNode;
    }
    _createButtons(moreActions) {
        const getLabelAndTooltip = (label, actionId, tooltipDetail = label) => {
            const keybinding = this.keybindingService.lookupKeybinding(actionId)?.getLabel();
            const tooltip = keybinding ? `${tooltipDetail} (${keybinding})` : (tooltipDetail);
            return { label, tooltip };
        };
        return [
            {
                ...getLabelAndTooltip((0, nls_js_1.localize)('tool.allow', "Allow"), chatToolActions_js_1.AcceptToolConfirmationActionId),
                data: true,
                moreActions,
            },
            {
                ...getLabelAndTooltip((0, nls_js_1.localize)('tool.skip', "Skip"), chatToolActions_js_1.SkipToolConfirmationActionId, (0, nls_js_1.localize)('skip.detail', 'Proceed without executing this command')),
                data: { type: 'skip' },
                isSecondary: true,
            },
        ];
    }
    async _showAutoApproveWarning() {
        const promptResult = await this.dialogService.prompt({
            type: severity_js_1.default.Info,
            message: (0, nls_js_1.localize)('autoApprove.title', 'Enable terminal auto approve?'),
            buttons: [{
                    label: (0, nls_js_1.localize)('autoApprove.button.enable', 'Enable'),
                    run: () => true
                }],
            cancelButton: true,
            custom: {
                icon: codicons_js_1.Codicon.shield,
                markdownDetails: [{
                        markdown: new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('autoApprove.markdown', 'This will enable a configurable subset of commands to run in the terminal autonomously. It provides *best effort protections* and assumes the agent is not acting maliciously.')),
                    }, {
                        markdown: new htmlContent_js_1.MarkdownString(`[${(0, nls_js_1.localize)('autoApprove.markdown2', 'Learn more about the potential risks and how to avoid them.')}](https://code.visualstudio.com/docs/copilot/security#_security-considerations)`)
                    }],
            }
        });
        return promptResult.result === true;
    }
    _getUniqueCodeBlockUri() {
        return uri_js_1.URI.from({
            scheme: network_js_1.Schemas.vscodeChatCodeBlock,
            path: (0, uuid_js_1.generateUuid)(),
        });
    }
    _appendMarkdownPart(container, message, codeBlockRenderOptions) {
        const part = this._register(this.instantiationService.createInstance(chatMarkdownContentPart_js_1.ChatMarkdownContentPart, {
            kind: 'markdownContent',
            content: typeof message === 'string' ? new htmlContent_js_1.MarkdownString().appendMarkdown(message) : message
        }, this.context, this.editorPool, false, this.codeBlockStartIndex, this.renderer, undefined, this.currentWidthDelegate(), this.codeBlockModelCollection, { codeBlockRenderOptions }));
        (0, dom_js_1.append)(container, part.domNode);
        this._register(part.onDidChangeHeight(() => this._onDidChangeHeight.fire()));
    }
}
exports.ChatTerminalToolConfirmationSubPart = ChatTerminalToolConfirmationSubPart;
