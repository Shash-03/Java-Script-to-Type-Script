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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const async_js_1 = require("../../../../base/common/async.js");
const event_js_1 = require("../../../../base/common/event.js");
const htmlContent_js_1 = require("../../../../base/common/htmlContent.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../base/common/network.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const policy_js_1 = require("../../../../base/common/policy.js");
const editorFeatures_js_1 = require("../../../../editor/common/editorFeatures.js");
const nls = __importStar(require("../../../../nls.js"));
const accessibleViewRegistry_js_1 = require("../../../../platform/accessibility/browser/accessibleViewRegistry.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const configurationRegistry_js_1 = require("../../../../platform/configuration/common/configurationRegistry.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const mcpManagement_js_1 = require("../../../../platform/mcp/common/mcpManagement.js");
const product_js_1 = __importDefault(require("../../../../platform/product/common/product.js"));
const platform_js_2 = require("../../../../platform/registry/common/platform.js");
const editor_js_1 = require("../../../browser/editor.js");
const configuration_js_1 = require("../../../common/configuration.js");
const contributions_js_1 = require("../../../common/contributions.js");
const editor_js_2 = require("../../../common/editor.js");
const chatEntitlementService_js_1 = require("../../../services/chat/common/chatEntitlementService.js");
const editorResolverService_js_1 = require("../../../services/editor/common/editorResolverService.js");
const mcpCommandsAddConfiguration_js_1 = require("../../mcp/browser/mcpCommandsAddConfiguration.js");
const mcpConfiguration_js_1 = require("../../mcp/common/mcpConfiguration.js");
const chatAgents_js_1 = require("../common/participants/chatAgents.js");
const chatCodeMapperService_js_1 = require("../common/editing/chatCodeMapperService.js");
require("../common/widget/chatColors.js");
const chatEditingService_js_1 = require("../common/editing/chatEditingService.js");
const chatLayoutService_js_1 = require("../common/widget/chatLayoutService.js");
const chatModes_js_1 = require("../common/chatModes.js");
const chatResponseResourceFileSystemProvider_js_1 = require("../common/widget/chatResponseResourceFileSystemProvider.js");
const chatService_js_1 = require("../common/chatService/chatService.js");
const chatServiceImpl_js_1 = require("../common/chatService/chatServiceImpl.js");
const chatSlashCommands_js_1 = require("../common/participants/chatSlashCommands.js");
const chatTodoListService_js_1 = require("../common/tools/chatTodoListService.js");
const chatTransferService_js_1 = require("../common/model/chatTransferService.js");
const chatVariables_js_1 = require("../common/attachments/chatVariables.js");
const chatWidgetHistoryService_js_1 = require("../common/widget/chatWidgetHistoryService.js");
const constants_js_1 = require("../common/constants.js");
const ignoredFiles_js_1 = require("../common/ignoredFiles.js");
const languageModels_js_1 = require("../common/languageModels.js");
const languageModelStats_js_1 = require("../common/languageModelStats.js");
const languageModelToolsConfirmationService_js_1 = require("../common/tools/languageModelToolsConfirmationService.js");
const languageModelToolsService_js_1 = require("../common/tools/languageModelToolsService.js");
const chatPromptFilesContribution_js_1 = require("../common/promptSyntax/chatPromptFilesContribution.js");
const config_js_1 = require("../common/promptSyntax/config/config.js");
const promptFileLocations_js_1 = require("../common/promptSyntax/config/promptFileLocations.js");
const promptFileContributions_js_1 = require("../common/promptSyntax/promptFileContributions.js");
const promptTypes_js_1 = require("../common/promptSyntax/promptTypes.js");
const promptsService_js_1 = require("../common/promptSyntax/service/promptsService.js");
const promptsServiceImpl_js_1 = require("../common/promptSyntax/service/promptsServiceImpl.js");
const languageModelToolsContribution_js_1 = require("../common/tools/languageModelToolsContribution.js");
const tools_js_1 = require("../common/tools/builtinTools/tools.js");
const voiceChatService_js_1 = require("../common/voiceChatService.js");
const chatAccessibilityActions_js_1 = require("./actions/chatAccessibilityActions.js");
const chatAccessibilityHelp_js_1 = require("./actions/chatAccessibilityHelp.js");
const chatActions_js_1 = require("./actions/chatActions.js");
const chatCodeblockActions_js_1 = require("./actions/chatCodeblockActions.js");
const chatContext_js_1 = require("./actions/chatContext.js");
const chatContextActions_js_1 = require("./actions/chatContextActions.js");
const chatContinueInAction_js_1 = require("./actions/chatContinueInAction.js");
const chatCopyActions_js_1 = require("./actions/chatCopyActions.js");
const chatDeveloperActions_js_1 = require("./actions/chatDeveloperActions.js");
const chatExecuteActions_js_1 = require("./actions/chatExecuteActions.js");
const chatFileTreeActions_js_1 = require("./actions/chatFileTreeActions.js");
const chatGettingStarted_js_1 = require("./actions/chatGettingStarted.js");
const chatImportExport_js_1 = require("./actions/chatImportExport.js");
const chatLanguageModelActions_js_1 = require("./actions/chatLanguageModelActions.js");
const chatMoveActions_js_1 = require("./actions/chatMoveActions.js");
const chatNewActions_js_1 = require("./actions/chatNewActions.js");
const chatPromptNavigationActions_js_1 = require("./actions/chatPromptNavigationActions.js");
const chatQuickInputActions_js_1 = require("./actions/chatQuickInputActions.js");
const chatAgentRecommendationActions_js_1 = require("./actions/chatAgentRecommendationActions.js");
const chatTitleActions_js_1 = require("./actions/chatTitleActions.js");
const chatElicitationActions_js_1 = require("./actions/chatElicitationActions.js");
const chatToolActions_js_1 = require("./actions/chatToolActions.js");
const chatTransfer_js_1 = require("./actions/chatTransfer.js");
require("./agentSessions/agentSessions.contribution.js");
const chat_js_1 = require("./chat.js");
const chatAccessibilityService_js_1 = require("./accessibility/chatAccessibilityService.js");
require("./attachments/chatAttachmentModel.js");
require("./widget/input/chatStatusWidget.js");
const chatAttachmentResolveService_js_1 = require("./attachments/chatAttachmentResolveService.js");
const chatMarkdownAnchorService_js_1 = require("./widget/chatContentParts/chatMarkdownAnchorService.js");
const chatContextPickService_js_1 = require("./attachments/chatContextPickService.js");
const chatEditorInputContentProvider_js_1 = require("./widget/input/editor/chatEditorInputContentProvider.js");
const chatEditingEditorAccessibility_js_1 = require("./chatEditing/chatEditingEditorAccessibility.js");
const chatEditingEditorActions_js_1 = require("./chatEditing/chatEditingEditorActions.js");
const chatEditingEditorContextKeys_js_1 = require("./chatEditing/chatEditingEditorContextKeys.js");
const chatEditingEditorOverlay_js_1 = require("./chatEditing/chatEditingEditorOverlay.js");
const chatEditingServiceImpl_js_1 = require("./chatEditing/chatEditingServiceImpl.js");
const chatEditingNotebookFileSystemProvider_js_1 = require("./chatEditing/notebook/chatEditingNotebookFileSystemProvider.js");
const simpleBrowserEditorOverlay_js_1 = require("./attachments/simpleBrowserEditorOverlay.js");
const chatEditor_js_1 = require("./widgetHosts/editor/chatEditor.js");
const chatEditorInput_js_1 = require("./widgetHosts/editor/chatEditorInput.js");
const chatLayoutService_js_2 = require("./widget/chatLayoutService.js");
require("./chatManagement/chatManagement.contribution.js");
const chatMarkdownDecorationsRenderer_js_1 = require("./widget/chatContentParts/chatMarkdownDecorationsRenderer.js");
const chatOutputItemRenderer_js_1 = require("./chatOutputItemRenderer.js");
const chatParticipant_contribution_js_1 = require("./chatParticipant.contribution.js");
const chatPasteProviders_js_1 = require("./widget/input/editor/chatPasteProviders.js");
const chatQuick_js_1 = require("./widgetHosts/chatQuick.js");
const chatResponseAccessibleView_js_1 = require("./accessibility/chatResponseAccessibleView.js");
const chatTerminalOutputAccessibleView_js_1 = require("./accessibility/chatTerminalOutputAccessibleView.js");
const chatSetupContributions_js_1 = require("./chatSetup/chatSetupContributions.js");
const chatStatusEntry_js_1 = require("./chatStatus/chatStatusEntry.js");
const chatVariables_js_2 = require("./attachments/chatVariables.js");
const chatWidget_js_1 = require("./widget/chatWidget.js");
const codeBlockContextProviderService_js_1 = require("./codeBlockContextProviderService.js");
const chatDynamicVariables_js_1 = require("./attachments/chatDynamicVariables.js");
const chatImplicitContext_js_1 = require("./attachments/chatImplicitContext.js");
require("./widget/input/editor/chatInputCompletions.js");
require("./widget/input/editor/chatInputEditorContrib.js");
require("./widget/input/editor/chatInputEditorHover.js");
const chatInputRelatedFilesContrib_js_1 = require("./attachments/chatInputRelatedFilesContrib.js");
const languageModelToolsConfirmationService_js_2 = require("./tools/languageModelToolsConfirmationService.js");
const languageModelToolsService_js_2 = require("./tools/languageModelToolsService.js");
require("./promptSyntax/promptCodingAgentActionContribution.js");
require("./promptSyntax/promptToolsCodeLensProvider.js");
const promptUrlHandler_js_1 = require("./promptSyntax/promptUrlHandler.js");
const toolSetsContribution_js_1 = require("./tools/toolSetsContribution.js");
const chatViewsWelcomeHandler_js_1 = require("./viewsWelcome/chatViewsWelcomeHandler.js");
const chatWidgetService_js_1 = require("./widget/chatWidgetService.js");
const chatWindowNotifier_js_1 = require("./chatWindowNotifier.js");
const toolReferenceNameEnumValues = [];
const toolReferenceNameEnumDescriptions = [];
// Register configuration
const configurationRegistry = platform_js_2.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
configurationRegistry.registerConfiguration({
    id: 'chatSidebar',
    title: nls.localize('interactiveSessionConfigurationTitle', "Chat"),
    type: 'object',
    properties: {
        'chat.fontSize': {
            type: 'number',
            description: nls.localize('chat.fontSize', "Controls the font size in pixels in chat messages."),
            default: 13,
            minimum: 6,
            maximum: 100
        },
        'chat.fontFamily': {
            type: 'string',
            description: nls.localize('chat.fontFamily', "Controls the font family in chat messages."),
            default: 'default'
        },
        'chat.editor.fontSize': {
            type: 'number',
            description: nls.localize('interactiveSession.editor.fontSize', "Controls the font size in pixels in chat codeblocks."),
            default: platform_js_1.isMacintosh ? 12 : 14,
        },
        'chat.editor.fontFamily': {
            type: 'string',
            description: nls.localize('interactiveSession.editor.fontFamily', "Controls the font family in chat codeblocks."),
            default: 'default'
        },
        'chat.editor.fontWeight': {
            type: 'string',
            description: nls.localize('interactiveSession.editor.fontWeight', "Controls the font weight in chat codeblocks."),
            default: 'default'
        },
        'chat.editor.wordWrap': {
            type: 'string',
            description: nls.localize('interactiveSession.editor.wordWrap', "Controls whether lines should wrap in chat codeblocks."),
            default: 'off',
            enum: ['on', 'off']
        },
        'chat.editor.lineHeight': {
            type: 'number',
            description: nls.localize('interactiveSession.editor.lineHeight', "Controls the line height in pixels in chat codeblocks. Use 0 to compute the line height from the font size."),
            default: 0
        },
        'chat.commandCenter.enabled': {
            type: 'boolean',
            markdownDescription: nls.localize('chat.commandCenter.enabled', "Controls whether the command center shows a menu for actions to control chat (requires {0}).", '`#window.commandCenter#`'),
            default: true
        },
        'chat.implicitContext.enabled': {
            type: 'object',
            description: nls.localize('chat.implicitContext.enabled.1', "Enables automatically using the active editor as chat context for specified chat locations."),
            additionalProperties: {
                type: 'string',
                enum: ['never', 'first', 'always'],
                description: nls.localize('chat.implicitContext.value', "The value for the implicit context."),
                enumDescriptions: [
                    nls.localize('chat.implicitContext.value.never', "Implicit context is never enabled."),
                    nls.localize('chat.implicitContext.value.first', "Implicit context is enabled for the first interaction."),
                    nls.localize('chat.implicitContext.value.always', "Implicit context is always enabled.")
                ]
            },
            default: {
                'panel': 'always',
            }
        },
        'chat.implicitContext.suggestedContext': {
            type: 'boolean',
            markdownDescription: nls.localize('chat.implicitContext.suggestedContext', "Controls whether the new implicit context flow is shown. In Ask and Edit modes, the context will automatically be included. When using an agent, context will be suggested as an attachment. Selections are always included as context."),
            default: true,
        },
        'chat.editing.autoAcceptDelay': {
            type: 'number',
            markdownDescription: nls.localize('chat.editing.autoAcceptDelay', "Delay after which changes made by chat are automatically accepted. Values are in seconds, `0` means disabled and `100` seconds is the maximum."),
            default: 0,
            minimum: 0,
            maximum: 100
        },
        'chat.editing.confirmEditRequestRemoval': {
            type: 'boolean',
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            markdownDescription: nls.localize('chat.editing.confirmEditRequestRemoval', "Whether to show a confirmation before removing a request and its associated edits."),
            default: true,
        },
        'chat.editing.confirmEditRequestRetry': {
            type: 'boolean',
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            markdownDescription: nls.localize('chat.editing.confirmEditRequestRetry', "Whether to show a confirmation before retrying a request and its associated edits."),
            default: true,
        },
        'chat.experimental.detectParticipant.enabled': {
            type: 'boolean',
            deprecationMessage: nls.localize('chat.experimental.detectParticipant.enabled.deprecated', "This setting is deprecated. Please use `chat.detectParticipant.enabled` instead."),
            description: nls.localize('chat.experimental.detectParticipant.enabled', "Enables chat participant autodetection for panel chat."),
            default: null
        },
        'chat.detectParticipant.enabled': {
            type: 'boolean',
            description: nls.localize('chat.detectParticipant.enabled', "Enables chat participant autodetection for panel chat."),
            default: true
        },
        'chat.renderRelatedFiles': {
            type: 'boolean',
            description: nls.localize('chat.renderRelatedFiles', "Controls whether related files should be rendered in the chat input."),
            default: false
        },
        'chat.notifyWindowOnConfirmation': {
            type: 'boolean',
            description: nls.localize('chat.notifyWindowOnConfirmation', "Controls whether a chat session should present the user with an OS notification when a confirmation is needed while the window is not in focus. This includes a window badge as well as notification toast."),
            default: true,
        },
        [constants_js_1.ChatConfiguration.GlobalAutoApprove]: {
            default: false,
            markdownDescription: languageModelToolsService_js_2.globalAutoApproveDescription.value,
            type: 'boolean',
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION_MACHINE,
            tags: ['experimental'],
            policy: {
                name: 'ChatToolsAutoApprove',
                category: policy_js_1.PolicyCategory.InteractiveSession,
                minimumVersion: '1.99',
                value: (account) => account.chat_preview_features_enabled === false ? false : undefined,
                localization: {
                    description: {
                        key: 'autoApprove2.description',
                        value: nls.localize('autoApprove2.description', 'Global auto approve also known as "YOLO mode" disables manual approval completely for all tools in all workspaces, allowing the agent to act fully autonomously. This is extremely dangerous and is *never* recommended, even containerized environments like Codespaces and Dev Containers have user keys forwarded into the container that could be compromised.\n\nThis feature disables critical security protections and makes it much easier for an attacker to compromise the machine.')
                    }
                },
            }
        },
        [constants_js_1.ChatConfiguration.AutoApproveEdits]: {
            default: {
                '**/*': true,
                '**/.vscode/*.json': false,
                '**/.git/**': false,
                '**/{package.json,package-lock.json,server.xml,build.rs,web.config,.gitattributes,.env}': false,
                '**/*.{code-workspace,csproj,fsproj,vbproj,vcxproj,proj,targets,props}': false,
            },
            markdownDescription: nls.localize('chat.tools.autoApprove.edits', "Controls whether edits made by chat are automatically approved. The default is to approve all edits except those made to certain files which have the potential to cause immediate unintended side-effects, such as `**/.vscode/*.json`.\n\nSet to `true` to automatically approve edits to matching files, `false` to always require explicit approval. The last pattern matching a given file will determine whether the edit is automatically approved."),
            type: 'object',
            additionalProperties: {
                type: 'boolean',
            }
        },
        [constants_js_1.ChatConfiguration.AutoApprovedUrls]: {
            default: {},
            markdownDescription: nls.localize('chat.tools.fetchPage.approvedUrls', "Controls which URLs are automatically approved when requested by chat tools. Keys are URL patterns and values can be `true` to approve both requests and responses, `false` to deny, or an object with `approveRequest` and `approveResponse` properties for granular control.\n\nExamples:\n- `\"https://example.com\": true` - Approve all requests to example.com\n- `\"https://*.example.com\": true` - Approve all requests to any subdomain of example.com\n- `\"https://example.com/api/*\": { \"approveRequest\": true, \"approveResponse\": false }` - Approve requests but not responses for example.com/api paths"),
            type: 'object',
            additionalProperties: {
                oneOf: [
                    { type: 'boolean' },
                    {
                        type: 'object',
                        properties: {
                            approveRequest: { type: 'boolean' },
                            approveResponse: { type: 'boolean' }
                        }
                    }
                ]
            }
        },
        [constants_js_1.ChatConfiguration.EligibleForAutoApproval]: {
            default: {},
            markdownDescription: nls.localize('chat.tools.eligibleForAutoApproval', 'Controls which tools are eligible for automatic approval. Tools set to \'false\' will always present a confirmation and will never offer the option to auto-approve. The default behavior (or setting a tool to \'true\') may result in the tool offering auto-approval options.'),
            type: 'object',
            propertyNames: {
                enum: toolReferenceNameEnumValues,
                enumDescriptions: toolReferenceNameEnumDescriptions,
            },
            additionalProperties: {
                type: 'boolean',
            },
            tags: ['experimental'],
            examples: [
                {
                    'fetch': false,
                    'runTask': false
                }
            ],
            policy: {
                name: 'ChatToolsEligibleForAutoApproval',
                category: policy_js_1.PolicyCategory.InteractiveSession,
                minimumVersion: '1.107',
                localization: {
                    description: {
                        key: 'chat.tools.eligibleForAutoApproval',
                        value: nls.localize('chat.tools.eligibleForAutoApproval', 'Controls which tools are eligible for automatic approval. Tools set to \'false\' will always present a confirmation and will never offer the option to auto-approve. The default behavior (or setting a tool to \'true\') may result in the tool offering auto-approval options.')
                    }
                },
            }
        },
        [constants_js_1.ChatConfiguration.SuspendThrottling]: {
            type: 'boolean',
            description: nls.localize('chat.suspendThrottling', "Controls whether background throttling is suspended when a chat request is in progress, allowing the chat session to continue even when the window is not in focus."),
            default: true,
            tags: ['preview']
        },
        'chat.sendElementsToChat.enabled': {
            default: true,
            description: nls.localize('chat.sendElementsToChat.enabled', "Controls whether elements can be sent to chat from the Simple Browser."),
            type: 'boolean',
            tags: ['preview']
        },
        'chat.sendElementsToChat.attachCSS': {
            default: true,
            markdownDescription: nls.localize('chat.sendElementsToChat.attachCSS', "Controls whether CSS of the selected element will be added to the chat. {0} must be enabled.", '`#chat.sendElementsToChat.enabled#`'),
            type: 'boolean',
            tags: ['preview']
        },
        'chat.sendElementsToChat.attachImages': {
            default: true,
            markdownDescription: nls.localize('chat.sendElementsToChat.attachImages', "Controls whether a screenshot of the selected element will be added to the chat. {0} must be enabled.", '`#chat.sendElementsToChat.enabled#`'),
            type: 'boolean',
            tags: ['experimental']
        },
        'chat.undoRequests.restoreInput': {
            default: true,
            markdownDescription: nls.localize('chat.undoRequests.restoreInput', "Controls whether the input of the chat should be restored when an undo request is made. The input will be filled with the text of the request that was restored."),
            type: 'boolean',
        },
        'chat.editRequests': {
            markdownDescription: nls.localize('chat.editRequests', "Enables editing of requests in the chat. This allows you to change the request content and resubmit it to the model."),
            type: 'string',
            enum: ['inline', 'hover', 'input', 'none'],
            default: 'inline',
        },
        [constants_js_1.ChatConfiguration.ChatViewWelcomeEnabled]: {
            type: 'boolean',
            default: true,
            description: nls.localize('chat.welcome.enabled', "Show welcome banner when chat is empty."),
        },
        [constants_js_1.ChatConfiguration.ChatViewSessionsEnabled]: {
            type: 'boolean',
            default: true,
            description: nls.localize('chat.viewSessions.enabled', "Show chat agent sessions when chat is empty or to the side when chat view is wide enough."),
        },
        [constants_js_1.ChatConfiguration.ChatViewSessionsOrientation]: {
            type: 'string',
            enum: ['stacked', 'sideBySide'],
            enumDescriptions: [
                nls.localize('chat.viewSessions.orientation.stacked', "Display chat sessions vertically stacked above the chat input unless a chat session is visible."),
                nls.localize('chat.viewSessions.orientation.sideBySide', "Display chat sessions side by side if space is sufficient, otherwise fallback to stacked above the chat input unless a chat session is visible.")
            ],
            default: 'sideBySide',
            description: nls.localize('chat.viewSessions.orientation', "Controls the orientation of the chat agent sessions view when it is shown alongside the chat."),
        },
        [constants_js_1.ChatConfiguration.ChatViewTitleEnabled]: {
            type: 'boolean',
            default: true,
            description: nls.localize('chat.viewTitle.enabled', "Show the title of the chat above the chat in the chat view."),
        },
        [constants_js_1.ChatConfiguration.NotifyWindowOnResponseReceived]: {
            type: 'boolean',
            default: true,
            description: nls.localize('chat.notifyWindowOnResponseReceived', "Controls whether a chat session should present the user with an OS notification when a response is received while the window is not in focus. This includes a window badge as well as notification toast."),
        },
        'chat.checkpoints.enabled': {
            type: 'boolean',
            default: true,
            description: nls.localize('chat.checkpoints.enabled', "Enables checkpoints in chat. Checkpoints allow you to restore the chat to a previous state."),
        },
        'chat.checkpoints.showFileChanges': {
            type: 'boolean',
            description: nls.localize('chat.checkpoints.showFileChanges', "Controls whether to show chat checkpoint file changes."),
            default: false
        },
        [mcpManagement_js_1.mcpAccessConfig]: {
            type: 'string',
            description: nls.localize('chat.mcp.access', "Controls access to installed Model Context Protocol servers."),
            enum: [
                mcpManagement_js_1.McpAccessValue.None,
                mcpManagement_js_1.McpAccessValue.Registry,
                mcpManagement_js_1.McpAccessValue.All
            ],
            enumDescriptions: [
                nls.localize('chat.mcp.access.none', "No access to MCP servers."),
                nls.localize('chat.mcp.access.registry', "Allows access to MCP servers installed from the registry that VS Code is connected to."),
                nls.localize('chat.mcp.access.any', "Allow access to any installed MCP server.")
            ],
            default: mcpManagement_js_1.McpAccessValue.All,
            policy: {
                name: 'ChatMCP',
                category: policy_js_1.PolicyCategory.InteractiveSession,
                minimumVersion: '1.99',
                value: (account) => {
                    if (account.mcp === false) {
                        return mcpManagement_js_1.McpAccessValue.None;
                    }
                    if (account.mcpAccess === 'registry_only') {
                        return mcpManagement_js_1.McpAccessValue.Registry;
                    }
                    return undefined;
                },
                localization: {
                    description: {
                        key: 'chat.mcp.access',
                        value: nls.localize('chat.mcp.access', "Controls access to installed Model Context Protocol servers.")
                    },
                    enumDescriptions: [
                        {
                            key: 'chat.mcp.access.none', value: nls.localize('chat.mcp.access.none', "No access to MCP servers."),
                        },
                        {
                            key: 'chat.mcp.access.registry', value: nls.localize('chat.mcp.access.registry', "Allows access to MCP servers installed from the registry that VS Code is connected to."),
                        },
                        {
                            key: 'chat.mcp.access.any', value: nls.localize('chat.mcp.access.any', "Allow access to any installed MCP server.")
                        }
                    ]
                },
            }
        },
        [mcpManagement_js_1.mcpAutoStartConfig]: {
            type: 'string',
            description: nls.localize('chat.mcp.autostart', "Controls whether MCP servers should be automatically started when the chat messages are submitted."),
            default: mcpManagement_js_1.McpAutoStartValue.NewAndOutdated,
            enum: [
                mcpManagement_js_1.McpAutoStartValue.Never,
                mcpManagement_js_1.McpAutoStartValue.OnlyNew,
                mcpManagement_js_1.McpAutoStartValue.NewAndOutdated
            ],
            enumDescriptions: [
                nls.localize('chat.mcp.autostart.never', "Never automatically start MCP servers."),
                nls.localize('chat.mcp.autostart.onlyNew', "Only automatically start new MCP servers that have never been run."),
                nls.localize('chat.mcp.autostart.newAndOutdated', "Automatically start new and outdated MCP servers that are not yet running.")
            ],
            tags: ['experimental'],
        },
        [mcpConfiguration_js_1.mcpServerSamplingSection]: {
            type: 'object',
            description: nls.localize('chat.mcp.serverSampling', "Configures which models are exposed to MCP servers for sampling (making model requests in the background). This setting can be edited in a graphical way under the `{0}` command.", 'MCP: ' + nls.localize('mcp.list', 'List Servers')),
            scope: configurationRegistry_js_1.ConfigurationScope.RESOURCE,
            additionalProperties: {
                type: 'object',
                properties: {
                    allowedDuringChat: {
                        type: 'boolean',
                        description: nls.localize('chat.mcp.serverSampling.allowedDuringChat', "Whether this server is make sampling requests during its tool calls in a chat session."),
                        default: true,
                    },
                    allowedOutsideChat: {
                        type: 'boolean',
                        description: nls.localize('chat.mcp.serverSampling.allowedOutsideChat', "Whether this server is allowed to make sampling requests outside of a chat session."),
                        default: false,
                    },
                    allowedModels: {
                        type: 'array',
                        items: {
                            type: 'string',
                            description: nls.localize('chat.mcp.serverSampling.model', "A model the MCP server has access to."),
                        },
                    }
                }
            },
        },
        [mcpCommandsAddConfiguration_js_1.AssistedTypes[mcpCommandsAddConfiguration_js_1.AddConfigurationType.NuGetPackage].enabledConfigKey]: {
            type: 'boolean',
            description: nls.localize('chat.mcp.assisted.nuget.enabled.description', "Enables NuGet packages for AI-assisted MCP server installation. Used to install MCP servers by name from the central registry for .NET packages (NuGet.org)."),
            default: false,
            tags: ['experimental'],
            experiment: {
                mode: 'startup'
            }
        },
        [constants_js_1.ChatConfiguration.Edits2Enabled]: {
            type: 'boolean',
            description: nls.localize('chat.edits2Enabled', "Enable the new Edits mode that is based on tool-calling. When this is enabled, models that don't support tool-calling are unavailable for Edits mode."),
            default: false,
        },
        [constants_js_1.ChatConfiguration.ExtensionToolsEnabled]: {
            type: 'boolean',
            description: nls.localize('chat.extensionToolsEnabled', "Enable using tools contributed by third-party extensions."),
            default: true,
            policy: {
                name: 'ChatAgentExtensionTools',
                category: policy_js_1.PolicyCategory.InteractiveSession,
                minimumVersion: '1.99',
                localization: {
                    description: {
                        key: 'chat.extensionToolsEnabled',
                        value: nls.localize('chat.extensionToolsEnabled', "Enable using tools contributed by third-party extensions.")
                    }
                },
            }
        },
        [constants_js_1.ChatConfiguration.AgentEnabled]: {
            type: 'boolean',
            description: nls.localize('chat.agent.enabled.description', "When enabled, agent mode can be activated from chat and tools in agentic contexts with side effects can be used."),
            default: true,
            policy: {
                name: 'ChatAgentMode',
                category: policy_js_1.PolicyCategory.InteractiveSession,
                minimumVersion: '1.99',
                value: (account) => account.chat_agent_enabled === false ? false : undefined,
                localization: {
                    description: {
                        key: 'chat.agent.enabled.description',
                        value: nls.localize('chat.agent.enabled.description', "When enabled, agent mode can be activated from chat and tools in agentic contexts with side effects can be used."),
                    }
                }
            }
        },
        [constants_js_1.ChatConfiguration.EnableMath]: {
            type: 'boolean',
            description: nls.localize('chat.mathEnabled.description', "Enable math rendering in chat responses using KaTeX."),
            default: true,
            tags: ['preview'],
        },
        [constants_js_1.ChatConfiguration.ShowCodeBlockProgressAnimation]: {
            type: 'boolean',
            description: nls.localize('chat.codeBlock.showProgressAnimation.description', "When applying edits, show a progress animation in the code block pill. If disabled, shows the progress percentage instead."),
            default: true,
            tags: ['experimental'],
        },
        ['chat.statusWidget.sku']: {
            type: 'string',
            enum: ['free', 'anonymous'],
            enumDescriptions: [
                nls.localize('chat.statusWidget.sku.free', "Show status widget for free tier users."),
                nls.localize('chat.statusWidget.sku.anonymous', "Show status widget for anonymous users.")
            ],
            description: nls.localize('chat.statusWidget.enabled.description', "Controls which user type should see the status widget in new chat sessions when quota is exceeded."),
            default: undefined,
            tags: ['experimental', 'advanced'],
            experiment: {
                mode: 'auto'
            }
        },
        [mcpConfiguration_js_1.mcpDiscoverySection]: {
            type: 'object',
            properties: Object.fromEntries(mcpConfiguration_js_1.allDiscoverySources.map(k => [k, { type: 'boolean', description: mcpConfiguration_js_1.discoverySourceSettingsLabel[k] }])),
            additionalProperties: false,
            default: Object.fromEntries(mcpConfiguration_js_1.allDiscoverySources.map(k => [k, false])),
            markdownDescription: nls.localize('mcp.discovery.enabled', "Configures discovery of Model Context Protocol servers from configuration from various other applications."),
        },
        [mcpManagement_js_1.mcpGalleryServiceEnablementConfig]: {
            type: 'boolean',
            default: false,
            tags: ['preview'],
            description: nls.localize('chat.mcp.gallery.enabled', "Enables the default Marketplace for Model Context Protocol (MCP) servers."),
            included: product_js_1.default.quality === 'stable'
        },
        [mcpManagement_js_1.mcpGalleryServiceUrlConfig]: {
            type: 'string',
            description: nls.localize('mcp.gallery.serviceUrl', "Configure the MCP Gallery service URL to connect to"),
            default: '',
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            tags: ['usesOnlineServices', 'advanced'],
            included: false,
            policy: {
                name: 'McpGalleryServiceUrl',
                category: policy_js_1.PolicyCategory.InteractiveSession,
                minimumVersion: '1.101',
                value: (account) => account.mcpRegistryUrl,
                localization: {
                    description: {
                        key: 'mcp.gallery.serviceUrl',
                        value: nls.localize('mcp.gallery.serviceUrl', "Configure the MCP Gallery service URL to connect to"),
                    }
                }
            },
        },
        [config_js_1.PromptsConfig.INSTRUCTIONS_LOCATION_KEY]: {
            type: 'object',
            title: nls.localize('chat.instructions.config.locations.title', "Instructions File Locations"),
            markdownDescription: nls.localize('chat.instructions.config.locations.description', "Specify location(s) of instructions files (`*{0}`) that can be attached in Chat sessions. [Learn More]({1}).\n\nRelative paths are resolved from the root folder(s) of your workspace.", promptFileLocations_js_1.INSTRUCTION_FILE_EXTENSION, promptTypes_js_1.INSTRUCTIONS_DOCUMENTATION_URL),
            default: {
                [promptFileLocations_js_1.INSTRUCTIONS_DEFAULT_SOURCE_FOLDER]: true,
            },
            additionalProperties: { type: 'boolean' },
            restricted: true,
            tags: ['prompts', 'reusable prompts', 'prompt snippets', 'instructions'],
            examples: [
                {
                    [promptFileLocations_js_1.INSTRUCTIONS_DEFAULT_SOURCE_FOLDER]: true,
                },
                {
                    [promptFileLocations_js_1.INSTRUCTIONS_DEFAULT_SOURCE_FOLDER]: true,
                    '/Users/vscode/repos/instructions': true,
                },
            ],
        },
        [config_js_1.PromptsConfig.PROMPT_LOCATIONS_KEY]: {
            type: 'object',
            title: nls.localize('chat.reusablePrompts.config.locations.title', "Prompt File Locations"),
            markdownDescription: nls.localize('chat.reusablePrompts.config.locations.description', "Specify location(s) of reusable prompt files (`*{0}`) that can be run in Chat sessions. [Learn More]({1}).\n\nRelative paths are resolved from the root folder(s) of your workspace.", promptFileLocations_js_1.PROMPT_FILE_EXTENSION, promptTypes_js_1.PROMPT_DOCUMENTATION_URL),
            default: {
                [promptFileLocations_js_1.PROMPT_DEFAULT_SOURCE_FOLDER]: true,
            },
            additionalProperties: { type: 'boolean' },
            unevaluatedProperties: { type: 'boolean' },
            restricted: true,
            tags: ['prompts', 'reusable prompts', 'prompt snippets', 'instructions'],
            examples: [
                {
                    [promptFileLocations_js_1.PROMPT_DEFAULT_SOURCE_FOLDER]: true,
                },
                {
                    [promptFileLocations_js_1.PROMPT_DEFAULT_SOURCE_FOLDER]: true,
                    '/Users/vscode/repos/prompts': true,
                },
            ],
        },
        [config_js_1.PromptsConfig.MODE_LOCATION_KEY]: {
            type: 'object',
            title: nls.localize('chat.mode.config.locations.title', "Mode File Locations"),
            markdownDescription: nls.localize('chat.mode.config.locations.description', "Specify location(s) of custom chat mode files (`*{0}`). [Learn More]({1}).\n\nRelative paths are resolved from the root folder(s) of your workspace.", promptFileLocations_js_1.LEGACY_MODE_FILE_EXTENSION, promptTypes_js_1.AGENT_DOCUMENTATION_URL),
            default: {
                [promptFileLocations_js_1.LEGACY_MODE_DEFAULT_SOURCE_FOLDER]: true,
            },
            deprecationMessage: nls.localize('chat.mode.config.locations.deprecated', "This setting is deprecated and will be removed in future releases. Chat modes are now called custom agents and are located in `.github/agents`"),
            additionalProperties: { type: 'boolean' },
            unevaluatedProperties: { type: 'boolean' },
            restricted: true,
            tags: ['experimental', 'prompts', 'reusable prompts', 'prompt snippets', 'instructions'],
            examples: [
                {
                    [promptFileLocations_js_1.LEGACY_MODE_DEFAULT_SOURCE_FOLDER]: true,
                },
                {
                    [promptFileLocations_js_1.LEGACY_MODE_DEFAULT_SOURCE_FOLDER]: true,
                    '/Users/vscode/repos/chatmodes': true,
                },
            ],
        },
        [config_js_1.PromptsConfig.USE_AGENT_MD]: {
            type: 'boolean',
            title: nls.localize('chat.useAgentMd.title', "Use AGENTS.md file"),
            markdownDescription: nls.localize('chat.useAgentMd.description', "Controls whether instructions from `AGENTS.md` file found in a workspace roots are attached to all chat requests."),
            default: true,
            restricted: true,
            disallowConfigurationDefault: true,
            tags: ['prompts', 'reusable prompts', 'prompt snippets', 'instructions']
        },
        [config_js_1.PromptsConfig.USE_NESTED_AGENT_MD]: {
            type: 'boolean',
            title: nls.localize('chat.useNestedAgentMd.title', "Use nested AGENTS.md files"),
            markdownDescription: nls.localize('chat.useNestedAgentMd.description', "Controls whether instructions from nested `AGENTS.md` files found in the workspace are listed in all chat requests. The language model can load these skills on-demand if the `read` tool is available."),
            default: false,
            restricted: true,
            disallowConfigurationDefault: true,
            tags: ['experimental', 'prompts', 'reusable prompts', 'prompt snippets', 'instructions']
        },
        [config_js_1.PromptsConfig.USE_AGENT_SKILLS]: {
            type: 'boolean',
            title: nls.localize('chat.useAgentSkills.title', "Use Agent skills"),
            markdownDescription: nls.localize('chat.useAgentSkills.description', "Controls whether skills are provided as specialized capabilities to the chat requests. Skills are loaded from `.github/skills`, `~/.copilot/skills`, `.claude/skills`, and `~/.claude/skills`. The language model can load these skills on-demand if the `read` tool is available. Learn more about [Agent Skills](https://aka.ms/vscode-agent-skills)."),
            default: false,
            restricted: true,
            disallowConfigurationDefault: true,
            tags: ['experimental', 'prompts', 'reusable prompts', 'prompt snippets', 'instructions']
        },
        [config_js_1.PromptsConfig.PROMPT_FILES_SUGGEST_KEY]: {
            type: 'object',
            scope: configurationRegistry_js_1.ConfigurationScope.RESOURCE,
            title: nls.localize('chat.promptFilesRecommendations.title', "Prompt File Recommendations"),
            markdownDescription: nls.localize('chat.promptFilesRecommendations.description', "Configure which prompt files to recommend in the chat welcome view. Each key is a prompt file name, and the value can be `true` to always recommend, `false` to never recommend, or a [when clause](https://aka.ms/vscode-when-clause) expression like `resourceExtname == .js` or `resourceLangId == markdown`."),
            default: {},
            additionalProperties: {
                oneOf: [
                    { type: 'boolean' },
                    { type: 'string' }
                ]
            },
            tags: ['prompts', 'reusable prompts', 'prompt snippets', 'instructions'],
            examples: [
                {
                    'plan': true,
                    'a11y-audit': 'resourceExtname == .html',
                    'document': 'resourceLangId == markdown'
                }
            ],
        },
        [constants_js_1.ChatConfiguration.TodosShowWidget]: {
            type: 'boolean',
            default: true,
            description: nls.localize('chat.tools.todos.showWidget', "Controls whether to show the todo list widget above the chat input. When enabled, the widget displays todo items created by the agent and updates as progress is made."),
            tags: ['experimental'],
            experiment: {
                mode: 'auto'
            }
        },
        'chat.todoListTool.writeOnly': {
            type: 'boolean',
            default: false,
            description: nls.localize('chat.todoListTool.writeOnly', "When enabled, the todo tool operates in write-only mode, requiring the agent to remember todos in context."),
            tags: ['experimental'],
            experiment: {
                mode: 'auto'
            }
        },
        'chat.todoListTool.descriptionField': {
            type: 'boolean',
            default: true,
            description: nls.localize('chat.todoListTool.descriptionField', "When enabled, todo items include detailed descriptions for implementation context. This provides more information but uses additional tokens and may slow down responses."),
            tags: ['experimental'],
            experiment: {
                mode: 'auto'
            }
        },
        [constants_js_1.ChatConfiguration.ThinkingStyle]: {
            type: 'string',
            default: 'fixedScrolling',
            enum: ['collapsed', 'collapsedPreview', 'fixedScrolling'],
            enumDescriptions: [
                nls.localize('chat.agent.thinkingMode.collapsed', "Thinking parts will be collapsed by default."),
                nls.localize('chat.agent.thinkingMode.collapsedPreview', "Thinking parts will be expanded first, then collapse once we reach a part that is not thinking."),
                nls.localize('chat.agent.thinkingMode.fixedScrolling', "Show thinking in a fixed-height streaming panel that auto-scrolls; click header to expand to full height."),
            ],
            description: nls.localize('chat.agent.thinkingStyle', "Controls how thinking is rendered."),
            tags: ['experimental'],
        },
        [constants_js_1.ChatConfiguration.ThinkingGenerateTitles]: {
            type: 'boolean',
            default: true,
            description: nls.localize('chat.agent.thinking.generateTitles', "Controls whether to use an LLM to generate summary titles for thinking sections."),
            tags: ['experimental'],
        },
        'chat.agent.thinking.collapsedTools': {
            type: 'string',
            default: 'always',
            enum: ['off', 'withThinking', 'always'],
            enumDescriptions: [
                nls.localize('chat.agent.thinking.collapsedTools.off', "Tool calls are shown separately, not collapsed into thinking."),
                nls.localize('chat.agent.thinking.collapsedTools.withThinking', "Tool calls are collapsed into thinking sections when thinking is present."),
                nls.localize('chat.agent.thinking.collapsedTools.always', "Tool calls are always collapsed, even without thinking."),
            ],
            markdownDescription: nls.localize('chat.agent.thinking.collapsedTools', "Controls how tool calls are displayed in relation to thinking sections."),
            tags: ['experimental'],
        },
        'chat.disableAIFeatures': {
            type: 'boolean',
            description: nls.localize('chat.disableAIFeatures', "Disable and hide built-in AI features provided by GitHub Copilot, including chat and inline suggestions."),
            default: false,
            scope: configurationRegistry_js_1.ConfigurationScope.WINDOW
        },
        'chat.allowAnonymousAccess': {
            type: 'boolean',
            description: nls.localize('chat.allowAnonymousAccess', "Controls whether anonymous access is allowed in chat."),
            default: false,
            tags: ['experimental'],
            experiment: {
                mode: 'auto'
            }
        },
        [constants_js_1.ChatConfiguration.RestoreLastPanelSession]: {
            type: 'boolean',
            description: nls.localize('chat.restoreLastPanelSession', "Controls whether the last session is restored in panel after restart."),
            default: false,
            tags: ['experimental'],
            experiment: {
                mode: 'auto'
            }
        },
        [constants_js_1.ChatConfiguration.ExitAfterDelegation]: {
            type: 'boolean',
            description: nls.localize('chat.exitAfterDelegation', "Controls whether the chat panel automatically exits after delegating a request to another session."),
            default: true,
            tags: ['preview'],
        },
        'chat.extensionUnification.enabled': {
            type: 'boolean',
            description: nls.localize('chat.extensionUnification.enabled', "Enables the unification of GitHub Copilot extensions. When enabled, all GitHub Copilot functionality is served from the GitHub Copilot Chat extension. When disabled, the GitHub Copilot and GitHub Copilot Chat extensions operate independently."),
            default: true,
            tags: ['experimental'],
            experiment: {
                mode: 'auto'
            }
        },
        [constants_js_1.ChatConfiguration.SubagentToolCustomAgents]: {
            type: 'boolean',
            description: nls.localize('chat.subagentTool.customAgents', "Whether the runSubagent tool is able to use custom agents. When enabled, the tool can take the name of a custom agent, but it must be given the exact name of the agent."),
            default: false,
            tags: ['experimental'],
        }
    }
});
platform_js_2.Registry.as(editor_js_2.EditorExtensions.EditorPane).registerEditorPane(editor_js_1.EditorPaneDescriptor.create(chatEditor_js_1.ChatEditor, chatEditorInput_js_1.ChatEditorInput.EditorID, nls.localize('chat', "Chat")), [
    new descriptors_js_1.SyncDescriptor(chatEditorInput_js_1.ChatEditorInput)
]);
platform_js_2.Registry.as(configuration_js_1.Extensions.ConfigurationMigration).registerConfigurationMigrations([
    {
        key: 'chat.experimental.detectParticipant.enabled',
        migrateFn: (value, _accessor) => ([
            ['chat.experimental.detectParticipant.enabled', { value: undefined }],
            ['chat.detectParticipant.enabled', { value: value !== false }]
        ])
    },
    {
        key: 'chat.useClaudeSkills',
        migrateFn: (value, _accessor) => ([
            ['chat.useClaudeSkills', { value: undefined }],
            ['chat.useAgentSkills', { value }]
        ])
    },
    {
        key: mcpConfiguration_js_1.mcpDiscoverySection,
        migrateFn: (value) => {
            if (typeof value === 'boolean') {
                return { value: Object.fromEntries(mcpConfiguration_js_1.allDiscoverySources.map(k => [k, value])) };
            }
            return { value };
        }
    },
]);
class ChatResolverContribution extends lifecycle_js_1.Disposable {
    constructor(chatSessionsService, editorResolverService, instantiationService) {
        super();
        this.editorResolverService = editorResolverService;
        this.instantiationService = instantiationService;
        this._editorRegistrations = this._register(new lifecycle_js_1.DisposableMap());
        this._registerEditor(network_js_1.Schemas.vscodeChatEditor);
        this._registerEditor(network_js_1.Schemas.vscodeLocalChatSession);
        this._register(chatSessionsService.onDidChangeContentProviderSchemes((e) => {
            for (const scheme of e.added) {
                this._registerEditor(scheme);
            }
            for (const scheme of e.removed) {
                this._editorRegistrations.deleteAndDispose(scheme);
            }
        }));
        for (const scheme of chatSessionsService.getContentProviderSchemes()) {
            this._registerEditor(scheme);
        }
    }
    _registerEditor(scheme) {
        this._editorRegistrations.set(scheme, this.editorResolverService.registerEditor(`${scheme}:**/**`, {
            id: chatEditorInput_js_1.ChatEditorInput.EditorID,
            label: nls.localize('chat', "Chat"),
            priority: editorResolverService_js_1.RegisteredEditorPriority.builtin
        }, {
            singlePerResource: true,
            canSupportResource: resource => resource.scheme === scheme,
        }, {
            createEditorInput: ({ resource, options }) => {
                return {
                    editor: this.instantiationService.createInstance(chatEditorInput_js_1.ChatEditorInput, resource, options),
                    options
                };
            }
        }));
    }
}
ChatResolverContribution.ID = 'workbench.contrib.chatResolver';
class ChatAgentSettingContribution extends lifecycle_js_1.Disposable {
    constructor(experimentService, entitlementService) {
        super();
        this.experimentService = experimentService;
        this.entitlementService = entitlementService;
        this.registerMaxRequestsSetting();
    }
    registerMaxRequestsSetting() {
        let lastNode;
        const registerMaxRequestsSetting = () => {
            const treatmentId = this.entitlementService.entitlement === chatEntitlementService_js_1.ChatEntitlement.Free ?
                'chatAgentMaxRequestsFree' :
                'chatAgentMaxRequestsPro';
            this.experimentService.getTreatment(treatmentId).then((value) => {
                const defaultValue = value ?? (this.entitlementService.entitlement === chatEntitlementService_js_1.ChatEntitlement.Free ? 25 : 25);
                const node = {
                    id: 'chatSidebar',
                    title: nls.localize('interactiveSessionConfigurationTitle', "Chat"),
                    type: 'object',
                    properties: {
                        'chat.agent.maxRequests': {
                            type: 'number',
                            markdownDescription: nls.localize('chat.agent.maxRequests', "The maximum number of requests to allow per-turn when using an agent. When the limit is reached, will ask to confirm to continue."),
                            default: defaultValue,
                        },
                    }
                };
                configurationRegistry.updateConfigurations({ remove: lastNode ? [lastNode] : [], add: [node] });
                lastNode = node;
            });
        };
        this._register(event_js_1.Event.runAndSubscribe(event_js_1.Event.debounce(this.entitlementService.onDidChangeEntitlement, () => { }, 1000), () => registerMaxRequestsSetting()));
    }
}
ChatAgentSettingContribution.ID = 'workbench.contrib.chatAgentSetting';
/**
 * Workbench contribution to register actions for custom chat modes via events
 */
class ChatAgentActionsContribution extends lifecycle_js_1.Disposable {
    constructor(chatModeService) {
        super();
        this.chatModeService = chatModeService;
        this._modeActionDisposables = new lifecycle_js_1.DisposableMap();
        this._store.add(this._modeActionDisposables);
        // Register actions for existing custom modes
        const { custom } = this.chatModeService.getModes();
        for (const mode of custom) {
            this._registerModeAction(mode);
        }
        // Listen for custom mode changes by tracking snapshots
        this._register(this.chatModeService.onDidChangeChatModes(() => {
            const { custom } = this.chatModeService.getModes();
            const currentModeIds = new Set();
            const currentModeNames = new Map();
            for (const mode of custom) {
                const modeName = mode.name.get();
                if (currentModeNames.has(modeName)) {
                    // If there is a name collision, the later one in the list wins
                    currentModeIds.delete(currentModeNames.get(modeName));
                }
                currentModeNames.set(modeName, mode.id);
                currentModeIds.add(mode.id);
            }
            // Remove modes that no longer exist and those replaced by modes later in the list with same name
            for (const modeId of this._modeActionDisposables.keys()) {
                if (!currentModeIds.has(modeId)) {
                    this._modeActionDisposables.deleteAndDispose(modeId);
                }
            }
            // Register new modes
            for (const mode of custom) {
                if (currentModeIds.has(mode.id) && !this._modeActionDisposables.has(mode.id)) {
                    this._registerModeAction(mode);
                }
            }
        }));
    }
    _registerModeAction(mode) {
        const actionClass = class extends chatActions_js_1.ModeOpenChatGlobalAction {
            constructor() {
                super(mode);
            }
        };
        this._modeActionDisposables.set(mode.id, (0, actions_js_1.registerAction2)(actionClass));
    }
}
ChatAgentActionsContribution.ID = 'workbench.contrib.chatAgentActions';
class ToolReferenceNamesContribution extends lifecycle_js_1.Disposable {
    constructor(_languageModelToolsService) {
        super();
        this._languageModelToolsService = _languageModelToolsService;
        this._updateToolReferenceNames();
        this._register(this._languageModelToolsService.onDidChangeTools(() => this._updateToolReferenceNames()));
    }
    _updateToolReferenceNames() {
        const tools = Array.from(this._languageModelToolsService.getTools())
            .filter((tool) => typeof tool.toolReferenceName === 'string')
            .sort((a, b) => a.toolReferenceName.localeCompare(b.toolReferenceName));
        toolReferenceNameEnumValues.length = 0;
        toolReferenceNameEnumDescriptions.length = 0;
        for (const tool of tools) {
            toolReferenceNameEnumValues.push(tool.toolReferenceName);
            toolReferenceNameEnumDescriptions.push(nls.localize('chat.toolReferenceName.description', "{0} - {1}", tool.toolReferenceName, tool.userDescription || tool.displayName));
        }
        configurationRegistry.notifyConfigurationSchemaUpdated({
            id: 'chatSidebar',
            properties: {
                [constants_js_1.ChatConfiguration.EligibleForAutoApproval]: {}
            }
        });
    }
}
ToolReferenceNamesContribution.ID = 'workbench.contrib.toolReferenceNames';
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new chatTerminalOutputAccessibleView_js_1.ChatTerminalOutputAccessibleView());
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new chatResponseAccessibleView_js_1.ChatResponseAccessibleView());
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new chatAccessibilityHelp_js_1.PanelChatAccessibilityHelp());
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new chatAccessibilityHelp_js_1.QuickChatAccessibilityHelp());
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new chatAccessibilityHelp_js_1.EditsChatAccessibilityHelp());
accessibleViewRegistry_js_1.AccessibleViewRegistry.register(new chatAccessibilityHelp_js_1.AgentChatAccessibilityHelp());
(0, editorFeatures_js_1.registerEditorFeature)(chatEditorInputContentProvider_js_1.ChatInputBoxContentProvider);
class ChatSlashStaticSlashCommandsContribution extends lifecycle_js_1.Disposable {
    constructor(slashCommandService, commandService, chatAgentService, chatWidgetService, instantiationService) {
        super();
        this._store.add(slashCommandService.registerSlashCommand({
            command: 'clear',
            detail: nls.localize('clear', "Start a new chat"),
            sortText: 'z2_clear',
            executeImmediately: true,
            locations: [constants_js_1.ChatAgentLocation.Chat]
        }, async () => {
            commandService.executeCommand(chatActions_js_1.ACTION_ID_NEW_CHAT);
        }));
        this._store.add(slashCommandService.registerSlashCommand({
            command: 'help',
            detail: '',
            sortText: 'z1_help',
            executeImmediately: true,
            locations: [constants_js_1.ChatAgentLocation.Chat],
            modes: [constants_js_1.ChatModeKind.Ask]
        }, async (prompt, progress, _history, _location, sessionResource) => {
            const defaultAgent = chatAgentService.getDefaultAgent(constants_js_1.ChatAgentLocation.Chat);
            const agents = chatAgentService.getAgents();
            // Report prefix
            if (defaultAgent?.metadata.helpTextPrefix) {
                if ((0, htmlContent_js_1.isMarkdownString)(defaultAgent.metadata.helpTextPrefix)) {
                    progress.report({ content: defaultAgent.metadata.helpTextPrefix, kind: 'markdownContent' });
                }
                else {
                    progress.report({ content: new htmlContent_js_1.MarkdownString(defaultAgent.metadata.helpTextPrefix), kind: 'markdownContent' });
                }
                progress.report({ content: new htmlContent_js_1.MarkdownString('\n\n'), kind: 'markdownContent' });
            }
            // Report agent list
            const agentText = (await Promise.all(agents
                .filter(a => !a.isDefault && !a.isCore)
                .filter(a => a.locations.includes(constants_js_1.ChatAgentLocation.Chat))
                .map(async (a) => {
                const description = a.description ? `- ${a.description}` : '';
                const agentMarkdown = instantiationService.invokeFunction(accessor => (0, chatMarkdownDecorationsRenderer_js_1.agentToMarkdown)(a, sessionResource, true, accessor));
                const agentLine = `- ${agentMarkdown} ${description}`;
                const commandText = a.slashCommands.map(c => {
                    const description = c.description ? `- ${c.description}` : '';
                    return `\t* ${(0, chatMarkdownDecorationsRenderer_js_1.agentSlashCommandToMarkdown)(a, c, sessionResource)} ${description}`;
                }).join('\n');
                return (agentLine + '\n' + commandText).trim();
            }))).join('\n');
            progress.report({ content: new htmlContent_js_1.MarkdownString(agentText, { isTrusted: { enabledCommands: [chatExecuteActions_js_1.ChatSubmitAction.ID] } }), kind: 'markdownContent' });
            // Report help text ending
            if (defaultAgent?.metadata.helpTextPostfix) {
                progress.report({ content: new htmlContent_js_1.MarkdownString('\n\n'), kind: 'markdownContent' });
                if ((0, htmlContent_js_1.isMarkdownString)(defaultAgent.metadata.helpTextPostfix)) {
                    progress.report({ content: defaultAgent.metadata.helpTextPostfix, kind: 'markdownContent' });
                }
                else {
                    progress.report({ content: new htmlContent_js_1.MarkdownString(defaultAgent.metadata.helpTextPostfix), kind: 'markdownContent' });
                }
            }
            // Without this, the response will be done before it renders and so it will not stream. This ensures that if the response starts
            // rendering during the next 200ms, then it will be streamed. Once it starts streaming, the whole response streams even after
            // it has received all response data has been received.
            await (0, async_js_1.timeout)(200);
        }));
    }
}
ChatSlashStaticSlashCommandsContribution.ID = 'workbench.contrib.chatSlashStaticSlashCommands';
platform_js_2.Registry.as(editor_js_2.EditorExtensions.EditorFactory).registerEditorSerializer(chatEditorInput_js_1.ChatEditorInput.TypeID, chatEditorInput_js_1.ChatEditorInputSerializer);
(0, contributions_js_1.registerWorkbenchContribution2)(ChatResolverContribution.ID, ChatResolverContribution, contributions_js_1.WorkbenchPhase.BlockStartup);
(0, contributions_js_1.registerWorkbenchContribution2)(ChatSlashStaticSlashCommandsContribution.ID, ChatSlashStaticSlashCommandsContribution, contributions_js_1.WorkbenchPhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(chatParticipant_contribution_js_1.ChatExtensionPointHandler.ID, chatParticipant_contribution_js_1.ChatExtensionPointHandler, contributions_js_1.WorkbenchPhase.BlockStartup);
(0, contributions_js_1.registerWorkbenchContribution2)(languageModelToolsContribution_js_1.LanguageModelToolsExtensionPointHandler.ID, languageModelToolsContribution_js_1.LanguageModelToolsExtensionPointHandler, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(chatPromptFilesContribution_js_1.ChatPromptFilesExtensionPointHandler.ID, chatPromptFilesContribution_js_1.ChatPromptFilesExtensionPointHandler, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(chatParticipant_contribution_js_1.ChatCompatibilityNotifier.ID, chatParticipant_contribution_js_1.ChatCompatibilityNotifier, contributions_js_1.WorkbenchPhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(chatActions_js_1.CopilotTitleBarMenuRendering.ID, chatActions_js_1.CopilotTitleBarMenuRendering, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(chatCodeblockActions_js_1.CodeBlockActionRendering.ID, chatCodeblockActions_js_1.CodeBlockActionRendering, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(chatContinueInAction_js_1.ContinueChatInSessionActionRendering.ID, chatContinueInAction_js_1.ContinueChatInSessionActionRendering, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(chatImplicitContext_js_1.ChatImplicitContextContribution.ID, chatImplicitContext_js_1.ChatImplicitContextContribution, contributions_js_1.WorkbenchPhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(chatInputRelatedFilesContrib_js_1.ChatRelatedFilesContribution.ID, chatInputRelatedFilesContrib_js_1.ChatRelatedFilesContribution, contributions_js_1.WorkbenchPhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(chatViewsWelcomeHandler_js_1.ChatViewsWelcomeHandler.ID, chatViewsWelcomeHandler_js_1.ChatViewsWelcomeHandler, contributions_js_1.WorkbenchPhase.BlockStartup);
(0, contributions_js_1.registerWorkbenchContribution2)(chatGettingStarted_js_1.ChatGettingStartedContribution.ID, chatGettingStarted_js_1.ChatGettingStartedContribution, contributions_js_1.WorkbenchPhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(chatSetupContributions_js_1.ChatSetupContribution.ID, chatSetupContributions_js_1.ChatSetupContribution, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(chatSetupContributions_js_1.ChatTeardownContribution.ID, chatSetupContributions_js_1.ChatTeardownContribution, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(chatStatusEntry_js_1.ChatStatusBarEntry.ID, chatStatusEntry_js_1.ChatStatusBarEntry, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(tools_js_1.BuiltinToolsContribution.ID, tools_js_1.BuiltinToolsContribution, contributions_js_1.WorkbenchPhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(ChatAgentSettingContribution.ID, ChatAgentSettingContribution, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(ChatAgentActionsContribution.ID, ChatAgentActionsContribution, contributions_js_1.WorkbenchPhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(ToolReferenceNamesContribution.ID, ToolReferenceNamesContribution, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(chatAgentRecommendationActions_js_1.ChatAgentRecommendation.ID, chatAgentRecommendationActions_js_1.ChatAgentRecommendation, contributions_js_1.WorkbenchPhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(chatEditingEditorAccessibility_js_1.ChatEditingEditorAccessibility.ID, chatEditingEditorAccessibility_js_1.ChatEditingEditorAccessibility, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(chatEditingEditorOverlay_js_1.ChatEditingEditorOverlay.ID, chatEditingEditorOverlay_js_1.ChatEditingEditorOverlay, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(simpleBrowserEditorOverlay_js_1.SimpleBrowserOverlay.ID, simpleBrowserEditorOverlay_js_1.SimpleBrowserOverlay, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(chatEditingEditorContextKeys_js_1.ChatEditingEditorContextKeys.ID, chatEditingEditorContextKeys_js_1.ChatEditingEditorContextKeys, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(chatTransfer_js_1.ChatTransferContribution.ID, chatTransfer_js_1.ChatTransferContribution, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(chatContext_js_1.ChatContextContributions.ID, chatContext_js_1.ChatContextContributions, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(chatResponseResourceFileSystemProvider_js_1.ChatResponseResourceFileSystemProvider.ID, chatResponseResourceFileSystemProvider_js_1.ChatResponseResourceFileSystemProvider, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(promptUrlHandler_js_1.PromptUrlHandler.ID, promptUrlHandler_js_1.PromptUrlHandler, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, contributions_js_1.registerWorkbenchContribution2)(chatEditingNotebookFileSystemProvider_js_1.ChatEditingNotebookFileSystemProviderContrib.ID, chatEditingNotebookFileSystemProvider_js_1.ChatEditingNotebookFileSystemProviderContrib, contributions_js_1.WorkbenchPhase.BlockStartup);
(0, contributions_js_1.registerWorkbenchContribution2)(toolSetsContribution_js_1.UserToolSetsContributions.ID, toolSetsContribution_js_1.UserToolSetsContributions, contributions_js_1.WorkbenchPhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(promptFileContributions_js_1.PromptLanguageFeaturesProvider.ID, promptFileContributions_js_1.PromptLanguageFeaturesProvider, contributions_js_1.WorkbenchPhase.Eventually);
(0, contributions_js_1.registerWorkbenchContribution2)(chatWindowNotifier_js_1.ChatWindowNotifier.ID, chatWindowNotifier_js_1.ChatWindowNotifier, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, chatActions_js_1.registerChatActions)();
(0, chatAccessibilityActions_js_1.registerChatAccessibilityActions)();
(0, chatCopyActions_js_1.registerChatCopyActions)();
(0, chatCodeblockActions_js_1.registerChatCodeBlockActions)();
(0, chatCodeblockActions_js_1.registerChatCodeCompareBlockActions)();
(0, chatFileTreeActions_js_1.registerChatFileTreeActions)();
(0, chatPromptNavigationActions_js_1.registerChatPromptNavigationActions)();
(0, chatTitleActions_js_1.registerChatTitleActions)();
(0, chatExecuteActions_js_1.registerChatExecuteActions)();
(0, chatQuickInputActions_js_1.registerQuickChatActions)();
(0, chatImportExport_js_1.registerChatExportActions)();
(0, chatMoveActions_js_1.registerMoveActions)();
(0, chatNewActions_js_1.registerNewChatActions)();
(0, chatContextActions_js_1.registerChatContextActions)();
(0, chatDeveloperActions_js_1.registerChatDeveloperActions)();
(0, chatEditingEditorActions_js_1.registerChatEditorActions)();
(0, chatElicitationActions_js_1.registerChatElicitationActions)();
(0, chatToolActions_js_1.registerChatToolActions)();
(0, chatLanguageModelActions_js_1.registerLanguageModelActions)();
(0, actions_js_1.registerAction2)(toolSetsContribution_js_1.ConfigureToolSets);
(0, editorFeatures_js_1.registerEditorFeature)(chatPasteProviders_js_1.ChatPasteProvidersFeature);
(0, extensions_js_1.registerSingleton)(chatTransferService_js_1.IChatTransferService, chatTransferService_js_1.ChatTransferService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatService_js_1.IChatService, chatServiceImpl_js_1.ChatService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chat_js_1.IChatWidgetService, chatWidgetService_js_1.ChatWidgetService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chat_js_1.IQuickChatService, chatQuick_js_1.QuickChatService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chat_js_1.IChatAccessibilityService, chatAccessibilityService_js_1.ChatAccessibilityService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatWidgetHistoryService_js_1.IChatWidgetHistoryService, chatWidgetHistoryService_js_1.ChatWidgetHistoryService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(languageModels_js_1.ILanguageModelsService, languageModels_js_1.LanguageModelsService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(languageModelStats_js_1.ILanguageModelStatsService, languageModelStats_js_1.LanguageModelStatsService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatSlashCommands_js_1.IChatSlashCommandService, chatSlashCommands_js_1.ChatSlashCommandService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatAgents_js_1.IChatAgentService, chatAgents_js_1.ChatAgentService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatAgents_js_1.IChatAgentNameService, chatAgents_js_1.ChatAgentNameService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatVariables_js_1.IChatVariablesService, chatVariables_js_2.ChatVariablesService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(languageModelToolsService_js_1.ILanguageModelToolsService, languageModelToolsService_js_2.LanguageModelToolsService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(languageModelToolsConfirmationService_js_1.ILanguageModelToolsConfirmationService, languageModelToolsConfirmationService_js_2.LanguageModelToolsConfirmationService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(voiceChatService_js_1.IVoiceChatService, voiceChatService_js_1.VoiceChatService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chat_js_1.IChatCodeBlockContextProviderService, codeBlockContextProviderService_js_1.ChatCodeBlockContextProviderService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatCodeMapperService_js_1.ICodeMapperService, chatCodeMapperService_js_1.CodeMapperService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatEditingService_js_1.IChatEditingService, chatEditingServiceImpl_js_1.ChatEditingService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatMarkdownAnchorService_js_1.IChatMarkdownAnchorService, chatMarkdownAnchorService_js_1.ChatMarkdownAnchorService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(ignoredFiles_js_1.ILanguageModelIgnoredFilesService, ignoredFiles_js_1.LanguageModelIgnoredFilesService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(promptsService_js_1.IPromptsService, promptsServiceImpl_js_1.PromptsService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatContextPickService_js_1.IChatContextPickService, chatContextPickService_js_1.ChatContextPickService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatModes_js_1.IChatModeService, chatModes_js_1.ChatModeService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatAttachmentResolveService_js_1.IChatAttachmentResolveService, chatAttachmentResolveService_js_1.ChatAttachmentResolveService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatTodoListService_js_1.IChatTodoListService, chatTodoListService_js_1.ChatTodoListService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatOutputItemRenderer_js_1.IChatOutputRendererService, chatOutputItemRenderer_js_1.ChatOutputRendererService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(chatLayoutService_js_1.IChatLayoutService, chatLayoutService_js_2.ChatLayoutService, extensions_js_1.InstantiationType.Delayed);
chatWidget_js_1.ChatWidget.CONTRIBS.push(chatDynamicVariables_js_1.ChatDynamicVariableModel);
