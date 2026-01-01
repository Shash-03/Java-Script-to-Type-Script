"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
Object.defineProperty(exports, "__esModule", { value: true });
exports.McpServerStatusAction = exports.BrowseResourcesAction = exports.ShowSamplingRequestsAction = exports.ConfigureModelAccessAction = exports.ShowServerJsonConfigurationAction = exports.ShowServerConfigurationAction = exports.ShowServerOutputAction = exports.AuthServerAction = exports.RestartServerAction = exports.StopServerAction = exports.StartServerAction = exports.ManageMcpServerAction = exports.UninstallAction = exports.InstallingLabelAction = exports.InstallInRemoteAction = exports.InstallInWorkspaceAction = exports.InstallAction = exports.DropDownExtensionActionViewItem = exports.DropDownAction = exports.ButtonWithDropdownExtensionActionViewItem = exports.ButtonWithDropDownExtensionAction = exports.McpServerAction = void 0;
exports.getContextMenuActions = getContextMenuActions;
const dom_js_1 = require("../../../../base/browser/dom.js");
const actionViewItems_js_1 = require("../../../../base/browser/ui/actionbar/actionViewItems.js");
const aria_js_1 = require("../../../../base/browser/ui/aria/aria.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const event_js_1 = require("../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const nls_js_1 = require("../../../../nls.js");
const extensionsIcons_js_1 = require("../../extensions/browser/extensionsIcons.js");
const mcpCommandIds_js_1 = require("../common/mcpCommandIds.js");
const mcpTypes_js_1 = require("../common/mcpTypes.js");
const mcpTypesUtils_js_1 = require("../common/mcpTypesUtils.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const workspace_js_1 = require("../../../../platform/workspace/common/workspace.js");
const environmentService_js_1 = require("../../../services/environment/common/environmentService.js");
const network_js_1 = require("../../../../base/common/network.js");
const mcpWorkbenchManagementService_js_1 = require("../../../services/mcp/common/mcpWorkbenchManagementService.js");
const dropdownActionViewItem_js_1 = require("../../../../base/browser/ui/dropdown/dropdownActionViewItem.js");
const severity_js_1 = __importDefault(require("../../../../base/common/severity.js"));
class McpServerAction extends actions_js_1.Action {
    constructor() {
        super(...arguments);
        this._onDidChange = this._register(new event_js_1.Emitter());
        this._hidden = false;
        this.hideOnDisabled = true;
        this._mcpServer = null;
    }
    get onDidChange() { return this._onDidChange.event; }
    get hidden() { return this._hidden; }
    set hidden(hidden) {
        if (this._hidden !== hidden) {
            this._hidden = hidden;
            this._onDidChange.fire({ hidden });
        }
    }
    _setEnabled(value) {
        super._setEnabled(value);
        if (this.hideOnDisabled) {
            this.hidden = !value;
        }
    }
    get mcpServer() { return this._mcpServer; }
    set mcpServer(mcpServer) { this._mcpServer = mcpServer; this.update(); }
}
exports.McpServerAction = McpServerAction;
McpServerAction.EXTENSION_ACTION_CLASS = 'extension-action';
McpServerAction.TEXT_ACTION_CLASS = `${McpServerAction.EXTENSION_ACTION_CLASS} text`;
McpServerAction.LABEL_ACTION_CLASS = `${McpServerAction.EXTENSION_ACTION_CLASS} label`;
McpServerAction.PROMINENT_LABEL_ACTION_CLASS = `${McpServerAction.LABEL_ACTION_CLASS} prominent`;
McpServerAction.ICON_ACTION_CLASS = `${McpServerAction.EXTENSION_ACTION_CLASS} icon`;
class ButtonWithDropDownExtensionAction extends McpServerAction {
    get menuActions() { return [...this._menuActions]; }
    get mcpServer() {
        return super.mcpServer;
    }
    set mcpServer(mcpServer) {
        this.actions.forEach(a => a.mcpServer = mcpServer);
        super.mcpServer = mcpServer;
    }
    constructor(id, clazz, actionsGroups) {
        clazz = `${clazz} action-dropdown`;
        super(id, undefined, clazz);
        this.actionsGroups = actionsGroups;
        this.menuActionClassNames = [];
        this._menuActions = [];
        this.menuActionClassNames = clazz.split(' ');
        this.hideOnDisabled = false;
        this.actions = actionsGroups.flat();
        this.update();
        this._register(event_js_1.Event.any(...this.actions.map(a => a.onDidChange))(() => this.update(true)));
        this.actions.forEach(a => this._register(a));
    }
    update(donotUpdateActions) {
        if (!donotUpdateActions) {
            this.actions.forEach(a => a.update());
        }
        const actionsGroups = this.actionsGroups.map(actionsGroup => actionsGroup.filter(a => !a.hidden));
        let actions = [];
        for (const visibleActions of actionsGroups) {
            if (visibleActions.length) {
                actions = [...actions, ...visibleActions, new actions_js_1.Separator()];
            }
        }
        actions = actions.length ? actions.slice(0, actions.length - 1) : actions;
        this.primaryAction = actions[0];
        this._menuActions = actions.length > 1 ? actions : [];
        this._onDidChange.fire({ menuActions: this._menuActions });
        if (this.primaryAction) {
            this.enabled = this.primaryAction.enabled;
            this.label = this.getLabel(this.primaryAction);
            this.tooltip = this.primaryAction.tooltip;
        }
        else {
            this.enabled = false;
        }
    }
    async run() {
        if (this.enabled) {
            await this.primaryAction?.run();
        }
    }
    getLabel(action) {
        return action.label;
    }
}
exports.ButtonWithDropDownExtensionAction = ButtonWithDropDownExtensionAction;
class ButtonWithDropdownExtensionActionViewItem extends dropdownActionViewItem_js_1.ActionWithDropdownActionViewItem {
    constructor(action, options, contextMenuProvider) {
        super(null, action, options, contextMenuProvider);
        this._register(action.onDidChange(e => {
            if (e.hidden !== undefined || e.menuActions !== undefined) {
                this.updateClass();
            }
        }));
    }
    render(container) {
        super.render(container);
        this.updateClass();
    }
    updateClass() {
        super.updateClass();
        if (this.element && this.dropdownMenuActionViewItem?.element) {
            this.element.classList.toggle('hide', this._action.hidden);
            const isMenuEmpty = this._action.menuActions.length === 0;
            this.element.classList.toggle('empty', isMenuEmpty);
            this.dropdownMenuActionViewItem.element.classList.toggle('hide', isMenuEmpty);
        }
    }
}
exports.ButtonWithDropdownExtensionActionViewItem = ButtonWithDropdownExtensionActionViewItem;
class DropDownAction extends McpServerAction {
    constructor(id, label, cssClass, enabled, instantiationService) {
        super(id, label, cssClass, enabled);
        this.instantiationService = instantiationService;
        this._actionViewItem = null;
    }
    createActionViewItem(options) {
        this._actionViewItem = this.instantiationService.createInstance(DropDownExtensionActionViewItem, this, options);
        return this._actionViewItem;
    }
    run(actionGroups) {
        this._actionViewItem?.showMenu(actionGroups);
        return Promise.resolve();
    }
}
exports.DropDownAction = DropDownAction;
class DropDownExtensionActionViewItem extends actionViewItems_js_1.ActionViewItem {
    constructor(action, options, contextMenuService) {
        super(null, action, { ...options, icon: true, label: true });
        this.contextMenuService = contextMenuService;
    }
    showMenu(menuActionGroups) {
        if (this.element) {
            const actions = this.getActions(menuActionGroups);
            const elementPosition = (0, dom_js_1.getDomNodePagePosition)(this.element);
            const anchor = { x: elementPosition.left, y: elementPosition.top + elementPosition.height + 10 };
            this.contextMenuService.showContextMenu({
                getAnchor: () => anchor,
                getActions: () => actions,
                actionRunner: this.actionRunner,
                onHide: () => (0, lifecycle_js_1.disposeIfDisposable)(actions)
            });
        }
    }
    getActions(menuActionGroups) {
        let actions = [];
        for (const menuActions of menuActionGroups) {
            actions = [...actions, ...menuActions, new actions_js_1.Separator()];
        }
        return actions.length ? actions.slice(0, actions.length - 1) : actions;
    }
}
exports.DropDownExtensionActionViewItem = DropDownExtensionActionViewItem;
class InstallAction extends McpServerAction {
    constructor(open, mcpWorkbenchService, telemetryService, mcpService) {
        super('extensions.install', (0, nls_js_1.localize)('install', "Install"), _a.CLASS, false);
        this.open = open;
        this.mcpWorkbenchService = mcpWorkbenchService;
        this.telemetryService = telemetryService;
        this.mcpService = mcpService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _a.HIDE;
        if (!this.mcpServer?.gallery && !this.mcpServer?.installable) {
            return;
        }
        if (this.mcpServer.installState !== mcpTypes_js_1.McpServerInstallState.Uninstalled) {
            return;
        }
        this.class = _a.CLASS;
        this.enabled = this.mcpWorkbenchService.canInstall(this.mcpServer) === true;
    }
    async run() {
        if (!this.mcpServer) {
            return;
        }
        if (this.open) {
            this.mcpWorkbenchService.open(this.mcpServer);
            (0, aria_js_1.alert)((0, nls_js_1.localize)('mcpServerInstallation', "Installing MCP Server {0} started. An editor is now open with more details on this MCP Server", this.mcpServer.label));
        }
        this.telemetryService.publicLog2('mcp:action:install', { name: this.mcpServer.gallery?.name });
        const installed = await this.mcpWorkbenchService.install(this.mcpServer);
        await (0, mcpTypesUtils_js_1.startServerByFilter)(this.mcpService, s => {
            return s.definition.label === installed.name;
        });
    }
}
exports.InstallAction = InstallAction;
_a = InstallAction;
InstallAction.CLASS = `${_a.LABEL_ACTION_CLASS} prominent install`;
InstallAction.HIDE = `${_a.CLASS} hide`;
class InstallInWorkspaceAction extends McpServerAction {
    constructor(open, mcpWorkbenchService, workspaceService, quickInputService, telemetryService, mcpService) {
        super('extensions.installWorkspace', (0, nls_js_1.localize)('installInWorkspace', "Install in Workspace"), InstallAction.CLASS, false);
        this.open = open;
        this.mcpWorkbenchService = mcpWorkbenchService;
        this.workspaceService = workspaceService;
        this.quickInputService = quickInputService;
        this.telemetryService = telemetryService;
        this.mcpService = mcpService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _b.HIDE;
        if (this.workspaceService.getWorkbenchState() === workspace_js_1.WorkbenchState.EMPTY) {
            return;
        }
        if (!this.mcpServer?.gallery && !this.mcpServer?.installable) {
            return;
        }
        if (this.mcpServer.installState !== mcpTypes_js_1.McpServerInstallState.Uninstalled && this.mcpServer.local?.scope === mcpWorkbenchManagementService_js_1.LocalMcpServerScope.Workspace) {
            return;
        }
        this.class = InstallAction.CLASS;
        this.enabled = this.mcpWorkbenchService.canInstall(this.mcpServer) === true;
    }
    async run() {
        if (!this.mcpServer) {
            return;
        }
        if (this.open) {
            this.mcpWorkbenchService.open(this.mcpServer, { preserveFocus: true });
            (0, aria_js_1.alert)((0, nls_js_1.localize)('mcpServerInstallation', "Installing MCP Server {0} started. An editor is now open with more details on this MCP Server", this.mcpServer.label));
        }
        const target = await this.getConfigurationTarget();
        if (!target) {
            return;
        }
        this.telemetryService.publicLog2('mcp:action:install:workspace', { name: this.mcpServer.gallery?.name });
        const installed = await this.mcpWorkbenchService.install(this.mcpServer, { target });
        await (0, mcpTypesUtils_js_1.startServerByFilter)(this.mcpService, s => {
            return s.definition.label === installed.name;
        });
    }
    async getConfigurationTarget() {
        const options = [];
        for (const folder of this.workspaceService.getWorkspace().folders) {
            options.push({ target: folder, label: folder.name, description: (0, nls_js_1.localize)('install in workspace folder', "Workspace Folder") });
        }
        if (this.workspaceService.getWorkbenchState() === workspace_js_1.WorkbenchState.WORKSPACE) {
            if (options.length > 0) {
                options.push({ type: 'separator' });
            }
            options.push({ target: configuration_js_1.ConfigurationTarget.WORKSPACE, label: (0, nls_js_1.localize)('mcp.target.workspace', "Workspace") });
        }
        if (options.length === 1) {
            return options[0].target;
        }
        const targetPick = await this.quickInputService.pick(options, {
            title: (0, nls_js_1.localize)('mcp.target.title', "Choose where to install the MCP server"),
        });
        return targetPick?.target;
    }
}
exports.InstallInWorkspaceAction = InstallInWorkspaceAction;
_b = InstallInWorkspaceAction;
InstallInWorkspaceAction.CLASS = `${_b.LABEL_ACTION_CLASS} prominent install`;
InstallInWorkspaceAction.HIDE = `${_b.CLASS} hide`;
class InstallInRemoteAction extends McpServerAction {
    constructor(open, mcpWorkbenchService, environmentService, telemetryService, labelService, mcpService) {
        super('extensions.installRemote', (0, nls_js_1.localize)('installInRemote', "Install (Remote)"), InstallAction.CLASS, false);
        this.open = open;
        this.mcpWorkbenchService = mcpWorkbenchService;
        this.environmentService = environmentService;
        this.telemetryService = telemetryService;
        this.labelService = labelService;
        this.mcpService = mcpService;
        const remoteLabel = this.labelService.getHostLabel(network_js_1.Schemas.vscodeRemote, this.environmentService.remoteAuthority);
        this.label = (0, nls_js_1.localize)('installInRemoteLabel', "Install in {0}", remoteLabel);
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _c.HIDE;
        if (!this.environmentService.remoteAuthority) {
            return;
        }
        if (!this.mcpServer?.gallery && !this.mcpServer?.installable) {
            return;
        }
        if (this.mcpServer.installState !== mcpTypes_js_1.McpServerInstallState.Uninstalled) {
            if (this.mcpServer.local?.scope === mcpWorkbenchManagementService_js_1.LocalMcpServerScope.RemoteUser) {
                return;
            }
            if (this.mcpWorkbenchService.local.find(mcpServer => mcpServer.name === this.mcpServer?.name && mcpServer.local?.scope === mcpWorkbenchManagementService_js_1.LocalMcpServerScope.RemoteUser)) {
                return;
            }
        }
        this.class = InstallAction.CLASS;
        this.enabled = this.mcpWorkbenchService.canInstall(this.mcpServer) === true;
    }
    async run() {
        if (!this.mcpServer) {
            return;
        }
        if (this.open) {
            this.mcpWorkbenchService.open(this.mcpServer);
            (0, aria_js_1.alert)((0, nls_js_1.localize)('mcpServerInstallation', "Installing MCP Server {0} started. An editor is now open with more details on this MCP Server", this.mcpServer.label));
        }
        this.telemetryService.publicLog2('mcp:action:install:remote', { name: this.mcpServer.gallery?.name });
        const installed = await this.mcpWorkbenchService.install(this.mcpServer, { target: configuration_js_1.ConfigurationTarget.USER_REMOTE });
        await (0, mcpTypesUtils_js_1.startServerByFilter)(this.mcpService, s => {
            return s.definition.label === installed.name;
        });
    }
}
exports.InstallInRemoteAction = InstallInRemoteAction;
_c = InstallInRemoteAction;
InstallInRemoteAction.CLASS = `${_c.LABEL_ACTION_CLASS} prominent install`;
InstallInRemoteAction.HIDE = `${_c.CLASS} hide`;
class InstallingLabelAction extends McpServerAction {
    constructor() {
        super('extension.installing', InstallingLabelAction.LABEL, InstallingLabelAction.CLASS, false);
    }
    update() {
        this.class = `${InstallingLabelAction.CLASS}${this.mcpServer && this.mcpServer.installState === mcpTypes_js_1.McpServerInstallState.Installing ? '' : ' hide'}`;
    }
}
exports.InstallingLabelAction = InstallingLabelAction;
InstallingLabelAction.LABEL = (0, nls_js_1.localize)('installing', "Installing");
InstallingLabelAction.CLASS = `${McpServerAction.LABEL_ACTION_CLASS} install installing`;
class UninstallAction extends McpServerAction {
    constructor(mcpWorkbenchService) {
        super('extensions.uninstall', (0, nls_js_1.localize)('uninstall', "Uninstall"), _d.CLASS, false);
        this.mcpWorkbenchService = mcpWorkbenchService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _d.HIDE;
        if (!this.mcpServer) {
            return;
        }
        if (!this.mcpServer.local) {
            return;
        }
        if (this.mcpServer.installState !== mcpTypes_js_1.McpServerInstallState.Installed) {
            this.enabled = false;
            return;
        }
        this.class = _d.CLASS;
        this.enabled = true;
        this.label = (0, nls_js_1.localize)('uninstall', "Uninstall");
    }
    async run() {
        if (!this.mcpServer) {
            return;
        }
        await this.mcpWorkbenchService.uninstall(this.mcpServer);
    }
}
exports.UninstallAction = UninstallAction;
_d = UninstallAction;
UninstallAction.CLASS = `${_d.LABEL_ACTION_CLASS} prominent uninstall`;
UninstallAction.HIDE = `${_d.CLASS} hide`;
function getContextMenuActions(mcpServer, isEditorAction, instantiationService) {
    return instantiationService.invokeFunction(accessor => {
        const workspaceService = accessor.get(workspace_js_1.IWorkspaceContextService);
        const environmentService = accessor.get(environmentService_js_1.IWorkbenchEnvironmentService);
        const groups = [];
        const isInstalled = mcpServer.installState === mcpTypes_js_1.McpServerInstallState.Installed;
        if (isInstalled) {
            groups.push([
                instantiationService.createInstance(StartServerAction),
            ]);
            groups.push([
                instantiationService.createInstance(StopServerAction),
                instantiationService.createInstance(RestartServerAction),
            ]);
            groups.push([
                instantiationService.createInstance(AuthServerAction),
            ]);
            groups.push([
                instantiationService.createInstance(ShowServerOutputAction),
                instantiationService.createInstance(ShowServerConfigurationAction),
                instantiationService.createInstance(ShowServerJsonConfigurationAction),
            ]);
            groups.push([
                instantiationService.createInstance(ConfigureModelAccessAction),
                instantiationService.createInstance(ShowSamplingRequestsAction),
            ]);
            groups.push([
                instantiationService.createInstance(BrowseResourcesAction),
            ]);
            if (!isEditorAction) {
                const installGroup = [instantiationService.createInstance(UninstallAction)];
                if (workspaceService.getWorkbenchState() !== workspace_js_1.WorkbenchState.EMPTY) {
                    installGroup.push(instantiationService.createInstance(InstallInWorkspaceAction, false));
                }
                if (environmentService.remoteAuthority && mcpServer.local?.scope !== mcpWorkbenchManagementService_js_1.LocalMcpServerScope.RemoteUser) {
                    installGroup.push(instantiationService.createInstance(InstallInRemoteAction, false));
                }
                groups.push(installGroup);
            }
        }
        else {
            const installGroup = [];
            if (workspaceService.getWorkbenchState() !== workspace_js_1.WorkbenchState.EMPTY) {
                installGroup.push(instantiationService.createInstance(InstallInWorkspaceAction, !isEditorAction));
            }
            if (environmentService.remoteAuthority) {
                installGroup.push(instantiationService.createInstance(InstallInRemoteAction, !isEditorAction));
            }
            groups.push(installGroup);
        }
        groups.forEach(group => group.forEach(extensionAction => extensionAction.mcpServer = mcpServer));
        return groups;
    });
}
class ManageMcpServerAction extends DropDownAction {
    constructor(isEditorAction, instantiationService) {
        super(_e.ID, '', '', true, instantiationService);
        this.isEditorAction = isEditorAction;
        this.tooltip = (0, nls_js_1.localize)('manage', "Manage");
        this.update();
    }
    async run() {
        return super.run(this.mcpServer ? getContextMenuActions(this.mcpServer, this.isEditorAction, this.instantiationService) : []);
    }
    update() {
        this.class = _e.HideManageExtensionClass;
        this.enabled = false;
        if (!this.mcpServer) {
            return;
        }
        if (this.isEditorAction) {
            this.enabled = true;
            this.class = _e.Class;
        }
        else {
            this.enabled = !!this.mcpServer.local;
            this.class = this.enabled ? _e.Class : _e.HideManageExtensionClass;
        }
    }
}
exports.ManageMcpServerAction = ManageMcpServerAction;
_e = ManageMcpServerAction;
ManageMcpServerAction.ID = 'mcpServer.manage';
ManageMcpServerAction.Class = `${McpServerAction.ICON_ACTION_CLASS} manage ` + themables_js_1.ThemeIcon.asClassName(extensionsIcons_js_1.manageExtensionIcon);
ManageMcpServerAction.HideManageExtensionClass = `${_e.Class} hide`;
class StartServerAction extends McpServerAction {
    constructor(mcpService) {
        super('extensions.start', (0, nls_js_1.localize)('start', "Start Server"), _f.CLASS, false);
        this.mcpService = mcpService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _f.HIDE;
        const server = this.getServer();
        if (!server) {
            return;
        }
        const serverState = server.connectionState.get();
        if (!mcpTypes_js_1.McpConnectionState.canBeStarted(serverState.state)) {
            return;
        }
        this.class = _f.CLASS;
        this.enabled = true;
        this.label = (0, nls_js_1.localize)('start', "Start Server");
    }
    async run() {
        const server = this.getServer();
        if (!server) {
            return;
        }
        await server.start({ promptType: 'all-untrusted' });
        server.showOutput();
    }
    getServer() {
        if (!this.mcpServer) {
            return;
        }
        if (!this.mcpServer.local) {
            return;
        }
        return this.mcpService.servers.get().find(s => s.definition.id === this.mcpServer?.id);
    }
}
exports.StartServerAction = StartServerAction;
_f = StartServerAction;
StartServerAction.CLASS = `${_f.LABEL_ACTION_CLASS} prominent start`;
StartServerAction.HIDE = `${_f.CLASS} hide`;
class StopServerAction extends McpServerAction {
    constructor(mcpService) {
        super('extensions.stop', (0, nls_js_1.localize)('stop', "Stop Server"), _g.CLASS, false);
        this.mcpService = mcpService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _g.HIDE;
        const server = this.getServer();
        if (!server) {
            return;
        }
        const serverState = server.connectionState.get();
        if (mcpTypes_js_1.McpConnectionState.canBeStarted(serverState.state)) {
            return;
        }
        this.class = _g.CLASS;
        this.enabled = true;
        this.label = (0, nls_js_1.localize)('stop', "Stop Server");
    }
    async run() {
        const server = this.getServer();
        if (!server) {
            return;
        }
        await server.stop();
    }
    getServer() {
        if (!this.mcpServer) {
            return;
        }
        if (!this.mcpServer.local) {
            return;
        }
        return this.mcpService.servers.get().find(s => s.definition.id === this.mcpServer?.id);
    }
}
exports.StopServerAction = StopServerAction;
_g = StopServerAction;
StopServerAction.CLASS = `${_g.LABEL_ACTION_CLASS} prominent stop`;
StopServerAction.HIDE = `${_g.CLASS} hide`;
class RestartServerAction extends McpServerAction {
    constructor(mcpService) {
        super('extensions.restart', (0, nls_js_1.localize)('restart', "Restart Server"), _h.CLASS, false);
        this.mcpService = mcpService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _h.HIDE;
        const server = this.getServer();
        if (!server) {
            return;
        }
        const serverState = server.connectionState.get();
        if (mcpTypes_js_1.McpConnectionState.canBeStarted(serverState.state)) {
            return;
        }
        this.class = _h.CLASS;
        this.enabled = true;
        this.label = (0, nls_js_1.localize)('restart', "Restart Server");
    }
    async run() {
        const server = this.getServer();
        if (!server) {
            return;
        }
        await server.stop();
        await server.start({ promptType: 'all-untrusted' });
        server.showOutput();
    }
    getServer() {
        if (!this.mcpServer) {
            return;
        }
        if (!this.mcpServer.local) {
            return;
        }
        return this.mcpService.servers.get().find(s => s.definition.id === this.mcpServer?.id);
    }
}
exports.RestartServerAction = RestartServerAction;
_h = RestartServerAction;
RestartServerAction.CLASS = `${_h.LABEL_ACTION_CLASS} prominent restart`;
RestartServerAction.HIDE = `${_h.CLASS} hide`;
class AuthServerAction extends McpServerAction {
    constructor(mcpService, _authenticationQueryService, _authenticationService) {
        super('extensions.restart', (0, nls_js_1.localize)('restart', "Restart Server"), RestartServerAction.CLASS, false);
        this.mcpService = mcpService;
        this._authenticationQueryService = _authenticationQueryService;
        this._authenticationService = _authenticationService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _j.HIDE;
        const server = this.getServer();
        if (!server) {
            return;
        }
        const accountQuery = this.getAccountQuery();
        if (!accountQuery) {
            return;
        }
        this._accountQuery = accountQuery;
        this.class = _j.CLASS;
        this.enabled = true;
        let label = accountQuery.entities().getEntityCount().total > 1 ? _j.DISCONNECT : _j.SIGN_OUT;
        label += ` (${accountQuery.accountName})`;
        this.label = label;
    }
    async run() {
        const server = this.getServer();
        if (!server) {
            return;
        }
        const accountQuery = this.getAccountQuery();
        if (!accountQuery) {
            return;
        }
        await server.stop();
        const { providerId, accountName } = accountQuery;
        accountQuery.mcpServer(server.definition.id).setAccessAllowed(false, server.definition.label);
        if (this.label === _j.SIGN_OUT) {
            const accounts = await this._authenticationService.getAccounts(providerId);
            const account = accounts.find(a => a.label === accountName);
            if (account) {
                const sessions = await this._authenticationService.getSessions(providerId, undefined, { account });
                for (const session of sessions) {
                    await this._authenticationService.removeSession(providerId, session.id);
                }
            }
        }
    }
    getServer() {
        if (!this.mcpServer) {
            return;
        }
        if (!this.mcpServer.local) {
            return;
        }
        return this.mcpService.servers.get().find(s => s.definition.id === this.mcpServer?.id);
    }
    getAccountQuery() {
        const server = this.getServer();
        if (!server) {
            return undefined;
        }
        if (this._accountQuery) {
            return this._accountQuery;
        }
        const serverId = server.definition.id;
        const preferences = this._authenticationQueryService.mcpServer(serverId).getAllAccountPreferences();
        if (!preferences.size) {
            return undefined;
        }
        for (const [providerId, accountName] of preferences) {
            const accountQuery = this._authenticationQueryService.provider(providerId).account(accountName);
            if (!accountQuery.mcpServer(serverId).isAccessAllowed()) {
                continue; // skip accounts that are not allowed
            }
            return accountQuery;
        }
        return undefined;
    }
}
exports.AuthServerAction = AuthServerAction;
_j = AuthServerAction;
AuthServerAction.CLASS = `${_j.LABEL_ACTION_CLASS} prominent account`;
AuthServerAction.HIDE = `${_j.CLASS} hide`;
AuthServerAction.SIGN_OUT = (0, nls_js_1.localize)('mcp.signOut', 'Sign Out');
AuthServerAction.DISCONNECT = (0, nls_js_1.localize)('mcp.disconnect', 'Disconnect Account');
class ShowServerOutputAction extends McpServerAction {
    constructor(mcpService) {
        super('extensions.output', (0, nls_js_1.localize)('output', "Show Output"), _k.CLASS, false);
        this.mcpService = mcpService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _k.HIDE;
        const server = this.getServer();
        if (!server) {
            return;
        }
        this.class = _k.CLASS;
        this.enabled = true;
        this.label = (0, nls_js_1.localize)('output', "Show Output");
    }
    async run() {
        const server = this.getServer();
        if (!server) {
            return;
        }
        server.showOutput();
    }
    getServer() {
        if (!this.mcpServer) {
            return;
        }
        if (!this.mcpServer.local) {
            return;
        }
        return this.mcpService.servers.get().find(s => s.definition.id === this.mcpServer?.id);
    }
}
exports.ShowServerOutputAction = ShowServerOutputAction;
_k = ShowServerOutputAction;
ShowServerOutputAction.CLASS = `${_k.LABEL_ACTION_CLASS} prominent output`;
ShowServerOutputAction.HIDE = `${_k.CLASS} hide`;
class ShowServerConfigurationAction extends McpServerAction {
    constructor(mcpWorkbenchService) {
        super('extensions.config', (0, nls_js_1.localize)('config', "Show Configuration"), _l.CLASS, false);
        this.mcpWorkbenchService = mcpWorkbenchService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _l.HIDE;
        if (!this.mcpServer?.local) {
            return;
        }
        this.class = _l.CLASS;
        this.enabled = true;
    }
    async run() {
        if (!this.mcpServer?.local) {
            return;
        }
        this.mcpWorkbenchService.open(this.mcpServer, { tab: mcpTypes_js_1.McpServerEditorTab.Configuration });
    }
}
exports.ShowServerConfigurationAction = ShowServerConfigurationAction;
_l = ShowServerConfigurationAction;
ShowServerConfigurationAction.CLASS = `${_l.LABEL_ACTION_CLASS} prominent config`;
ShowServerConfigurationAction.HIDE = `${_l.CLASS} hide`;
class ShowServerJsonConfigurationAction extends McpServerAction {
    constructor(mcpService, mcpRegistry, editorService) {
        super('extensions.jsonConfig', (0, nls_js_1.localize)('configJson', "Show Configuration (JSON)"), _m.CLASS, false);
        this.mcpService = mcpService;
        this.mcpRegistry = mcpRegistry;
        this.editorService = editorService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _m.HIDE;
        const configurationTarget = this.getConfigurationTarget();
        if (!configurationTarget) {
            return;
        }
        this.class = ShowServerConfigurationAction.CLASS;
        this.enabled = true;
    }
    async run() {
        const configurationTarget = this.getConfigurationTarget();
        if (!configurationTarget) {
            return;
        }
        this.editorService.openEditor({
            resource: uri_js_1.URI.isUri(configurationTarget) ? configurationTarget : configurationTarget.uri,
            options: { selection: uri_js_1.URI.isUri(configurationTarget) ? undefined : configurationTarget.range }
        });
    }
    getConfigurationTarget() {
        if (!this.mcpServer) {
            return;
        }
        if (!this.mcpServer.local) {
            return;
        }
        const server = this.mcpService.servers.get().find(s => s.definition.label === this.mcpServer?.name);
        if (!server) {
            return;
        }
        const collection = this.mcpRegistry.collections.get().find(c => c.id === server.collection.id);
        const serverDefinition = collection?.serverDefinitions.get().find(s => s.id === server.definition.id);
        return serverDefinition?.presentation?.origin || collection?.presentation?.origin;
    }
}
exports.ShowServerJsonConfigurationAction = ShowServerJsonConfigurationAction;
_m = ShowServerJsonConfigurationAction;
ShowServerJsonConfigurationAction.CLASS = `${_m.LABEL_ACTION_CLASS} prominent config`;
ShowServerJsonConfigurationAction.HIDE = `${_m.CLASS} hide`;
class ConfigureModelAccessAction extends McpServerAction {
    constructor(mcpService, commandService) {
        super('extensions.config', (0, nls_js_1.localize)('mcp.configAccess', 'Configure Model Access'), _o.CLASS, false);
        this.mcpService = mcpService;
        this.commandService = commandService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _o.HIDE;
        const server = this.getServer();
        if (!server) {
            return;
        }
        this.class = _o.CLASS;
        this.enabled = true;
        this.label = (0, nls_js_1.localize)('mcp.configAccess', 'Configure Model Access');
    }
    async run() {
        const server = this.getServer();
        if (!server) {
            return;
        }
        this.commandService.executeCommand(mcpCommandIds_js_1.McpCommandIds.ConfigureSamplingModels, server);
    }
    getServer() {
        if (!this.mcpServer) {
            return;
        }
        if (!this.mcpServer.local) {
            return;
        }
        return this.mcpService.servers.get().find(s => s.definition.id === this.mcpServer?.id);
    }
}
exports.ConfigureModelAccessAction = ConfigureModelAccessAction;
_o = ConfigureModelAccessAction;
ConfigureModelAccessAction.CLASS = `${_o.LABEL_ACTION_CLASS} prominent config`;
ConfigureModelAccessAction.HIDE = `${_o.CLASS} hide`;
class ShowSamplingRequestsAction extends McpServerAction {
    constructor(mcpService, samplingService, editorService) {
        super('extensions.config', (0, nls_js_1.localize)('mcp.samplingLog', 'Show Sampling Requests'), _p.CLASS, false);
        this.mcpService = mcpService;
        this.samplingService = samplingService;
        this.editorService = editorService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _p.HIDE;
        const server = this.getServer();
        if (!server) {
            return;
        }
        if (!this.samplingService.hasLogs(server)) {
            return;
        }
        this.class = _p.CLASS;
        this.enabled = true;
    }
    async run() {
        const server = this.getServer();
        if (!server) {
            return;
        }
        if (!this.samplingService.hasLogs(server)) {
            return;
        }
        this.editorService.openEditor({
            resource: undefined,
            contents: this.samplingService.getLogText(server),
            label: (0, nls_js_1.localize)('mcp.samplingLog.title', 'MCP Sampling: {0}', server.definition.label),
        });
    }
    getServer() {
        if (!this.mcpServer) {
            return;
        }
        if (!this.mcpServer.local) {
            return;
        }
        return this.mcpService.servers.get().find(s => s.definition.id === this.mcpServer?.id);
    }
}
exports.ShowSamplingRequestsAction = ShowSamplingRequestsAction;
_p = ShowSamplingRequestsAction;
ShowSamplingRequestsAction.CLASS = `${_p.LABEL_ACTION_CLASS} prominent config`;
ShowSamplingRequestsAction.HIDE = `${_p.CLASS} hide`;
class BrowseResourcesAction extends McpServerAction {
    constructor(mcpService, commandService) {
        super('extensions.config', (0, nls_js_1.localize)('mcp.resources', 'Browse Resources'), _q.CLASS, false);
        this.mcpService = mcpService;
        this.commandService = commandService;
        this.update();
    }
    update() {
        this.enabled = false;
        this.class = _q.HIDE;
        const server = this.getServer();
        if (!server) {
            return;
        }
        const capabilities = server.capabilities.get();
        if (capabilities !== undefined && !(capabilities & mcpTypes_js_1.McpCapability.Resources)) {
            return;
        }
        this.class = _q.CLASS;
        this.enabled = true;
    }
    async run() {
        const server = this.getServer();
        if (!server) {
            return;
        }
        const capabilities = server.capabilities.get();
        if (capabilities !== undefined && !(capabilities & mcpTypes_js_1.McpCapability.Resources)) {
            return;
        }
        return this.commandService.executeCommand(mcpCommandIds_js_1.McpCommandIds.BrowseResources, server);
    }
    getServer() {
        if (!this.mcpServer) {
            return;
        }
        if (!this.mcpServer.local) {
            return;
        }
        return this.mcpService.servers.get().find(s => s.definition.id === this.mcpServer?.id);
    }
}
exports.BrowseResourcesAction = BrowseResourcesAction;
_q = BrowseResourcesAction;
BrowseResourcesAction.CLASS = `${_q.LABEL_ACTION_CLASS} prominent config`;
BrowseResourcesAction.HIDE = `${_q.CLASS} hide`;
class McpServerStatusAction extends McpServerAction {
    get status() { return this._status; }
    constructor(mcpWorkbenchService, commandService) {
        super('extensions.status', '', `${McpServerStatusAction.CLASS} hide`, false);
        this.mcpWorkbenchService = mcpWorkbenchService;
        this.commandService = commandService;
        this._status = [];
        this._onDidChangeStatus = this._register(new event_js_1.Emitter());
        this.onDidChangeStatus = this._onDidChangeStatus.event;
        this.update();
    }
    update() {
        this.computeAndUpdateStatus();
    }
    computeAndUpdateStatus() {
        this.updateStatus(undefined, true);
        this.enabled = false;
        if (!this.mcpServer) {
            return;
        }
        if ((this.mcpServer.gallery || this.mcpServer.installable) && this.mcpServer.installState === mcpTypes_js_1.McpServerInstallState.Uninstalled) {
            const result = this.mcpWorkbenchService.canInstall(this.mcpServer);
            if (result !== true) {
                this.updateStatus({ icon: extensionsIcons_js_1.warningIcon, message: result }, true);
                return;
            }
        }
        const runtimeState = this.mcpServer.runtimeStatus;
        if (runtimeState?.message) {
            this.updateStatus({ icon: runtimeState.message.severity === severity_js_1.default.Warning ? extensionsIcons_js_1.warningIcon : runtimeState.message.severity === severity_js_1.default.Error ? extensionsIcons_js_1.errorIcon : extensionsIcons_js_1.infoIcon, message: runtimeState.message.text }, true);
        }
    }
    updateStatus(status, updateClass) {
        if (status) {
            if (this._status.some(s => s.message.value === status.message.value && s.icon?.id === status.icon?.id)) {
                return;
            }
        }
        else {
            if (this._status.length === 0) {
                return;
            }
            this._status = [];
        }
        if (status) {
            this._status.push(status);
            this._status.sort((a, b) => b.icon === extensionsIcons_js_1.trustIcon ? -1 :
                a.icon === extensionsIcons_js_1.trustIcon ? 1 :
                    b.icon === extensionsIcons_js_1.errorIcon ? -1 :
                        a.icon === extensionsIcons_js_1.errorIcon ? 1 :
                            b.icon === extensionsIcons_js_1.warningIcon ? -1 :
                                a.icon === extensionsIcons_js_1.warningIcon ? 1 :
                                    b.icon === extensionsIcons_js_1.infoIcon ? -1 :
                                        a.icon === extensionsIcons_js_1.infoIcon ? 1 :
                                            0);
        }
        if (updateClass) {
            if (status?.icon === extensionsIcons_js_1.errorIcon) {
                this.class = `${McpServerStatusAction.CLASS} extension-status-error ${themables_js_1.ThemeIcon.asClassName(extensionsIcons_js_1.errorIcon)}`;
            }
            else if (status?.icon === extensionsIcons_js_1.warningIcon) {
                this.class = `${McpServerStatusAction.CLASS} extension-status-warning ${themables_js_1.ThemeIcon.asClassName(extensionsIcons_js_1.warningIcon)}`;
            }
            else if (status?.icon === extensionsIcons_js_1.infoIcon) {
                this.class = `${McpServerStatusAction.CLASS} extension-status-info ${themables_js_1.ThemeIcon.asClassName(extensionsIcons_js_1.infoIcon)}`;
            }
            else if (status?.icon === extensionsIcons_js_1.trustIcon) {
                this.class = `${McpServerStatusAction.CLASS} ${themables_js_1.ThemeIcon.asClassName(extensionsIcons_js_1.trustIcon)}`;
            }
            else {
                this.class = `${McpServerStatusAction.CLASS} hide`;
            }
        }
        this._onDidChangeStatus.fire();
    }
    async run() {
        if (this._status[0]?.icon === extensionsIcons_js_1.trustIcon) {
            return this.commandService.executeCommand('workbench.trust.manage');
        }
    }
}
exports.McpServerStatusAction = McpServerStatusAction;
McpServerStatusAction.CLASS = `${McpServerAction.ICON_ACTION_CLASS} extension-status`;
