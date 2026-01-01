"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.RemoteTunnelWorkbenchContribution = exports.REMOTE_TUNNEL_CONNECTION_STATE = exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY = exports.REMOTE_TUNNEL_CATEGORY = void 0;
const actions_js_1 = require("../../../../base/common/actions.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../base/common/network.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const types_js_1 = require("../../../../base/common/types.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const nls_js_1 = require("../../../../nls.js");
const actions_js_2 = require("../../../../platform/actions/common/actions.js");
const clipboardService_js_1 = require("../../../../platform/clipboard/common/clipboardService.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const configurationRegistry_js_1 = require("../../../../platform/configuration/common/configurationRegistry.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const opener_js_1 = require("../../../../platform/opener/common/opener.js");
const productService_js_1 = require("../../../../platform/product/common/productService.js");
const progress_js_1 = require("../../../../platform/progress/common/progress.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const remoteTunnel_js_1 = require("../../../../platform/remoteTunnel/common/remoteTunnel.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const workspace_js_1 = require("../../../../platform/workspace/common/workspace.js");
const contributions_js_1 = require("../../../common/contributions.js");
const lifecycle_js_2 = require("../../../services/lifecycle/common/lifecycle.js");
const output_js_1 = require("../../../services/output/common/output.js");
const preferences_js_1 = require("../../../services/preferences/common/preferences.js");
exports.REMOTE_TUNNEL_CATEGORY = (0, nls_js_1.localize2)('remoteTunnel.category', 'Remote Tunnels');
exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY = 'remoteTunnelConnection';
exports.REMOTE_TUNNEL_CONNECTION_STATE = new contextkey_js_1.RawContextKey(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, 'disconnected');
const REMOTE_TUNNEL_USED_STORAGE_KEY = 'remoteTunnelServiceUsed';
const REMOTE_TUNNEL_PROMPTED_PREVIEW_STORAGE_KEY = 'remoteTunnelServicePromptedPreview';
const REMOTE_TUNNEL_EXTENSION_RECOMMENDED_KEY = 'remoteTunnelExtensionRecommended';
const REMOTE_TUNNEL_HAS_USED_BEFORE = 'remoteTunnelHasUsed';
const REMOTE_TUNNEL_EXTENSION_TIMEOUT = 4 * 60 * 1000; // show the recommendation that a machine started using tunnels if it joined less than 4 minutes ago
const INVALID_TOKEN_RETRIES = 2;
var RemoteTunnelCommandIds;
(function (RemoteTunnelCommandIds) {
    RemoteTunnelCommandIds["turnOn"] = "workbench.remoteTunnel.actions.turnOn";
    RemoteTunnelCommandIds["turnOff"] = "workbench.remoteTunnel.actions.turnOff";
    RemoteTunnelCommandIds["connecting"] = "workbench.remoteTunnel.actions.connecting";
    RemoteTunnelCommandIds["manage"] = "workbench.remoteTunnel.actions.manage";
    RemoteTunnelCommandIds["showLog"] = "workbench.remoteTunnel.actions.showLog";
    RemoteTunnelCommandIds["configure"] = "workbench.remoteTunnel.actions.configure";
    RemoteTunnelCommandIds["copyToClipboard"] = "workbench.remoteTunnel.actions.copyToClipboard";
    RemoteTunnelCommandIds["learnMore"] = "workbench.remoteTunnel.actions.learnMore";
})(RemoteTunnelCommandIds || (RemoteTunnelCommandIds = {}));
// name shown in nofications
var RemoteTunnelCommandLabels;
(function (RemoteTunnelCommandLabels) {
    RemoteTunnelCommandLabels.turnOn = (0, nls_js_1.localize)('remoteTunnel.actions.turnOn', 'Turn on Remote Tunnel Access...');
    RemoteTunnelCommandLabels.turnOff = (0, nls_js_1.localize)('remoteTunnel.actions.turnOff', 'Turn off Remote Tunnel Access...');
    RemoteTunnelCommandLabels.showLog = (0, nls_js_1.localize)('remoteTunnel.actions.showLog', 'Show Remote Tunnel Service Log');
    RemoteTunnelCommandLabels.configure = (0, nls_js_1.localize)('remoteTunnel.actions.configure', 'Configure Tunnel Name...');
    RemoteTunnelCommandLabels.copyToClipboard = (0, nls_js_1.localize)('remoteTunnel.actions.copyToClipboard', 'Copy Browser URI to Clipboard');
    RemoteTunnelCommandLabels.learnMore = (0, nls_js_1.localize)('remoteTunnel.actions.learnMore', 'Get Started with Tunnels');
})(RemoteTunnelCommandLabels || (RemoteTunnelCommandLabels = {}));
class RemoteTunnelWorkbenchContribution extends lifecycle_js_1.Disposable {
    constructor(authenticationService, dialogService, extensionService, contextKeyService, productService, storageService, loggerService, quickInputService, environmentService, remoteTunnelService, commandService, workspaceContextService, progressService, notificationService) {
        super();
        this.authenticationService = authenticationService;
        this.dialogService = dialogService;
        this.extensionService = extensionService;
        this.contextKeyService = contextKeyService;
        this.storageService = storageService;
        this.quickInputService = quickInputService;
        this.environmentService = environmentService;
        this.remoteTunnelService = remoteTunnelService;
        this.commandService = commandService;
        this.workspaceContextService = workspaceContextService;
        this.progressService = progressService;
        this.notificationService = notificationService;
        this.expiredSessions = new Set();
        this.logger = this._register(loggerService.createLogger((0, resources_js_1.joinPath)(environmentService.logsHome, `${remoteTunnel_js_1.LOG_ID}.log`), { id: remoteTunnel_js_1.LOG_ID, name: remoteTunnel_js_1.LOGGER_NAME }));
        this.connectionStateContext = exports.REMOTE_TUNNEL_CONNECTION_STATE.bindTo(this.contextKeyService);
        const serverConfiguration = productService.tunnelApplicationConfig;
        if (!serverConfiguration || !productService.tunnelApplicationName) {
            this.logger.error('Missing \'tunnelApplicationConfig\' or \'tunnelApplicationName\' in product.json. Remote tunneling is not available.');
            this.serverConfiguration = { authenticationProviders: {}, editorWebUrl: '', extension: { extensionId: '', friendlyName: '' } };
            return;
        }
        this.serverConfiguration = serverConfiguration;
        this._register(this.remoteTunnelService.onDidChangeTunnelStatus(s => this.handleTunnelStatusUpdate(s)));
        this.registerCommands();
        this.initialize();
        this.recommendRemoteExtensionIfNeeded();
    }
    handleTunnelStatusUpdate(status) {
        this.connectionInfo = undefined;
        if (status.type === 'disconnected') {
            if (status.onTokenFailed) {
                this.expiredSessions.add(status.onTokenFailed.sessionId);
            }
            this.connectionStateContext.set('disconnected');
        }
        else if (status.type === 'connecting') {
            this.connectionStateContext.set('connecting');
        }
        else if (status.type === 'connected') {
            this.connectionInfo = status.info;
            this.connectionStateContext.set('connected');
        }
    }
    async recommendRemoteExtensionIfNeeded() {
        await this.extensionService.whenInstalledExtensionsRegistered();
        const remoteExtension = this.serverConfiguration.extension;
        const shouldRecommend = async () => {
            if (this.storageService.getBoolean(REMOTE_TUNNEL_EXTENSION_RECOMMENDED_KEY, storage_js_1.StorageScope.APPLICATION)) {
                return false;
            }
            if (await this.extensionService.getExtension(remoteExtension.extensionId)) {
                return false;
            }
            const usedOnHostMessage = this.storageService.get(REMOTE_TUNNEL_USED_STORAGE_KEY, storage_js_1.StorageScope.APPLICATION);
            if (!usedOnHostMessage) {
                return false;
            }
            let usedTunnelName;
            try {
                const message = JSON.parse(usedOnHostMessage);
                if (!(0, types_js_1.isObject)(message)) {
                    return false;
                }
                const { hostName, timeStamp } = message;
                if (!(0, types_js_1.isString)(hostName) || !(0, types_js_1.isNumber)(timeStamp) || new Date().getTime() > timeStamp + REMOTE_TUNNEL_EXTENSION_TIMEOUT) {
                    return false;
                }
                usedTunnelName = hostName;
            }
            catch (_) {
                // problems parsing the message, likly the old message format
                return false;
            }
            const currentTunnelName = await this.remoteTunnelService.getTunnelName();
            if (!currentTunnelName || currentTunnelName === usedTunnelName) {
                return false;
            }
            return usedTunnelName;
        };
        const recommed = async () => {
            const usedOnHost = await shouldRecommend();
            if (!usedOnHost) {
                return false;
            }
            this.notificationService.notify({
                severity: notification_js_1.Severity.Info,
                priority: notification_js_1.NotificationPriority.OPTIONAL,
                message: (0, nls_js_1.localize)({
                    key: 'recommend.remoteExtension',
                    comment: ['{0} will be a tunnel name, {1} will the link address to the web UI, {6} an extension name. [label](command:commandId) is a markdown link. Only translate the label, do not modify the format']
                }, "Tunnel '{0}' is avaiable for remote access. The {1} extension can be used to connect to it.", usedOnHost, remoteExtension.friendlyName),
                actions: {
                    primary: [
                        (0, actions_js_1.toAction)({
                            id: 'showExtension', label: (0, nls_js_1.localize)('action.showExtension', "Show Extension"), run: () => {
                                return this.commandService.executeCommand('workbench.extensions.action.showExtensionsWithIds', [remoteExtension.extensionId]);
                            }
                        }),
                        (0, actions_js_1.toAction)({
                            id: 'doNotShowAgain', label: (0, nls_js_1.localize)('action.doNotShowAgain', "Do not show again"), run: () => {
                                this.storageService.store(REMOTE_TUNNEL_EXTENSION_RECOMMENDED_KEY, true, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                            }
                        }),
                    ]
                }
            });
            return true;
        };
        if (await shouldRecommend()) {
            const disposables = this._register(new lifecycle_js_1.DisposableStore());
            disposables.add(this.storageService.onDidChangeValue(storage_js_1.StorageScope.APPLICATION, REMOTE_TUNNEL_USED_STORAGE_KEY, disposables)(async () => {
                const success = await recommed();
                if (success) {
                    disposables.dispose();
                }
            }));
        }
    }
    async initialize() {
        const [mode, status] = await Promise.all([
            this.remoteTunnelService.getMode(),
            this.remoteTunnelService.getTunnelStatus(),
        ]);
        this.handleTunnelStatusUpdate(status);
        if (mode.active && mode.session.token) {
            return; // already initialized, token available
        }
        const doInitialStateDiscovery = async (progress) => {
            const listener = progress && this.remoteTunnelService.onDidChangeTunnelStatus(status => {
                switch (status.type) {
                    case 'connecting':
                        if (status.progress) {
                            progress.report({ message: status.progress });
                        }
                        break;
                }
            });
            let newSession;
            if (mode.active) {
                const token = await this.getSessionToken(mode.session);
                if (token) {
                    newSession = { ...mode.session, token };
                }
            }
            const status = await this.remoteTunnelService.initialize(mode.active && newSession ? { ...mode, session: newSession } : remoteTunnel_js_1.INACTIVE_TUNNEL_MODE);
            listener?.dispose();
            if (status.type === 'connected') {
                this.connectionInfo = status.info;
                this.connectionStateContext.set('connected');
                return;
            }
        };
        const hasUsed = this.storageService.getBoolean(REMOTE_TUNNEL_HAS_USED_BEFORE, storage_js_1.StorageScope.APPLICATION, false);
        if (hasUsed) {
            await this.progressService.withProgress({
                location: progress_js_1.ProgressLocation.Window,
                title: (0, nls_js_1.localize)({ key: 'initialize.progress.title', comment: ['Only translate \'Looking for remote tunnel\', do not change the format of the rest (markdown link format)'] }, "[Looking for remote tunnel](command:{0})", RemoteTunnelCommandIds.showLog),
            }, doInitialStateDiscovery);
        }
        else {
            doInitialStateDiscovery(undefined);
        }
    }
    getPreferredTokenFromSession(session) {
        return session.session.accessToken || session.session.idToken;
    }
    async startTunnel(asService) {
        if (this.connectionInfo) {
            return this.connectionInfo;
        }
        this.storageService.store(REMOTE_TUNNEL_HAS_USED_BEFORE, true, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        let tokenProblems = false;
        for (let i = 0; i < INVALID_TOKEN_RETRIES; i++) {
            tokenProblems = false;
            const authenticationSession = await this.getAuthenticationSession();
            if (authenticationSession === undefined) {
                this.logger.info('No authentication session available, not starting tunnel');
                return undefined;
            }
            const result = await this.progressService.withProgress({
                location: progress_js_1.ProgressLocation.Notification,
                title: (0, nls_js_1.localize)({ key: 'startTunnel.progress.title', comment: ['Only translate \'Starting remote tunnel\', do not change the format of the rest (markdown link format)'] }, "[Starting remote tunnel](command:{0})", RemoteTunnelCommandIds.showLog),
            }, (progress) => {
                return new Promise((s, e) => {
                    let completed = false;
                    const listener = this.remoteTunnelService.onDidChangeTunnelStatus(status => {
                        switch (status.type) {
                            case 'connecting':
                                if (status.progress) {
                                    progress.report({ message: status.progress });
                                }
                                break;
                            case 'connected':
                                listener.dispose();
                                completed = true;
                                s(status.info);
                                if (status.serviceInstallFailed) {
                                    this.notificationService.notify({
                                        severity: notification_js_1.Severity.Warning,
                                        message: (0, nls_js_1.localize)({
                                            key: 'remoteTunnel.serviceInstallFailed',
                                            comment: ['{Locked="](command:{0})"}']
                                        }, "Installation as a service failed, and we fell back to running the tunnel for this session. See the [error log](command:{0}) for details.", RemoteTunnelCommandIds.showLog),
                                    });
                                }
                                break;
                            case 'disconnected':
                                listener.dispose();
                                completed = true;
                                tokenProblems = !!status.onTokenFailed;
                                s(undefined);
                                break;
                        }
                    });
                    const token = this.getPreferredTokenFromSession(authenticationSession);
                    const account = { sessionId: authenticationSession.session.id, token, providerId: authenticationSession.providerId, accountLabel: authenticationSession.session.account.label };
                    this.remoteTunnelService.startTunnel({ active: true, asService, session: account }).then(status => {
                        if (!completed && (status.type === 'connected' || status.type === 'disconnected')) {
                            listener.dispose();
                            if (status.type === 'connected') {
                                s(status.info);
                            }
                            else {
                                tokenProblems = !!status.onTokenFailed;
                                s(undefined);
                            }
                        }
                    });
                });
            });
            if (result || !tokenProblems) {
                return result;
            }
        }
        return undefined;
    }
    async getAuthenticationSession() {
        const sessions = await this.getAllSessions();
        const disposables = new lifecycle_js_1.DisposableStore();
        const quickpick = disposables.add(this.quickInputService.createQuickPick({ useSeparators: true }));
        quickpick.ok = false;
        quickpick.placeholder = (0, nls_js_1.localize)('accountPreference.placeholder', "Sign in to an account to enable remote access");
        quickpick.ignoreFocusOut = true;
        quickpick.items = await this.createQuickpickItems(sessions);
        return new Promise((resolve, reject) => {
            disposables.add(quickpick.onDidHide((e) => {
                resolve(undefined);
                disposables.dispose();
            }));
            disposables.add(quickpick.onDidAccept(async (e) => {
                const selection = quickpick.selectedItems[0];
                if ('provider' in selection) {
                    const session = await this.authenticationService.createSession(selection.provider.id, selection.provider.scopes);
                    resolve(this.createExistingSessionItem(session, selection.provider.id));
                }
                else if ('session' in selection) {
                    resolve(selection);
                }
                else {
                    resolve(undefined);
                }
                quickpick.hide();
            }));
            quickpick.show();
        });
    }
    createExistingSessionItem(session, providerId) {
        return {
            label: session.account.label,
            description: this.authenticationService.getProvider(providerId).label,
            session,
            providerId
        };
    }
    async createQuickpickItems(sessions) {
        const options = [];
        if (sessions.length) {
            options.push({ type: 'separator', label: (0, nls_js_1.localize)('signed in', "Signed In") });
            options.push(...sessions);
            options.push({ type: 'separator', label: (0, nls_js_1.localize)('others', "Others") });
        }
        for (const authenticationProvider of (await this.getAuthenticationProviders())) {
            const signedInForProvider = sessions.some(account => account.providerId === authenticationProvider.id);
            const provider = this.authenticationService.getProvider(authenticationProvider.id);
            if (!signedInForProvider || provider.supportsMultipleAccounts) {
                options.push({ label: (0, nls_js_1.localize)({ key: 'sign in using account', comment: ['{0} will be a auth provider (e.g. Github)'] }, "Sign in with {0}", provider.label), provider: authenticationProvider });
            }
        }
        return options;
    }
    /**
     * Returns all authentication sessions available from {@link getAuthenticationProviders}.
     */
    async getAllSessions() {
        const authenticationProviders = await this.getAuthenticationProviders();
        const accounts = new Map();
        const currentAccount = await this.remoteTunnelService.getMode();
        let currentSession;
        for (const provider of authenticationProviders) {
            const sessions = await this.authenticationService.getSessions(provider.id, provider.scopes);
            for (const session of sessions) {
                if (!this.expiredSessions.has(session.id)) {
                    const item = this.createExistingSessionItem(session, provider.id);
                    accounts.set(item.session.account.id, item);
                    if (currentAccount.active && currentAccount.session.sessionId === session.id) {
                        currentSession = item;
                    }
                }
            }
        }
        if (currentSession !== undefined) {
            accounts.set(currentSession.session.account.id, currentSession);
        }
        return [...accounts.values()];
    }
    async getSessionToken(session) {
        if (session) {
            const sessionItem = (await this.getAllSessions()).find(s => s.session.id === session.sessionId);
            if (sessionItem) {
                return this.getPreferredTokenFromSession(sessionItem);
            }
        }
        return undefined;
    }
    /**
     * Returns all authentication providers which can be used to authenticate
     * to the remote storage service, based on product.json configuration
     * and registered authentication providers.
     */
    async getAuthenticationProviders() {
        // Get the list of authentication providers configured in product.json
        const authenticationProviders = this.serverConfiguration.authenticationProviders;
        const configuredAuthenticationProviders = Object.keys(authenticationProviders).reduce((result, id) => {
            result.push({ id, scopes: authenticationProviders[id].scopes });
            return result;
        }, []);
        // Filter out anything that isn't currently available through the authenticationService
        const availableAuthenticationProviders = this.authenticationService.declaredProviders;
        return configuredAuthenticationProviders.filter(({ id }) => availableAuthenticationProviders.some(provider => provider.id === id));
    }
    registerCommands() {
        const that = this;
        this._register((0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
            constructor() {
                super({
                    id: RemoteTunnelCommandIds.turnOn,
                    title: RemoteTunnelCommandLabels.turnOn,
                    category: exports.REMOTE_TUNNEL_CATEGORY,
                    precondition: contextkey_js_1.ContextKeyExpr.equals(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, 'disconnected'),
                    menu: [{
                            id: actions_js_2.MenuId.CommandPalette,
                        },
                        {
                            id: actions_js_2.MenuId.AccountsContext,
                            group: '2_remoteTunnel',
                            when: contextkey_js_1.ContextKeyExpr.equals(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, 'disconnected'),
                        }]
                });
            }
            async run(accessor) {
                const notificationService = accessor.get(notification_js_1.INotificationService);
                const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
                const commandService = accessor.get(commands_js_1.ICommandService);
                const storageService = accessor.get(storage_js_1.IStorageService);
                const dialogService = accessor.get(dialogs_js_1.IDialogService);
                const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
                const productService = accessor.get(productService_js_1.IProductService);
                const didNotifyPreview = storageService.getBoolean(REMOTE_TUNNEL_PROMPTED_PREVIEW_STORAGE_KEY, storage_js_1.StorageScope.APPLICATION, false);
                if (!didNotifyPreview) {
                    const { confirmed } = await dialogService.confirm({
                        message: (0, nls_js_1.localize)('tunnel.preview', 'Remote Tunnels is currently in preview. Please report any problems using the "Help: Report Issue" command.'),
                        primaryButton: (0, nls_js_1.localize)({ key: 'enable', comment: ['&& denotes a mnemonic'] }, '&&Enable')
                    });
                    if (!confirmed) {
                        return;
                    }
                    storageService.store(REMOTE_TUNNEL_PROMPTED_PREVIEW_STORAGE_KEY, true, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                }
                const disposables = new lifecycle_js_1.DisposableStore();
                const quickPick = quickInputService.createQuickPick();
                quickPick.placeholder = (0, nls_js_1.localize)('tunnel.enable.placeholder', 'Select how you want to enable access');
                quickPick.items = [
                    { service: false, label: (0, nls_js_1.localize)('tunnel.enable.session', 'Turn on for this session'), description: (0, nls_js_1.localize)('tunnel.enable.session.description', 'Run whenever {0} is open', productService.nameShort) },
                    { service: true, label: (0, nls_js_1.localize)('tunnel.enable.service', 'Install as a service'), description: (0, nls_js_1.localize)('tunnel.enable.service.description', 'Run whenever you\'re logged in') }
                ];
                const asService = await new Promise(resolve => {
                    disposables.add(quickPick.onDidAccept(() => resolve(quickPick.selectedItems[0]?.service)));
                    disposables.add(quickPick.onDidHide(() => resolve(undefined)));
                    quickPick.show();
                });
                quickPick.dispose();
                if (asService === undefined) {
                    return; // no-op
                }
                const connectionInfo = await that.startTunnel(/* installAsService= */ asService);
                if (connectionInfo) {
                    const linkToOpen = that.getLinkToOpen(connectionInfo);
                    const remoteExtension = that.serverConfiguration.extension;
                    const linkToOpenForMarkdown = linkToOpen.toString(false).replace(/\)/g, '%29');
                    notificationService.notify({
                        severity: notification_js_1.Severity.Info,
                        message: (0, nls_js_1.localize)({
                            key: 'progress.turnOn.final',
                            comment: ['{0} will be the tunnel name, {1} will the link address to the web UI, {6} an extension name, {7} a link to the extension documentation. [label](command:commandId) is a markdown link. Only translate the label, do not modify the format']
                        }, "You can now access this machine anywhere via the secure tunnel [{0}](command:{4}). To connect via a different machine, use the generated [{1}]({2}) link or use the [{6}]({7}) extension in the desktop or web. You can [configure](command:{3}) or [turn off](command:{5}) this access via the VS Code Accounts menu.", connectionInfo.tunnelName, connectionInfo.domain, linkToOpenForMarkdown, RemoteTunnelCommandIds.manage, RemoteTunnelCommandIds.configure, RemoteTunnelCommandIds.turnOff, remoteExtension.friendlyName, 'https://code.visualstudio.com/docs/remote/tunnels'),
                        actions: {
                            primary: [
                                (0, actions_js_1.toAction)({ id: 'copyToClipboard', label: (0, nls_js_1.localize)('action.copyToClipboard', "Copy Browser Link to Clipboard"), run: () => clipboardService.writeText(linkToOpen.toString(true)) }),
                                (0, actions_js_1.toAction)({
                                    id: 'showExtension', label: (0, nls_js_1.localize)('action.showExtension', "Show Extension"), run: () => {
                                        return commandService.executeCommand('workbench.extensions.action.showExtensionsWithIds', [remoteExtension.extensionId]);
                                    }
                                })
                            ]
                        }
                    });
                    const usedOnHostMessage = { hostName: connectionInfo.tunnelName, timeStamp: new Date().getTime() };
                    storageService.store(REMOTE_TUNNEL_USED_STORAGE_KEY, JSON.stringify(usedOnHostMessage), storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                }
                else {
                    notificationService.notify({
                        severity: notification_js_1.Severity.Info,
                        message: (0, nls_js_1.localize)('progress.turnOn.failed', "Unable to turn on the remote tunnel access. Check the Remote Tunnel Service log for details."),
                    });
                    await commandService.executeCommand(RemoteTunnelCommandIds.showLog);
                }
            }
        }));
        this._register((0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
            constructor() {
                super({
                    id: RemoteTunnelCommandIds.manage,
                    title: (0, nls_js_1.localize)('remoteTunnel.actions.manage.on.v2', 'Remote Tunnel Access is On'),
                    category: exports.REMOTE_TUNNEL_CATEGORY,
                    menu: [{
                            id: actions_js_2.MenuId.AccountsContext,
                            group: '2_remoteTunnel',
                            when: contextkey_js_1.ContextKeyExpr.equals(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, 'connected'),
                        }]
                });
            }
            async run() {
                that.showManageOptions();
            }
        }));
        this._register((0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
            constructor() {
                super({
                    id: RemoteTunnelCommandIds.connecting,
                    title: (0, nls_js_1.localize)('remoteTunnel.actions.manage.connecting', 'Remote Tunnel Access is Connecting'),
                    category: exports.REMOTE_TUNNEL_CATEGORY,
                    menu: [{
                            id: actions_js_2.MenuId.AccountsContext,
                            group: '2_remoteTunnel',
                            when: contextkey_js_1.ContextKeyExpr.equals(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, 'connecting'),
                        }]
                });
            }
            async run() {
                that.showManageOptions();
            }
        }));
        this._register((0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
            constructor() {
                super({
                    id: RemoteTunnelCommandIds.turnOff,
                    title: RemoteTunnelCommandLabels.turnOff,
                    category: exports.REMOTE_TUNNEL_CATEGORY,
                    precondition: contextkey_js_1.ContextKeyExpr.notEquals(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, 'disconnected'),
                    menu: [{
                            id: actions_js_2.MenuId.CommandPalette,
                            when: contextkey_js_1.ContextKeyExpr.notEquals(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, ''),
                        }]
                });
            }
            async run() {
                const message = that.connectionInfo?.isAttached ?
                    (0, nls_js_1.localize)('remoteTunnel.turnOffAttached.confirm', 'Do you want to turn off Remote Tunnel Access? This will also stop the service that was started externally.') :
                    (0, nls_js_1.localize)('remoteTunnel.turnOff.confirm', 'Do you want to turn off Remote Tunnel Access?');
                const { confirmed } = await that.dialogService.confirm({ message });
                if (confirmed) {
                    that.remoteTunnelService.stopTunnel();
                }
            }
        }));
        this._register((0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
            constructor() {
                super({
                    id: RemoteTunnelCommandIds.showLog,
                    title: RemoteTunnelCommandLabels.showLog,
                    category: exports.REMOTE_TUNNEL_CATEGORY,
                    menu: [{
                            id: actions_js_2.MenuId.CommandPalette,
                            when: contextkey_js_1.ContextKeyExpr.notEquals(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, ''),
                        }]
                });
            }
            async run(accessor) {
                const outputService = accessor.get(output_js_1.IOutputService);
                outputService.showChannel(remoteTunnel_js_1.LOG_ID);
            }
        }));
        this._register((0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
            constructor() {
                super({
                    id: RemoteTunnelCommandIds.configure,
                    title: RemoteTunnelCommandLabels.configure,
                    category: exports.REMOTE_TUNNEL_CATEGORY,
                    menu: [{
                            id: actions_js_2.MenuId.CommandPalette,
                            when: contextkey_js_1.ContextKeyExpr.notEquals(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, ''),
                        }]
                });
            }
            async run(accessor) {
                const preferencesService = accessor.get(preferences_js_1.IPreferencesService);
                preferencesService.openSettings({ query: remoteTunnel_js_1.CONFIGURATION_KEY_PREFIX });
            }
        }));
        this._register((0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
            constructor() {
                super({
                    id: RemoteTunnelCommandIds.copyToClipboard,
                    title: RemoteTunnelCommandLabels.copyToClipboard,
                    category: exports.REMOTE_TUNNEL_CATEGORY,
                    precondition: contextkey_js_1.ContextKeyExpr.equals(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, 'connected'),
                    menu: [{
                            id: actions_js_2.MenuId.CommandPalette,
                            when: contextkey_js_1.ContextKeyExpr.equals(exports.REMOTE_TUNNEL_CONNECTION_STATE_KEY, 'connected'),
                        }]
                });
            }
            async run(accessor) {
                const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
                if (that.connectionInfo) {
                    const linkToOpen = that.getLinkToOpen(that.connectionInfo);
                    clipboardService.writeText(linkToOpen.toString(true));
                }
            }
        }));
        this._register((0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
            constructor() {
                super({
                    id: RemoteTunnelCommandIds.learnMore,
                    title: RemoteTunnelCommandLabels.learnMore,
                    category: exports.REMOTE_TUNNEL_CATEGORY,
                    menu: []
                });
            }
            async run(accessor) {
                const openerService = accessor.get(opener_js_1.IOpenerService);
                await openerService.open('https://aka.ms/vscode-server-doc');
            }
        }));
    }
    getLinkToOpen(connectionInfo) {
        const workspace = this.workspaceContextService.getWorkspace();
        const folders = workspace.folders;
        let resource;
        if (folders.length === 1) {
            resource = folders[0].uri;
        }
        else if (workspace.configuration && !(0, workspace_js_1.isUntitledWorkspace)(workspace.configuration, this.environmentService)) {
            resource = workspace.configuration;
        }
        const link = uri_js_1.URI.parse(connectionInfo.link);
        if (resource?.scheme === network_js_1.Schemas.file) {
            return (0, resources_js_1.joinPath)(link, resource.path);
        }
        return (0, resources_js_1.joinPath)(link, this.environmentService.userHome.path);
    }
    async showManageOptions() {
        const account = await this.remoteTunnelService.getMode();
        return new Promise((c, e) => {
            const disposables = new lifecycle_js_1.DisposableStore();
            const quickPick = this.quickInputService.createQuickPick({ useSeparators: true });
            quickPick.placeholder = (0, nls_js_1.localize)('manage.placeholder', 'Select a command to invoke');
            disposables.add(quickPick);
            const items = [];
            items.push({ id: RemoteTunnelCommandIds.learnMore, label: RemoteTunnelCommandLabels.learnMore });
            if (this.connectionInfo) {
                quickPick.title =
                    this.connectionInfo.isAttached ?
                        (0, nls_js_1.localize)({ key: 'manage.title.attached', comment: ['{0} is the tunnel name'] }, 'Remote Tunnel Access enabled for {0} (launched externally)', this.connectionInfo.tunnelName) :
                        (0, nls_js_1.localize)({ key: 'manage.title.orunning', comment: ['{0} is the tunnel name'] }, 'Remote Tunnel Access enabled for {0}', this.connectionInfo.tunnelName);
                items.push({ id: RemoteTunnelCommandIds.copyToClipboard, label: RemoteTunnelCommandLabels.copyToClipboard, description: this.connectionInfo.domain });
            }
            else {
                quickPick.title = (0, nls_js_1.localize)('manage.title.off', 'Remote Tunnel Access not enabled');
            }
            items.push({ id: RemoteTunnelCommandIds.showLog, label: (0, nls_js_1.localize)('manage.showLog', 'Show Log') });
            items.push({ type: 'separator' });
            items.push({ id: RemoteTunnelCommandIds.configure, label: (0, nls_js_1.localize)('manage.tunnelName', 'Change Tunnel Name'), description: this.connectionInfo?.tunnelName });
            items.push({ id: RemoteTunnelCommandIds.turnOff, label: RemoteTunnelCommandLabels.turnOff, description: account.active ? `${account.session.accountLabel} (${account.session.providerId})` : undefined });
            quickPick.items = items;
            disposables.add(quickPick.onDidAccept(() => {
                if (quickPick.selectedItems[0] && quickPick.selectedItems[0].id) {
                    this.commandService.executeCommand(quickPick.selectedItems[0].id);
                }
                quickPick.hide();
            }));
            disposables.add(quickPick.onDidHide(() => {
                disposables.dispose();
                c();
            }));
            quickPick.show();
        });
    }
}
exports.RemoteTunnelWorkbenchContribution = RemoteTunnelWorkbenchContribution;
const workbenchRegistry = platform_js_1.Registry.as(contributions_js_1.Extensions.Workbench);
workbenchRegistry.registerWorkbenchContribution(RemoteTunnelWorkbenchContribution, lifecycle_js_2.LifecyclePhase.Restored);
platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration).registerConfiguration({
    type: 'object',
    properties: {
        [remoteTunnel_js_1.CONFIGURATION_KEY_HOST_NAME]: {
            description: (0, nls_js_1.localize)('remoteTunnelAccess.machineName', "The name under which the remote tunnel access is registered. If not set, the host name is used."),
            type: 'string',
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            ignoreSync: true,
            pattern: '^(\\w[\\w-]*)?$',
            patternErrorMessage: (0, nls_js_1.localize)('remoteTunnelAccess.machineNameRegex', "The name must only consist of letters, numbers, underscore and dash. It must not start with a dash."),
            maxLength: 20,
            default: ''
        },
        [remoteTunnel_js_1.CONFIGURATION_KEY_PREVENT_SLEEP]: {
            description: (0, nls_js_1.localize)('remoteTunnelAccess.preventSleep', "Prevent this computer from sleeping when remote tunnel access is turned on."),
            type: 'boolean',
            scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            default: false,
        }
    }
});
