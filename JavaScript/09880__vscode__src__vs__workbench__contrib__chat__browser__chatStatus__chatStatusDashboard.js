"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatStatusDashboard = void 0;
const dom_js_1 = require("../../../../../base/browser/dom.js");
const touch_js_1 = require("../../../../../base/browser/touch.js");
const actionbar_js_1 = require("../../../../../base/browser/ui/actionbar/actionbar.js");
const button_js_1 = require("../../../../../base/browser/ui/button/button.js");
const iconLabels_js_1 = require("../../../../../base/browser/ui/iconLabel/iconLabels.js");
const toggle_js_1 = require("../../../../../base/browser/ui/toggle/toggle.js");
const actions_js_1 = require("../../../../../base/common/actions.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const date_js_1 = require("../../../../../base/common/date.js");
const htmlContent_js_1 = require("../../../../../base/common/htmlContent.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const linkedText_js_1 = require("../../../../../base/common/linkedText.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const types_js_1 = require("../../../../../base/common/types.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const nls_js_1 = require("../../../../../nls.js");
const hover_js_1 = require("../../../../../platform/hover/browser/hover.js");
const link_js_1 = require("../../../../../platform/opener/browser/link.js");
const defaultStyles_js_1 = require("../../../../../platform/theme/browser/defaultStyles.js");
const domWidget_js_1 = require("../../../../../platform/domWidget/browser/domWidget.js");
const editor_js_1 = require("../../../../common/editor.js");
const chatEntitlementService_js_1 = require("../../../../services/chat/common/chatEntitlementService.js");
const chatStatus_js_1 = require("./chatStatus.js");
const product_js_1 = __importDefault(require("../../../../../platform/product/common/product.js"));
const colorRegistry_js_1 = require("../../../../../platform/theme/common/colorRegistry.js");
const color_js_1 = require("../../../../../base/common/color.js");
const chat_js_1 = require("../chat.js");
const defaultChat = product_js_1.default.defaultChatAgent;
const gaugeForeground = (0, colorRegistry_js_1.registerColor)('gauge.foreground', {
    dark: colorRegistry_js_1.inputValidationInfoBorder,
    light: colorRegistry_js_1.inputValidationInfoBorder,
    hcDark: colorRegistry_js_1.contrastBorder,
    hcLight: colorRegistry_js_1.contrastBorder
}, (0, nls_js_1.localize)('gaugeForeground', "Gauge foreground color."));
(0, colorRegistry_js_1.registerColor)('gauge.background', {
    dark: (0, colorRegistry_js_1.transparent)(gaugeForeground, 0.3),
    light: (0, colorRegistry_js_1.transparent)(gaugeForeground, 0.3),
    hcDark: color_js_1.Color.white,
    hcLight: color_js_1.Color.white
}, (0, nls_js_1.localize)('gaugeBackground', "Gauge background color."));
(0, colorRegistry_js_1.registerColor)('gauge.border', {
    dark: null,
    light: null,
    hcDark: colorRegistry_js_1.contrastBorder,
    hcLight: colorRegistry_js_1.contrastBorder
}, (0, nls_js_1.localize)('gaugeBorder', "Gauge border color."));
const gaugeWarningForeground = (0, colorRegistry_js_1.registerColor)('gauge.warningForeground', {
    dark: colorRegistry_js_1.inputValidationWarningBorder,
    light: colorRegistry_js_1.inputValidationWarningBorder,
    hcDark: colorRegistry_js_1.contrastBorder,
    hcLight: colorRegistry_js_1.contrastBorder
}, (0, nls_js_1.localize)('gaugeWarningForeground', "Gauge warning foreground color."));
(0, colorRegistry_js_1.registerColor)('gauge.warningBackground', {
    dark: (0, colorRegistry_js_1.transparent)(gaugeWarningForeground, 0.3),
    light: (0, colorRegistry_js_1.transparent)(gaugeWarningForeground, 0.3),
    hcDark: color_js_1.Color.white,
    hcLight: color_js_1.Color.white
}, (0, nls_js_1.localize)('gaugeWarningBackground', "Gauge warning background color."));
const gaugeErrorForeground = (0, colorRegistry_js_1.registerColor)('gauge.errorForeground', {
    dark: colorRegistry_js_1.inputValidationErrorBorder,
    light: colorRegistry_js_1.inputValidationErrorBorder,
    hcDark: colorRegistry_js_1.contrastBorder,
    hcLight: colorRegistry_js_1.contrastBorder
}, (0, nls_js_1.localize)('gaugeErrorForeground', "Gauge error foreground color."));
(0, colorRegistry_js_1.registerColor)('gauge.errorBackground', {
    dark: (0, colorRegistry_js_1.transparent)(gaugeErrorForeground, 0.3),
    light: (0, colorRegistry_js_1.transparent)(gaugeErrorForeground, 0.3),
    hcDark: color_js_1.Color.white,
    hcLight: color_js_1.Color.white
}, (0, nls_js_1.localize)('gaugeErrorBackground', "Gauge error background color."));
class ChatStatusDashboard extends domWidget_js_1.DomWidget {
    constructor(chatEntitlementService, chatStatusItemService, commandService, configurationService, editorService, hoverService, languageService, openerService, telemetryService, textResourceConfigurationService, inlineCompletionsService, chatSessionsService, markdownRendererService, languageFeaturesService, quickInputService, viewService) {
        super();
        this.chatEntitlementService = chatEntitlementService;
        this.chatStatusItemService = chatStatusItemService;
        this.commandService = commandService;
        this.configurationService = configurationService;
        this.editorService = editorService;
        this.hoverService = hoverService;
        this.languageService = languageService;
        this.openerService = openerService;
        this.telemetryService = telemetryService;
        this.textResourceConfigurationService = textResourceConfigurationService;
        this.inlineCompletionsService = inlineCompletionsService;
        this.chatSessionsService = chatSessionsService;
        this.markdownRendererService = markdownRendererService;
        this.languageFeaturesService = languageFeaturesService;
        this.quickInputService = quickInputService;
        this.viewService = viewService;
        this.element = (0, dom_js_1.$)('div.chat-status-bar-entry-tooltip');
        this.dateFormatter = date_js_1.safeIntl.DateTimeFormat(platform_js_1.language, { year: 'numeric', month: 'long', day: 'numeric' });
        this.dateTimeFormatter = date_js_1.safeIntl.DateTimeFormat(platform_js_1.language, { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric' });
        this.quotaPercentageFormatter = date_js_1.safeIntl.NumberFormat(undefined, { maximumFractionDigits: 1, minimumFractionDigits: 0 });
        this.quotaOverageFormatter = date_js_1.safeIntl.NumberFormat(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 0 });
        this.render();
    }
    render() {
        const token = (0, cancellation_js_1.cancelOnDispose)(this._store);
        let needsSeparator = false;
        const addSeparator = (label, action) => {
            if (needsSeparator) {
                this.element.appendChild((0, dom_js_1.$)('hr'));
            }
            if (label || action) {
                this.renderHeader(this.element, this._store, label ?? '', action);
            }
            needsSeparator = true;
        };
        // Quota Indicator
        const { chat: chatQuota, completions: completionsQuota, premiumChat: premiumChatQuota, resetDate, resetDateHasTime } = this.chatEntitlementService.quotas;
        if (chatQuota || completionsQuota || premiumChatQuota) {
            addSeparator((0, nls_js_1.localize)('usageTitle', "Copilot Usage"), (0, actions_js_1.toAction)({
                id: 'workbench.action.manageCopilot',
                label: (0, nls_js_1.localize)('quotaLabel', "Manage Chat"),
                tooltip: (0, nls_js_1.localize)('quotaTooltip', "Manage Chat"),
                class: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.settings),
                run: () => this.runCommandAndClose(() => this.openerService.open(uri_js_1.URI.parse(defaultChat.manageSettingsUrl))),
            }));
            const completionsQuotaIndicator = completionsQuota && (completionsQuota.total > 0 || completionsQuota.unlimited) ? this.createQuotaIndicator(this.element, this._store, completionsQuota, (0, nls_js_1.localize)('completionsLabel', "Inline Suggestions"), false) : undefined;
            const chatQuotaIndicator = chatQuota && (chatQuota.total > 0 || chatQuota.unlimited) ? this.createQuotaIndicator(this.element, this._store, chatQuota, (0, nls_js_1.localize)('chatsLabel', "Chat messages"), false) : undefined;
            const premiumChatQuotaIndicator = premiumChatQuota && (premiumChatQuota.total > 0 || premiumChatQuota.unlimited) ? this.createQuotaIndicator(this.element, this._store, premiumChatQuota, (0, nls_js_1.localize)('premiumChatsLabel', "Premium requests"), true) : undefined;
            if (resetDate) {
                this.element.appendChild((0, dom_js_1.$)('div.description', undefined, (0, nls_js_1.localize)('limitQuota', "Allowance resets {0}.", resetDateHasTime ? this.dateTimeFormatter.value.format(new Date(resetDate)) : this.dateFormatter.value.format(new Date(resetDate)))));
            }
            if (this.chatEntitlementService.entitlement === chatEntitlementService_js_1.ChatEntitlement.Free && (Number(chatQuota?.percentRemaining) <= 25 || Number(completionsQuota?.percentRemaining) <= 25)) {
                const upgradeProButton = this._store.add(new button_js_1.Button(this.element, { ...defaultStyles_js_1.defaultButtonStyles, hoverDelegate: hover_js_1.nativeHoverDelegate, secondary: this.canUseChat() /* use secondary color when chat can still be used */ }));
                upgradeProButton.label = (0, nls_js_1.localize)('upgradeToCopilotPro', "Upgrade to GitHub Copilot Pro");
                this._store.add(upgradeProButton.onDidClick(() => this.runCommandAndClose('workbench.action.chat.upgradePlan')));
            }
            (async () => {
                await this.chatEntitlementService.update(token);
                if (token.isCancellationRequested) {
                    return;
                }
                const { chat: chatQuota, completions: completionsQuota, premiumChat: premiumChatQuota } = this.chatEntitlementService.quotas;
                if (completionsQuota) {
                    completionsQuotaIndicator?.(completionsQuota);
                }
                if (chatQuota) {
                    chatQuotaIndicator?.(chatQuota);
                }
                if (premiumChatQuota) {
                    premiumChatQuotaIndicator?.(premiumChatQuota);
                }
            })();
        }
        // Anonymous Indicator
        else if (this.chatEntitlementService.anonymous && this.chatEntitlementService.sentiment.installed) {
            addSeparator((0, nls_js_1.localize)('anonymousTitle', "Copilot Usage"));
            this.createQuotaIndicator(this.element, this._store, (0, nls_js_1.localize)('quotaLimited', "Limited"), (0, nls_js_1.localize)('completionsLabel', "Inline Suggestions"), false);
            this.createQuotaIndicator(this.element, this._store, (0, nls_js_1.localize)('quotaLimited', "Limited"), (0, nls_js_1.localize)('chatsLabel', "Chat messages"), false);
        }
        // Chat sessions
        {
            const inProgress = this.chatSessionsService.getInProgress();
            if (inProgress.some(item => item.count > 0)) {
                addSeparator((0, nls_js_1.localize)('chatAgentSessionsTitle', "Agent Sessions"), (0, actions_js_1.toAction)({
                    id: 'workbench.view.chat.status.sessions',
                    label: (0, nls_js_1.localize)('viewChatSessionsLabel', "View Agent Sessions"),
                    tooltip: (0, nls_js_1.localize)('viewChatSessionsTooltip', "View Agent Sessions"),
                    class: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.eye),
                    run: () => {
                        this.viewService.openView(chat_js_1.ChatViewId, true);
                        this.hoverService.hideHover(true);
                    }
                }));
                for (const { displayName, count } of inProgress) {
                    if (count > 0) {
                        const text = (0, nls_js_1.localize)('inProgressChatSession', "$(loading~spin) {0} in progress", displayName);
                        const chatSessionsElement = this.element.appendChild((0, dom_js_1.$)('div.description'));
                        const parts = (0, iconLabels_js_1.renderLabelWithIcons)(text);
                        chatSessionsElement.append(...parts);
                    }
                }
            }
        }
        // Contributions
        {
            for (const item of this.chatStatusItemService.getEntries()) {
                addSeparator();
                const itemDisposables = this._store.add(new lifecycle_js_1.MutableDisposable());
                let rendered = this.renderContributedChatStatusItem(item);
                itemDisposables.value = rendered.disposables;
                this.element.appendChild(rendered.element);
                this._store.add(this.chatStatusItemService.onDidChange(e => {
                    if (e.entry.id === item.id) {
                        const previousElement = rendered.element;
                        rendered = this.renderContributedChatStatusItem(e.entry);
                        itemDisposables.value = rendered.disposables;
                        previousElement.replaceWith(rendered.element);
                    }
                }));
            }
        }
        // Settings
        {
            const chatSentiment = this.chatEntitlementService.sentiment;
            addSeparator((0, nls_js_1.localize)('inlineSuggestions', "Inline Suggestions"), chatSentiment.installed && !chatSentiment.disabled && !chatSentiment.untrusted ? (0, actions_js_1.toAction)({
                id: 'workbench.action.openChatSettings',
                label: (0, nls_js_1.localize)('settingsLabel', "Settings"),
                tooltip: (0, nls_js_1.localize)('settingsTooltip', "Open Settings"),
                class: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.settingsGear),
                run: () => this.runCommandAndClose(() => this.commandService.executeCommand('workbench.action.openSettings', { query: `@id:${defaultChat.completionsEnablementSetting} @id:${defaultChat.nextEditSuggestionsSetting}` })),
            }) : undefined);
            this.createSettings(this.element, this._store);
        }
        // Model Selection
        {
            const providers = this.languageFeaturesService.inlineCompletionsProvider.allNoModel();
            const provider = providers.find(p => p.modelInfo && p.modelInfo.models.length > 0);
            if (provider) {
                const modelInfo = provider.modelInfo;
                const currentModel = modelInfo.models.find(m => m.id === modelInfo.currentModelId);
                if (currentModel) {
                    const modelContainer = this.element.appendChild((0, dom_js_1.$)('div.model-selection'));
                    modelContainer.appendChild((0, dom_js_1.$)('span.model-text', undefined, (0, nls_js_1.localize)('modelLabel', "Model: {0}", currentModel.name)));
                    const actionBar = modelContainer.appendChild((0, dom_js_1.$)('div.model-action-bar'));
                    const toolbar = this._store.add(new actionbar_js_1.ActionBar(actionBar, { hoverDelegate: hover_js_1.nativeHoverDelegate }));
                    toolbar.push([(0, actions_js_1.toAction)({
                            id: 'workbench.action.selectInlineCompletionsModel',
                            label: (0, nls_js_1.localize)('selectModel', "Select Model"),
                            tooltip: (0, nls_js_1.localize)('selectModel', "Select Model"),
                            class: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.gear),
                            run: async () => {
                                await this.showModelPicker(provider);
                            }
                        })], { icon: true, label: false });
                }
            }
        }
        // Completions Snooze
        if (this.canUseChat()) {
            const snooze = (0, dom_js_1.append)(this.element, (0, dom_js_1.$)('div.snooze-completions'));
            this.createCompletionsSnooze(snooze, (0, nls_js_1.localize)('settings.snooze', "Snooze"), this._store);
        }
        // New to Chat / Signed out
        {
            const newUser = (0, chatStatus_js_1.isNewUser)(this.chatEntitlementService);
            const anonymousUser = this.chatEntitlementService.anonymous;
            const disabled = this.chatEntitlementService.sentiment.disabled || this.chatEntitlementService.sentiment.untrusted;
            const signedOut = this.chatEntitlementService.entitlement === chatEntitlementService_js_1.ChatEntitlement.Unknown;
            if (newUser || signedOut || disabled) {
                addSeparator();
                let descriptionText;
                let descriptionClass = '.description';
                if (newUser && anonymousUser) {
                    descriptionText = new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)({ key: 'activeDescriptionAnonymous', comment: ['{Locked="]({2})"}', '{Locked="]({3})"}'] }, "By continuing with {0} Copilot, you agree to {1}'s [Terms]({2}) and [Privacy Statement]({3})", defaultChat.provider.default.name, defaultChat.provider.default.name, defaultChat.termsStatementUrl, defaultChat.privacyStatementUrl), { isTrusted: true });
                    descriptionClass = `${descriptionClass}.terms`;
                }
                else if (newUser) {
                    descriptionText = (0, nls_js_1.localize)('activateDescription', "Set up Copilot to use AI features.");
                }
                else if (anonymousUser) {
                    descriptionText = (0, nls_js_1.localize)('enableMoreDescription', "Sign in to enable more Copilot AI features.");
                }
                else if (disabled) {
                    descriptionText = (0, nls_js_1.localize)('enableDescription', "Enable Copilot to use AI features.");
                }
                else {
                    descriptionText = (0, nls_js_1.localize)('signInDescription', "Sign in to use Copilot AI features.");
                }
                let buttonLabel;
                if (newUser) {
                    buttonLabel = (0, nls_js_1.localize)('enableAIFeatures', "Use AI Features");
                }
                else if (anonymousUser) {
                    buttonLabel = (0, nls_js_1.localize)('enableMoreAIFeatures', "Enable more AI Features");
                }
                else if (disabled) {
                    buttonLabel = (0, nls_js_1.localize)('enableCopilotButton', "Enable AI Features");
                }
                else {
                    buttonLabel = (0, nls_js_1.localize)('signInToUseAIFeatures', "Sign in to use AI Features");
                }
                let commandId;
                if (newUser && anonymousUser) {
                    commandId = 'workbench.action.chat.triggerSetupAnonymousWithoutDialog';
                }
                else {
                    commandId = 'workbench.action.chat.triggerSetup';
                }
                if (typeof descriptionText === 'string') {
                    this.element.appendChild((0, dom_js_1.$)(`div${descriptionClass}`, undefined, descriptionText));
                }
                else {
                    this.element.appendChild((0, dom_js_1.$)(`div${descriptionClass}`, undefined, this._store.add(this.markdownRendererService.render(descriptionText)).element));
                }
                const button = this._store.add(new button_js_1.Button(this.element, { ...defaultStyles_js_1.defaultButtonStyles, hoverDelegate: hover_js_1.nativeHoverDelegate }));
                button.label = buttonLabel;
                this._store.add(button.onDidClick(() => this.runCommandAndClose(commandId)));
            }
        }
    }
    canUseChat() {
        if (!this.chatEntitlementService.sentiment.installed || this.chatEntitlementService.sentiment.disabled || this.chatEntitlementService.sentiment.untrusted) {
            return false; // chat not installed or not enabled
        }
        if (this.chatEntitlementService.entitlement === chatEntitlementService_js_1.ChatEntitlement.Unknown || this.chatEntitlementService.entitlement === chatEntitlementService_js_1.ChatEntitlement.Available) {
            return this.chatEntitlementService.anonymous; // signed out or not-yet-signed-up users can only use Chat if anonymous access is allowed
        }
        if (this.chatEntitlementService.entitlement === chatEntitlementService_js_1.ChatEntitlement.Free && this.chatEntitlementService.quotas.chat?.percentRemaining === 0 && this.chatEntitlementService.quotas.completions?.percentRemaining === 0) {
            return false; // free user with no quota left
        }
        return true;
    }
    renderHeader(container, disposables, label, action) {
        const header = container.appendChild((0, dom_js_1.$)('div.header', undefined, label ?? ''));
        if (action) {
            const toolbar = disposables.add(new actionbar_js_1.ActionBar(header, { hoverDelegate: hover_js_1.nativeHoverDelegate }));
            toolbar.push([action], { icon: true, label: false });
        }
    }
    renderContributedChatStatusItem(item) {
        const disposables = new lifecycle_js_1.DisposableStore();
        const itemElement = (0, dom_js_1.$)('div.contribution');
        const headerLabel = typeof item.label === 'string' ? item.label : item.label.label;
        const headerLink = typeof item.label === 'string' ? undefined : item.label.link;
        this.renderHeader(itemElement, disposables, headerLabel, headerLink ? (0, actions_js_1.toAction)({
            id: 'workbench.action.openChatStatusItemLink',
            label: (0, nls_js_1.localize)('learnMore', "Learn More"),
            tooltip: (0, nls_js_1.localize)('learnMore', "Learn More"),
            class: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.linkExternal),
            run: () => this.runCommandAndClose(() => this.openerService.open(uri_js_1.URI.parse(headerLink))),
        }) : undefined);
        const itemBody = itemElement.appendChild((0, dom_js_1.$)('div.body'));
        const description = itemBody.appendChild((0, dom_js_1.$)('span.description'));
        this.renderTextPlus(description, item.description, disposables);
        if (item.detail) {
            const detail = itemBody.appendChild((0, dom_js_1.$)('div.detail-item'));
            this.renderTextPlus(detail, item.detail, disposables);
        }
        return { element: itemElement, disposables };
    }
    renderTextPlus(target, text, store) {
        for (const node of (0, linkedText_js_1.parseLinkedText)(text).nodes) {
            if (typeof node === 'string') {
                const parts = (0, iconLabels_js_1.renderLabelWithIcons)(node);
                target.append(...parts);
            }
            else {
                store.add(new link_js_1.Link(target, node, undefined, this.hoverService, this.openerService));
            }
        }
    }
    runCommandAndClose(commandOrFn, ...args) {
        if (typeof commandOrFn === 'function') {
            commandOrFn(...args);
        }
        else {
            this.telemetryService.publicLog2('workbenchActionExecuted', { id: commandOrFn, from: 'chat-status' });
            this.commandService.executeCommand(commandOrFn, ...args);
        }
        this.hoverService.hideHover(true);
    }
    createQuotaIndicator(container, disposables, quota, label, supportsOverage) {
        const quotaValue = (0, dom_js_1.$)('span.quota-value');
        const quotaBit = (0, dom_js_1.$)('div.quota-bit');
        const overageLabel = (0, dom_js_1.$)('span.overage-label');
        const quotaIndicator = container.appendChild((0, dom_js_1.$)('div.quota-indicator', undefined, (0, dom_js_1.$)('div.quota-label', undefined, (0, dom_js_1.$)('span', undefined, label), quotaValue), (0, dom_js_1.$)('div.quota-bar', undefined, quotaBit), (0, dom_js_1.$)('div.description', undefined, overageLabel)));
        if (supportsOverage && (this.chatEntitlementService.entitlement === chatEntitlementService_js_1.ChatEntitlement.Pro || this.chatEntitlementService.entitlement === chatEntitlementService_js_1.ChatEntitlement.ProPlus)) {
            const manageOverageButton = disposables.add(new button_js_1.Button(quotaIndicator, { ...defaultStyles_js_1.defaultButtonStyles, secondary: true, hoverDelegate: hover_js_1.nativeHoverDelegate }));
            manageOverageButton.label = (0, nls_js_1.localize)('enableAdditionalUsage', "Manage paid premium requests");
            disposables.add(manageOverageButton.onDidClick(() => this.runCommandAndClose(() => this.openerService.open(uri_js_1.URI.parse(defaultChat.manageOverageUrl)))));
        }
        const update = (quota) => {
            quotaIndicator.classList.remove('error');
            quotaIndicator.classList.remove('warning');
            let usedPercentage;
            if (typeof quota === 'string' || quota.unlimited) {
                usedPercentage = 0;
            }
            else {
                usedPercentage = Math.max(0, 100 - quota.percentRemaining);
            }
            if (typeof quota === 'string') {
                quotaValue.textContent = quota;
            }
            else if (quota.unlimited) {
                quotaValue.textContent = (0, nls_js_1.localize)('quotaUnlimited', "Included");
            }
            else if (quota.overageCount) {
                quotaValue.textContent = (0, nls_js_1.localize)('quotaDisplayWithOverage', "+{0} requests", this.quotaOverageFormatter.value.format(quota.overageCount));
            }
            else {
                quotaValue.textContent = (0, nls_js_1.localize)('quotaDisplay', "{0}%", this.quotaPercentageFormatter.value.format(usedPercentage));
            }
            quotaBit.style.width = `${usedPercentage}%`;
            if (usedPercentage >= 90) {
                quotaIndicator.classList.add('error');
            }
            else if (usedPercentage >= 75) {
                quotaIndicator.classList.add('warning');
            }
            if (supportsOverage) {
                if (typeof quota !== 'string' && quota?.overageEnabled) {
                    overageLabel.textContent = (0, nls_js_1.localize)('additionalUsageEnabled', "Additional paid premium requests enabled.");
                }
                else {
                    overageLabel.textContent = (0, nls_js_1.localize)('additionalUsageDisabled', "Additional paid premium requests disabled.");
                }
            }
            else {
                overageLabel.textContent = '';
            }
        };
        update(quota);
        return update;
    }
    createSettings(container, disposables) {
        const modeId = this.editorService.activeTextEditorLanguageId;
        const settings = container.appendChild((0, dom_js_1.$)('div.settings'));
        // --- Inline Suggestions
        {
            const globalSetting = (0, dom_js_1.append)(settings, (0, dom_js_1.$)('div.setting'));
            this.createInlineSuggestionsSetting(globalSetting, (0, nls_js_1.localize)('settings.codeCompletions.allFiles', "All files"), '*', disposables);
            if (modeId) {
                const languageSetting = (0, dom_js_1.append)(settings, (0, dom_js_1.$)('div.setting'));
                this.createInlineSuggestionsSetting(languageSetting, (0, nls_js_1.localize)('settings.codeCompletions.language', "{0}", this.languageService.getLanguageName(modeId) ?? modeId), modeId, disposables);
            }
        }
        // --- Next edit suggestions
        {
            const setting = (0, dom_js_1.append)(settings, (0, dom_js_1.$)('div.setting'));
            this.createNextEditSuggestionsSetting(setting, (0, nls_js_1.localize)('settings.nextEditSuggestions', "Next edit suggestions"), this.getCompletionsSettingAccessor(modeId), disposables);
        }
        return settings;
    }
    createSetting(container, settingIdsToReEvaluate, label, accessor, disposables) {
        const checkbox = disposables.add(new toggle_js_1.Checkbox(label, Boolean(accessor.readSetting()), { ...defaultStyles_js_1.defaultCheckboxStyles }));
        container.appendChild(checkbox.domNode);
        const settingLabel = (0, dom_js_1.append)(container, (0, dom_js_1.$)('span.setting-label', undefined, label));
        disposables.add(touch_js_1.Gesture.addTarget(settingLabel));
        [dom_js_1.EventType.CLICK, touch_js_1.EventType.Tap].forEach(eventType => {
            disposables.add((0, dom_js_1.addDisposableListener)(settingLabel, eventType, e => {
                if (checkbox?.enabled) {
                    dom_js_1.EventHelper.stop(e, true);
                    checkbox.checked = !checkbox.checked;
                    accessor.writeSetting(checkbox.checked);
                    checkbox.focus();
                }
            }));
        });
        disposables.add(checkbox.onChange(() => {
            accessor.writeSetting(checkbox.checked);
        }));
        disposables.add(this.configurationService.onDidChangeConfiguration(e => {
            if (settingIdsToReEvaluate.some(id => e.affectsConfiguration(id))) {
                checkbox.checked = Boolean(accessor.readSetting());
            }
        }));
        if (!this.canUseChat()) {
            container.classList.add('disabled');
            checkbox.disable();
            checkbox.checked = false;
        }
        return checkbox;
    }
    createInlineSuggestionsSetting(container, label, modeId, disposables) {
        this.createSetting(container, [defaultChat.completionsEnablementSetting], label, this.getCompletionsSettingAccessor(modeId), disposables);
    }
    getCompletionsSettingAccessor(modeId = '*') {
        const settingId = defaultChat.completionsEnablementSetting;
        return {
            readSetting: () => (0, chatStatus_js_1.isCompletionsEnabled)(this.configurationService, modeId),
            writeSetting: (value) => {
                this.telemetryService.publicLog2('chatStatus.settingChanged', {
                    settingIdentifier: settingId,
                    settingMode: modeId,
                    settingEnablement: value ? 'enabled' : 'disabled'
                });
                let result = this.configurationService.getValue(settingId);
                if (!(0, types_js_1.isObject)(result)) {
                    result = Object.create(null);
                }
                return this.configurationService.updateValue(settingId, { ...result, [modeId]: value });
            }
        };
    }
    createNextEditSuggestionsSetting(container, label, completionsSettingAccessor, disposables) {
        const nesSettingId = defaultChat.nextEditSuggestionsSetting;
        const completionsSettingId = defaultChat.completionsEnablementSetting;
        const resource = editor_js_1.EditorResourceAccessor.getOriginalUri(this.editorService.activeEditor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
        const checkbox = this.createSetting(container, [nesSettingId, completionsSettingId], label, {
            readSetting: () => completionsSettingAccessor.readSetting() && this.textResourceConfigurationService.getValue(resource, nesSettingId),
            writeSetting: (value) => {
                this.telemetryService.publicLog2('chatStatus.settingChanged', {
                    settingIdentifier: nesSettingId,
                    settingEnablement: value ? 'enabled' : 'disabled'
                });
                return this.textResourceConfigurationService.updateValue(resource, nesSettingId, value);
            }
        }, disposables);
        // enablement of NES depends on completions setting
        // so we have to update our checkbox state accordingly
        if (!completionsSettingAccessor.readSetting()) {
            container.classList.add('disabled');
            checkbox.disable();
        }
        disposables.add(this.configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(completionsSettingId)) {
                if (completionsSettingAccessor.readSetting() && this.canUseChat()) {
                    checkbox.enable();
                    container.classList.remove('disabled');
                }
                else {
                    checkbox.disable();
                    container.classList.add('disabled');
                }
            }
        }));
    }
    createCompletionsSnooze(container, label, disposables) {
        const isEnabled = () => {
            const completionsEnabled = (0, chatStatus_js_1.isCompletionsEnabled)(this.configurationService);
            const completionsEnabledActiveLanguage = (0, chatStatus_js_1.isCompletionsEnabled)(this.configurationService, this.editorService.activeTextEditorLanguageId);
            return completionsEnabled || completionsEnabledActiveLanguage;
        };
        const button = disposables.add(new button_js_1.Button(container, { disabled: !isEnabled(), ...defaultStyles_js_1.defaultButtonStyles, hoverDelegate: hover_js_1.nativeHoverDelegate, secondary: true }));
        const timerDisplay = container.appendChild((0, dom_js_1.$)('span.snooze-label'));
        const actionBar = container.appendChild((0, dom_js_1.$)('div.snooze-action-bar'));
        const toolbar = disposables.add(new actionbar_js_1.ActionBar(actionBar, { hoverDelegate: hover_js_1.nativeHoverDelegate }));
        const cancelAction = (0, actions_js_1.toAction)({
            id: 'workbench.action.cancelSnoozeStatusBarLink',
            label: (0, nls_js_1.localize)('cancelSnooze', "Cancel Snooze"),
            run: () => this.inlineCompletionsService.cancelSnooze(),
            class: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.stopCircle)
        });
        const update = (isEnabled) => {
            container.classList.toggle('disabled', !isEnabled);
            toolbar.clear();
            const timeLeftMs = this.inlineCompletionsService.snoozeTimeLeft;
            if (!isEnabled || timeLeftMs <= 0) {
                timerDisplay.textContent = (0, nls_js_1.localize)('completions.snooze5minutesTitle', "Hide suggestions for 5 min");
                timerDisplay.title = '';
                button.label = label;
                button.setTitle((0, nls_js_1.localize)('completions.snooze5minutes', "Hide inline suggestions for 5 min"));
                return true;
            }
            const timeLeftSeconds = Math.ceil(timeLeftMs / 1000);
            const minutes = Math.floor(timeLeftSeconds / 60);
            const seconds = timeLeftSeconds % 60;
            timerDisplay.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds} ${(0, nls_js_1.localize)('completions.remainingTime', "remaining")}`;
            timerDisplay.title = (0, nls_js_1.localize)('completions.snoozeTimeDescription', "Inline suggestions are hidden for the remaining duration");
            button.label = (0, nls_js_1.localize)('completions.plus5min', "+5 min");
            button.setTitle((0, nls_js_1.localize)('completions.snoozeAdditional5minutes', "Snooze additional 5 min"));
            toolbar.push([cancelAction], { icon: true, label: false });
            return false;
        };
        // Update every second if there's time remaining
        const timerDisposables = disposables.add(new lifecycle_js_1.DisposableStore());
        function updateIntervalTimer() {
            timerDisposables.clear();
            const enabled = isEnabled();
            if (update(enabled)) {
                return;
            }
            timerDisposables.add((0, dom_js_1.disposableWindowInterval)((0, dom_js_1.getWindow)(container), () => update(enabled), 1000));
        }
        updateIntervalTimer();
        disposables.add(button.onDidClick(() => {
            this.inlineCompletionsService.snooze();
            update(isEnabled());
        }));
        disposables.add(this.configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(defaultChat.completionsEnablementSetting)) {
                button.enabled = isEnabled();
            }
            updateIntervalTimer();
        }));
        disposables.add(this.inlineCompletionsService.onDidChangeIsSnoozing(e => {
            updateIntervalTimer();
        }));
    }
    async showModelPicker(provider) {
        if (!provider.modelInfo || !provider.setModelId) {
            return;
        }
        const modelInfo = provider.modelInfo;
        const items = modelInfo.models.map(model => ({
            id: model.id,
            label: model.name,
            description: model.id === modelInfo.currentModelId ? (0, nls_js_1.localize)('currentModel.description', "Currently selected") : undefined,
            picked: model.id === modelInfo.currentModelId
        }));
        const selected = await this.quickInputService.pick(items, {
            placeHolder: (0, nls_js_1.localize)('selectModelFor', "Select a model for {0}", provider.displayName || 'inline completions'),
            canPickMany: false
        });
        if (selected && selected.id && selected.id !== modelInfo.currentModelId) {
            await provider.setModelId(selected.id);
        }
        this.hoverService.hideHover(true);
    }
}
exports.ChatStatusDashboard = ChatStatusDashboard;
