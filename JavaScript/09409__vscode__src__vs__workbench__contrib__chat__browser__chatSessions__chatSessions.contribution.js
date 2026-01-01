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
exports.ChatSessionsService = void 0;
const path_js_1 = require("../../../../../base/common/path.js");
const async_js_1 = require("../../../../../base/common/async.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const map_js_1 = require("../../../../../base/common/map.js");
const network_js_1 = require("../../../../../base/common/network.js");
const resources = __importStar(require("../../../../../base/common/resources.js"));
const themables_js_1 = require("../../../../../base/common/themables.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const uuid_js_1 = require("../../../../../base/common/uuid.js");
const nls_js_1 = require("../../../../../nls.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const extensions_js_1 = require("../../../../../platform/instantiation/common/extensions.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const theme_js_1 = require("../../../../../platform/theme/common/theme.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
const extensions_js_2 = require("../../../../services/extensions/common/extensions.js");
const extensionsRegistry_js_1 = require("../../../../services/extensions/common/extensionsRegistry.js");
const chatEditorInput_js_1 = require("../widgetHosts/editor/chatEditorInput.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const chatSessionsService_js_1 = require("../../common/chatSessionsService.js");
const constants_js_1 = require("../../common/constants.js");
const chatActions_js_1 = require("../actions/chatActions.js");
const chatService_js_1 = require("../../common/chatService/chatService.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const markdownRenderer_js_1 = require("../../../../../base/browser/markdownRenderer.js");
const viewsService_js_1 = require("../../../../services/views/common/viewsService.js");
const chat_js_1 = require("../chat.js");
const extensionPoint = extensionsRegistry_js_1.ExtensionsRegistry.registerExtensionPoint({
    extensionPoint: 'chatSessions',
    jsonSchema: {
        description: (0, nls_js_1.localize)('chatSessionsExtPoint', 'Contributes chat session integrations to the chat widget.'),
        type: 'array',
        items: {
            type: 'object',
            additionalProperties: false,
            properties: {
                type: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.chatSessionType', 'Unique identifier for the type of chat session.'),
                    type: 'string',
                },
                name: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.name', 'Name of the dynamically registered chat participant (eg: @agent). Must not contain whitespace.'),
                    type: 'string',
                    pattern: '^[\\w-]+$'
                },
                displayName: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.displayName', 'A longer name for this item which is used for display in menus.'),
                    type: 'string',
                },
                description: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.description', 'Description of the chat session for use in menus and tooltips.'),
                    type: 'string'
                },
                when: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.when', 'Condition which must be true to show this item.'),
                    type: 'string'
                },
                icon: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.icon', 'Icon identifier (codicon ID) for the chat session editor tab. For example, "$(github)" or "$(cloud)".'),
                    anyOf: [{
                            type: 'string'
                        },
                        {
                            type: 'object',
                            properties: {
                                light: {
                                    description: (0, nls_js_1.localize)('icon.light', 'Icon path when a light theme is used'),
                                    type: 'string'
                                },
                                dark: {
                                    description: (0, nls_js_1.localize)('icon.dark', 'Icon path when a dark theme is used'),
                                    type: 'string'
                                }
                            }
                        }]
                },
                order: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.order', 'Order in which this item should be displayed.'),
                    type: 'integer'
                },
                alternativeIds: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.alternativeIds', 'Alternative identifiers for backward compatibility.'),
                    type: 'array',
                    items: {
                        type: 'string'
                    }
                },
                welcomeTitle: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.welcomeTitle', 'Title text to display in the chat welcome view for this session type.'),
                    type: 'string'
                },
                welcomeMessage: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.welcomeMessage', 'Message text (supports markdown) to display in the chat welcome view for this session type.'),
                    type: 'string'
                },
                welcomeTips: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.welcomeTips', 'Tips text (supports markdown and theme icons) to display in the chat welcome view for this session type.'),
                    type: 'string'
                },
                inputPlaceholder: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.inputPlaceholder', 'Placeholder text to display in the chat input box for this session type.'),
                    type: 'string'
                },
                capabilities: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.capabilities', 'Optional capabilities for this chat session.'),
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                        supportsFileAttachments: {
                            description: (0, nls_js_1.localize)('chatSessionsExtPoint.supportsFileAttachments', 'Whether this chat session supports attaching files or file references.'),
                            type: 'boolean'
                        },
                        supportsToolAttachments: {
                            description: (0, nls_js_1.localize)('chatSessionsExtPoint.supportsToolAttachments', 'Whether this chat session supports attaching tools or tool references.'),
                            type: 'boolean'
                        },
                        supportsMCPAttachments: {
                            description: (0, nls_js_1.localize)('chatSessionsExtPoint.supportsMCPAttachments', 'Whether this chat session supports attaching MCP resources.'),
                            type: 'boolean'
                        },
                        supportsImageAttachments: {
                            description: (0, nls_js_1.localize)('chatSessionsExtPoint.supportsImageAttachments', 'Whether this chat session supports attaching images.'),
                            type: 'boolean'
                        },
                        supportsSearchResultAttachments: {
                            description: (0, nls_js_1.localize)('chatSessionsExtPoint.supportsSearchResultAttachments', 'Whether this chat session supports attaching search results.'),
                            type: 'boolean'
                        },
                        supportsInstructionAttachments: {
                            description: (0, nls_js_1.localize)('chatSessionsExtPoint.supportsInstructionAttachments', 'Whether this chat session supports attaching instructions.'),
                            type: 'boolean'
                        },
                        supportsSourceControlAttachments: {
                            description: (0, nls_js_1.localize)('chatSessionsExtPoint.supportsSourceControlAttachments', 'Whether this chat session supports attaching source control changes.'),
                            type: 'boolean'
                        },
                        supportsProblemAttachments: {
                            description: (0, nls_js_1.localize)('chatSessionsExtPoint.supportsProblemAttachments', 'Whether this chat session supports attaching problems.'),
                            type: 'boolean'
                        },
                        supportsSymbolAttachments: {
                            description: (0, nls_js_1.localize)('chatSessionsExtPoint.supportsSymbolAttachments', 'Whether this chat session supports attaching symbols.'),
                            type: 'boolean'
                        }
                    }
                },
                commands: {
                    markdownDescription: (0, nls_js_1.localize)('chatCommandsDescription', "Commands available for this chat session, which the user can invoke with a `/`."),
                    type: 'array',
                    items: {
                        additionalProperties: false,
                        type: 'object',
                        defaultSnippets: [{ body: { name: '', description: '' } }],
                        required: ['name'],
                        properties: {
                            name: {
                                description: (0, nls_js_1.localize)('chatCommand', "A short name by which this command is referred to in the UI, e.g. `fix` or `explain` for commands that fix an issue or explain code. The name should be unique among the commands provided by this participant."),
                                type: 'string'
                            },
                            description: {
                                description: (0, nls_js_1.localize)('chatCommandDescription', "A description of this command."),
                                type: 'string'
                            },
                            when: {
                                description: (0, nls_js_1.localize)('chatCommandWhen', "A condition which must be true to enable this command."),
                                type: 'string'
                            },
                        }
                    }
                },
                canDelegate: {
                    description: (0, nls_js_1.localize)('chatSessionsExtPoint.canDelegate', 'Whether delegation is supported. Default is false. Note that enabling this is experimental and may not be respected at all times.'),
                    type: 'boolean',
                    default: false
                }
            },
            required: ['type', 'name', 'displayName', 'description'],
        }
    },
    activationEventsGenerator: function* (contribs) {
        for (const contrib of contribs) {
            yield `onChatSession:${contrib.type}`;
        }
    }
});
class ContributedChatSessionData extends lifecycle_js_1.Disposable {
    getOption(optionId) {
        return this._optionsCache.get(optionId);
    }
    setOption(optionId, value) {
        this._optionsCache.set(optionId, value);
    }
    constructor(session, chatSessionType, resource, options, onWillDispose) {
        super();
        this.session = session;
        this.chatSessionType = chatSessionType;
        this.resource = resource;
        this.options = options;
        this.onWillDispose = onWillDispose;
        this._optionsCache = new Map();
        if (options) {
            for (const [key, value] of Object.entries(options)) {
                this._optionsCache.set(key, value);
            }
        }
        this._register(this.session.onWillDispose(() => {
            this.onWillDispose(this.resource);
        }));
    }
}
class ChatSessionsService extends lifecycle_js_1.Disposable {
    get onDidChangeInProgress() { return this._onDidChangeInProgress.event; }
    get onDidChangeContentProviderSchemes() { return this._onDidChangeContentProviderSchemes.event; }
    get onDidChangeSessionOptions() { return this._onDidChangeSessionOptions.event; }
    get onDidChangeOptionGroups() { return this._onDidChangeOptionGroups.event; }
    constructor(_logService, _chatAgentService, _extensionService, _contextKeyService, _menuService, _themeService, _labelService) {
        super();
        this._logService = _logService;
        this._chatAgentService = _chatAgentService;
        this._extensionService = _extensionService;
        this._contextKeyService = _contextKeyService;
        this._menuService = _menuService;
        this._themeService = _themeService;
        this._labelService = _labelService;
        this._itemsProviders = new Map();
        this._contributions = new Map();
        this._contributionDisposables = this._register(new lifecycle_js_1.DisposableMap());
        this._contentProviders = new Map();
        this._alternativeIdMap = new Map();
        this._contextKeys = new Set();
        this._onDidChangeItemsProviders = this._register(new event_js_1.Emitter());
        this.onDidChangeItemsProviders = this._onDidChangeItemsProviders.event;
        this._onDidChangeSessionItems = this._register(new event_js_1.Emitter());
        this.onDidChangeSessionItems = this._onDidChangeSessionItems.event;
        this._onDidChangeAvailability = this._register(new event_js_1.Emitter());
        this.onDidChangeAvailability = this._onDidChangeAvailability.event;
        this._onDidChangeInProgress = this._register(new event_js_1.Emitter());
        this._onDidChangeContentProviderSchemes = this._register(new event_js_1.Emitter());
        this._onDidChangeSessionOptions = this._register(new event_js_1.Emitter());
        this._onDidChangeOptionGroups = this._register(new event_js_1.Emitter());
        this.inProgressMap = new Map();
        this._sessionTypeOptions = new Map();
        this._sessionTypeIcons = new Map();
        this._sessionTypeWelcomeTitles = new Map();
        this._sessionTypeWelcomeMessages = new Map();
        this._sessionTypeWelcomeTips = new Map();
        this._sessionTypeInputPlaceholders = new Map();
        this._sessions = new map_js_1.ResourceMap();
        this._hasCanDelegateProvidersKey = chatContextKeys_js_1.ChatContextKeys.hasCanDelegateProviders.bindTo(this._contextKeyService);
        this._register(extensionPoint.setHandler(extensions => {
            for (const ext of extensions) {
                if (!(0, extensions_js_2.isProposedApiEnabled)(ext.description, 'chatSessionsProvider')) {
                    continue;
                }
                if (!Array.isArray(ext.value)) {
                    continue;
                }
                for (const contribution of ext.value) {
                    this._register(this.registerContribution(contribution, ext.description));
                }
            }
        }));
        // Listen for context changes and re-evaluate contributions
        this._register(event_js_1.Event.filter(this._contextKeyService.onDidChangeContext, e => e.affectsSome(this._contextKeys))(() => {
            this._evaluateAvailability();
        }));
        this._register(this.onDidChangeSessionItems(chatSessionType => {
            this.updateInProgressStatus(chatSessionType).catch(error => {
                this._logService.warn(`Failed to update progress status for '${chatSessionType}':`, error);
            });
        }));
        this._register(this._labelService.registerFormatter({
            scheme: network_js_1.Schemas.copilotPr,
            formatting: {
                label: '${authority}${path}',
                separator: path_js_1.sep,
                stripPathStartingSeparator: true,
            }
        }));
    }
    reportInProgress(chatSessionType, count) {
        let displayName;
        if (chatSessionType === chatSessionsService_js_1.localChatSessionType) {
            displayName = 'Local Chat Agent';
        }
        else {
            displayName = this._contributions.get(chatSessionType)?.contribution.displayName;
        }
        if (displayName) {
            this.inProgressMap.set(displayName, count);
        }
        this._onDidChangeInProgress.fire();
    }
    getInProgress() {
        return Array.from(this.inProgressMap.entries()).map(([displayName, count]) => ({ displayName, count }));
    }
    async updateInProgressStatus(chatSessionType) {
        try {
            const items = await this.getChatSessionItems(chatSessionType, cancellation_js_1.CancellationToken.None);
            const inProgress = items.filter(item => item.status && (0, chatSessionsService_js_1.isSessionInProgressStatus)(item.status));
            this.reportInProgress(chatSessionType, inProgress.length);
        }
        catch (error) {
            this._logService.warn(`Failed to update in-progress status for chat session type '${chatSessionType}':`, error);
        }
    }
    registerContribution(contribution, ext) {
        if (this._contributions.has(contribution.type)) {
            return { dispose: () => { } };
        }
        // Track context keys from the when condition
        if (contribution.when) {
            const whenExpr = contextkey_js_1.ContextKeyExpr.deserialize(contribution.when);
            if (whenExpr) {
                for (const key of whenExpr.keys()) {
                    this._contextKeys.add(key);
                }
            }
        }
        this._contributions.set(contribution.type, { contribution, extension: ext });
        // Register alternative IDs if provided
        if (contribution.alternativeIds) {
            for (const altId of contribution.alternativeIds) {
                if (this._alternativeIdMap.has(altId)) {
                    this._logService.warn(`Alternative ID '${altId}' is already mapped to '${this._alternativeIdMap.get(altId)}'. Remapping to '${contribution.type}'.`);
                }
                this._alternativeIdMap.set(altId, contribution.type);
            }
        }
        // Store icon mapping if provided
        let icon;
        if (contribution.icon) {
            // Parse icon string - support ThemeIcon format or file path from extension
            if (typeof contribution.icon === 'string') {
                icon = contribution.icon.startsWith('$(') && contribution.icon.endsWith(')')
                    ? themables_js_1.ThemeIcon.fromString(contribution.icon)
                    : themables_js_1.ThemeIcon.fromId(contribution.icon);
            }
            else {
                icon = {
                    dark: resources.joinPath(ext.extensionLocation, contribution.icon.dark),
                    light: resources.joinPath(ext.extensionLocation, contribution.icon.light)
                };
            }
        }
        if (icon) {
            this._sessionTypeIcons.set(contribution.type, icon);
        }
        // Store welcome title, message, tips, and input placeholder if provided
        if (contribution.welcomeTitle) {
            this._sessionTypeWelcomeTitles.set(contribution.type, contribution.welcomeTitle);
        }
        if (contribution.welcomeMessage) {
            this._sessionTypeWelcomeMessages.set(contribution.type, contribution.welcomeMessage);
        }
        if (contribution.welcomeTips) {
            this._sessionTypeWelcomeTips.set(contribution.type, contribution.welcomeTips);
        }
        if (contribution.inputPlaceholder) {
            this._sessionTypeInputPlaceholders.set(contribution.type, contribution.inputPlaceholder);
        }
        this._evaluateAvailability();
        return {
            dispose: () => {
                this._contributions.delete(contribution.type);
                // Remove alternative ID mappings
                if (contribution.alternativeIds) {
                    for (const altId of contribution.alternativeIds) {
                        if (this._alternativeIdMap.get(altId) === contribution.type) {
                            this._alternativeIdMap.delete(altId);
                        }
                    }
                }
                this._sessionTypeIcons.delete(contribution.type);
                this._sessionTypeWelcomeTitles.delete(contribution.type);
                this._sessionTypeWelcomeMessages.delete(contribution.type);
                this._sessionTypeWelcomeTips.delete(contribution.type);
                this._sessionTypeInputPlaceholders.delete(contribution.type);
                this._contributionDisposables.deleteAndDispose(contribution.type);
                this._updateHasCanDelegateProvidersContextKey();
            }
        };
    }
    _isContributionAvailable(contribution) {
        if (!contribution.when) {
            return true;
        }
        const whenExpr = contextkey_js_1.ContextKeyExpr.deserialize(contribution.when);
        return !whenExpr || this._contextKeyService.contextMatchesRules(whenExpr);
    }
    /**
     * Resolves a session type to its primary type, checking for alternative IDs.
     * @param sessionType The session type or alternative ID to resolve
     * @returns The primary session type, or undefined if not found or not available
     */
    _resolveToPrimaryType(sessionType) {
        // Try to find the primary type first
        const contribution = this._contributions.get(sessionType)?.contribution;
        if (contribution) {
            // If the contribution is available, use it
            if (this._isContributionAvailable(contribution)) {
                return sessionType;
            }
            // If not available, fall through to check for alternatives
        }
        // Check if this is an alternative ID, or if the primary type is not available
        const primaryType = this._alternativeIdMap.get(sessionType);
        if (primaryType) {
            const altContribution = this._contributions.get(primaryType)?.contribution;
            if (altContribution && this._isContributionAvailable(altContribution)) {
                return primaryType;
            }
        }
        return undefined;
    }
    _registerMenuItems(contribution, extensionDescription) {
        // If provider registers anything for the create submenu, let it fully control the creation
        const contextKeyService = this._contextKeyService.createOverlay([
            ['chatSessionType', contribution.type]
        ]);
        const rawMenuActions = this._menuService.getMenuActions(actions_js_1.MenuId.AgentSessionsCreateSubMenu, contextKeyService);
        const menuActions = rawMenuActions.map(value => value[1]).flat();
        const disposables = new lifecycle_js_1.DisposableStore();
        // Mirror all create submenu actions into the global Chat New menu
        for (const action of menuActions) {
            if (action instanceof actions_js_1.MenuItemAction) {
                disposables.add(actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.ChatNewMenu, {
                    command: action.item,
                    group: '4_externally_contributed',
                }));
            }
        }
        return {
            dispose: () => disposables.dispose()
        };
    }
    _registerCommands(contribution) {
        return (0, lifecycle_js_1.combinedDisposable)((0, actions_js_1.registerAction2)(class OpenChatSessionAction extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.action.chat.openSessionWithPrompt.${contribution.type}`,
                    title: (0, nls_js_1.localize2)('interactiveSession.openSessionWithPrompt', "New {0} with Prompt", contribution.displayName),
                    category: chatActions_js_1.CHAT_CATEGORY,
                    icon: codicons_js_1.Codicon.plus,
                    f1: false,
                    precondition: chatContextKeys_js_1.ChatContextKeys.enabled
                });
            }
            async run(accessor, chatOptions) {
                const chatService = accessor.get(chatService_js_1.IChatService);
                const { type } = contribution;
                if (chatOptions) {
                    const resource = uri_js_1.URI.revive(chatOptions.resource);
                    const ref = await chatService.loadSessionForResource(resource, constants_js_1.ChatAgentLocation.Chat, cancellation_js_1.CancellationToken.None);
                    await chatService.sendRequest(resource, chatOptions.prompt, { agentIdSilent: type, attachedContext: chatOptions.attachedContext });
                    ref?.dispose();
                }
            }
        }), 
        // Creates a chat editor
        (0, actions_js_1.registerAction2)(class OpenNewChatSessionEditorAction extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.action.chat.openNewSessionEditor.${contribution.type}`,
                    title: (0, nls_js_1.localize2)('interactiveSession.openNewSessionEditor', "New {0}", contribution.displayName),
                    category: chatActions_js_1.CHAT_CATEGORY,
                    icon: codicons_js_1.Codicon.plus,
                    f1: true,
                    precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
                });
            }
            async run(accessor, chatOptions) {
                const editorService = accessor.get(editorService_js_1.IEditorService);
                const logService = accessor.get(log_js_1.ILogService);
                const chatService = accessor.get(chatService_js_1.IChatService);
                const { type } = contribution;
                try {
                    const options = {
                        override: chatEditorInput_js_1.ChatEditorInput.EditorID,
                        pinned: true,
                        title: {
                            fallback: (0, nls_js_1.localize)('chatEditorContributionName', "{0}", contribution.displayName),
                        }
                    };
                    const resource = uri_js_1.URI.from({
                        scheme: type,
                        path: `/untitled-${(0, uuid_js_1.generateUuid)()}`,
                    });
                    await editorService.openEditor({ resource, options });
                    if (chatOptions?.prompt) {
                        await chatService.sendRequest(resource, chatOptions.prompt, { agentIdSilent: type, attachedContext: chatOptions.attachedContext });
                    }
                }
                catch (e) {
                    logService.error(`Failed to open new '${type}' chat session editor`, e);
                }
            }
        }), 
        // New chat in sidebar chat (+ button)
        (0, actions_js_1.registerAction2)(class OpenNewChatSessionSidebarAction extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.action.chat.openNewSessionSidebar.${contribution.type}`,
                    title: (0, nls_js_1.localize2)('interactiveSession.openNewSessionSidebar', "New {0}", contribution.displayName),
                    category: chatActions_js_1.CHAT_CATEGORY,
                    icon: codicons_js_1.Codicon.plus,
                    f1: false, // Hide from Command Palette
                    precondition: chatContextKeys_js_1.ChatContextKeys.enabled,
                    menu: {
                        id: actions_js_1.MenuId.ChatNewMenu,
                        group: '3_new_special',
                    }
                });
            }
            async run(accessor, chatOptions) {
                const viewsService = accessor.get(viewsService_js_1.IViewsService);
                const logService = accessor.get(log_js_1.ILogService);
                const chatService = accessor.get(chatService_js_1.IChatService);
                const { type } = contribution;
                try {
                    const resource = uri_js_1.URI.from({
                        scheme: type,
                        path: `/untitled-${(0, uuid_js_1.generateUuid)()}`,
                    });
                    const view = await viewsService.openView(chat_js_1.ChatViewId);
                    await view.loadSession(resource);
                    if (chatOptions?.prompt) {
                        await chatService.sendRequest(resource, chatOptions.prompt, { agentIdSilent: type, attachedContext: chatOptions.attachedContext });
                    }
                    view.focus();
                }
                catch (e) {
                    logService.error(`Failed to open new '${type}' chat session in sidebar`, e);
                }
            }
        }));
    }
    _evaluateAvailability() {
        let hasChanges = false;
        for (const { contribution, extension } of this._contributions.values()) {
            const isCurrentlyRegistered = this._contributionDisposables.has(contribution.type);
            const shouldBeRegistered = this._isContributionAvailable(contribution);
            if (isCurrentlyRegistered && !shouldBeRegistered) {
                // Disable the contribution by disposing its disposable store
                this._contributionDisposables.deleteAndDispose(contribution.type);
                // Also dispose any cached sessions for this contribution
                this._disposeSessionsForContribution(contribution.type);
                hasChanges = true;
            }
            else if (!isCurrentlyRegistered && shouldBeRegistered) {
                // Enable the contribution by registering it
                this._enableContribution(contribution, extension);
                hasChanges = true;
            }
        }
        if (hasChanges) {
            this._onDidChangeAvailability.fire();
            for (const provider of this._itemsProviders.values()) {
                this._onDidChangeItemsProviders.fire(provider);
            }
            for (const { contribution } of this._contributions.values()) {
                this._onDidChangeSessionItems.fire(contribution.type);
            }
        }
        this._updateHasCanDelegateProvidersContextKey();
    }
    _enableContribution(contribution, ext) {
        const disposableStore = new lifecycle_js_1.DisposableStore();
        this._contributionDisposables.set(contribution.type, disposableStore);
        if (contribution.canDelegate) {
            disposableStore.add(this._registerAgent(contribution, ext));
            disposableStore.add(this._registerCommands(contribution));
        }
        disposableStore.add(this._registerMenuItems(contribution, ext));
    }
    _disposeSessionsForContribution(contributionId) {
        // Find and dispose all sessions that belong to this contribution
        const sessionsToDispose = [];
        for (const [sessionResource, sessionData] of this._sessions) {
            if (sessionData.chatSessionType === contributionId) {
                sessionsToDispose.push(sessionResource);
            }
        }
        if (sessionsToDispose.length > 0) {
            this._logService.info(`Disposing ${sessionsToDispose.length} cached sessions for contribution '${contributionId}' due to when clause change`);
        }
        for (const sessionKey of sessionsToDispose) {
            const sessionData = this._sessions.get(sessionKey);
            if (sessionData) {
                sessionData.dispose(); // This will call _onWillDisposeSession and clean up
            }
        }
    }
    _registerAgent(contribution, ext) {
        const { type: id, name, displayName, description } = contribution;
        const storedIcon = this._sessionTypeIcons.get(id);
        const icons = themables_js_1.ThemeIcon.isThemeIcon(storedIcon)
            ? { themeIcon: storedIcon, icon: undefined, iconDark: undefined }
            : storedIcon
                ? { icon: storedIcon.light, iconDark: storedIcon.dark }
                : { themeIcon: codicons_js_1.Codicon.sendToRemoteAgent };
        const agentData = {
            id,
            name,
            fullName: displayName,
            description: description,
            isDefault: false,
            isCore: false,
            isDynamic: true,
            slashCommands: contribution.commands ?? [],
            locations: [constants_js_1.ChatAgentLocation.Chat],
            modes: [constants_js_1.ChatModeKind.Agent, constants_js_1.ChatModeKind.Ask],
            disambiguation: [],
            metadata: {
                ...icons,
            },
            capabilities: contribution.capabilities,
            canAccessPreviousChatHistory: true,
            extensionId: ext.identifier,
            extensionVersion: ext.version,
            extensionDisplayName: ext.displayName || ext.name,
            extensionPublisherId: ext.publisher,
        };
        return this._chatAgentService.registerAgent(id, agentData);
    }
    getAllChatSessionContributions() {
        return Array.from(this._contributions.values(), x => x.contribution)
            .filter(contribution => this._isContributionAvailable(contribution));
    }
    _updateHasCanDelegateProvidersContextKey() {
        const hasCanDelegate = this.getAllChatSessionContributions().filter(c => c.canDelegate);
        const canDelegateEnabled = hasCanDelegate.length > 0;
        this._logService.trace(`[ChatSessionsService] hasCanDelegateProvidersAvailable=${canDelegateEnabled} (${hasCanDelegate.map(c => c.type).join(', ')})`);
        this._hasCanDelegateProvidersKey.set(canDelegateEnabled);
    }
    getChatSessionContribution(chatSessionType) {
        const contribution = this._contributions.get(chatSessionType)?.contribution;
        if (!contribution) {
            return undefined;
        }
        return this._isContributionAvailable(contribution) ? contribution : undefined;
    }
    getAllChatSessionItemProviders() {
        return [...this._itemsProviders.values()].filter(provider => {
            // Check if the provider's corresponding contribution is available
            const contribution = this._contributions.get(provider.chatSessionType)?.contribution;
            return !contribution || this._isContributionAvailable(contribution);
        });
    }
    async activateChatSessionItemProvider(chatViewType) {
        await this._extensionService.whenInstalledExtensionsRegistered();
        const resolvedType = this._resolveToPrimaryType(chatViewType);
        if (resolvedType) {
            chatViewType = resolvedType;
        }
        const contribution = this._contributions.get(chatViewType)?.contribution;
        if (contribution && !this._isContributionAvailable(contribution)) {
            return undefined;
        }
        if (this._itemsProviders.has(chatViewType)) {
            return this._itemsProviders.get(chatViewType);
        }
        await this._extensionService.activateByEvent(`onChatSession:${chatViewType}`);
        return this._itemsProviders.get(chatViewType);
    }
    async canResolveChatSession(chatSessionResource) {
        await this._extensionService.whenInstalledExtensionsRegistered();
        const resolvedType = this._resolveToPrimaryType(chatSessionResource.scheme) || chatSessionResource.scheme;
        const contribution = this._contributions.get(resolvedType)?.contribution;
        if (contribution && !this._isContributionAvailable(contribution)) {
            return false;
        }
        if (this._contentProviders.has(chatSessionResource.scheme)) {
            return true;
        }
        await this._extensionService.activateByEvent(`onChatSession:${chatSessionResource.scheme}`);
        return this._contentProviders.has(chatSessionResource.scheme);
    }
    async getAllChatSessionItems(token) {
        return Promise.all(Array.from(this.getAllChatSessionContributions(), async (contrib) => {
            return {
                chatSessionType: contrib.type,
                items: await this.getChatSessionItems(contrib.type, token)
            };
        }));
    }
    async getChatSessionItems(chatSessionType, token) {
        if (!(await this.activateChatSessionItemProvider(chatSessionType))) {
            return [];
        }
        const resolvedType = this._resolveToPrimaryType(chatSessionType);
        if (resolvedType) {
            chatSessionType = resolvedType;
        }
        const provider = this._itemsProviders.get(chatSessionType);
        if (provider?.provideChatSessionItems) {
            const sessions = await provider.provideChatSessionItems(token);
            return sessions;
        }
        return [];
    }
    registerChatSessionItemProvider(provider) {
        const chatSessionType = provider.chatSessionType;
        this._itemsProviders.set(chatSessionType, provider);
        this._onDidChangeItemsProviders.fire(provider);
        const disposables = new lifecycle_js_1.DisposableStore();
        disposables.add(provider.onDidChangeChatSessionItems(() => {
            this._onDidChangeSessionItems.fire(chatSessionType);
        }));
        this.updateInProgressStatus(chatSessionType).catch(error => {
            this._logService.warn(`Failed to update initial progress status for '${chatSessionType}':`, error);
        });
        return {
            dispose: () => {
                disposables.dispose();
                const provider = this._itemsProviders.get(chatSessionType);
                if (provider) {
                    this._itemsProviders.delete(chatSessionType);
                    this._onDidChangeItemsProviders.fire(provider);
                }
            }
        };
    }
    registerChatSessionContentProvider(chatSessionType, provider) {
        if (this._contentProviders.has(chatSessionType)) {
            throw new Error(`Content provider for ${chatSessionType} is already registered.`);
        }
        this._contentProviders.set(chatSessionType, provider);
        this._onDidChangeContentProviderSchemes.fire({ added: [chatSessionType], removed: [] });
        return {
            dispose: () => {
                this._contentProviders.delete(chatSessionType);
                this._onDidChangeContentProviderSchemes.fire({ added: [], removed: [chatSessionType] });
                // Remove all sessions that were created by this provider
                for (const [key, session] of this._sessions) {
                    if (session.chatSessionType === chatSessionType) {
                        session.dispose();
                        this._sessions.delete(key);
                    }
                }
            }
        };
    }
    registerChatModelChangeListeners(chatService, chatSessionType, onChange) {
        const disposableStore = new lifecycle_js_1.DisposableStore();
        const chatModelsICareAbout = chatService.chatModels.map(models => Array.from(models).filter((model) => model.sessionResource.scheme === chatSessionType));
        const listeners = new map_js_1.ResourceMap();
        const autoRunDisposable = (0, observable_js_1.autorunIterableDelta)(reader => chatModelsICareAbout.read(reader), ({ addedValues, removedValues }) => {
            removedValues.forEach((removed) => {
                const listener = listeners.get(removed.sessionResource);
                if (listener) {
                    listeners.delete(removed.sessionResource);
                    listener.dispose();
                }
            });
            addedValues.forEach((added) => {
                const requestChangeListener = added.lastRequestObs.map(last => last?.response && (0, observable_js_1.observableSignalFromEvent)('chatSessions.modelRequestChangeListener', last.response.onDidChange));
                const modelChangeListener = (0, observable_js_1.observableSignalFromEvent)('chatSessions.modelChangeListener', added.onDidChange);
                listeners.set(added.sessionResource, (0, observable_js_1.autorun)(reader => {
                    requestChangeListener.read(reader)?.read(reader);
                    modelChangeListener.read(reader);
                    onChange();
                }));
            });
        });
        disposableStore.add((0, lifecycle_js_1.toDisposable)(() => {
            for (const listener of listeners.values()) {
                listener.dispose();
            }
        }));
        disposableStore.add(autoRunDisposable);
        return disposableStore;
    }
    getInProgressSessionDescription(chatModel) {
        const requests = chatModel.getRequests();
        if (requests.length === 0) {
            return undefined;
        }
        // Get the last request to check its response status
        const lastRequest = requests.at(-1);
        const response = lastRequest?.response;
        if (!response) {
            return undefined;
        }
        // If the response is complete, show Finished
        if (response.isComplete) {
            return undefined;
        }
        // Get the response parts to find tool invocations and progress messages
        const responseParts = response.response.value;
        let description = '';
        for (let i = responseParts.length - 1; i >= 0; i--) {
            const part = responseParts[i];
            if (description) {
                break;
            }
            if (part.kind === 'confirmation' && typeof part.message === 'string') {
                description = part.message;
            }
            else if (part.kind === 'toolInvocation') {
                const toolInvocation = part;
                const state = toolInvocation.state.get();
                description = toolInvocation.generatedTitle || toolInvocation.pastTenseMessage || toolInvocation.invocationMessage;
                if (state.type === chatService_js_1.IChatToolInvocation.StateKind.WaitingForConfirmation) {
                    const confirmationTitle = toolInvocation.confirmationMessages?.title;
                    const titleMessage = confirmationTitle && (typeof confirmationTitle === 'string'
                        ? confirmationTitle
                        : confirmationTitle.value);
                    const descriptionValue = typeof description === 'string' ? description : description.value;
                    description = titleMessage ?? (0, nls_js_1.localize)('chat.sessions.description.waitingForConfirmation', "Waiting for confirmation: {0}", descriptionValue);
                }
            }
            else if (part.kind === 'toolInvocationSerialized') {
                description = part.invocationMessage;
            }
            else if (part.kind === 'progressMessage') {
                description = part.content;
            }
            else if (part.kind === 'thinking') {
                description = (0, nls_js_1.localize)('chat.sessions.description.thinking', 'Thinking...');
            }
        }
        return (0, markdownRenderer_js_1.renderAsPlaintext)(description, { useLinkFormatter: true });
    }
    async getOrCreateChatSession(sessionResource, token) {
        const existingSessionData = this._sessions.get(sessionResource);
        if (existingSessionData) {
            return existingSessionData.session;
        }
        if (!(await (0, async_js_1.raceCancellationError)(this.canResolveChatSession(sessionResource), token))) {
            throw Error(`Can not find provider for ${sessionResource}`);
        }
        const resolvedType = this._resolveToPrimaryType(sessionResource.scheme) || sessionResource.scheme;
        const provider = this._contentProviders.get(resolvedType);
        if (!provider) {
            throw Error(`Can not find provider for ${sessionResource}`);
        }
        const session = await (0, async_js_1.raceCancellationError)(provider.provideChatSessionContent(sessionResource, token), token);
        const sessionData = new ContributedChatSessionData(session, sessionResource.scheme, sessionResource, session.options, resource => {
            sessionData.dispose();
            this._sessions.delete(resource);
        });
        this._sessions.set(sessionResource, sessionData);
        return session;
    }
    hasAnySessionOptions(sessionResource) {
        const session = this._sessions.get(sessionResource);
        return !!session && !!session.options && Object.keys(session.options).length > 0;
    }
    getSessionOption(sessionResource, optionId) {
        const session = this._sessions.get(sessionResource);
        return session?.getOption(optionId);
    }
    setSessionOption(sessionResource, optionId, value) {
        const session = this._sessions.get(sessionResource);
        return !!session?.setOption(optionId, value);
    }
    notifySessionItemsChanged(chatSessionType) {
        this._onDidChangeSessionItems.fire(chatSessionType);
    }
    /**
     * Store option groups for a session type
     */
    setOptionGroupsForSessionType(chatSessionType, handle, optionGroups) {
        if (optionGroups) {
            this._sessionTypeOptions.set(chatSessionType, optionGroups);
        }
        else {
            this._sessionTypeOptions.delete(chatSessionType);
        }
        this._onDidChangeOptionGroups.fire(chatSessionType);
    }
    /**
     * Get available option groups for a session type
     */
    getOptionGroupsForSessionType(chatSessionType) {
        return this._sessionTypeOptions.get(chatSessionType);
    }
    /**
     * Set the callback for notifying extensions about option changes
     */
    setOptionsChangeCallback(callback) {
        this._optionsChangeCallback = callback;
    }
    /**
     * Notify extension about option changes for a session
     */
    async notifySessionOptionsChange(sessionResource, updates) {
        if (!updates.length) {
            return;
        }
        if (this._optionsChangeCallback) {
            await this._optionsChangeCallback(sessionResource, updates);
        }
        for (const u of updates) {
            this.setSessionOption(sessionResource, u.optionId, u.value);
        }
        this._onDidChangeSessionOptions.fire(sessionResource);
    }
    /**
     * Get the icon for a specific session type
     */
    getIconForSessionType(chatSessionType) {
        const sessionTypeIcon = this._sessionTypeIcons.get(chatSessionType);
        if (themables_js_1.ThemeIcon.isThemeIcon(sessionTypeIcon)) {
            return sessionTypeIcon;
        }
        if ((0, theme_js_1.isDark)(this._themeService.getColorTheme().type)) {
            return sessionTypeIcon?.dark;
        }
        else {
            return sessionTypeIcon?.light;
        }
    }
    /**
     * Get the welcome title for a specific session type
     */
    getWelcomeTitleForSessionType(chatSessionType) {
        return this._sessionTypeWelcomeTitles.get(chatSessionType);
    }
    /**
     * Get the welcome message for a specific session type
     */
    getWelcomeMessageForSessionType(chatSessionType) {
        return this._sessionTypeWelcomeMessages.get(chatSessionType);
    }
    /**
     * Get the input placeholder for a specific session type
     */
    getInputPlaceholderForSessionType(chatSessionType) {
        return this._sessionTypeInputPlaceholders.get(chatSessionType);
    }
    /**
     * Get the capabilities for a specific session type
     */
    getCapabilitiesForSessionType(chatSessionType) {
        const contribution = this._contributions.get(chatSessionType)?.contribution;
        return contribution?.capabilities;
    }
    getContentProviderSchemes() {
        return Array.from(this._contentProviders.keys());
    }
}
exports.ChatSessionsService = ChatSessionsService;
(0, extensions_js_1.registerSingleton)(chatSessionsService_js_1.IChatSessionsService, ChatSessionsService, extensions_js_1.InstantiationType.Delayed);
