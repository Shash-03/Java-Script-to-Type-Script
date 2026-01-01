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
exports.SwitchProductQualityContribution = exports.UpdateContribution = exports.ProductContribution = exports.DOWNLOAD_URL = exports.RELEASE_NOTES_URL = exports.MAJOR_MINOR_UPDATE_AVAILABLE = exports.CONTEXT_UPDATE_STATE = void 0;
exports.showReleaseNotesInEditor = showReleaseNotesInEditor;
const nls = __importStar(require("../../../../nls.js"));
const severity_js_1 = __importDefault(require("../../../../base/common/severity.js"));
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const activity_js_1 = require("../../../services/activity/common/activity.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const opener_js_1 = require("../../../../platform/opener/common/opener.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const update_js_1 = require("../../../../platform/update/common/update.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const releaseNotesEditor_js_1 = require("./releaseNotesEditor.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const productService_js_1 = require("../../../../platform/product/common/productService.js");
const userDataSync_js_1 = require("../../../../platform/userDataSync/common/userDataSync.js");
const contextkeys_js_1 = require("../../../../platform/contextkey/common/contextkeys.js");
const async_js_1 = require("../../../../base/common/async.js");
const userDataSync_js_2 = require("../../../services/userDataSync/common/userDataSync.js");
const event_js_1 = require("../../../../base/common/event.js");
const actions_js_2 = require("../../../../base/common/actions.js");
exports.CONTEXT_UPDATE_STATE = new contextkey_js_1.RawContextKey('updateState', update_js_1.StateType.Uninitialized);
exports.MAJOR_MINOR_UPDATE_AVAILABLE = new contextkey_js_1.RawContextKey('majorMinorUpdateAvailable', false);
exports.RELEASE_NOTES_URL = new contextkey_js_1.RawContextKey('releaseNotesUrl', '');
exports.DOWNLOAD_URL = new contextkey_js_1.RawContextKey('downloadUrl', '');
let releaseNotesManager = undefined;
function showReleaseNotesInEditor(instantiationService, version, useCurrentFile) {
    if (!releaseNotesManager) {
        releaseNotesManager = instantiationService.createInstance(releaseNotesEditor_js_1.ReleaseNotesManager);
    }
    return releaseNotesManager.show(version, useCurrentFile);
}
async function openLatestReleaseNotesInBrowser(accessor) {
    const openerService = accessor.get(opener_js_1.IOpenerService);
    const productService = accessor.get(productService_js_1.IProductService);
    if (productService.releaseNotesUrl) {
        const uri = uri_js_1.URI.parse(productService.releaseNotesUrl);
        await openerService.open(uri);
    }
    else {
        throw new Error(nls.localize('update.noReleaseNotesOnline', "This version of {0} does not have release notes online", productService.nameLong));
    }
}
async function showReleaseNotes(accessor, version) {
    const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
    try {
        await showReleaseNotesInEditor(instantiationService, version, false);
    }
    catch (err) {
        try {
            await instantiationService.invokeFunction(openLatestReleaseNotesInBrowser);
        }
        catch (err2) {
            throw new Error(`${err.message} and ${err2.message}`);
        }
    }
}
function parseVersion(version) {
    const match = /([0-9]+)\.([0-9]+)\.([0-9]+)/.exec(version);
    if (!match) {
        return undefined;
    }
    return {
        major: parseInt(match[1]),
        minor: parseInt(match[2]),
        patch: parseInt(match[3])
    };
}
function isMajorMinorUpdate(before, after) {
    return before.major < after.major || before.minor < after.minor;
}
class ProductContribution {
    constructor(storageService, instantiationService, notificationService, environmentService, openerService, configurationService, hostService, productService, contextKeyService) {
        if (productService.releaseNotesUrl) {
            const releaseNotesUrlKey = exports.RELEASE_NOTES_URL.bindTo(contextKeyService);
            releaseNotesUrlKey.set(productService.releaseNotesUrl);
        }
        if (productService.downloadUrl) {
            const downloadUrlKey = exports.DOWNLOAD_URL.bindTo(contextKeyService);
            downloadUrlKey.set(productService.downloadUrl);
        }
        if (platform_js_1.isWeb) {
            return;
        }
        hostService.hadLastFocus().then(async (hadLastFocus) => {
            if (!hadLastFocus) {
                return;
            }
            const lastVersion = parseVersion(storageService.get(ProductContribution.KEY, storage_js_1.StorageScope.APPLICATION, ''));
            const currentVersion = parseVersion(productService.version);
            const shouldShowReleaseNotes = configurationService.getValue('update.showReleaseNotes');
            const releaseNotesUrl = productService.releaseNotesUrl;
            // was there a major/minor update? if so, open release notes
            if (shouldShowReleaseNotes && !environmentService.skipReleaseNotes && releaseNotesUrl && lastVersion && currentVersion && isMajorMinorUpdate(lastVersion, currentVersion)) {
                showReleaseNotesInEditor(instantiationService, productService.version, false)
                    .then(undefined, () => {
                    notificationService.prompt(severity_js_1.default.Info, nls.localize('read the release notes', "Welcome to {0} v{1}! Would you like to read the Release Notes?", productService.nameLong, productService.version), [{
                            label: nls.localize('releaseNotes', "Release Notes"),
                            run: () => {
                                const uri = uri_js_1.URI.parse(releaseNotesUrl);
                                openerService.open(uri);
                            }
                        }], { priority: notification_js_1.NotificationPriority.OPTIONAL });
                });
            }
            storageService.store(ProductContribution.KEY, productService.version, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        });
    }
}
exports.ProductContribution = ProductContribution;
ProductContribution.KEY = 'releaseNotes/lastVersion';
class UpdateContribution extends lifecycle_js_1.Disposable {
    constructor(storageService, instantiationService, notificationService, dialogService, updateService, activityService, contextKeyService, productService, openerService, configurationService, hostService) {
        super();
        this.storageService = storageService;
        this.instantiationService = instantiationService;
        this.notificationService = notificationService;
        this.dialogService = dialogService;
        this.updateService = updateService;
        this.activityService = activityService;
        this.contextKeyService = contextKeyService;
        this.productService = productService;
        this.openerService = openerService;
        this.configurationService = configurationService;
        this.hostService = hostService;
        this.badgeDisposable = this._register(new lifecycle_js_1.MutableDisposable());
        this.state = updateService.state;
        this.updateStateContextKey = exports.CONTEXT_UPDATE_STATE.bindTo(this.contextKeyService);
        this.majorMinorUpdateAvailableContextKey = exports.MAJOR_MINOR_UPDATE_AVAILABLE.bindTo(this.contextKeyService);
        this._register(updateService.onStateChange(this.onUpdateStateChange, this));
        this.onUpdateStateChange(this.updateService.state);
        /*
        The `update/lastKnownVersion` and `update/updateNotificationTime` storage keys are used in
        combination to figure out when to show a message to the user that he should update.

        This message should appear if the user has received an update notification but hasn't
        updated since 5 days.
        */
        const currentVersion = this.productService.commit;
        const lastKnownVersion = this.storageService.get('update/lastKnownVersion', storage_js_1.StorageScope.APPLICATION);
        // if current version != stored version, clear both fields
        if (currentVersion !== lastKnownVersion) {
            this.storageService.remove('update/lastKnownVersion', storage_js_1.StorageScope.APPLICATION);
            this.storageService.remove('update/updateNotificationTime', storage_js_1.StorageScope.APPLICATION);
        }
        this.registerGlobalActivityActions();
    }
    async onUpdateStateChange(state) {
        this.updateStateContextKey.set(state.type);
        switch (state.type) {
            case update_js_1.StateType.Disabled:
                if (state.reason === update_js_1.DisablementReason.RunningAsAdmin) {
                    this.notificationService.notify({
                        severity: notification_js_1.Severity.Info,
                        message: nls.localize('update service disabled', "Updates are disabled because you are running the user-scope installation of {0} as Administrator.", this.productService.nameLong),
                        actions: {
                            primary: [
                                (0, actions_js_2.toAction)({
                                    id: '',
                                    label: nls.localize('learn more', "Learn More"),
                                    run: () => this.openerService.open('https://aka.ms/vscode-windows-setup')
                                })
                            ]
                        },
                        neverShowAgain: { id: 'no-updates-running-as-admin', }
                    });
                }
                break;
            case update_js_1.StateType.Idle:
                if (state.error) {
                    this.onError(state.error);
                }
                else if (this.state.type === update_js_1.StateType.CheckingForUpdates && this.state.explicit && await this.hostService.hadLastFocus()) {
                    this.onUpdateNotAvailable();
                }
                break;
            case update_js_1.StateType.AvailableForDownload:
                this.onUpdateAvailable(state.update);
                break;
            case update_js_1.StateType.Downloaded:
                this.onUpdateDownloaded(state.update);
                break;
            case update_js_1.StateType.Ready: {
                const productVersion = state.update.productVersion;
                if (productVersion) {
                    const currentVersion = parseVersion(this.productService.version);
                    const nextVersion = parseVersion(productVersion);
                    this.majorMinorUpdateAvailableContextKey.set(Boolean(currentVersion && nextVersion && isMajorMinorUpdate(currentVersion, nextVersion)));
                    this.onUpdateReady(state.update);
                }
                break;
            }
        }
        let badge = undefined;
        if (state.type === update_js_1.StateType.AvailableForDownload || state.type === update_js_1.StateType.Downloaded || state.type === update_js_1.StateType.Ready) {
            badge = new activity_js_1.NumberBadge(1, () => nls.localize('updateIsReady', "New {0} update available.", this.productService.nameShort));
        }
        else if (state.type === update_js_1.StateType.CheckingForUpdates) {
            badge = new activity_js_1.ProgressBadge(() => nls.localize('checkingForUpdates', "Checking for {0} updates...", this.productService.nameShort));
        }
        else if (state.type === update_js_1.StateType.Downloading) {
            badge = new activity_js_1.ProgressBadge(() => nls.localize('downloading', "Downloading {0} update...", this.productService.nameShort));
        }
        else if (state.type === update_js_1.StateType.Updating) {
            badge = new activity_js_1.ProgressBadge(() => nls.localize('updating', "Updating {0}...", this.productService.nameShort));
        }
        this.badgeDisposable.clear();
        if (badge) {
            this.badgeDisposable.value = this.activityService.showGlobalActivity({ badge });
        }
        this.state = state;
    }
    onError(error) {
        if (/The request timed out|The network connection was lost/i.test(error)) {
            return;
        }
        error = error.replace(/See https:\/\/github\.com\/Squirrel\/Squirrel\.Mac\/issues\/182 for more information/, 'This might mean the application was put on quarantine by macOS. See [this link](https://github.com/microsoft/vscode/issues/7426#issuecomment-425093469) for more information');
        this.notificationService.notify({
            severity: notification_js_1.Severity.Error,
            message: error,
            source: nls.localize('update service', "Update Service"),
        });
    }
    onUpdateNotAvailable() {
        this.dialogService.info(nls.localize('noUpdatesAvailable', "There are currently no updates available."));
    }
    // linux
    onUpdateAvailable(update) {
        if (!this.shouldShowNotification()) {
            return;
        }
        const productVersion = update.productVersion;
        if (!productVersion) {
            return;
        }
        this.notificationService.prompt(severity_js_1.default.Info, nls.localize('thereIsUpdateAvailable', "There is an available update."), [{
                label: nls.localize('download update', "Download Update"),
                run: () => this.updateService.downloadUpdate()
            }, {
                label: nls.localize('later', "Later"),
                run: () => { }
            }, {
                label: nls.localize('releaseNotes', "Release Notes"),
                run: () => {
                    this.instantiationService.invokeFunction(accessor => showReleaseNotes(accessor, productVersion));
                }
            }], { priority: notification_js_1.NotificationPriority.OPTIONAL });
    }
    // windows fast updates
    onUpdateDownloaded(update) {
        if (platform_js_1.isMacintosh) {
            return;
        }
        if (this.configurationService.getValue('update.enableWindowsBackgroundUpdates') && this.productService.target === 'user') {
            return;
        }
        if (!this.shouldShowNotification()) {
            return;
        }
        const productVersion = update.productVersion;
        if (!productVersion) {
            return;
        }
        this.notificationService.prompt(severity_js_1.default.Info, nls.localize('updateAvailable', "There's an update available: {0} {1}", this.productService.nameLong, productVersion), [{
                label: nls.localize('installUpdate', "Install Update"),
                run: () => this.updateService.applyUpdate()
            }, {
                label: nls.localize('later', "Later"),
                run: () => { }
            }, {
                label: nls.localize('releaseNotes', "Release Notes"),
                run: () => {
                    this.instantiationService.invokeFunction(accessor => showReleaseNotes(accessor, productVersion));
                }
            }], { priority: notification_js_1.NotificationPriority.OPTIONAL });
    }
    // windows and mac
    onUpdateReady(update) {
        if (!(platform_js_1.isWindows && this.productService.target !== 'user') && !this.shouldShowNotification()) {
            return;
        }
        const actions = [{
                label: nls.localize('updateNow', "Update Now"),
                run: () => this.updateService.quitAndInstall()
            }, {
                label: nls.localize('later', "Later"),
                run: () => { }
            }];
        const productVersion = update.productVersion;
        if (productVersion) {
            actions.push({
                label: nls.localize('releaseNotes', "Release Notes"),
                run: () => {
                    this.instantiationService.invokeFunction(accessor => showReleaseNotes(accessor, productVersion));
                }
            });
        }
        // windows user fast updates and mac
        this.notificationService.prompt(severity_js_1.default.Info, nls.localize('updateAvailableAfterRestart', "Restart {0} to apply the latest update.", this.productService.nameLong), actions, {
            sticky: true,
            priority: notification_js_1.NotificationPriority.OPTIONAL
        });
    }
    shouldShowNotification() {
        const currentVersion = this.productService.commit;
        const currentMillis = new Date().getTime();
        const lastKnownVersion = this.storageService.get('update/lastKnownVersion', storage_js_1.StorageScope.APPLICATION);
        // if version != stored version, save version and date
        if (currentVersion !== lastKnownVersion) {
            this.storageService.store('update/lastKnownVersion', currentVersion, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
            this.storageService.store('update/updateNotificationTime', currentMillis, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        }
        const updateNotificationMillis = this.storageService.getNumber('update/updateNotificationTime', storage_js_1.StorageScope.APPLICATION, currentMillis);
        const diffDays = (currentMillis - updateNotificationMillis) / (1000 * 60 * 60 * 24);
        return diffDays > 5;
    }
    registerGlobalActivityActions() {
        commands_js_1.CommandsRegistry.registerCommand('update.check', () => this.updateService.checkForUpdates(true));
        actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.GlobalActivity, {
            group: '7_update',
            command: {
                id: 'update.check',
                title: nls.localize('checkForUpdates', "Check for Updates...")
            },
            when: exports.CONTEXT_UPDATE_STATE.isEqualTo(update_js_1.StateType.Idle)
        });
        commands_js_1.CommandsRegistry.registerCommand('update.checking', () => { });
        actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.GlobalActivity, {
            group: '7_update',
            command: {
                id: 'update.checking',
                title: nls.localize('checkingForUpdates2', "Checking for Updates..."),
                precondition: contextkey_js_1.ContextKeyExpr.false()
            },
            when: exports.CONTEXT_UPDATE_STATE.isEqualTo(update_js_1.StateType.CheckingForUpdates)
        });
        commands_js_1.CommandsRegistry.registerCommand('update.downloadNow', () => this.updateService.downloadUpdate());
        actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.GlobalActivity, {
            group: '7_update',
            command: {
                id: 'update.downloadNow',
                title: nls.localize('download update_1', "Download Update (1)")
            },
            when: exports.CONTEXT_UPDATE_STATE.isEqualTo(update_js_1.StateType.AvailableForDownload)
        });
        commands_js_1.CommandsRegistry.registerCommand('update.downloading', () => { });
        actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.GlobalActivity, {
            group: '7_update',
            command: {
                id: 'update.downloading',
                title: nls.localize('DownloadingUpdate', "Downloading Update..."),
                precondition: contextkey_js_1.ContextKeyExpr.false()
            },
            when: exports.CONTEXT_UPDATE_STATE.isEqualTo(update_js_1.StateType.Downloading)
        });
        commands_js_1.CommandsRegistry.registerCommand('update.install', () => this.updateService.applyUpdate());
        actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.GlobalActivity, {
            group: '7_update',
            command: {
                id: 'update.install',
                title: nls.localize('installUpdate...', "Install Update... (1)")
            },
            when: exports.CONTEXT_UPDATE_STATE.isEqualTo(update_js_1.StateType.Downloaded)
        });
        commands_js_1.CommandsRegistry.registerCommand('update.updating', () => { });
        actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.GlobalActivity, {
            group: '7_update',
            command: {
                id: 'update.updating',
                title: nls.localize('installingUpdate', "Installing Update..."),
                precondition: contextkey_js_1.ContextKeyExpr.false()
            },
            when: exports.CONTEXT_UPDATE_STATE.isEqualTo(update_js_1.StateType.Updating)
        });
        if (this.productService.quality === 'stable') {
            commands_js_1.CommandsRegistry.registerCommand('update.showUpdateReleaseNotes', () => {
                if (this.updateService.state.type !== update_js_1.StateType.Ready) {
                    return;
                }
                const productVersion = this.updateService.state.update.productVersion;
                if (productVersion) {
                    this.instantiationService.invokeFunction(accessor => showReleaseNotes(accessor, productVersion));
                }
            });
            actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.GlobalActivity, {
                group: '7_update',
                order: 1,
                command: {
                    id: 'update.showUpdateReleaseNotes',
                    title: nls.localize('showUpdateReleaseNotes', "Show Update Release Notes")
                },
                when: contextkey_js_1.ContextKeyExpr.and(exports.CONTEXT_UPDATE_STATE.isEqualTo(update_js_1.StateType.Ready), exports.MAJOR_MINOR_UPDATE_AVAILABLE)
            });
        }
        commands_js_1.CommandsRegistry.registerCommand('update.restart', () => this.updateService.quitAndInstall());
        actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.GlobalActivity, {
            group: '7_update',
            order: 2,
            command: {
                id: 'update.restart',
                title: nls.localize('restartToUpdate', "Restart to Update (1)")
            },
            when: exports.CONTEXT_UPDATE_STATE.isEqualTo(update_js_1.StateType.Ready)
        });
        commands_js_1.CommandsRegistry.registerCommand('_update.state', () => {
            return this.state;
        });
    }
}
exports.UpdateContribution = UpdateContribution;
class SwitchProductQualityContribution extends lifecycle_js_1.Disposable {
    constructor(productService, environmentService) {
        super();
        this.productService = productService;
        this.environmentService = environmentService;
        this.registerGlobalActivityActions();
    }
    registerGlobalActivityActions() {
        const quality = this.productService.quality;
        const productQualityChangeHandler = this.environmentService.options?.productQualityChangeHandler;
        if (productQualityChangeHandler && (quality === 'stable' || quality === 'insider')) {
            const newQuality = quality === 'stable' ? 'insider' : 'stable';
            const commandId = `update.switchQuality.${newQuality}`;
            const isSwitchingToInsiders = newQuality === 'insider';
            this._register((0, actions_js_1.registerAction2)(class SwitchQuality extends actions_js_1.Action2 {
                constructor() {
                    super({
                        id: commandId,
                        title: isSwitchingToInsiders ? nls.localize('switchToInsiders', "Switch to Insiders Version...") : nls.localize('switchToStable', "Switch to Stable Version..."),
                        precondition: contextkeys_js_1.IsWebContext,
                        menu: {
                            id: actions_js_1.MenuId.GlobalActivity,
                            when: contextkeys_js_1.IsWebContext,
                            group: '7_update',
                        }
                    });
                }
                async run(accessor) {
                    const dialogService = accessor.get(dialogs_js_1.IDialogService);
                    const userDataSyncEnablementService = accessor.get(userDataSync_js_1.IUserDataSyncEnablementService);
                    const userDataSyncStoreManagementService = accessor.get(userDataSync_js_1.IUserDataSyncStoreManagementService);
                    const storageService = accessor.get(storage_js_1.IStorageService);
                    const userDataSyncWorkbenchService = accessor.get(userDataSync_js_2.IUserDataSyncWorkbenchService);
                    const userDataSyncService = accessor.get(userDataSync_js_1.IUserDataSyncService);
                    const notificationService = accessor.get(notification_js_1.INotificationService);
                    try {
                        const selectSettingsSyncServiceDialogShownKey = 'switchQuality.selectSettingsSyncServiceDialogShown';
                        const userDataSyncStore = userDataSyncStoreManagementService.userDataSyncStore;
                        let userDataSyncStoreType;
                        if (userDataSyncStore && isSwitchingToInsiders && userDataSyncEnablementService.isEnabled()
                            && !storageService.getBoolean(selectSettingsSyncServiceDialogShownKey, storage_js_1.StorageScope.APPLICATION, false)) {
                            userDataSyncStoreType = await this.selectSettingsSyncService(dialogService);
                            if (!userDataSyncStoreType) {
                                return;
                            }
                            storageService.store(selectSettingsSyncServiceDialogShownKey, true, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                            if (userDataSyncStoreType === 'stable') {
                                // Update the stable service type in the current window, so that it uses stable service after switched to insiders version (after reload).
                                await userDataSyncStoreManagementService.switch(userDataSyncStoreType);
                            }
                        }
                        const res = await dialogService.confirm({
                            type: 'info',
                            message: nls.localize('relaunchMessage', "Changing the version requires a reload to take effect"),
                            detail: newQuality === 'insider' ?
                                nls.localize('relaunchDetailInsiders', "Press the reload button to switch to the Insiders version of VS Code.") :
                                nls.localize('relaunchDetailStable', "Press the reload button to switch to the Stable version of VS Code."),
                            primaryButton: nls.localize({ key: 'reload', comment: ['&& denotes a mnemonic'] }, "&&Reload")
                        });
                        if (res.confirmed) {
                            const promises = [];
                            // If sync is happening wait until it is finished before reload
                            if (userDataSyncService.status === userDataSync_js_1.SyncStatus.Syncing) {
                                promises.push(event_js_1.Event.toPromise(event_js_1.Event.filter(userDataSyncService.onDidChangeStatus, status => status !== userDataSync_js_1.SyncStatus.Syncing)));
                            }
                            // If user chose the sync service then synchronise the store type option in insiders service, so that other clients using insiders service are also updated.
                            if (isSwitchingToInsiders && userDataSyncStoreType) {
                                promises.push(userDataSyncWorkbenchService.synchroniseUserDataSyncStoreType());
                            }
                            await async_js_1.Promises.settled(promises);
                            productQualityChangeHandler(newQuality);
                        }
                        else {
                            // Reset
                            if (userDataSyncStoreType) {
                                storageService.remove(selectSettingsSyncServiceDialogShownKey, storage_js_1.StorageScope.APPLICATION);
                            }
                        }
                    }
                    catch (error) {
                        notificationService.error(error);
                    }
                }
                async selectSettingsSyncService(dialogService) {
                    const { result } = await dialogService.prompt({
                        type: notification_js_1.Severity.Info,
                        message: nls.localize('selectSyncService.message', "Choose the settings sync service to use after changing the version"),
                        detail: nls.localize('selectSyncService.detail', "The Insiders version of VS Code will synchronize your settings, keybindings, extensions, snippets and UI State using separate insiders settings sync service by default."),
                        buttons: [
                            {
                                label: nls.localize({ key: 'use insiders', comment: ['&& denotes a mnemonic'] }, "&&Insiders"),
                                run: () => 'insiders'
                            },
                            {
                                label: nls.localize({ key: 'use stable', comment: ['&& denotes a mnemonic'] }, "&&Stable (current)"),
                                run: () => 'stable'
                            }
                        ],
                        cancelButton: true
                    });
                    return result;
                }
            }));
        }
    }
}
exports.SwitchProductQualityContribution = SwitchProductQualityContribution;
