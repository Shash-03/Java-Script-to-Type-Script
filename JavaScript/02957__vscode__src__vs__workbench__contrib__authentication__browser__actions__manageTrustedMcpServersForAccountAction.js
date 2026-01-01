"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ManageTrustedMcpServersForAccountAction = void 0;
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const date_js_1 = require("../../../../../base/common/date.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const nls_js_1 = require("../../../../../nls.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const instantiation_js_1 = require("../../../../../platform/instantiation/common/instantiation.js");
const chatContextKeys_js_1 = require("../../../chat/common/actions/chatContextKeys.js");
class ManageTrustedMcpServersForAccountAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: '_manageTrustedMCPServersForAccount',
            title: (0, nls_js_1.localize2)('manageTrustedMcpServersForAccount', "Manage Trusted MCP Servers For Account"),
            category: (0, nls_js_1.localize2)('accounts', "Accounts"),
            f1: true,
            precondition: chatContextKeys_js_1.ChatContextKeys.Setup.hidden.negate()
        });
    }
    run(accessor, options) {
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        return instantiationService.createInstance(ManageTrustedMcpServersForAccountActionImpl).run(options);
    }
}
exports.ManageTrustedMcpServersForAccountAction = ManageTrustedMcpServersForAccountAction;
class ManageTrustedMcpServersForAccountActionImpl {
    constructor(_mcpServerService, _dialogService, _quickInputService, _mcpServerAuthenticationService, _authenticationQueryService, _commandService) {
        this._mcpServerService = _mcpServerService;
        this._dialogService = _dialogService;
        this._quickInputService = _quickInputService;
        this._mcpServerAuthenticationService = _mcpServerAuthenticationService;
        this._authenticationQueryService = _authenticationQueryService;
        this._commandService = _commandService;
    }
    async run(options) {
        const accountQuery = await this._resolveAccountQuery(options?.providerId, options?.accountLabel);
        if (!accountQuery) {
            return;
        }
        const items = await this._getItems(accountQuery);
        if (!items.length) {
            return;
        }
        const picker = this._createQuickPick(accountQuery);
        picker.items = items;
        picker.selectedItems = items.filter((i) => i.type !== 'separator' && !!i.picked);
        picker.show();
    }
    //#region Account Query Resolution
    async _resolveAccountQuery(providerId, accountLabel) {
        if (providerId && accountLabel) {
            return this._authenticationQueryService.provider(providerId).account(accountLabel);
        }
        const accounts = await this._getAllAvailableAccounts();
        const pick = await this._quickInputService.pick(accounts, {
            placeHolder: (0, nls_js_1.localize)('pickAccount', "Pick an account to manage trusted MCP servers for"),
            matchOnDescription: true,
        });
        return pick ? this._authenticationQueryService.provider(pick.providerId).account(pick.label) : undefined;
    }
    async _getAllAvailableAccounts() {
        const accounts = [];
        for (const providerId of this._mcpServerAuthenticationService.getProviderIds()) {
            const provider = this._mcpServerAuthenticationService.getProvider(providerId);
            const sessions = await this._mcpServerAuthenticationService.getSessions(providerId);
            const uniqueLabels = new Set();
            for (const session of sessions) {
                if (!uniqueLabels.has(session.account.label)) {
                    uniqueLabels.add(session.account.label);
                    accounts.push({
                        providerId,
                        label: session.account.label,
                        description: provider.label
                    });
                }
            }
        }
        return accounts;
    }
    //#endregion
    //#region Item Retrieval and Quick Pick Creation
    async _getItems(accountQuery) {
        const allowedMcpServers = accountQuery.mcpServers().getAllowedMcpServers();
        const serverIdToLabel = new Map(this._mcpServerService.servers.get().map(s => [s.definition.id, s.definition.label]));
        const filteredMcpServers = allowedMcpServers
            // Filter out MCP servers that are not in the current list of servers
            .filter(server => serverIdToLabel.has(server.id))
            .map(server => {
            const usage = accountQuery.mcpServer(server.id).getUsage();
            return {
                ...server,
                // Use the server name from the MCP service
                name: serverIdToLabel.get(server.id),
                lastUsed: usage.length > 0 ? Math.max(...usage.map(u => u.lastUsed)) : server.lastUsed
            };
        });
        if (!filteredMcpServers.length) {
            this._dialogService.info((0, nls_js_1.localize)('noTrustedMcpServers', "This account has not been used by any MCP servers."));
            return [];
        }
        const trustedServers = filteredMcpServers.filter(s => s.trusted);
        const otherServers = filteredMcpServers.filter(s => !s.trusted);
        const sortByLastUsed = (a, b) => (b.lastUsed || 0) - (a.lastUsed || 0);
        return [
            ...otherServers.sort(sortByLastUsed).map(this._toQuickPickItem),
            { type: 'separator', label: (0, nls_js_1.localize)('trustedMcpServers', "Trusted by Microsoft") },
            ...trustedServers.sort(sortByLastUsed).map(this._toQuickPickItem)
        ];
    }
    _toQuickPickItem(mcpServer) {
        const lastUsed = mcpServer.lastUsed;
        const description = lastUsed
            ? (0, nls_js_1.localize)({ key: 'accountLastUsedDate', comment: ['The placeholder {0} is a string with time information, such as "3 days ago"'] }, "Last used this account {0}", (0, date_js_1.fromNow)(lastUsed, true))
            : (0, nls_js_1.localize)('notUsed', "Has not used this account");
        let tooltip;
        let disabled;
        if (mcpServer.trusted) {
            tooltip = (0, nls_js_1.localize)('trustedMcpServerTooltip', "This MCP server is trusted by Microsoft and\nalways has access to this account");
            disabled = true;
        }
        return {
            label: mcpServer.name,
            mcpServer,
            description,
            tooltip,
            disabled,
            buttons: [{
                    tooltip: (0, nls_js_1.localize)('accountPreferences', "Manage account preferences for this MCP server"),
                    iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.settingsGear),
                }],
            picked: mcpServer.allowed === undefined || mcpServer.allowed
        };
    }
    _createQuickPick(accountQuery) {
        const disposableStore = new lifecycle_js_1.DisposableStore();
        const quickPick = disposableStore.add(this._quickInputService.createQuickPick({ useSeparators: true }));
        // Configure quick pick
        quickPick.canSelectMany = true;
        quickPick.customButton = true;
        quickPick.customLabel = (0, nls_js_1.localize)('manageTrustedMcpServers.cancel', 'Cancel');
        quickPick.customButtonSecondary = true;
        quickPick.title = (0, nls_js_1.localize)('manageTrustedMcpServers', "Manage Trusted MCP Servers");
        quickPick.placeholder = (0, nls_js_1.localize)('manageMcpServers', "Choose which MCP servers can access this account");
        // Set up event handlers
        disposableStore.add(quickPick.onDidAccept(() => {
            quickPick.hide();
            const allServers = quickPick.items
                .filter((item) => item.type !== 'separator')
                .map((i) => i.mcpServer);
            const selectedServers = new Set(quickPick.selectedItems.map((i) => i.mcpServer));
            for (const mcpServer of allServers) {
                const isAllowed = selectedServers.has(mcpServer);
                accountQuery.mcpServer(mcpServer.id).setAccessAllowed(isAllowed, mcpServer.name);
            }
        }));
        disposableStore.add(quickPick.onDidHide(() => disposableStore.dispose()));
        disposableStore.add(quickPick.onDidCustom(() => quickPick.hide()));
        disposableStore.add(quickPick.onDidTriggerItemButton((e) => this._commandService.executeCommand('_manageAccountPreferencesForMcpServer', e.item.mcpServer.id, accountQuery.providerId)));
        return quickPick;
    }
}
