"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../nls.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const contributions_js_1 = require("../../../common/contributions.js");
const signOutOfAccountAction_js_1 = require("./actions/signOutOfAccountAction.js");
const environmentService_js_1 = require("../../../services/environment/browser/environmentService.js");
const extensionFeatures_js_1 = require("../../../services/extensionManagement/common/extensionFeatures.js");
const manageTrustedExtensionsForAccountAction_js_1 = require("./actions/manageTrustedExtensionsForAccountAction.js");
const manageAccountPreferencesForExtensionAction_js_1 = require("./actions/manageAccountPreferencesForExtensionAction.js");
const manageAccountPreferencesForMcpServerAction_js_1 = require("./actions/manageAccountPreferencesForMcpServerAction.js");
const manageTrustedMcpServersForAccountAction_js_1 = require("./actions/manageTrustedMcpServersForAccountAction.js");
const manageDynamicAuthenticationProvidersAction_js_1 = require("./actions/manageDynamicAuthenticationProvidersAction.js");
const manageAccountsAction_js_1 = require("./actions/manageAccountsAction.js");
const codeExchangeProxyCommand = commands_js_1.CommandsRegistry.registerCommand('workbench.getCodeExchangeProxyEndpoints', function (accessor, _) {
    const environmentService = accessor.get(environmentService_js_1.IBrowserWorkbenchEnvironmentService);
    return environmentService.options?.codeExchangeProxyEndpoints;
});
class AuthenticationDataRenderer extends lifecycle_js_1.Disposable {
    constructor() {
        super(...arguments);
        this.type = 'table';
    }
    shouldRender(manifest) {
        return !!manifest.contributes?.authentication;
    }
    render(manifest) {
        const authentication = manifest.contributes?.authentication || [];
        if (!authentication.length) {
            return { data: { headers: [], rows: [] }, dispose: () => { } };
        }
        const headers = [
            (0, nls_js_1.localize)('authenticationlabel', "Label"),
            (0, nls_js_1.localize)('authenticationid', "ID"),
            (0, nls_js_1.localize)('authenticationMcpAuthorizationServers', "MCP Authorization Servers")
        ];
        const rows = authentication
            .sort((a, b) => a.label.localeCompare(b.label))
            .map(auth => {
            return [
                auth.label,
                auth.id,
                (auth.authorizationServerGlobs ?? []).join(',\n')
            ];
        });
        return {
            data: {
                headers,
                rows
            },
            dispose: () => { }
        };
    }
}
const extensionFeature = platform_js_1.Registry.as(extensionFeatures_js_1.Extensions.ExtensionFeaturesRegistry).registerExtensionFeature({
    id: 'authentication',
    label: (0, nls_js_1.localize)('authentication', "Authentication"),
    access: {
        canToggle: false
    },
    renderer: new descriptors_js_1.SyncDescriptor(AuthenticationDataRenderer),
});
class AuthenticationContribution extends lifecycle_js_1.Disposable {
    constructor() {
        super();
        this._register(codeExchangeProxyCommand);
        this._register(extensionFeature);
        this._registerActions();
    }
    _registerActions() {
        this._register((0, actions_js_1.registerAction2)(manageAccountsAction_js_1.ManageAccountsAction));
        this._register((0, actions_js_1.registerAction2)(signOutOfAccountAction_js_1.SignOutOfAccountAction));
        this._register((0, actions_js_1.registerAction2)(manageTrustedExtensionsForAccountAction_js_1.ManageTrustedExtensionsForAccountAction));
        this._register((0, actions_js_1.registerAction2)(manageAccountPreferencesForExtensionAction_js_1.ManageAccountPreferencesForExtensionAction));
        this._register((0, actions_js_1.registerAction2)(manageTrustedMcpServersForAccountAction_js_1.ManageTrustedMcpServersForAccountAction));
        this._register((0, actions_js_1.registerAction2)(manageAccountPreferencesForMcpServerAction_js_1.ManageAccountPreferencesForMcpServerAction));
        this._register((0, actions_js_1.registerAction2)(manageDynamicAuthenticationProvidersAction_js_1.RemoveDynamicAuthenticationProvidersAction));
    }
}
AuthenticationContribution.ID = 'workbench.contrib.authentication';
class AuthenticationUsageContribution {
    constructor(_authenticationUsageService) {
        this._authenticationUsageService = _authenticationUsageService;
        this._initializeExtensionUsageCache();
    }
    async _initializeExtensionUsageCache() {
        await this._authenticationUsageService.initializeExtensionUsageCache();
    }
}
AuthenticationUsageContribution.ID = 'workbench.contrib.authenticationUsage';
// class AuthenticationExtensionsContribution extends Disposable implements IWorkbenchContribution {
// 	static ID = 'workbench.contrib.authenticationExtensions';
// 	constructor(
// 		@IExtensionService private readonly _extensionService: IExtensionService,
// 		@IAuthenticationQueryService private readonly _authenticationQueryService: IAuthenticationQueryService,
// 		@IAuthenticationService private readonly _authenticationService: IAuthenticationService
// 	) {
// 		super();
// 		void this.run();
// 		this._register(this._extensionService.onDidChangeExtensions(this._onDidChangeExtensions, this));
// 		this._register(
// 			Event.any(
// 				this._authenticationService.onDidChangeDeclaredProviders,
// 				this._authenticationService.onDidRegisterAuthenticationProvider
// 			)(() => this._cleanupRemovedExtensions())
// 		);
// 	}
// 	async run(): Promise<void> {
// 		await this._extensionService.whenInstalledExtensionsRegistered();
// 		this._cleanupRemovedExtensions();
// 	}
// 	private _onDidChangeExtensions(delta: { readonly added: readonly IExtensionDescription[]; readonly removed: readonly IExtensionDescription[] }): void {
// 		if (delta.removed.length > 0) {
// 			this._cleanupRemovedExtensions(delta.removed);
// 		}
// 	}
// 	private _cleanupRemovedExtensions(removedExtensions?: readonly IExtensionDescription[]): void {
// 		const extensionIdsToRemove = removedExtensions
// 			? new Set(removedExtensions.map(e => e.identifier.value))
// 			: new Set(this._extensionService.extensions.map(e => e.identifier.value));
// 		// If we are cleaning up specific removed extensions, we only remove those.
// 		const isTargetedCleanup = !!removedExtensions;
// 		const providerIds = this._authenticationQueryService.getProviderIds();
// 		for (const providerId of providerIds) {
// 			this._authenticationQueryService.provider(providerId).forEachAccount(account => {
// 				account.extensions().forEach(extension => {
// 					const shouldRemove = isTargetedCleanup
// 						? extensionIdsToRemove.has(extension.extensionId)
// 						: !extensionIdsToRemove.has(extension.extensionId);
// 					if (shouldRemove) {
// 						extension.removeUsage();
// 						extension.setAccessAllowed(false);
// 					}
// 				});
// 			});
// 		}
// 	}
// }
// class AuthenticationMcpContribution extends Disposable implements IWorkbenchContribution {
// 	static ID = 'workbench.contrib.authenticationMcp';
// 	constructor(
// 		@IMcpRegistry private readonly _mcpRegistry: IMcpRegistry,
// 		@IAuthenticationQueryService private readonly _authenticationQueryService: IAuthenticationQueryService,
// 		@IAuthenticationService private readonly _authenticationService: IAuthenticationService
// 	) {
// 		super();
// 		this._cleanupRemovedMcpServers();
// 		// Listen for MCP collections changes using autorun with observables
// 		this._register(autorun(reader => {
// 			// Read the collections observable to register dependency
// 			this._mcpRegistry.collections.read(reader);
// 			// Schedule cleanup for next tick to avoid running during observable updates
// 			queueMicrotask(() => this._cleanupRemovedMcpServers());
// 		}));
// 		this._register(
// 			Event.any(
// 				this._authenticationService.onDidChangeDeclaredProviders,
// 				this._authenticationService.onDidRegisterAuthenticationProvider
// 			)(() => this._cleanupRemovedMcpServers())
// 		);
// 	}
// 	private _cleanupRemovedMcpServers(): void {
// 		const currentServerIds = new Set(this._mcpRegistry.collections.get().flatMap(c => c.serverDefinitions.get()).map(s => s.id));
// 		const providerIds = this._authenticationQueryService.getProviderIds();
// 		for (const providerId of providerIds) {
// 			this._authenticationQueryService.provider(providerId).forEachAccount(account => {
// 				account.mcpServers().forEach(server => {
// 					if (!currentServerIds.has(server.mcpServerId)) {
// 						server.removeUsage();
// 						server.setAccessAllowed(false);
// 					}
// 				});
// 			});
// 		}
// 	}
// }
(0, contributions_js_1.registerWorkbenchContribution2)(AuthenticationContribution.ID, AuthenticationContribution, contributions_js_1.WorkbenchPhase.AfterRestored);
(0, contributions_js_1.registerWorkbenchContribution2)(AuthenticationUsageContribution.ID, AuthenticationUsageContribution, contributions_js_1.WorkbenchPhase.Eventually);
// registerWorkbenchContribution2(AuthenticationExtensionsContribution.ID, AuthenticationExtensionsContribution, WorkbenchPhase.Eventually);
// registerWorkbenchContribution2(AuthenticationMcpContribution.ID, AuthenticationMcpContribution, WorkbenchPhase.Eventually);
