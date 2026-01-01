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
exports.CONTEXT_HAS_WEB_SERVER = exports.CONTEXT_HAS_REMOTE_SERVER = exports.CONTEXT_HAS_LOCAL_SERVER = exports.VIEW_CONTAINER = void 0;
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const event_js_1 = require("../../../../base/common/event.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const labels_js_1 = require("../../../../base/common/labels.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../base/common/network.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const policy_js_1 = require("../../../../base/common/policy.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const clipboard_js_1 = require("../../../../editor/contrib/clipboard/browser/clipboard.js");
const nls_js_1 = require("../../../../nls.js");
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const clipboardService_js_1 = require("../../../../platform/clipboard/common/clipboardService.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const configurationRegistry_js_1 = require("../../../../platform/configuration/common/configurationRegistry.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const extensionGalleryManifest_js_1 = require("../../../../platform/extensionManagement/common/extensionGalleryManifest.js");
const extensionManagement_js_1 = require("../../../../platform/extensionManagement/common/extensionManagement.js");
const extensionManagementUtil_js_1 = require("../../../../platform/extensionManagement/common/extensionManagementUtil.js");
const extensionStorage_js_1 = require("../../../../platform/extensionManagement/common/extensionStorage.js");
const extensionRecommendations_js_1 = require("../../../../platform/extensionRecommendations/common/extensionRecommendations.js");
const extensions_js_1 = require("../../../../platform/extensions/common/extensions.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
const extensions_js_2 = require("../../../../platform/instantiation/common/extensions.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const jsonContributionRegistry = __importStar(require("../../../../platform/jsonschemas/common/jsonContributionRegistry.js"));
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const product_js_1 = __importDefault(require("../../../../platform/product/common/product.js"));
const progress_js_1 = require("../../../../platform/progress/common/progress.js");
const quickAccess_js_1 = require("../../../../platform/quickinput/common/quickAccess.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const platform_js_2 = require("../../../../platform/registry/common/platform.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const uriIdentity_js_1 = require("../../../../platform/uriIdentity/common/uriIdentity.js");
const editor_js_1 = require("../../../browser/editor.js");
const configuration_js_1 = require("../../../common/configuration.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
const contributions_js_1 = require("../../../common/contributions.js");
const editor_js_2 = require("../../../common/editor.js");
const views_js_1 = require("../../../common/views.js");
const defaultAccount_js_1 = require("../../../services/accounts/common/defaultAccount.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const extensionManagement_js_2 = require("../../../services/extensionManagement/common/extensionManagement.js");
const extensionRecommendations_js_2 = require("../../../services/extensionRecommendations/common/extensionRecommendations.js");
const workspaceExtensionsConfig_js_1 = require("../../../services/extensionRecommendations/common/workspaceExtensionsConfig.js");
const host_js_1 = require("../../../services/host/browser/host.js");
const lifecycle_js_2 = require("../../../services/lifecycle/common/lifecycle.js");
const preferences_js_1 = require("../../../services/preferences/common/preferences.js");
const userDataSync_js_1 = require("../../../services/userDataSync/common/userDataSync.js");
const viewsService_js_1 = require("../../../services/views/common/viewsService.js");
const workspaceTrust_js_1 = require("../../../services/workspaces/common/workspaceTrust.js");
const preferences_js_2 = require("../../preferences/common/preferences.js");
const extensionQuery_js_1 = require("../common/extensionQuery.js");
const extensions_js_3 = require("../common/extensions.js");
const extensionsFileTemplate_js_1 = require("../common/extensionsFileTemplate.js");
const extensionsInput_js_1 = require("../common/extensionsInput.js");
const extensionsUtils_js_1 = require("../common/extensionsUtils.js");
const searchExtensionsTool_js_1 = require("../common/searchExtensionsTool.js");
const abstractRuntimeExtensionsEditor_js_1 = require("./abstractRuntimeExtensionsEditor.js");
const extensionEditor_js_1 = require("./extensionEditor.js");
const extensionEnablementWorkspaceTrustTransitionParticipant_js_1 = require("./extensionEnablementWorkspaceTrustTransitionParticipant.js");
const extensionRecommendationNotificationService_js_1 = require("./extensionRecommendationNotificationService.js");
const extensionRecommendationsService_js_1 = require("./extensionRecommendationsService.js");
const extensionsActions_js_1 = require("./extensionsActions.js");
const extensionsActivationProgress_js_1 = require("./extensionsActivationProgress.js");
const extensionsCompletionItemsProvider_js_1 = require("./extensionsCompletionItemsProvider.js");
const extensionsDependencyChecker_js_1 = require("./extensionsDependencyChecker.js");
const extensionsIcons_js_1 = require("./extensionsIcons.js");
const extensionsQuickAccess_js_1 = require("./extensionsQuickAccess.js");
const extensionsViewlet_js_1 = require("./extensionsViewlet.js");
const extensionsWorkbenchService_js_1 = require("./extensionsWorkbenchService.js");
require("./media/extensionManagement.css");
const unsupportedExtensionsMigrationContribution_js_1 = require("./unsupportedExtensionsMigrationContribution.js");
// Singletons
(0, extensions_js_2.registerSingleton)(extensions_js_3.IExtensionsWorkbenchService, extensionsWorkbenchService_js_1.ExtensionsWorkbenchService, extensions_js_2.InstantiationType.Eager /* Auto updates extensions */);
(0, extensions_js_2.registerSingleton)(extensionRecommendations_js_1.IExtensionRecommendationNotificationService, extensionRecommendationNotificationService_js_1.ExtensionRecommendationNotificationService, extensions_js_2.InstantiationType.Delayed);
(0, extensions_js_2.registerSingleton)(extensionRecommendations_js_2.IExtensionRecommendationsService, extensionRecommendationsService_js_1.ExtensionRecommendationsService, extensions_js_2.InstantiationType.Eager /* Prompts recommendations in the background */);
// Quick Access
platform_js_2.Registry.as(quickAccess_js_1.Extensions.Quickaccess).registerQuickAccessProvider({
    ctor: extensionsQuickAccess_js_1.ManageExtensionsQuickAccessProvider,
    prefix: extensionsQuickAccess_js_1.ManageExtensionsQuickAccessProvider.PREFIX,
    placeholder: (0, nls_js_1.localize)('manageExtensionsQuickAccessPlaceholder', "Press Enter to manage extensions."),
    helpEntries: [{ description: (0, nls_js_1.localize)('manageExtensionsHelp', "Manage Extensions") }]
});
// Editor
platform_js_2.Registry.as(editor_js_2.EditorExtensions.EditorPane).registerEditorPane(editor_js_1.EditorPaneDescriptor.create(extensionEditor_js_1.ExtensionEditor, extensionEditor_js_1.ExtensionEditor.ID, (0, nls_js_1.localize)('extension', "Extension")), [
    new descriptors_js_1.SyncDescriptor(extensionsInput_js_1.ExtensionsInput)
]);
exports.VIEW_CONTAINER = platform_js_2.Registry.as(views_js_1.Extensions.ViewContainersRegistry).registerViewContainer({
    id: extensions_js_3.VIEWLET_ID,
    title: (0, nls_js_1.localize2)('extensions', "Extensions"),
    openCommandActionDescriptor: {
        id: extensions_js_3.VIEWLET_ID,
        mnemonicTitle: (0, nls_js_1.localize)({ key: 'miViewExtensions', comment: ['&& denotes a mnemonic'] }, "E&&xtensions"),
        keybindings: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyX },
        order: 4,
    },
    ctorDescriptor: new descriptors_js_1.SyncDescriptor(extensionsViewlet_js_1.ExtensionsViewPaneContainer),
    icon: extensionsIcons_js_1.extensionsViewIcon,
    order: 4,
    rejectAddedViews: true,
    alwaysUseContainerInfo: true,
}, views_js_1.ViewContainerLocation.Sidebar);
platform_js_2.Registry.as(configurationRegistry_js_1.Extensions.Configuration)
    .registerConfiguration({
    id: 'extensions',
    order: 30,
    title: (0, nls_js_1.localize)('extensionsConfigurationTitle', "Extensions"),
    type: 'object',
    properties: {
        'extensions.autoUpdate': {
            enum: [true, 'onlyEnabledExtensions', false,],
            enumItemLabels: [
                (0, nls_js_1.localize)('all', "All Extensions"),
                (0, nls_js_1.localize)('enabled', "Only Enabled Extensions"),
                (0, nls_js_1.localize)('none', "None"),
            ],
            enumDescriptions: [
                (0, nls_js_1.localize)('extensions.autoUpdate.true', 'Download and install updates automatically for all extensions.'),
                (0, nls_js_1.localize)('extensions.autoUpdate.enabled', 'Download and install updates automatically only for enabled extensions.'),
                (0, nls_js_1.localize)('extensions.autoUpdate.false', 'Extensions are not automatically updated.'),
            ],
            description: (0, nls_js_1.localize)('extensions.autoUpdate', "Controls the automatic update behavior of extensions. The updates are fetched from a Microsoft online service."),
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            tags: ['usesOnlineServices']
        },
        'extensions.autoCheckUpdates': {
            type: 'boolean',
            description: (0, nls_js_1.localize)('extensionsCheckUpdates', "When enabled, automatically checks extensions for updates. If an extension has an update, it is marked as outdated in the Extensions view. The updates are fetched from a Microsoft online service."),
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            tags: ['usesOnlineServices']
        },
        'extensions.ignoreRecommendations': {
            type: 'boolean',
            description: (0, nls_js_1.localize)('extensionsIgnoreRecommendations', "When enabled, the notifications for extension recommendations will not be shown."),
            default: false
        },
        'extensions.showRecommendationsOnlyOnDemand': {
            type: 'boolean',
            deprecationMessage: (0, nls_js_1.localize)('extensionsShowRecommendationsOnlyOnDemand_Deprecated', "This setting is deprecated. Use extensions.ignoreRecommendations setting to control recommendation notifications. Use Extensions view's visibility actions to hide Recommended view by default."),
            default: false,
            tags: ['usesOnlineServices']
        },
        'extensions.closeExtensionDetailsOnViewChange': {
            type: 'boolean',
            description: (0, nls_js_1.localize)('extensionsCloseExtensionDetailsOnViewChange', "When enabled, editors with extension details will be automatically closed upon navigating away from the Extensions View."),
            default: false
        },
        'extensions.confirmedUriHandlerExtensionIds': {
            type: 'array',
            items: {
                type: 'string'
            },
            description: (0, nls_js_1.localize)('handleUriConfirmedExtensions', "When an extension is listed here, a confirmation prompt will not be shown when that extension handles a URI."),
            default: [],
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION
        },
        'extensions.webWorker': {
            type: ['boolean', 'string'],
            enum: [true, false, 'auto'],
            enumDescriptions: [
                (0, nls_js_1.localize)('extensionsWebWorker.true', "The Web Worker Extension Host will always be launched."),
                (0, nls_js_1.localize)('extensionsWebWorker.false', "The Web Worker Extension Host will never be launched."),
                (0, nls_js_1.localize)('extensionsWebWorker.auto', "The Web Worker Extension Host will be launched when a web extension needs it."),
            ],
            description: (0, nls_js_1.localize)('extensionsWebWorker', "Enable web worker extension host."),
            default: 'auto'
        },
        'extensions.supportVirtualWorkspaces': {
            type: 'object',
            markdownDescription: (0, nls_js_1.localize)('extensions.supportVirtualWorkspaces', "Override the virtual workspaces support of an extension."),
            patternProperties: {
                '([a-z0-9A-Z][a-z0-9-A-Z]*)\\.([a-z0-9A-Z][a-z0-9-A-Z]*)$': {
                    type: 'boolean',
                    default: false
                }
            },
            additionalProperties: false,
            default: {},
            defaultSnippets: [{
                    'body': {
                        'pub.name': false
                    }
                }]
        },
        'extensions.experimental.affinity': {
            type: 'object',
            markdownDescription: (0, nls_js_1.localize)('extensions.affinity', "Configure an extension to execute in a different extension host process."),
            patternProperties: {
                '([a-z0-9A-Z][a-z0-9-A-Z]*)\\.([a-z0-9A-Z][a-z0-9-A-Z]*)$': {
                    type: 'integer',
                    default: 1
                }
            },
            additionalProperties: false,
            default: {},
            defaultSnippets: [{
                    'body': {
                        'pub.name': 1
                    }
                }]
        },
        [workspaceTrust_js_1.WORKSPACE_TRUST_EXTENSION_SUPPORT]: {
            type: 'object',
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            markdownDescription: (0, nls_js_1.localize)('extensions.supportUntrustedWorkspaces', "Override the untrusted workspace support of an extension. Extensions using `true` will always be enabled. Extensions using `limited` will always be enabled, and the extension will hide functionality that requires trust. Extensions using `false` will only be enabled only when the workspace is trusted."),
            patternProperties: {
                '([a-z0-9A-Z][a-z0-9-A-Z]*)\\.([a-z0-9A-Z][a-z0-9-A-Z]*)$': {
                    type: 'object',
                    properties: {
                        'supported': {
                            type: ['boolean', 'string'],
                            enum: [true, false, 'limited'],
                            enumDescriptions: [
                                (0, nls_js_1.localize)('extensions.supportUntrustedWorkspaces.true', "Extension will always be enabled."),
                                (0, nls_js_1.localize)('extensions.supportUntrustedWorkspaces.false', "Extension will only be enabled only when the workspace is trusted."),
                                (0, nls_js_1.localize)('extensions.supportUntrustedWorkspaces.limited', "Extension will always be enabled, and the extension will hide functionality requiring trust."),
                            ],
                            description: (0, nls_js_1.localize)('extensions.supportUntrustedWorkspaces.supported', "Defines the untrusted workspace support setting for the extension."),
                        },
                        'version': {
                            type: 'string',
                            description: (0, nls_js_1.localize)('extensions.supportUntrustedWorkspaces.version', "Defines the version of the extension for which the override should be applied. If not specified, the override will be applied independent of the extension version."),
                        }
                    }
                }
            }
        },
        'extensions.experimental.deferredStartupFinishedActivation': {
            type: 'boolean',
            description: (0, nls_js_1.localize)('extensionsDeferredStartupFinishedActivation', "When enabled, extensions which declare the `onStartupFinished` activation event will be activated after a timeout."),
            default: false
        },
        'extensions.experimental.issueQuickAccess': {
            type: 'boolean',
            description: (0, nls_js_1.localize)('extensionsInQuickAccess', "When enabled, extensions can be searched for via Quick Access and report issues from there."),
            default: true
        },
        [extensionManagement_js_1.VerifyExtensionSignatureConfigKey]: {
            type: 'boolean',
            description: (0, nls_js_1.localize)('extensions.verifySignature', "When enabled, extensions are verified to be signed before getting installed."),
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            included: platform_js_1.isNative
        },
        [extensions_js_3.AutoRestartConfigurationKey]: {
            type: 'boolean',
            description: (0, nls_js_1.localize)('autoRestart', "If activated, extensions will automatically restart following an update if the window is not in focus. There can be a data loss if you have open Notebooks or Custom Editors."),
            default: false,
            included: product_js_1.default.quality !== 'stable'
        },
        [extensionGalleryManifest_js_1.ExtensionGalleryServiceUrlConfigKey]: {
            type: 'string',
            description: (0, nls_js_1.localize)('extensions.gallery.serviceUrl', "Configure the Marketplace service URL to connect to"),
            default: '',
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            tags: ['usesOnlineServices'],
            included: false,
            policy: {
                name: 'ExtensionGalleryServiceUrl',
                category: policy_js_1.PolicyCategory.Extensions,
                minimumVersion: '1.99',
                localization: {
                    description: {
                        key: 'extensions.gallery.serviceUrl',
                        value: (0, nls_js_1.localize)('extensions.gallery.serviceUrl', "Configure the Marketplace service URL to connect to"),
                    }
                }
            },
        },
        'extensions.supportNodeGlobalNavigator': {
            type: 'boolean',
            description: (0, nls_js_1.localize)('extensionsSupportNodeGlobalNavigator', "When enabled, Node.js navigator object is exposed on the global scope."),
            default: false,
        },
        [extensionManagement_js_1.ExtensionRequestsTimeoutConfigKey]: {
            type: 'number',
            description: (0, nls_js_1.localize)('extensionsRequestTimeout', "Controls the timeout in milliseconds for HTTP requests made when fetching extensions from the Marketplace"),
            default: 60000,
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            tags: ['advanced', 'usesOnlineServices']
        },
    }
});
const jsonRegistry = platform_js_2.Registry.as(jsonContributionRegistry.Extensions.JSONContribution);
jsonRegistry.registerSchema(extensionsFileTemplate_js_1.ExtensionsConfigurationSchemaId, extensionsFileTemplate_js_1.ExtensionsConfigurationSchema);
// Register Commands
commands_js_1.CommandsRegistry.registerCommand('_extensions.manage', (accessor, extensionId, tab, preserveFocus, feature) => {
    const extensionService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
    const extension = extensionService.local.find(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id: extensionId }));
    if (extension) {
        extensionService.open(extension, { tab, preserveFocus, feature });
    }
    else {
        throw new Error((0, nls_js_1.localize)('notFound', "Extension '{0}' not found.", extensionId));
    }
});
commands_js_1.CommandsRegistry.registerCommand('extension.open', async (accessor, extensionId, tab, preserveFocus, feature, sideByside) => {
    const extensionService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
    const commandService = accessor.get(commands_js_1.ICommandService);
    const [extension] = await extensionService.getExtensions([{ id: extensionId }], cancellation_js_1.CancellationToken.None);
    if (extension) {
        return extensionService.open(extension, { tab, preserveFocus, feature, sideByside });
    }
    return commandService.executeCommand('_extensions.manage', extensionId, tab, preserveFocus, feature);
});
commands_js_1.CommandsRegistry.registerCommand({
    id: 'workbench.extensions.installExtension',
    metadata: {
        description: (0, nls_js_1.localize)('workbench.extensions.installExtension.description', "Install the given extension"),
        args: [
            {
                name: 'extensionIdOrVSIXUri',
                description: (0, nls_js_1.localize)('workbench.extensions.installExtension.arg.decription', "Extension id or VSIX resource uri"),
                constraint: (value) => typeof value === 'string' || value instanceof uri_js_1.URI,
            },
            {
                name: 'options',
                description: '(optional) Options for installing the extension. Object with the following properties: ' +
                    '`installOnlyNewlyAddedFromExtensionPackVSIX`: When enabled, VS Code installs only newly added extensions from the extension pack VSIX. This option is considered only when installing VSIX. ',
                isOptional: true,
                schema: {
                    'type': 'object',
                    'properties': {
                        'installOnlyNewlyAddedFromExtensionPackVSIX': {
                            'type': 'boolean',
                            'description': (0, nls_js_1.localize)('workbench.extensions.installExtension.option.installOnlyNewlyAddedFromExtensionPackVSIX', "When enabled, VS Code installs only newly added extensions from the extension pack VSIX. This option is considered only while installing a VSIX."),
                            default: false
                        },
                        'installPreReleaseVersion': {
                            'type': 'boolean',
                            'description': (0, nls_js_1.localize)('workbench.extensions.installExtension.option.installPreReleaseVersion', "When enabled, VS Code installs the pre-release version of the extension if available."),
                            default: false
                        },
                        'donotSync': {
                            'type': 'boolean',
                            'description': (0, nls_js_1.localize)('workbench.extensions.installExtension.option.donotSync', "When enabled, VS Code do not sync this extension when Settings Sync is on."),
                            default: false
                        },
                        'justification': {
                            'type': ['string', 'object'],
                            'description': (0, nls_js_1.localize)('workbench.extensions.installExtension.option.justification', "Justification for installing the extension. This is a string or an object that can be used to pass any information to the installation handlers. i.e. `{reason: 'This extension wants to open a URI', action: 'Open URI'}` will show a message box with the reason and action upon install."),
                        },
                        'enable': {
                            'type': 'boolean',
                            'description': (0, nls_js_1.localize)('workbench.extensions.installExtension.option.enable', "When enabled, the extension will be enabled if it is installed but disabled. If the extension is already enabled, this has no effect."),
                            default: false
                        },
                        'context': {
                            'type': 'object',
                            'description': (0, nls_js_1.localize)('workbench.extensions.installExtension.option.context', "Context for the installation. This is a JSON object that can be used to pass any information to the installation handlers. i.e. `{skipWalkthrough: true}` will skip opening the walkthrough upon install."),
                        }
                    }
                }
            }
        ]
    },
    handler: async (accessor, arg, options) => {
        const extensionsWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
        const extensionManagementService = accessor.get(extensionManagement_js_2.IWorkbenchExtensionManagementService);
        const extensionGalleryService = accessor.get(extensionManagement_js_1.IExtensionGalleryService);
        try {
            if (typeof arg === 'string') {
                const [id, version] = (0, extensionManagementUtil_js_1.getIdAndVersion)(arg);
                const extension = extensionsWorkbenchService.local.find(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id, uuid: version }));
                if (extension?.enablementState === extensionManagement_js_2.EnablementState.DisabledByExtensionKind) {
                    const [gallery] = await extensionGalleryService.getExtensions([{ id, preRelease: options?.installPreReleaseVersion }], cancellation_js_1.CancellationToken.None);
                    if (!gallery) {
                        throw new Error((0, nls_js_1.localize)('notFound', "Extension '{0}' not found.", arg));
                    }
                    await extensionManagementService.installFromGallery(gallery, {
                        isMachineScoped: options?.donotSync ? true : undefined, /* do not allow syncing extensions automatically while installing through the command */
                        installPreReleaseVersion: options?.installPreReleaseVersion,
                        installGivenVersion: !!version,
                        context: { ...options?.context, [extensionManagement_js_1.EXTENSION_INSTALL_SOURCE_CONTEXT]: extensionManagement_js_1.ExtensionInstallSource.COMMAND },
                    });
                }
                else {
                    await extensionsWorkbenchService.install(id, {
                        version,
                        installPreReleaseVersion: options?.installPreReleaseVersion,
                        context: { ...options?.context, [extensionManagement_js_1.EXTENSION_INSTALL_SOURCE_CONTEXT]: extensionManagement_js_1.ExtensionInstallSource.COMMAND },
                        justification: options?.justification,
                        enable: options?.enable,
                        isMachineScoped: options?.donotSync ? true : undefined, /* do not allow syncing extensions automatically while installing through the command */
                    }, progress_js_1.ProgressLocation.Notification);
                }
            }
            else {
                const vsix = uri_js_1.URI.revive(arg);
                await extensionsWorkbenchService.install(vsix, { installGivenVersion: true });
            }
        }
        catch (e) {
            (0, errors_js_1.onUnexpectedError)(e);
            throw e;
        }
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: 'workbench.extensions.uninstallExtension',
    metadata: {
        description: (0, nls_js_1.localize)('workbench.extensions.uninstallExtension.description', "Uninstall the given extension"),
        args: [
            {
                name: (0, nls_js_1.localize)('workbench.extensions.uninstallExtension.arg.name', "Id of the extension to uninstall"),
                schema: {
                    'type': 'string'
                }
            }
        ]
    },
    handler: async (accessor, id) => {
        if (!id) {
            throw new Error((0, nls_js_1.localize)('id required', "Extension id required."));
        }
        const extensionManagementService = accessor.get(extensionManagement_js_1.IExtensionManagementService);
        const installed = await extensionManagementService.getInstalled();
        const [extensionToUninstall] = installed.filter(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id }));
        if (!extensionToUninstall) {
            throw new Error((0, nls_js_1.localize)('notInstalled', "Extension '{0}' is not installed. Make sure you use the full extension ID, including the publisher, e.g.: ms-dotnettools.csharp.", id));
        }
        if (extensionToUninstall.isBuiltin) {
            throw new Error((0, nls_js_1.localize)('builtin', "Extension '{0}' is a Built-in extension and cannot be uninstalled", id));
        }
        try {
            await extensionManagementService.uninstall(extensionToUninstall);
        }
        catch (e) {
            (0, errors_js_1.onUnexpectedError)(e);
            throw e;
        }
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: 'workbench.extensions.search',
    metadata: {
        description: (0, nls_js_1.localize)('workbench.extensions.search.description', "Search for a specific extension"),
        args: [
            {
                name: (0, nls_js_1.localize)('workbench.extensions.search.arg.name', "Query to use in search"),
                schema: { 'type': 'string' }
            }
        ]
    },
    handler: async (accessor, query = '') => {
        return accessor.get(extensions_js_3.IExtensionsWorkbenchService).openSearch(query);
    }
});
function overrideActionForActiveExtensionEditorWebview(command, f) {
    command?.addImplementation(105, 'extensions-editor', (accessor) => {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const editor = editorService.activeEditorPane;
        if (editor instanceof extensionEditor_js_1.ExtensionEditor) {
            if (editor.activeWebview?.isFocused) {
                f(editor.activeWebview);
                return true;
            }
        }
        return false;
    });
}
overrideActionForActiveExtensionEditorWebview(clipboard_js_1.CopyAction, webview => webview.copy());
overrideActionForActiveExtensionEditorWebview(clipboard_js_1.CutAction, webview => webview.cut());
overrideActionForActiveExtensionEditorWebview(clipboard_js_1.PasteAction, webview => webview.paste());
// Contexts
exports.CONTEXT_HAS_LOCAL_SERVER = new contextkey_js_1.RawContextKey('hasLocalServer', false);
exports.CONTEXT_HAS_REMOTE_SERVER = new contextkey_js_1.RawContextKey('hasRemoteServer', false);
exports.CONTEXT_HAS_WEB_SERVER = new contextkey_js_1.RawContextKey('hasWebServer', false);
const CONTEXT_GALLERY_SORT_CAPABILITIES = new contextkey_js_1.RawContextKey('gallerySortCapabilities', '');
const CONTEXT_GALLERY_FILTER_CAPABILITIES = new contextkey_js_1.RawContextKey('galleryFilterCapabilities', '');
const CONTEXT_GALLERY_ALL_PUBLIC_REPOSITORY_SIGNED = new contextkey_js_1.RawContextKey('galleryAllPublicRepositorySigned', false);
const CONTEXT_GALLERY_ALL_PRIVATE_REPOSITORY_SIGNED = new contextkey_js_1.RawContextKey('galleryAllPrivateRepositorySigned', false);
const CONTEXT_GALLERY_HAS_EXTENSION_LINK = new contextkey_js_1.RawContextKey('galleryHasExtensionLink', false);
async function runAction(action) {
    try {
        await action.run();
    }
    finally {
        if ((0, lifecycle_js_1.isDisposable)(action)) {
            action.dispose();
        }
    }
}
class ExtensionsContributions extends lifecycle_js_1.Disposable {
    constructor(extensionManagementService, extensionManagementServerService, extensionGalleryManifestService, contextKeyService, viewsService, extensionsWorkbenchService, extensionEnablementService, instantiationService, dialogService, commandService, productService) {
        super();
        this.extensionManagementService = extensionManagementService;
        this.extensionManagementServerService = extensionManagementServerService;
        this.extensionGalleryManifestService = extensionGalleryManifestService;
        this.contextKeyService = contextKeyService;
        this.viewsService = viewsService;
        this.extensionsWorkbenchService = extensionsWorkbenchService;
        this.extensionEnablementService = extensionEnablementService;
        this.instantiationService = instantiationService;
        this.dialogService = dialogService;
        this.commandService = commandService;
        this.productService = productService;
        const hasLocalServerContext = exports.CONTEXT_HAS_LOCAL_SERVER.bindTo(contextKeyService);
        if (this.extensionManagementServerService.localExtensionManagementServer) {
            hasLocalServerContext.set(true);
        }
        const hasRemoteServerContext = exports.CONTEXT_HAS_REMOTE_SERVER.bindTo(contextKeyService);
        if (this.extensionManagementServerService.remoteExtensionManagementServer) {
            hasRemoteServerContext.set(true);
        }
        const hasWebServerContext = exports.CONTEXT_HAS_WEB_SERVER.bindTo(contextKeyService);
        if (this.extensionManagementServerService.webExtensionManagementServer) {
            hasWebServerContext.set(true);
        }
        this.updateExtensionGalleryStatusContexts();
        this._register(extensionGalleryManifestService.onDidChangeExtensionGalleryManifestStatus(() => this.updateExtensionGalleryStatusContexts()));
        extensionGalleryManifestService.getExtensionGalleryManifest()
            .then(extensionGalleryManifest => {
            this.updateGalleryCapabilitiesContexts(extensionGalleryManifest);
            this._register(extensionGalleryManifestService.onDidChangeExtensionGalleryManifest(extensionGalleryManifest => this.updateGalleryCapabilitiesContexts(extensionGalleryManifest)));
        });
        this.registerGlobalActions();
        this.registerContextMenuActions();
        this.registerQuickAccessProvider();
    }
    async updateExtensionGalleryStatusContexts() {
        extensions_js_3.CONTEXT_HAS_GALLERY.bindTo(this.contextKeyService).set(this.extensionGalleryManifestService.extensionGalleryManifestStatus === extensionGalleryManifest_js_1.ExtensionGalleryManifestStatus.Available);
        extensions_js_3.CONTEXT_EXTENSIONS_GALLERY_STATUS.bindTo(this.contextKeyService).set(this.extensionGalleryManifestService.extensionGalleryManifestStatus);
    }
    async updateGalleryCapabilitiesContexts(extensionGalleryManifest) {
        CONTEXT_GALLERY_SORT_CAPABILITIES.bindTo(this.contextKeyService).set(`_${extensionGalleryManifest?.capabilities.extensionQuery.sorting?.map(s => s.name)?.join('_')}_UpdateDate_`);
        CONTEXT_GALLERY_FILTER_CAPABILITIES.bindTo(this.contextKeyService).set(`_${extensionGalleryManifest?.capabilities.extensionQuery.filtering?.map(s => s.name)?.join('_')}_`);
        CONTEXT_GALLERY_ALL_PUBLIC_REPOSITORY_SIGNED.bindTo(this.contextKeyService).set(!!extensionGalleryManifest?.capabilities?.signing?.allPublicRepositorySigned);
        CONTEXT_GALLERY_ALL_PRIVATE_REPOSITORY_SIGNED.bindTo(this.contextKeyService).set(!!extensionGalleryManifest?.capabilities?.signing?.allPrivateRepositorySigned);
        CONTEXT_GALLERY_HAS_EXTENSION_LINK.bindTo(this.contextKeyService).set(!!(extensionGalleryManifest && (0, extensionGalleryManifest_js_1.getExtensionGalleryManifestResourceUri)(extensionGalleryManifest, extensionGalleryManifest_js_1.ExtensionGalleryResourceType.ExtensionDetailsViewUri)));
    }
    registerQuickAccessProvider() {
        if (this.extensionManagementServerService.localExtensionManagementServer
            || this.extensionManagementServerService.remoteExtensionManagementServer
            || this.extensionManagementServerService.webExtensionManagementServer) {
            platform_js_2.Registry.as(quickAccess_js_1.Extensions.Quickaccess).registerQuickAccessProvider({
                ctor: extensionsQuickAccess_js_1.InstallExtensionQuickAccessProvider,
                prefix: extensionsQuickAccess_js_1.InstallExtensionQuickAccessProvider.PREFIX,
                placeholder: (0, nls_js_1.localize)('installExtensionQuickAccessPlaceholder', "Type the name of an extension to install or search."),
                helpEntries: [{ description: (0, nls_js_1.localize)('installExtensionQuickAccessHelp', "Install or Search Extensions") }]
            });
        }
    }
    // Global actions
    registerGlobalActions() {
        this._register(actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarPreferencesMenu, {
            command: {
                id: extensions_js_3.VIEWLET_ID,
                title: (0, nls_js_1.localize)({ key: 'miPreferencesExtensions', comment: ['&& denotes a mnemonic'] }, "&&Extensions")
            },
            group: '2_configuration',
            order: 3
        }));
        this._register(actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.GlobalActivity, {
            command: {
                id: extensions_js_3.VIEWLET_ID,
                title: (0, nls_js_1.localize)('showExtensions', "Extensions")
            },
            group: '2_configuration',
            order: 3
        }));
        this.registerExtensionAction({
            id: 'workbench.extensions.action.focusExtensionsView',
            title: (0, nls_js_1.localize2)('focusExtensions', 'Focus on Extensions View'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            f1: true,
            run: async (accessor) => {
                await accessor.get(extensions_js_3.IExtensionsWorkbenchService).openSearch('');
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.installExtensions',
            title: (0, nls_js_1.localize2)('installExtensions', 'Install Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: contextkey_js_1.ContextKeyExpr.and(extensions_js_3.CONTEXT_HAS_GALLERY, contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER))
            },
            run: async (accessor) => {
                accessor.get(viewsService_js_1.IViewsService).openViewContainer(extensions_js_3.VIEWLET_ID, true);
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.showRecommendedKeymapExtensions',
            title: (0, nls_js_1.localize2)('showRecommendedKeymapExtensionsShort', 'Keymaps'),
            category: extensionManagement_js_1.PreferencesLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: extensions_js_3.CONTEXT_HAS_GALLERY
                }, {
                    id: actions_js_1.MenuId.EditorTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(preferences_js_2.CONTEXT_KEYBINDINGS_EDITOR, extensions_js_3.CONTEXT_HAS_GALLERY),
                    group: '2_keyboard_discover_actions'
                }],
            menuTitles: {
                [actions_js_1.MenuId.EditorTitle.id]: (0, nls_js_1.localize)('importKeyboardShortcutsFroms', "Migrate Keyboard Shortcuts from...")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@recommended:keymaps ')
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.showLanguageExtensions',
            title: (0, nls_js_1.localize2)('showLanguageExtensionsShort', 'Language Extensions'),
            category: extensionManagement_js_1.PreferencesLocalizedLabel,
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: extensions_js_3.CONTEXT_HAS_GALLERY
            },
            run: () => this.extensionsWorkbenchService.openSearch('@recommended:languages ')
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.checkForUpdates',
            title: (0, nls_js_1.localize2)('checkForUpdates', 'Check for Extension Updates'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkey_js_1.ContextKeyExpr.and(extensions_js_3.CONTEXT_HAS_GALLERY, contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER))
                }, {
                    id: actions_js_1.MenuId.ViewContainerTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('viewContainer', extensions_js_3.VIEWLET_ID), extensions_js_3.CONTEXT_HAS_GALLERY),
                    group: '1_updates',
                    order: 1
                }],
            run: async () => {
                await this.extensionsWorkbenchService.checkForUpdates();
                const outdated = this.extensionsWorkbenchService.outdated;
                if (outdated.length) {
                    return this.extensionsWorkbenchService.openSearch('@outdated ');
                }
                else {
                    return this.dialogService.info((0, nls_js_1.localize)('noUpdatesAvailable', "All extensions are up to date."));
                }
            }
        });
        const enableAutoUpdateWhenCondition = contextkey_js_1.ContextKeyExpr.equals(`config.${extensions_js_3.AutoUpdateConfigurationKey}`, false);
        this.registerExtensionAction({
            id: 'workbench.extensions.action.enableAutoUpdate',
            title: (0, nls_js_1.localize2)('enableAutoUpdate', 'Enable Auto Update for All Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            precondition: enableAutoUpdateWhenCondition,
            menu: [{
                    id: actions_js_1.MenuId.ViewContainerTitle,
                    order: 5,
                    group: '1_updates',
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('viewContainer', extensions_js_3.VIEWLET_ID), enableAutoUpdateWhenCondition)
                }, {
                    id: actions_js_1.MenuId.CommandPalette,
                }],
            run: (accessor) => accessor.get(extensions_js_3.IExtensionsWorkbenchService).updateAutoUpdateForAllExtensions(true)
        });
        const disableAutoUpdateWhenCondition = contextkey_js_1.ContextKeyExpr.notEquals(`config.${extensions_js_3.AutoUpdateConfigurationKey}`, false);
        this.registerExtensionAction({
            id: 'workbench.extensions.action.disableAutoUpdate',
            title: (0, nls_js_1.localize2)('disableAutoUpdate', 'Disable Auto Update for All Extensions'),
            precondition: disableAutoUpdateWhenCondition,
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.ViewContainerTitle,
                    order: 5,
                    group: '1_updates',
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('viewContainer', extensions_js_3.VIEWLET_ID), disableAutoUpdateWhenCondition)
                }, {
                    id: actions_js_1.MenuId.CommandPalette,
                }],
            run: (accessor) => accessor.get(extensions_js_3.IExtensionsWorkbenchService).updateAutoUpdateForAllExtensions(false)
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.updateAllExtensions',
            title: (0, nls_js_1.localize2)('updateAll', 'Update All Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            precondition: extensions_js_3.HasOutdatedExtensionsContext,
            menu: [
                {
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkey_js_1.ContextKeyExpr.and(extensions_js_3.CONTEXT_HAS_GALLERY, contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER))
                }, {
                    id: actions_js_1.MenuId.ViewContainerTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('viewContainer', extensions_js_3.VIEWLET_ID), contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.has(`config.${extensions_js_3.AutoUpdateConfigurationKey}`).negate(), contextkey_js_1.ContextKeyExpr.equals(`config.${extensions_js_3.AutoUpdateConfigurationKey}`, 'onlyEnabledExtensions'))),
                    group: '1_updates',
                    order: 2
                }, {
                    id: actions_js_1.MenuId.ViewTitle,
                    when: contextkey_js_1.ContextKeyExpr.equals('view', extensions_js_3.OUTDATED_EXTENSIONS_VIEW_ID),
                    group: 'navigation',
                    order: 1
                }
            ],
            icon: extensionsIcons_js_1.installWorkspaceRecommendedIcon,
            run: async () => {
                await this.extensionsWorkbenchService.updateAll();
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.enableAll',
            title: (0, nls_js_1.localize2)('enableAll', 'Enable All Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER)
                }, {
                    id: actions_js_1.MenuId.ViewContainerTitle,
                    when: contextkey_js_1.ContextKeyExpr.equals('viewContainer', extensions_js_3.VIEWLET_ID),
                    group: '2_enablement',
                    order: 1
                }],
            run: async () => {
                const extensionsToEnable = this.extensionsWorkbenchService.local.filter(e => !!e.local && this.extensionEnablementService.canChangeEnablement(e.local) && !this.extensionEnablementService.isEnabled(e.local));
                if (extensionsToEnable.length) {
                    await this.extensionsWorkbenchService.setEnablement(extensionsToEnable, extensionManagement_js_2.EnablementState.EnabledGlobally);
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.enableAllWorkspace',
            title: (0, nls_js_1.localize2)('enableAllWorkspace', 'Enable All Extensions for this Workspace'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.WorkbenchStateContext.notEqualsTo('empty'), contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER))
            },
            run: async () => {
                const extensionsToEnable = this.extensionsWorkbenchService.local.filter(e => !!e.local && this.extensionEnablementService.canChangeEnablement(e.local) && !this.extensionEnablementService.isEnabled(e.local));
                if (extensionsToEnable.length) {
                    await this.extensionsWorkbenchService.setEnablement(extensionsToEnable, extensionManagement_js_2.EnablementState.EnabledWorkspace);
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.disableAll',
            title: (0, nls_js_1.localize2)('disableAll', 'Disable All Installed Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER)
                }, {
                    id: actions_js_1.MenuId.ViewContainerTitle,
                    when: contextkey_js_1.ContextKeyExpr.equals('viewContainer', extensions_js_3.VIEWLET_ID),
                    group: '2_enablement',
                    order: 2
                }],
            run: async () => {
                const extensionsToDisable = this.extensionsWorkbenchService.local.filter(e => !e.isBuiltin && !!e.local && this.extensionEnablementService.isEnabled(e.local) && this.extensionEnablementService.canChangeEnablement(e.local));
                if (extensionsToDisable.length) {
                    await this.extensionsWorkbenchService.setEnablement(extensionsToDisable, extensionManagement_js_2.EnablementState.DisabledGlobally);
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.disableAllWorkspace',
            title: (0, nls_js_1.localize2)('disableAllWorkspace', 'Disable All Installed Extensions for this Workspace'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.WorkbenchStateContext.notEqualsTo('empty'), contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER))
            },
            run: async () => {
                const extensionsToDisable = this.extensionsWorkbenchService.local.filter(e => !e.isBuiltin && !!e.local && this.extensionEnablementService.isEnabled(e.local) && this.extensionEnablementService.canChangeEnablement(e.local));
                if (extensionsToDisable.length) {
                    await this.extensionsWorkbenchService.setEnablement(extensionsToDisable, extensionManagement_js_2.EnablementState.DisabledWorkspace);
                }
            }
        });
        this.registerExtensionAction({
            id: extensions_js_3.SELECT_INSTALL_VSIX_EXTENSION_COMMAND_ID,
            title: (0, nls_js_1.localize2)('InstallFromVSIX', 'Install from VSIX...'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER)
                }, {
                    id: actions_js_1.MenuId.ViewContainerTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('viewContainer', extensions_js_3.VIEWLET_ID), contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER)),
                    group: '3_install',
                    order: 1
                }],
            run: async (accessor) => {
                const fileDialogService = accessor.get(dialogs_js_1.IFileDialogService);
                const commandService = accessor.get(commands_js_1.ICommandService);
                const vsixPaths = await fileDialogService.showOpenDialog({
                    title: (0, nls_js_1.localize)('installFromVSIX', "Install from VSIX"),
                    filters: [{ name: 'VSIX Extensions', extensions: ['vsix'] }],
                    canSelectFiles: true,
                    canSelectMany: true,
                    openLabel: (0, labels_js_1.mnemonicButtonLabel)((0, nls_js_1.localize)({ key: 'installButton', comment: ['&& denotes a mnemonic'] }, "&&Install"))
                });
                if (vsixPaths) {
                    await commandService.executeCommand(extensions_js_3.INSTALL_EXTENSION_FROM_VSIX_COMMAND_ID, vsixPaths);
                }
            }
        });
        this.registerExtensionAction({
            id: extensions_js_3.INSTALL_EXTENSION_FROM_VSIX_COMMAND_ID,
            title: (0, nls_js_1.localize)('installVSIX', "Install Extension VSIX"),
            menu: [{
                    id: actions_js_1.MenuId.ExplorerContext,
                    group: 'extensions',
                    when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.ResourceContextKey.Extension.isEqualTo('.vsix'), contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER)),
                }],
            run: async (accessor, resources) => {
                const extensionsWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const hostService = accessor.get(host_js_1.IHostService);
                const notificationService = accessor.get(notification_js_1.INotificationService);
                const vsixs = Array.isArray(resources) ? resources : [resources];
                const result = await Promise.allSettled(vsixs.map(async (vsix) => await extensionsWorkbenchService.install(vsix, { installGivenVersion: true })));
                let error, requireReload = false, requireRestart = false;
                for (const r of result) {
                    if (r.status === 'rejected') {
                        error = new Error(r.reason);
                        break;
                    }
                    requireReload = requireReload || r.value.runtimeState?.action === extensions_js_3.ExtensionRuntimeActionType.ReloadWindow;
                    requireRestart = requireRestart || r.value.runtimeState?.action === extensions_js_3.ExtensionRuntimeActionType.RestartExtensions;
                }
                if (error) {
                    throw error;
                }
                if (requireReload) {
                    notificationService.prompt(notification_js_1.Severity.Info, vsixs.length > 1 ? (0, nls_js_1.localize)('InstallVSIXs.successReload', "Completed installing extensions. Please reload Visual Studio Code to enable them.")
                        : (0, nls_js_1.localize)('InstallVSIXAction.successReload', "Completed installing extension. Please reload Visual Studio Code to enable it."), [{
                            label: (0, nls_js_1.localize)('InstallVSIXAction.reloadNow', "Reload Now"),
                            run: () => hostService.reload()
                        }]);
                }
                else if (requireRestart) {
                    notificationService.prompt(notification_js_1.Severity.Info, vsixs.length > 1 ? (0, nls_js_1.localize)('InstallVSIXs.successRestart', "Completed installing extensions. Please restart extensions to enable them.")
                        : (0, nls_js_1.localize)('InstallVSIXAction.successRestart', "Completed installing extension. Please restart extensions to enable it."), [{
                            label: (0, nls_js_1.localize)('InstallVSIXAction.restartExtensions', "Restart Extensions"),
                            run: () => extensionsWorkbenchService.updateRunningExtensions()
                        }]);
                }
                else {
                    notificationService.prompt(notification_js_1.Severity.Info, vsixs.length > 1 ? (0, nls_js_1.localize)('InstallVSIXs.successNoReload', "Completed installing extensions.") : (0, nls_js_1.localize)('InstallVSIXAction.successNoReload', "Completed installing extension."), []);
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.installExtensionFromLocation',
            title: (0, nls_js_1.localize2)('installExtensionFromLocation', 'Install Extension from Location...'),
            category: actionCommonCategories_js_1.Categories.Developer,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_WEB_SERVER, exports.CONTEXT_HAS_LOCAL_SERVER)
                }],
            run: async (accessor) => {
                const extensionManagementService = accessor.get(extensionManagement_js_2.IWorkbenchExtensionManagementService);
                if (platform_js_1.isWeb) {
                    return new Promise((c, e) => {
                        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
                        const disposables = new lifecycle_js_1.DisposableStore();
                        const quickPick = disposables.add(quickInputService.createQuickPick());
                        quickPick.title = (0, nls_js_1.localize)('installFromLocation', "Install Extension from Location");
                        quickPick.customButton = true;
                        quickPick.customLabel = (0, nls_js_1.localize)('install button', "Install");
                        quickPick.placeholder = (0, nls_js_1.localize)('installFromLocationPlaceHolder', "Location of the web extension");
                        quickPick.ignoreFocusOut = true;
                        disposables.add(event_js_1.Event.any(quickPick.onDidAccept, quickPick.onDidCustom)(async () => {
                            quickPick.hide();
                            if (quickPick.value) {
                                try {
                                    await extensionManagementService.installFromLocation(uri_js_1.URI.parse(quickPick.value));
                                }
                                catch (error) {
                                    e(error);
                                    return;
                                }
                            }
                            c();
                        }));
                        disposables.add(quickPick.onDidHide(() => disposables.dispose()));
                        quickPick.show();
                    });
                }
                else {
                    const fileDialogService = accessor.get(dialogs_js_1.IFileDialogService);
                    const extensionLocation = await fileDialogService.showOpenDialog({
                        canSelectFolders: true,
                        canSelectFiles: false,
                        canSelectMany: false,
                        title: (0, nls_js_1.localize)('installFromLocation', "Install Extension from Location"),
                    });
                    if (extensionLocation?.[0]) {
                        await extensionManagementService.installFromLocation(extensionLocation[0]);
                    }
                }
            }
        });
        actions_js_1.MenuRegistry.appendMenuItem(extensions_js_3.extensionsSearchActionsMenu, {
            submenu: extensions_js_3.extensionsFilterSubMenu,
            title: (0, nls_js_1.localize)('filterExtensions', "Filter Extensions..."),
            group: 'navigation',
            order: 2,
            icon: extensionsIcons_js_1.filterIcon,
        });
        const showFeaturedExtensionsId = 'extensions.filter.featured';
        const featuresExtensionsWhenContext = contextkey_js_1.ContextKeyExpr.and(extensions_js_3.CONTEXT_HAS_GALLERY, contextkey_js_1.ContextKeyExpr.regex(CONTEXT_GALLERY_FILTER_CAPABILITIES.key, new RegExp(`_${extensionManagement_js_1.FilterType.Featured}_`)));
        this.registerExtensionAction({
            id: showFeaturedExtensionsId,
            title: (0, nls_js_1.localize2)('showFeaturedExtensions', 'Show Featured Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: featuresExtensionsWhenContext
                }, {
                    id: extensions_js_3.extensionsFilterSubMenu,
                    when: featuresExtensionsWhenContext,
                    group: '1_predefined',
                    order: 1,
                }],
            menuTitles: {
                [extensions_js_3.extensionsFilterSubMenu.id]: (0, nls_js_1.localize)('featured filter', "Featured")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@featured ')
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.showPopularExtensions',
            title: (0, nls_js_1.localize2)('showPopularExtensions', 'Show Popular Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: extensions_js_3.CONTEXT_HAS_GALLERY
                }, {
                    id: extensions_js_3.extensionsFilterSubMenu,
                    when: extensions_js_3.CONTEXT_HAS_GALLERY,
                    group: '1_predefined',
                    order: 2,
                }],
            menuTitles: {
                [extensions_js_3.extensionsFilterSubMenu.id]: (0, nls_js_1.localize)('most popular filter', "Most Popular")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@popular ')
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.showRecommendedExtensions',
            title: (0, nls_js_1.localize2)('showRecommendedExtensions', 'Show Recommended Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: extensions_js_3.CONTEXT_HAS_GALLERY
                }, {
                    id: extensions_js_3.extensionsFilterSubMenu,
                    when: extensions_js_3.CONTEXT_HAS_GALLERY,
                    group: '1_predefined',
                    order: 2,
                }],
            menuTitles: {
                [extensions_js_3.extensionsFilterSubMenu.id]: (0, nls_js_1.localize)('most popular recommended', "Recommended")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@recommended ')
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.recentlyPublishedExtensions',
            title: (0, nls_js_1.localize2)('recentlyPublishedExtensions', 'Show Recently Published Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: extensions_js_3.CONTEXT_HAS_GALLERY
                }, {
                    id: extensions_js_3.extensionsFilterSubMenu,
                    when: extensions_js_3.CONTEXT_HAS_GALLERY,
                    group: '1_predefined',
                    order: 2,
                }],
            menuTitles: {
                [extensions_js_3.extensionsFilterSubMenu.id]: (0, nls_js_1.localize)('recently published filter', "Recently Published")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@recentlyPublished ')
        });
        const extensionsCategoryFilterSubMenu = new actions_js_1.MenuId('extensionsCategoryFilterSubMenu');
        actions_js_1.MenuRegistry.appendMenuItem(extensions_js_3.extensionsFilterSubMenu, {
            submenu: extensionsCategoryFilterSubMenu,
            title: (0, nls_js_1.localize)('filter by category', "Category"),
            when: contextkey_js_1.ContextKeyExpr.and(extensions_js_3.CONTEXT_HAS_GALLERY, contextkey_js_1.ContextKeyExpr.regex(CONTEXT_GALLERY_FILTER_CAPABILITIES.key, new RegExp(`_${extensionManagement_js_1.FilterType.Category}_`))),
            group: '2_categories',
            order: 1,
        });
        extensions_js_1.EXTENSION_CATEGORIES.forEach((category, index) => {
            this.registerExtensionAction({
                id: `extensions.actions.searchByCategory.${category}`,
                title: category,
                menu: [{
                        id: extensionsCategoryFilterSubMenu,
                        when: extensions_js_3.CONTEXT_HAS_GALLERY,
                        order: index,
                    }],
                run: () => this.extensionsWorkbenchService.openSearch(`@category:"${category.toLowerCase()}"`)
            });
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.installedExtensions',
            title: (0, nls_js_1.localize2)('installedExtensions', 'Show Installed Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            f1: true,
            menu: [{
                    id: extensions_js_3.extensionsFilterSubMenu,
                    group: '3_installed',
                    order: 1,
                }],
            menuTitles: {
                [extensions_js_3.extensionsFilterSubMenu.id]: (0, nls_js_1.localize)('installed filter', "Installed")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@installed ')
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.listBuiltInExtensions',
            title: (0, nls_js_1.localize2)('showBuiltInExtensions', 'Show Built-in Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER)
                }, {
                    id: extensions_js_3.extensionsFilterSubMenu,
                    group: '3_installed',
                    order: 3,
                }],
            menuTitles: {
                [extensions_js_3.extensionsFilterSubMenu.id]: (0, nls_js_1.localize)('builtin filter', "Built-in")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@builtin ')
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.extensionUpdates',
            title: (0, nls_js_1.localize2)('extensionUpdates', 'Show Extension Updates'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            precondition: extensions_js_3.CONTEXT_HAS_GALLERY,
            f1: true,
            menu: [{
                    id: extensions_js_3.extensionsFilterSubMenu,
                    group: '3_installed',
                    when: extensions_js_3.CONTEXT_HAS_GALLERY,
                    order: 2,
                }],
            menuTitles: {
                [extensions_js_3.extensionsFilterSubMenu.id]: (0, nls_js_1.localize)('extension updates filter', "Updates")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@updates')
        });
        this.registerExtensionAction({
            id: extensions_js_3.LIST_WORKSPACE_UNSUPPORTED_EXTENSIONS_COMMAND_ID,
            title: (0, nls_js_1.localize2)('showWorkspaceUnsupportedExtensions', 'Show Extensions Unsupported By Workspace'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER),
                }, {
                    id: extensions_js_3.extensionsFilterSubMenu,
                    group: '3_installed',
                    order: 6,
                    when: contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER),
                }],
            menuTitles: {
                [extensions_js_3.extensionsFilterSubMenu.id]: (0, nls_js_1.localize)('workspace unsupported filter', "Workspace Unsupported")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@workspaceUnsupported')
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.showEnabledExtensions',
            title: (0, nls_js_1.localize2)('showEnabledExtensions', 'Show Enabled Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER)
                }, {
                    id: extensions_js_3.extensionsFilterSubMenu,
                    group: '3_installed',
                    order: 4,
                }],
            menuTitles: {
                [extensions_js_3.extensionsFilterSubMenu.id]: (0, nls_js_1.localize)('enabled filter', "Enabled")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@enabled ')
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.showDisabledExtensions',
            title: (0, nls_js_1.localize2)('showDisabledExtensions', 'Show Disabled Extensions'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER)
                }, {
                    id: extensions_js_3.extensionsFilterSubMenu,
                    group: '3_installed',
                    order: 5,
                }],
            menuTitles: {
                [extensions_js_3.extensionsFilterSubMenu.id]: (0, nls_js_1.localize)('disabled filter', "Disabled")
            },
            run: () => this.extensionsWorkbenchService.openSearch('@disabled ')
        });
        const extensionsSortSubMenu = new actions_js_1.MenuId('extensionsSortSubMenu');
        actions_js_1.MenuRegistry.appendMenuItem(extensions_js_3.extensionsFilterSubMenu, {
            submenu: extensionsSortSubMenu,
            title: (0, nls_js_1.localize)('sorty by', "Sort By"),
            when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(extensions_js_3.CONTEXT_HAS_GALLERY, extensions_js_3.DefaultViewsContext)),
            group: '4_sort',
            order: 1,
        });
        [
            { id: 'installs', title: (0, nls_js_1.localize)('sort by installs', "Install Count"), precondition: extensionsViewlet_js_1.BuiltInExtensionsContext.negate(), sortCapability: extensionManagement_js_1.SortBy.InstallCount },
            { id: 'rating', title: (0, nls_js_1.localize)('sort by rating', "Rating"), precondition: extensionsViewlet_js_1.BuiltInExtensionsContext.negate(), sortCapability: extensionManagement_js_1.SortBy.WeightedRating },
            { id: 'name', title: (0, nls_js_1.localize)('sort by name', "Name"), precondition: extensionsViewlet_js_1.BuiltInExtensionsContext.negate(), sortCapability: extensionManagement_js_1.SortBy.Title },
            { id: 'publishedDate', title: (0, nls_js_1.localize)('sort by published date', "Published Date"), precondition: extensionsViewlet_js_1.BuiltInExtensionsContext.negate(), sortCapability: extensionManagement_js_1.SortBy.PublishedDate },
            { id: 'updateDate', title: (0, nls_js_1.localize)('sort by update date', "Updated Date"), precondition: contextkey_js_1.ContextKeyExpr.and(extensionsViewlet_js_1.SearchMarketplaceExtensionsContext.negate(), extensionsViewlet_js_1.RecommendedExtensionsContext.negate(), extensionsViewlet_js_1.BuiltInExtensionsContext.negate()), sortCapability: 'UpdateDate' },
        ].map(({ id, title, precondition, sortCapability }, index) => {
            const sortCapabilityContext = contextkey_js_1.ContextKeyExpr.regex(CONTEXT_GALLERY_SORT_CAPABILITIES.key, new RegExp(`_${sortCapability}_`));
            this.registerExtensionAction({
                id: `extensions.sort.${id}`,
                title,
                precondition: contextkey_js_1.ContextKeyExpr.and(precondition, contextkey_js_1.ContextKeyExpr.regex(extensionsViewlet_js_1.ExtensionsSearchValueContext.key, /^@contribute:/).negate(), sortCapabilityContext),
                menu: [{
                        id: extensionsSortSubMenu,
                        when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(extensions_js_3.CONTEXT_HAS_GALLERY, extensions_js_3.DefaultViewsContext), sortCapabilityContext),
                        order: index,
                    }],
                toggled: extensionsViewlet_js_1.ExtensionsSortByContext.isEqualTo(id),
                run: async () => {
                    const extensionsViewPaneContainer = ((await this.viewsService.openViewContainer(extensions_js_3.VIEWLET_ID, true))?.getViewPaneContainer());
                    const currentQuery = extensionQuery_js_1.Query.parse(extensionsViewPaneContainer?.searchValue ?? '');
                    extensionsViewPaneContainer?.search(new extensionQuery_js_1.Query(currentQuery.value, id).toString());
                    extensionsViewPaneContainer?.focus();
                }
            });
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.clearExtensionsSearchResults',
            title: (0, nls_js_1.localize2)('clearExtensionsSearchResults', 'Clear Extensions Search Results'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            icon: extensionsIcons_js_1.clearSearchResultsIcon,
            f1: true,
            precondition: extensionsViewlet_js_1.SearchHasTextContext,
            menu: {
                id: extensions_js_3.extensionsSearchActionsMenu,
                group: 'navigation',
                order: 1,
            },
            run: async (accessor) => {
                const viewPaneContainer = accessor.get(viewsService_js_1.IViewsService).getActiveViewPaneContainerWithId(extensions_js_3.VIEWLET_ID);
                if (viewPaneContainer) {
                    const extensionsViewPaneContainer = viewPaneContainer;
                    extensionsViewPaneContainer.search('');
                    extensionsViewPaneContainer.focus();
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.refreshExtension',
            title: (0, nls_js_1.localize2)('refreshExtension', 'Refresh'),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            icon: extensionsIcons_js_1.refreshIcon,
            f1: true,
            menu: {
                id: actions_js_1.MenuId.ViewContainerTitle,
                when: contextkey_js_1.ContextKeyExpr.equals('viewContainer', extensions_js_3.VIEWLET_ID),
                group: 'navigation',
                order: 2
            },
            run: async (accessor) => {
                const viewPaneContainer = accessor.get(viewsService_js_1.IViewsService).getActiveViewPaneContainerWithId(extensions_js_3.VIEWLET_ID);
                if (viewPaneContainer) {
                    await viewPaneContainer.refresh();
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.installWorkspaceRecommendedExtensions',
            title: (0, nls_js_1.localize)('installWorkspaceRecommendedExtensions', "Install Workspace Recommended Extensions"),
            icon: extensionsIcons_js_1.installWorkspaceRecommendedIcon,
            menu: {
                id: actions_js_1.MenuId.ViewTitle,
                when: contextkey_js_1.ContextKeyExpr.equals('view', extensions_js_3.WORKSPACE_RECOMMENDATIONS_VIEW_ID),
                group: 'navigation',
                order: 1
            },
            run: async (accessor) => {
                const view = accessor.get(viewsService_js_1.IViewsService).getActiveViewWithId(extensions_js_3.WORKSPACE_RECOMMENDATIONS_VIEW_ID);
                return view.installWorkspaceRecommendations();
            }
        });
        this.registerExtensionAction({
            id: extensionsActions_js_1.ConfigureWorkspaceFolderRecommendedExtensionsAction.ID,
            title: extensionsActions_js_1.ConfigureWorkspaceFolderRecommendedExtensionsAction.LABEL,
            icon: extensionsIcons_js_1.configureRecommendedIcon,
            menu: [{
                    id: actions_js_1.MenuId.CommandPalette,
                    when: contextkeys_js_1.WorkbenchStateContext.notEqualsTo('empty'),
                }, {
                    id: actions_js_1.MenuId.ViewTitle,
                    when: contextkey_js_1.ContextKeyExpr.equals('view', extensions_js_3.WORKSPACE_RECOMMENDATIONS_VIEW_ID),
                    group: 'navigation',
                    order: 2
                }],
            run: () => runAction(this.instantiationService.createInstance(extensionsActions_js_1.ConfigureWorkspaceFolderRecommendedExtensionsAction, extensionsActions_js_1.ConfigureWorkspaceFolderRecommendedExtensionsAction.ID, extensionsActions_js_1.ConfigureWorkspaceFolderRecommendedExtensionsAction.LABEL))
        });
        this.registerExtensionAction({
            id: extensionsActions_js_1.InstallSpecificVersionOfExtensionAction.ID,
            title: { value: extensionsActions_js_1.InstallSpecificVersionOfExtensionAction.LABEL, original: 'Install Specific Version of Extension...' },
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: contextkey_js_1.ContextKeyExpr.and(extensions_js_3.CONTEXT_HAS_GALLERY, contextkey_js_1.ContextKeyExpr.or(exports.CONTEXT_HAS_LOCAL_SERVER, exports.CONTEXT_HAS_REMOTE_SERVER, exports.CONTEXT_HAS_WEB_SERVER))
            },
            run: () => runAction(this.instantiationService.createInstance(extensionsActions_js_1.InstallSpecificVersionOfExtensionAction, extensionsActions_js_1.InstallSpecificVersionOfExtensionAction.ID, extensionsActions_js_1.InstallSpecificVersionOfExtensionAction.LABEL))
        });
    }
    // Extension Context Menu
    registerContextMenuActions() {
        this.registerExtensionAction({
            id: extensionsActions_js_1.SetColorThemeAction.ID,
            title: extensionsActions_js_1.SetColorThemeAction.TITLE,
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: extensions_js_3.THEME_ACTIONS_GROUP,
                order: 0,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.not('inExtensionEditor'), contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.has('extensionHasColorThemes'))
            },
            run: async (accessor, extensionId) => {
                const extensionWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extension = extensionWorkbenchService.local.find(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id: extensionId }));
                if (extension) {
                    const action = instantiationService.createInstance(extensionsActions_js_1.SetColorThemeAction);
                    action.extension = extension;
                    return action.run();
                }
            }
        });
        this.registerExtensionAction({
            id: extensionsActions_js_1.SetFileIconThemeAction.ID,
            title: extensionsActions_js_1.SetFileIconThemeAction.TITLE,
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: extensions_js_3.THEME_ACTIONS_GROUP,
                order: 0,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.not('inExtensionEditor'), contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.has('extensionHasFileIconThemes'))
            },
            run: async (accessor, extensionId) => {
                const extensionWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extension = extensionWorkbenchService.local.find(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id: extensionId }));
                if (extension) {
                    const action = instantiationService.createInstance(extensionsActions_js_1.SetFileIconThemeAction);
                    action.extension = extension;
                    return action.run();
                }
            }
        });
        this.registerExtensionAction({
            id: extensionsActions_js_1.SetProductIconThemeAction.ID,
            title: extensionsActions_js_1.SetProductIconThemeAction.TITLE,
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: extensions_js_3.THEME_ACTIONS_GROUP,
                order: 0,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.not('inExtensionEditor'), contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.has('extensionHasProductIconThemes'))
            },
            run: async (accessor, extensionId) => {
                const extensionWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extension = extensionWorkbenchService.local.find(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id: extensionId }));
                if (extension) {
                    const action = instantiationService.createInstance(extensionsActions_js_1.SetProductIconThemeAction);
                    action.extension = extension;
                    return action.run();
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.showPreReleaseVersion',
            title: (0, nls_js_1.localize2)('show pre-release version', 'Show Pre-Release Version'),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: extensions_js_3.INSTALL_ACTIONS_GROUP,
                order: 0,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.has('inExtensionEditor'), contextkey_js_1.ContextKeyExpr.has('galleryExtensionHasPreReleaseVersion'), contextkey_js_1.ContextKeyExpr.has('isPreReleaseExtensionAllowed'), contextkey_js_1.ContextKeyExpr.not('showPreReleaseVersion'), contextkey_js_1.ContextKeyExpr.not('isBuiltinExtension'))
            },
            run: async (accessor, extensionId) => {
                const extensionWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const extension = (await extensionWorkbenchService.getExtensions([{ id: extensionId }], cancellation_js_1.CancellationToken.None))[0];
                extensionWorkbenchService.open(extension, { showPreReleaseVersion: true });
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.showReleasedVersion',
            title: (0, nls_js_1.localize2)('show released version', 'Show Release Version'),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: extensions_js_3.INSTALL_ACTIONS_GROUP,
                order: 1,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.has('inExtensionEditor'), contextkey_js_1.ContextKeyExpr.has('galleryExtensionHasPreReleaseVersion'), contextkey_js_1.ContextKeyExpr.has('extensionHasReleaseVersion'), contextkey_js_1.ContextKeyExpr.has('showPreReleaseVersion'), contextkey_js_1.ContextKeyExpr.not('isBuiltinExtension'))
            },
            run: async (accessor, extensionId) => {
                const extensionWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const extension = (await extensionWorkbenchService.getExtensions([{ id: extensionId }], cancellation_js_1.CancellationToken.None))[0];
                extensionWorkbenchService.open(extension, { showPreReleaseVersion: false });
            }
        });
        this.registerExtensionAction({
            id: extensionsActions_js_1.ToggleAutoUpdateForExtensionAction.ID,
            title: extensionsActions_js_1.ToggleAutoUpdateForExtensionAction.LABEL,
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            precondition: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.notEquals(`config.${extensions_js_3.AutoUpdateConfigurationKey}`, 'onlyEnabledExtensions'), contextkey_js_1.ContextKeyExpr.equals('isExtensionEnabled', true)), contextkey_js_1.ContextKeyExpr.not('extensionDisallowInstall'), contextkey_js_1.ContextKeyExpr.has('isExtensionAllowed')),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: extensions_js_3.UPDATE_ACTIONS_GROUP,
                order: 1,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.not('inExtensionEditor'), contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.not('isBuiltinExtension'))
            },
            run: async (accessor, id) => {
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extensionWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const extension = extensionWorkbenchService.local.find(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id }));
                if (extension) {
                    const action = instantiationService.createInstance(extensionsActions_js_1.ToggleAutoUpdateForExtensionAction);
                    action.extension = extension;
                    return action.run();
                }
            }
        });
        this.registerExtensionAction({
            id: extensionsActions_js_1.ToggleAutoUpdatesForPublisherAction.ID,
            title: { value: extensionsActions_js_1.ToggleAutoUpdatesForPublisherAction.LABEL, original: 'Auto Update (Publisher)' },
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            precondition: contextkey_js_1.ContextKeyExpr.equals(`config.${extensions_js_3.AutoUpdateConfigurationKey}`, false),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: extensions_js_3.UPDATE_ACTIONS_GROUP,
                order: 2,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.not('isBuiltinExtension'))
            },
            run: async (accessor, id) => {
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extensionWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const extension = extensionWorkbenchService.local.find(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id }));
                if (extension) {
                    const action = instantiationService.createInstance(extensionsActions_js_1.ToggleAutoUpdatesForPublisherAction);
                    action.extension = extension;
                    return action.run();
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.switchToPreRlease',
            title: (0, nls_js_1.localize)('enablePreRleaseLabel', "Switch to Pre-Release Version"),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: extensions_js_3.INSTALL_ACTIONS_GROUP,
                order: 2,
                when: contextkey_js_1.ContextKeyExpr.and(extensions_js_3.CONTEXT_HAS_GALLERY, contextkey_js_1.ContextKeyExpr.has('galleryExtensionHasPreReleaseVersion'), contextkey_js_1.ContextKeyExpr.has('isPreReleaseExtensionAllowed'), contextkey_js_1.ContextKeyExpr.not('installedExtensionIsOptedToPreRelease'), contextkey_js_1.ContextKeyExpr.not('inExtensionEditor'), contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.not('isBuiltinExtension'))
            },
            run: async (accessor, id) => {
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extensionWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const extension = extensionWorkbenchService.local.find(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id }));
                if (extension) {
                    const action = instantiationService.createInstance(extensionsActions_js_1.TogglePreReleaseExtensionAction);
                    action.extension = extension;
                    return action.run();
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.switchToRelease',
            title: (0, nls_js_1.localize)('disablePreRleaseLabel', "Switch to Release Version"),
            category: extensionManagement_js_1.ExtensionsLocalizedLabel,
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: extensions_js_3.INSTALL_ACTIONS_GROUP,
                order: 2,
                when: contextkey_js_1.ContextKeyExpr.and(extensions_js_3.CONTEXT_HAS_GALLERY, contextkey_js_1.ContextKeyExpr.has('galleryExtensionHasPreReleaseVersion'), contextkey_js_1.ContextKeyExpr.has('isExtensionAllowed'), contextkey_js_1.ContextKeyExpr.has('installedExtensionIsOptedToPreRelease'), contextkey_js_1.ContextKeyExpr.not('inExtensionEditor'), contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.not('isBuiltinExtension'))
            },
            run: async (accessor, id) => {
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extensionWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const extension = extensionWorkbenchService.local.find(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id }));
                if (extension) {
                    const action = instantiationService.createInstance(extensionsActions_js_1.TogglePreReleaseExtensionAction);
                    action.extension = extension;
                    return action.run();
                }
            }
        });
        this.registerExtensionAction({
            id: extensionsActions_js_1.ClearLanguageAction.ID,
            title: extensionsActions_js_1.ClearLanguageAction.TITLE,
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: extensions_js_3.INSTALL_ACTIONS_GROUP,
                order: 0,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.not('inExtensionEditor'), contextkey_js_1.ContextKeyExpr.has('canSetLanguage'), contextkey_js_1.ContextKeyExpr.has('isActiveLanguagePackExtension'))
            },
            run: async (accessor, extensionId) => {
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extensionsWorkbenchService = accessor.get(extensions_js_3.IExtensionsWorkbenchService);
                const extension = (await extensionsWorkbenchService.getExtensions([{ id: extensionId }], cancellation_js_1.CancellationToken.None))[0];
                const action = instantiationService.createInstance(extensionsActions_js_1.ClearLanguageAction);
                action.extension = extension;
                return action.run();
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.installUnsigned',
            title: (0, nls_js_1.localize)('install', "Install"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '0_install',
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'uninstalled'), contextkey_js_1.ContextKeyExpr.has('isGalleryExtension'), contextkey_js_1.ContextKeyExpr.not('extensionDisallowInstall'), contextkey_js_1.ContextKeyExpr.has('extensionIsUnsigned'), contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.and(CONTEXT_GALLERY_ALL_PUBLIC_REPOSITORY_SIGNED, contextkey_js_1.ContextKeyExpr.not('extensionIsPrivate')), contextkey_js_1.ContextKeyExpr.and(CONTEXT_GALLERY_ALL_PRIVATE_REPOSITORY_SIGNED, contextkey_js_1.ContextKeyExpr.has('extensionIsPrivate')))),
                order: 1
            },
            run: async (accessor, extensionId) => {
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extension = this.extensionsWorkbenchService.local.filter(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id: extensionId }))[0]
                    || (await this.extensionsWorkbenchService.getExtensions([{ id: extensionId }], cancellation_js_1.CancellationToken.None))[0];
                if (extension) {
                    const action = instantiationService.createInstance(extensionsActions_js_1.InstallAction, { installPreReleaseVersion: this.extensionManagementService.preferPreReleases });
                    action.extension = extension;
                    return action.run();
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.installAndDonotSync',
            title: (0, nls_js_1.localize)('install installAndDonotSync', "Install (Do not Sync)"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '0_install',
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'uninstalled'), contextkey_js_1.ContextKeyExpr.has('isGalleryExtension'), contextkey_js_1.ContextKeyExpr.has('isExtensionAllowed'), contextkey_js_1.ContextKeyExpr.not('extensionDisallowInstall'), userDataSync_js_1.CONTEXT_SYNC_ENABLEMENT),
                order: 1
            },
            run: async (accessor, extensionId) => {
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extension = this.extensionsWorkbenchService.local.filter(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id: extensionId }))[0]
                    || (await this.extensionsWorkbenchService.getExtensions([{ id: extensionId }], cancellation_js_1.CancellationToken.None))[0];
                if (extension) {
                    const action = instantiationService.createInstance(extensionsActions_js_1.InstallAction, {
                        installPreReleaseVersion: this.extensionManagementService.preferPreReleases,
                        isMachineScoped: true,
                    });
                    action.extension = extension;
                    return action.run();
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.installPrereleaseAndDonotSync',
            title: (0, nls_js_1.localize)('installPrereleaseAndDonotSync', "Install Pre-Release (Do not Sync)"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '0_install',
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'uninstalled'), contextkey_js_1.ContextKeyExpr.has('isGalleryExtension'), contextkey_js_1.ContextKeyExpr.has('extensionHasPreReleaseVersion'), contextkey_js_1.ContextKeyExpr.has('isPreReleaseExtensionAllowed'), contextkey_js_1.ContextKeyExpr.not('extensionDisallowInstall'), userDataSync_js_1.CONTEXT_SYNC_ENABLEMENT),
                order: 2
            },
            run: async (accessor, extensionId) => {
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extension = this.extensionsWorkbenchService.local.filter(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id: extensionId }))[0]
                    || (await this.extensionsWorkbenchService.getExtensions([{ id: extensionId }], cancellation_js_1.CancellationToken.None))[0];
                if (extension) {
                    const action = instantiationService.createInstance(extensionsActions_js_1.InstallAction, {
                        isMachineScoped: true,
                        preRelease: true
                    });
                    action.extension = extension;
                    return action.run();
                }
            }
        });
        this.registerExtensionAction({
            id: extensionsActions_js_1.InstallAnotherVersionAction.ID,
            title: extensionsActions_js_1.InstallAnotherVersionAction.LABEL,
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '0_install',
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'uninstalled'), contextkey_js_1.ContextKeyExpr.has('isGalleryExtension'), contextkey_js_1.ContextKeyExpr.has('isExtensionAllowed'), contextkey_js_1.ContextKeyExpr.not('extensionDisallowInstall')),
                order: 3
            },
            run: async (accessor, extensionId) => {
                const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
                const extension = this.extensionsWorkbenchService.local.filter(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id: extensionId }))[0]
                    || (await this.extensionsWorkbenchService.getExtensions([{ id: extensionId }], cancellation_js_1.CancellationToken.None))[0];
                if (extension) {
                    return instantiationService.createInstance(extensionsActions_js_1.InstallAnotherVersionAction, extension, false).run();
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.copyExtension',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.copyExtension', 'Copy'),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '1_copy'
            },
            run: async (accessor, extensionId) => {
                const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
                const extension = this.extensionsWorkbenchService.local.filter(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, { id: extensionId }))[0]
                    || (await this.extensionsWorkbenchService.getExtensions([{ id: extensionId }], cancellation_js_1.CancellationToken.None))[0];
                if (extension) {
                    const name = (0, nls_js_1.localize)('extensionInfoName', 'Name: {0}', extension.displayName);
                    const id = (0, nls_js_1.localize)('extensionInfoId', 'Id: {0}', extensionId);
                    const description = (0, nls_js_1.localize)('extensionInfoDescription', 'Description: {0}', extension.description);
                    const verision = (0, nls_js_1.localize)('extensionInfoVersion', 'Version: {0}', extension.version);
                    const publisher = (0, nls_js_1.localize)('extensionInfoPublisher', 'Publisher: {0}', extension.publisherDisplayName);
                    const link = extension.url ? (0, nls_js_1.localize)('extensionInfoVSMarketplaceLink', 'VS Marketplace Link: {0}', `${extension.url}`) : null;
                    const clipboardStr = `${name}\n${id}\n${description}\n${verision}\n${publisher}${link ? '\n' + link : ''}`;
                    await clipboardService.writeText(clipboardStr);
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.copyExtensionId',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.copyExtensionId', 'Copy Extension ID'),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '1_copy'
            },
            run: async (accessor, id) => accessor.get(clipboardService_js_1.IClipboardService).writeText(id)
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.copyLink',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.copyLink', 'Copy Link'),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '1_copy',
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.has('isGalleryExtension'), CONTEXT_GALLERY_HAS_EXTENSION_LINK),
            },
            run: async (accessor, _, extension) => {
                const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
                if (extension.galleryLink) {
                    await clipboardService.writeText(extension.galleryLink);
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.configure',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.configure', 'Settings'),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '2_configure',
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.has('extensionHasConfiguration')),
                order: 1
            },
            run: async (accessor, id) => accessor.get(preferences_js_1.IPreferencesService).openSettings({ jsonEditor: false, query: `@ext:${id}` })
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.download',
            title: (0, nls_js_1.localize)('download VSIX', "Download VSIX"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.not('extensionDisallowInstall'), contextkey_js_1.ContextKeyExpr.has('isGalleryExtension')),
                order: this.productService.quality === 'stable' ? 0 : 1
            },
            run: async (accessor, extensionId) => {
                accessor.get(extensions_js_3.IExtensionsWorkbenchService).downloadVSIX(extensionId, 'release');
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.downloadPreRelease',
            title: (0, nls_js_1.localize)('download pre-release', "Download Pre-Release VSIX"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.not('extensionDisallowInstall'), contextkey_js_1.ContextKeyExpr.has('isGalleryExtension'), contextkey_js_1.ContextKeyExpr.has('extensionHasPreReleaseVersion')),
                order: this.productService.quality === 'stable' ? 1 : 0
            },
            run: async (accessor, extensionId) => {
                accessor.get(extensions_js_3.IExtensionsWorkbenchService).downloadVSIX(extensionId, 'prerelease');
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.downloadSpecificVersion',
            title: (0, nls_js_1.localize)('download specific version', "Download Specific Version VSIX..."),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.not('extensionDisallowInstall'), contextkey_js_1.ContextKeyExpr.has('isGalleryExtension')),
                order: 2
            },
            run: async (accessor, extensionId) => {
                accessor.get(extensions_js_3.IExtensionsWorkbenchService).downloadVSIX(extensionId, 'any');
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.manageAccountPreferences',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.changeAccountPreference', "Account Preferences"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '2_configure',
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.has('extensionHasAccountPreferences')),
                order: 2,
            },
            run: (accessor, id) => accessor.get(commands_js_1.ICommandService).executeCommand('_manageAccountPreferencesForExtension', id)
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.configureKeybindings',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.configureKeybindings', 'Keyboard Shortcuts'),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '2_configure',
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.has('extensionHasKeybindings')),
                order: 2
            },
            run: async (accessor, id) => accessor.get(preferences_js_1.IPreferencesService).openGlobalKeybindingSettings(false, { query: `@ext:${id}` })
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.toggleApplyToAllProfiles',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.toggleApplyToAllProfiles', "Apply Extension to all Profiles"),
            toggled: contextkey_js_1.ContextKeyExpr.has('isApplicationScopedExtension'),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '2_configure',
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), contextkey_js_1.ContextKeyExpr.has('isDefaultApplicationScopedExtension').negate(), contextkey_js_1.ContextKeyExpr.has('isBuiltinExtension').negate(), contextkey_js_1.ContextKeyExpr.equals('isWorkspaceScopedExtension', false)),
                order: 3
            },
            run: async (accessor, _, extensionArg) => {
                const uriIdentityService = accessor.get(uriIdentity_js_1.IUriIdentityService);
                const extension = extensionArg.location ? this.extensionsWorkbenchService.installed.find(e => uriIdentityService.extUri.isEqual(e.local?.location, extensionArg.location)) : undefined;
                if (extension) {
                    return this.extensionsWorkbenchService.toggleApplyExtensionToAllProfiles(extension);
                }
            }
        });
        this.registerExtensionAction({
            id: extensions_js_3.TOGGLE_IGNORE_EXTENSION_ACTION_ID,
            title: (0, nls_js_1.localize2)('workbench.extensions.action.toggleIgnoreExtension', "Sync This Extension"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '2_configure',
                when: contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('extensionStatus', 'installed'), userDataSync_js_1.CONTEXT_SYNC_ENABLEMENT, contextkey_js_1.ContextKeyExpr.equals('isWorkspaceScopedExtension', false)),
                order: 4
            },
            run: async (accessor, id) => {
                const extension = this.extensionsWorkbenchService.local.find(e => (0, extensionManagementUtil_js_1.areSameExtensions)({ id }, e.identifier));
                if (extension) {
                    return this.extensionsWorkbenchService.toggleExtensionIgnoredToSync(extension);
                }
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.ignoreRecommendation',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.ignoreRecommendation', "Ignore Recommendation"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '3_recommendations',
                when: contextkey_js_1.ContextKeyExpr.has('isExtensionRecommended'),
                order: 1
            },
            run: async (accessor, id) => accessor.get(extensionRecommendations_js_2.IExtensionIgnoredRecommendationsService).toggleGlobalIgnoredRecommendation(id, true)
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.undoIgnoredRecommendation',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.undoIgnoredRecommendation', "Undo Ignored Recommendation"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '3_recommendations',
                when: contextkey_js_1.ContextKeyExpr.has('isUserIgnoredRecommendation'),
                order: 1
            },
            run: async (accessor, id) => accessor.get(extensionRecommendations_js_2.IExtensionIgnoredRecommendationsService).toggleGlobalIgnoredRecommendation(id, false)
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.addExtensionToWorkspaceRecommendations',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.addExtensionToWorkspaceRecommendations', "Add to Workspace Recommendations"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '3_recommendations',
                when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.WorkbenchStateContext.notEqualsTo('empty'), contextkey_js_1.ContextKeyExpr.has('isBuiltinExtension').negate(), contextkey_js_1.ContextKeyExpr.has('isExtensionWorkspaceRecommended').negate(), contextkey_js_1.ContextKeyExpr.has('isUserIgnoredRecommendation').negate(), contextkey_js_1.ContextKeyExpr.notEquals('extensionSource', 'resource')),
                order: 2
            },
            run: (accessor, id) => accessor.get(workspaceExtensionsConfig_js_1.IWorkspaceExtensionsConfigService).toggleRecommendation(id)
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.removeExtensionFromWorkspaceRecommendations',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.removeExtensionFromWorkspaceRecommendations', "Remove from Workspace Recommendations"),
            menu: {
                id: actions_js_1.MenuId.ExtensionContext,
                group: '3_recommendations',
                when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.WorkbenchStateContext.notEqualsTo('empty'), contextkey_js_1.ContextKeyExpr.has('isBuiltinExtension').negate(), contextkey_js_1.ContextKeyExpr.has('isExtensionWorkspaceRecommended')),
                order: 2
            },
            run: (accessor, id) => accessor.get(workspaceExtensionsConfig_js_1.IWorkspaceExtensionsConfigService).toggleRecommendation(id)
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.addToWorkspaceRecommendations',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.addToWorkspaceRecommendations', "Add Extension to Workspace Recommendations"),
            category: extensions_js_3.EXTENSIONS_CATEGORY,
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.WorkbenchStateContext.isEqualTo('workspace'), contextkey_js_1.ContextKeyExpr.equals('resourceScheme', network_js_1.Schemas.extension)),
            },
            async run(accessor) {
                const editorService = accessor.get(editorService_js_1.IEditorService);
                const workspaceExtensionsConfigService = accessor.get(workspaceExtensionsConfig_js_1.IWorkspaceExtensionsConfigService);
                if (!(editorService.activeEditor instanceof extensionsInput_js_1.ExtensionsInput)) {
                    return;
                }
                const extensionId = editorService.activeEditor.extension.identifier.id.toLowerCase();
                const recommendations = await workspaceExtensionsConfigService.getRecommendations();
                if (recommendations.includes(extensionId)) {
                    return;
                }
                await workspaceExtensionsConfigService.toggleRecommendation(extensionId);
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.addToWorkspaceFolderRecommendations',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.addToWorkspaceFolderRecommendations', "Add Extension to Workspace Folder Recommendations"),
            category: extensions_js_3.EXTENSIONS_CATEGORY,
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.WorkbenchStateContext.isEqualTo('folder'), contextkey_js_1.ContextKeyExpr.equals('resourceScheme', network_js_1.Schemas.extension)),
            },
            run: () => this.commandService.executeCommand('workbench.extensions.action.addToWorkspaceRecommendations')
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.addToWorkspaceIgnoredRecommendations',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.addToWorkspaceIgnoredRecommendations', "Add Extension to Workspace Ignored Recommendations"),
            category: extensions_js_3.EXTENSIONS_CATEGORY,
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.WorkbenchStateContext.isEqualTo('workspace'), contextkey_js_1.ContextKeyExpr.equals('resourceScheme', network_js_1.Schemas.extension)),
            },
            async run(accessor) {
                const editorService = accessor.get(editorService_js_1.IEditorService);
                const workspaceExtensionsConfigService = accessor.get(workspaceExtensionsConfig_js_1.IWorkspaceExtensionsConfigService);
                if (!(editorService.activeEditor instanceof extensionsInput_js_1.ExtensionsInput)) {
                    return;
                }
                const extensionId = editorService.activeEditor.extension.identifier.id.toLowerCase();
                const unwantedRecommendations = await workspaceExtensionsConfigService.getUnwantedRecommendations();
                if (unwantedRecommendations.includes(extensionId)) {
                    return;
                }
                await workspaceExtensionsConfigService.toggleUnwantedRecommendation(extensionId);
            }
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.addToWorkspaceFolderIgnoredRecommendations',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.addToWorkspaceFolderIgnoredRecommendations', "Add Extension to Workspace Folder Ignored Recommendations"),
            category: extensions_js_3.EXTENSIONS_CATEGORY,
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: contextkey_js_1.ContextKeyExpr.and(contextkeys_js_1.WorkbenchStateContext.isEqualTo('folder'), contextkey_js_1.ContextKeyExpr.equals('resourceScheme', network_js_1.Schemas.extension)),
            },
            run: () => this.commandService.executeCommand('workbench.extensions.action.addToWorkspaceIgnoredRecommendations')
        });
        this.registerExtensionAction({
            id: extensionsActions_js_1.ConfigureWorkspaceRecommendedExtensionsAction.ID,
            title: { value: extensionsActions_js_1.ConfigureWorkspaceRecommendedExtensionsAction.LABEL, original: 'Configure Recommended Extensions (Workspace)' },
            category: extensions_js_3.EXTENSIONS_CATEGORY,
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: contextkeys_js_1.WorkbenchStateContext.isEqualTo('workspace'),
            },
            run: () => runAction(this.instantiationService.createInstance(extensionsActions_js_1.ConfigureWorkspaceRecommendedExtensionsAction, extensionsActions_js_1.ConfigureWorkspaceRecommendedExtensionsAction.ID, extensionsActions_js_1.ConfigureWorkspaceRecommendedExtensionsAction.LABEL))
        });
        this.registerExtensionAction({
            id: 'workbench.extensions.action.manageTrustedPublishers',
            title: (0, nls_js_1.localize2)('workbench.extensions.action.manageTrustedPublishers', "Manage Trusted Extension Publishers"),
            category: extensions_js_3.EXTENSIONS_CATEGORY,
            f1: true,
            run: async (accessor) => {
                const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
                const extensionManagementService = accessor.get(extensionManagement_js_2.IWorkbenchExtensionManagementService);
                const trustedPublishers = extensionManagementService.getTrustedPublishers();
                const trustedPublisherItems = trustedPublishers.map(publisher => ({
                    id: publisher.publisher,
                    label: publisher.publisherDisplayName,
                    description: publisher.publisher,
                    picked: true,
                })).sort((a, b) => a.label.localeCompare(b.label));
                const result = await quickInputService.pick(trustedPublisherItems, {
                    canPickMany: true,
                    title: (0, nls_js_1.localize)('trustedPublishers', "Manage Trusted Extension Publishers"),
                    placeHolder: (0, nls_js_1.localize)('trustedPublishersPlaceholder', "Choose which publishers to trust"),
                });
                if (result) {
                    const untrustedPublishers = [];
                    for (const { publisher } of trustedPublishers) {
                        if (!result.some(r => r.id === publisher)) {
                            untrustedPublishers.push(publisher);
                        }
                    }
                    trustedPublishers.filter(publisher => !result.some(r => r.id === publisher.publisher));
                    extensionManagementService.untrustPublishers(...untrustedPublishers);
                }
            }
        });
    }
    registerExtensionAction(extensionActionOptions) {
        const menus = extensionActionOptions.menu ? Array.isArray(extensionActionOptions.menu) ? extensionActionOptions.menu : [extensionActionOptions.menu] : [];
        let menusWithOutTitles = [];
        const menusWithTitles = [];
        if (extensionActionOptions.menuTitles) {
            for (let index = 0; index < menus.length; index++) {
                const menu = menus[index];
                const menuTitle = extensionActionOptions.menuTitles[menu.id.id];
                if (menuTitle) {
                    menusWithTitles.push({ id: menu.id, item: { ...menu, command: { id: extensionActionOptions.id, title: menuTitle } } });
                }
                else {
                    menusWithOutTitles.push(menu);
                }
            }
        }
        else {
            menusWithOutTitles = menus;
        }
        const disposables = new lifecycle_js_1.DisposableStore();
        disposables.add((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    ...extensionActionOptions,
                    menu: menusWithOutTitles
                });
            }
            run(accessor, ...args) {
                return extensionActionOptions.run(accessor, ...args);
            }
        }));
        if (menusWithTitles.length) {
            disposables.add(actions_js_1.MenuRegistry.appendMenuItems(menusWithTitles));
        }
        return disposables;
    }
}
class ExtensionStorageCleaner {
    constructor(extensionManagementService, storageService) {
        extensionStorage_js_1.ExtensionStorageService.removeOutdatedExtensionVersions(extensionManagementService, storageService);
    }
}
class TrustedPublishersInitializer {
    constructor(extensionManagementService, userDataProfilesService, productService, storageService) {
        const trustedPublishersInitStatusKey = 'trusted-publishers-init-migration';
        if (!storageService.get(trustedPublishersInitStatusKey, storage_js_1.StorageScope.APPLICATION)) {
            for (const profile of userDataProfilesService.profiles) {
                extensionManagementService.getInstalled(extensions_js_1.ExtensionType.User, profile.extensionsResource)
                    .then(async (extensions) => {
                    const trustedPublishers = new Map();
                    for (const extension of extensions) {
                        if (!extension.publisherDisplayName) {
                            continue;
                        }
                        const publisher = extension.manifest.publisher.toLowerCase();
                        if (productService.trustedExtensionPublishers?.includes(publisher)
                            || (extension.publisherDisplayName && productService.trustedExtensionPublishers?.includes(extension.publisherDisplayName.toLowerCase()))) {
                            continue;
                        }
                        trustedPublishers.set(publisher, { publisher, publisherDisplayName: extension.publisherDisplayName });
                    }
                    if (trustedPublishers.size) {
                        extensionManagementService.trustPublishers(...trustedPublishers.values());
                    }
                    storageService.store(trustedPublishersInitStatusKey, 'true', storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
                });
            }
        }
    }
}
class ExtensionToolsContribution extends lifecycle_js_1.Disposable {
    constructor(toolsService, instantiationService) {
        super();
        const searchExtensionsTool = instantiationService.createInstance(searchExtensionsTool_js_1.SearchExtensionsTool);
        this._register(toolsService.registerTool(searchExtensionsTool_js_1.SearchExtensionsToolData, searchExtensionsTool));
        this._register(toolsService.vscodeToolSet.addTool(searchExtensionsTool_js_1.SearchExtensionsToolData));
    }
}
ExtensionToolsContribution.ID = 'extensions.chat.toolsContribution';
const workbenchRegistry = platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench);
workbenchRegistry.registerWorkbenchContribution(ExtensionsContributions, lifecycle_js_2.LifecyclePhase.Restored);
workbenchRegistry.registerWorkbenchContribution(extensionsViewlet_js_1.StatusUpdater, lifecycle_js_2.LifecyclePhase.Eventually);
workbenchRegistry.registerWorkbenchContribution(extensionsViewlet_js_1.MaliciousExtensionChecker, lifecycle_js_2.LifecyclePhase.Eventually);
workbenchRegistry.registerWorkbenchContribution(extensionsUtils_js_1.KeymapExtensions, lifecycle_js_2.LifecyclePhase.Restored);
workbenchRegistry.registerWorkbenchContribution(extensionsViewlet_js_1.ExtensionsViewletViewsContribution, lifecycle_js_2.LifecyclePhase.Restored);
workbenchRegistry.registerWorkbenchContribution(extensionsActivationProgress_js_1.ExtensionActivationProgress, lifecycle_js_2.LifecyclePhase.Eventually);
workbenchRegistry.registerWorkbenchContribution(extensionsDependencyChecker_js_1.ExtensionDependencyChecker, lifecycle_js_2.LifecyclePhase.Eventually);
workbenchRegistry.registerWorkbenchContribution(extensionEnablementWorkspaceTrustTransitionParticipant_js_1.ExtensionEnablementWorkspaceTrustTransitionParticipant, lifecycle_js_2.LifecyclePhase.Restored);
workbenchRegistry.registerWorkbenchContribution(extensionsCompletionItemsProvider_js_1.ExtensionsCompletionItemsProvider, lifecycle_js_2.LifecyclePhase.Restored);
workbenchRegistry.registerWorkbenchContribution(unsupportedExtensionsMigrationContribution_js_1.UnsupportedExtensionsMigrationContrib, lifecycle_js_2.LifecyclePhase.Eventually);
workbenchRegistry.registerWorkbenchContribution(TrustedPublishersInitializer, lifecycle_js_2.LifecyclePhase.Eventually);
workbenchRegistry.registerWorkbenchContribution(extensionsViewlet_js_1.ExtensionMarketplaceStatusUpdater, lifecycle_js_2.LifecyclePhase.Eventually);
if (platform_js_1.isWeb) {
    workbenchRegistry.registerWorkbenchContribution(ExtensionStorageCleaner, lifecycle_js_2.LifecyclePhase.Eventually);
}
(0, contributions_js_1.registerWorkbenchContribution2)(ExtensionToolsContribution.ID, ExtensionToolsContribution, contributions_js_1.WorkbenchPhase.AfterRestored);
// Running Extensions
(0, actions_js_1.registerAction2)(abstractRuntimeExtensionsEditor_js_1.ShowRuntimeExtensionsAction);
(0, actions_js_1.registerAction2)(class ExtensionsGallerySignInAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.extensions.actions.gallery.signIn',
            title: (0, nls_js_1.localize2)('signInToMarketplace', 'Sign in to access Extensions Marketplace'),
            menu: {
                id: actions_js_1.MenuId.AccountsContext,
                when: extensions_js_3.CONTEXT_EXTENSIONS_GALLERY_STATUS.isEqualTo(extensionGalleryManifest_js_1.ExtensionGalleryManifestStatus.RequiresSignIn)
            },
        });
    }
    run(accessor) {
        return accessor.get(commands_js_1.ICommandService).executeCommand(defaultAccount_js_1.DEFAULT_ACCOUNT_SIGN_IN_COMMAND);
    }
});
platform_js_2.Registry.as(configuration_js_1.Extensions.ConfigurationMigration)
    .registerConfigurationMigrations([{
        key: extensions_js_3.AutoUpdateConfigurationKey,
        migrateFn: (value, accessor) => {
            if (value === 'onlySelectedExtensions') {
                return { value: false };
            }
            return [];
        }
    }]);
