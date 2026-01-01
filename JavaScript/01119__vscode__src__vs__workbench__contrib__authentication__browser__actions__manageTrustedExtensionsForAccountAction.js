"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ManageTrustedExtensionsForAccountAction = void 0;
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const date_js_1 = require("../../../../../base/common/date.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const nls_js_1 = require("../../../../../nls.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const instantiation_js_1 = require("../../../../../platform/instantiation/common/instantiation.js");
class ManageTrustedExtensionsForAccountAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: '_manageTrustedExtensionsForAccount',
            title: (0, nls_js_1.localize2)('manageTrustedExtensionsForAccount', "Manage Trusted Extensions For Account"),
            category: (0, nls_js_1.localize2)('accounts', "Accounts"),
            f1: true
        });
    }
    run(accessor, options) {
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        return instantiationService.createInstance(ManageTrustedExtensionsForAccountActionImpl).run(options);
    }
}
exports.ManageTrustedExtensionsForAccountAction = ManageTrustedExtensionsForAccountAction;
class ManageTrustedExtensionsForAccountActionImpl {
    constructor(_extensionService, _dialogService, _quickInputService, _authenticationService, _authenticationQueryService, _commandService, _extensionsWorkbenchService) {
        this._extensionService = _extensionService;
        this._dialogService = _dialogService;
        this._quickInputService = _quickInputService;
        this._authenticationService = _authenticationService;
        this._authenticationQueryService = _authenticationQueryService;
        this._commandService = _commandService;
        this._extensionsWorkbenchService = _extensionsWorkbenchService;
        this._viewDetailsButton = {
            tooltip: (0, nls_js_1.localize)('viewExtensionDetails', "View extension details"),
            iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.info),
        };
        this._managePreferencesButton = {
            tooltip: (0, nls_js_1.localize)('accountPreferences', "Manage account preferences for this extension"),
            iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.settingsGear),
        };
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
            placeHolder: (0, nls_js_1.localize)('pickAccount', "Pick an account to manage trusted extensions for"),
            matchOnDescription: true,
        });
        return pick ? this._authenticationQueryService.provider(pick.providerId).account(pick.label) : undefined;
    }
    async _getAllAvailableAccounts() {
        const accounts = [];
        for (const providerId of this._authenticationService.getProviderIds()) {
            const provider = this._authenticationService.getProvider(providerId);
            const sessions = await this._authenticationService.getSessions(providerId);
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
        const allowedExtensions = accountQuery.extensions().getAllowedExtensions();
        const extensionIdToDisplayName = new Map();
        // Get display names for all allowed extensions
        const resolvedExtensions = await Promise.all(allowedExtensions.map(ext => this._extensionService.getExtension(ext.id)));
        resolvedExtensions.forEach((resolved, i) => {
            if (resolved) {
                extensionIdToDisplayName.set(allowedExtensions[i].id, resolved.displayName || resolved.name);
            }
        });
        // Filter out extensions that are not currently installed and enrich with display names
        const filteredExtensions = allowedExtensions
            .filter(ext => extensionIdToDisplayName.has(ext.id))
            .map(ext => {
            const usage = accountQuery.extension(ext.id).getUsage();
            return {
                ...ext,
                // Use the extension display name from the extension service
                name: extensionIdToDisplayName.get(ext.id),
                lastUsed: usage.length > 0 ? Math.max(...usage.map(u => u.lastUsed)) : ext.lastUsed
            };
        });
        if (!filteredExtensions.length) {
            this._dialogService.info((0, nls_js_1.localize)('noTrustedExtensions', "This account has not been used by any extensions."));
            return [];
        }
        const trustedExtensions = filteredExtensions.filter(e => e.trusted);
        const otherExtensions = filteredExtensions.filter(e => !e.trusted);
        const sortByLastUsed = (a, b) => (b.lastUsed || 0) - (a.lastUsed || 0);
        const _toQuickPickItem = this._toQuickPickItem.bind(this);
        return [
            ...otherExtensions.sort(sortByLastUsed).map(_toQuickPickItem),
            { type: 'separator', label: (0, nls_js_1.localize)('trustedExtensions', "Trusted by Microsoft") },
            ...trustedExtensions.sort(sortByLastUsed).map(_toQuickPickItem)
        ];
    }
    _toQuickPickItem(extension) {
        const lastUsed = extension.lastUsed;
        const description = lastUsed
            ? (0, nls_js_1.localize)({ key: 'accountLastUsedDate', comment: ['The placeholder {0} is a string with time information, such as "3 days ago"'] }, "Last used this account {0}", (0, date_js_1.fromNow)(lastUsed, true))
            : (0, nls_js_1.localize)('notUsed', "Has not used this account");
        let tooltip;
        let disabled;
        if (extension.trusted) {
            tooltip = (0, nls_js_1.localize)('trustedExtensionTooltip', "This extension is trusted by Microsoft and\nalways has access to this account");
            disabled = true;
        }
        return {
            label: extension.name,
            extension,
            description,
            tooltip,
            disabled,
            buttons: [this._viewDetailsButton, this._managePreferencesButton],
            picked: extension.allowed === undefined || extension.allowed
        };
    }
    _createQuickPick(accountQuery) {
        const disposableStore = new lifecycle_js_1.DisposableStore();
        const quickPick = disposableStore.add(this._quickInputService.createQuickPick({ useSeparators: true }));
        // Configure quick pick
        quickPick.canSelectMany = true;
        quickPick.customButton = true;
        quickPick.customLabel = (0, nls_js_1.localize)('manageTrustedExtensions.cancel', 'Cancel');
        quickPick.customButtonSecondary = true;
        quickPick.title = (0, nls_js_1.localize)('manageTrustedExtensions', "Manage Trusted Extensions");
        quickPick.placeholder = (0, nls_js_1.localize)('manageExtensions', "Choose which extensions can access this account");
        // Set up event handlers
        disposableStore.add(quickPick.onDidAccept(() => {
            const updatedAllowedList = quickPick.items
                .filter((item) => item.type !== 'separator')
                .map(i => i.extension);
            const allowedExtensionsSet = new Set(quickPick.selectedItems.map(i => i.extension));
            for (const extension of updatedAllowedList) {
                const allowed = allowedExtensionsSet.has(extension);
                accountQuery.extension(extension.id).setAccessAllowed(allowed, extension.name);
            }
            quickPick.hide();
        }));
        disposableStore.add(quickPick.onDidHide(() => disposableStore.dispose()));
        disposableStore.add(quickPick.onDidCustom(() => quickPick.hide()));
        disposableStore.add(quickPick.onDidTriggerItemButton(e => {
            if (e.button === this._managePreferencesButton) {
                this._commandService.executeCommand('_manageAccountPreferencesForExtension', e.item.extension.id, accountQuery.providerId);
            }
            else if (e.button === this._viewDetailsButton) {
                this._extensionsWorkbenchService.open(e.item.extension.id);
            }
        }));
        return quickPick;
    }
}
