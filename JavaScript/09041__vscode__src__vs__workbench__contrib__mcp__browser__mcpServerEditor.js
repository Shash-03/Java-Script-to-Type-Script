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
exports.McpServerEditor = void 0;
require("./media/mcpServerEditor.css");
const dom_js_1 = require("../../../../base/browser/dom.js");
const actionbar_js_1 = require("../../../../base/browser/ui/actionbar/actionbar.js");
const hoverDelegateFactory_js_1 = require("../../../../base/browser/ui/hover/hoverDelegateFactory.js");
const scrollableElement_js_1 = require("../../../../base/browser/ui/scrollbar/scrollableElement.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const arrays = __importStar(require("../../../../base/common/arrays.js"));
const cache_js_1 = require("../../../../base/common/cache.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const event_js_1 = require("../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../base/common/network.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const uuid_js_1 = require("../../../../base/common/uuid.js");
const languages_js_1 = require("../../../../editor/common/languages.js");
const tokenization_js_1 = require("../../../../editor/common/languages/supports/tokenization.js");
const nls_js_1 = require("../../../../nls.js");
const editorPane_js_1 = require("../../../browser/parts/editor/editorPane.js");
const markdownDocumentRenderer_js_1 = require("../../markdown/browser/markdownDocumentRenderer.js");
const mcpTypes_js_1 = require("../common/mcpTypes.js");
const mcpServerWidgets_js_1 = require("./mcpServerWidgets.js");
const mcpServerActions_js_1 = require("./mcpServerActions.js");
const mcpPlatformTypes_js_1 = require("../../../../platform/mcp/common/mcpPlatformTypes.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const mcpGalleryManifest_js_1 = require("../../../../platform/mcp/common/mcpGalleryManifest.js");
const date_js_1 = require("../../../../base/common/date.js");
class NavBar extends lifecycle_js_1.Disposable {
    get onChange() { return this._onChange.event; }
    get currentId() { return this._currentId; }
    constructor(container) {
        super();
        this._onChange = this._register(new event_js_1.Emitter());
        this._currentId = null;
        const element = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.navbar'));
        this.actions = [];
        this.actionbar = this._register(new actionbar_js_1.ActionBar(element));
    }
    push(id, label, tooltip, index) {
        const action = new actions_js_1.Action(id, label, undefined, true, () => this.update(id, true));
        action.tooltip = tooltip;
        if (typeof index === 'number') {
            this.actions.splice(index, 0, action);
        }
        else {
            this.actions.push(action);
        }
        this.actionbar.push(action, { index });
        if (this.actions.length === 1) {
            this.update(id);
        }
    }
    remove(id) {
        const index = this.actions.findIndex(action => action.id === id);
        if (index !== -1) {
            this.actions.splice(index, 1);
            this.actionbar.pull(index);
            if (this._currentId === id) {
                this.switch(this.actions[0]?.id);
            }
        }
    }
    clear() {
        this.actions = (0, lifecycle_js_1.dispose)(this.actions);
        this.actionbar.clear();
    }
    switch(id) {
        const action = this.actions.find(action => action.id === id);
        if (action) {
            action.run();
            return true;
        }
        return false;
    }
    has(id) {
        return this.actions.some(action => action.id === id);
    }
    update(id, focus) {
        this._currentId = id;
        this._onChange.fire({ id, focus: !!focus });
        this.actions.forEach(a => a.checked = a.id === id);
    }
}
class McpServerEditor extends editorPane_js_1.EditorPane {
    constructor(group, telemetryService, instantiationService, themeService, notificationService, openerService, storageService, extensionService, webviewService, languageService, contextKeyService, mcpWorkbenchService, hoverService, contextMenuService) {
        super(McpServerEditor.ID, group, telemetryService, themeService, storageService);
        this.instantiationService = instantiationService;
        this.notificationService = notificationService;
        this.openerService = openerService;
        this.extensionService = extensionService;
        this.webviewService = webviewService;
        this.languageService = languageService;
        this.contextKeyService = contextKeyService;
        this.mcpWorkbenchService = mcpWorkbenchService;
        this.hoverService = hoverService;
        this.contextMenuService = contextMenuService;
        this._scopedContextKeyService = this._register(new lifecycle_js_1.MutableDisposable());
        // Some action bar items use a webview whose vertical scroll position we track in this map
        this.initialScrollProgress = new Map();
        // Spot when an ExtensionEditor instance gets reused for a different extension, in which case the vertical scroll positions must be zeroed
        this.currentIdentifier = '';
        this.layoutParticipants = [];
        this.contentDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.transientDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.activeElement = null;
        this.mcpServerReadme = null;
        this.mcpServerManifest = null;
    }
    get scopedContextKeyService() {
        return this._scopedContextKeyService.value;
    }
    createEditor(parent) {
        const root = (0, dom_js_1.append)(parent, (0, dom_js_1.$)('.extension-editor.mcp-server-editor'));
        this._scopedContextKeyService.value = this.contextKeyService.createScoped(root);
        this._scopedContextKeyService.value.createKey('inExtensionEditor', true);
        root.tabIndex = 0; // this is required for the focus tracker on the editor
        root.style.outline = 'none';
        root.setAttribute('role', 'document');
        const header = (0, dom_js_1.append)(root, (0, dom_js_1.$)('.header'));
        const iconContainer = (0, dom_js_1.append)(header, (0, dom_js_1.$)('.icon-container'));
        const iconWidget = this.instantiationService.createInstance(mcpServerWidgets_js_1.McpServerIconWidget, iconContainer);
        const scopeWidget = this.instantiationService.createInstance(mcpServerWidgets_js_1.McpServerScopeBadgeWidget, iconContainer);
        const details = (0, dom_js_1.append)(header, (0, dom_js_1.$)('.details'));
        const title = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.title'));
        const name = (0, dom_js_1.append)(title, (0, dom_js_1.$)('span.name.clickable', { role: 'heading', tabIndex: 0 }));
        this._register(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('mouse'), name, (0, nls_js_1.localize)('name', "Extension name")));
        const subtitle = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.subtitle'));
        const subTitleEntryContainers = [];
        const publisherContainer = (0, dom_js_1.append)(subtitle, (0, dom_js_1.$)('.subtitle-entry'));
        subTitleEntryContainers.push(publisherContainer);
        const publisherWidget = this.instantiationService.createInstance(mcpServerWidgets_js_1.PublisherWidget, publisherContainer, false);
        const starredContainer = (0, dom_js_1.append)(subtitle, (0, dom_js_1.$)('.subtitle-entry'));
        subTitleEntryContainers.push(starredContainer);
        const installCountWidget = this.instantiationService.createInstance(mcpServerWidgets_js_1.StarredWidget, starredContainer, false);
        const licenseContainer = (0, dom_js_1.append)(subtitle, (0, dom_js_1.$)('.subtitle-entry'));
        subTitleEntryContainers.push(licenseContainer);
        const licenseWidget = this.instantiationService.createInstance(mcpServerWidgets_js_1.LicenseWidget, licenseContainer);
        const widgets = [
            iconWidget,
            publisherWidget,
            installCountWidget,
            scopeWidget,
            licenseWidget
        ];
        const description = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.description'));
        const actions = [
            this.instantiationService.createInstance(mcpServerActions_js_1.InstallAction, false),
            this.instantiationService.createInstance(mcpServerActions_js_1.InstallingLabelAction),
            this.instantiationService.createInstance(mcpServerActions_js_1.ButtonWithDropDownExtensionAction, 'extensions.uninstall', mcpServerActions_js_1.UninstallAction.CLASS, [
                [
                    this.instantiationService.createInstance(mcpServerActions_js_1.UninstallAction),
                    this.instantiationService.createInstance(mcpServerActions_js_1.InstallInWorkspaceAction, false),
                    this.instantiationService.createInstance(mcpServerActions_js_1.InstallInRemoteAction, false)
                ]
            ]),
            this.instantiationService.createInstance(mcpServerActions_js_1.ManageMcpServerAction, true),
        ];
        const actionsAndStatusContainer = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.actions-status-container.mcp-server-actions'));
        const actionBar = this._register(new actionbar_js_1.ActionBar(actionsAndStatusContainer, {
            actionViewItemProvider: (action, options) => {
                if (action instanceof mcpServerActions_js_1.DropDownAction) {
                    return action.createActionViewItem(options);
                }
                if (action instanceof mcpServerActions_js_1.ButtonWithDropDownExtensionAction) {
                    return new mcpServerActions_js_1.ButtonWithDropdownExtensionActionViewItem(action, {
                        ...options,
                        icon: true,
                        label: true,
                        menuActionsOrProvider: { getActions: () => action.menuActions },
                        menuActionClassNames: action.menuActionClassNames
                    }, this.contextMenuService);
                }
                return undefined;
            },
            focusOnlyEnabledItems: true
        }));
        actionBar.push(actions, { icon: true, label: true });
        actionBar.setFocusable(true);
        // update focusable elements when the enablement of an action changes
        this._register(event_js_1.Event.any(...actions.map(a => event_js_1.Event.filter(a.onDidChange, e => e.enabled !== undefined)))(() => {
            actionBar.setFocusable(false);
            actionBar.setFocusable(true);
        }));
        const otherContainers = [];
        const mcpServerStatusAction = this.instantiationService.createInstance(mcpServerActions_js_1.McpServerStatusAction);
        const mcpServerStatusWidget = this._register(this.instantiationService.createInstance(mcpServerWidgets_js_1.McpServerStatusWidget, (0, dom_js_1.append)(actionsAndStatusContainer, (0, dom_js_1.$)('.status')), mcpServerStatusAction));
        this._register(event_js_1.Event.any(mcpServerStatusWidget.onDidRender)(() => {
            if (this.dimension) {
                this.layout(this.dimension);
            }
        }));
        otherContainers.push(mcpServerStatusAction, new class extends mcpServerWidgets_js_1.McpServerWidget {
            render() {
                actionsAndStatusContainer.classList.toggle('list-layout', this.mcpServer?.installState === mcpTypes_js_1.McpServerInstallState.Installed);
            }
        }());
        const mcpServerContainers = this.instantiationService.createInstance(mcpTypes_js_1.McpServerContainers, [...actions, ...widgets, ...otherContainers]);
        for (const disposable of [...actions, ...widgets, ...otherContainers, mcpServerContainers]) {
            this._register(disposable);
        }
        const onError = event_js_1.Event.chain(actionBar.onDidRun, $ => $.map(({ error }) => error)
            .filter(error => !!error));
        this._register(onError(this.onError, this));
        const body = (0, dom_js_1.append)(root, (0, dom_js_1.$)('.body'));
        const navbar = new NavBar(body);
        const content = (0, dom_js_1.append)(body, (0, dom_js_1.$)('.content'));
        content.id = (0, uuid_js_1.generateUuid)(); // An id is needed for the webview parent flow to
        this.template = {
            content,
            description,
            header,
            name,
            navbar,
            actionsAndStatusContainer,
            actionBar: actionBar,
            set mcpServer(mcpServer) {
                mcpServerContainers.mcpServer = mcpServer;
                let lastNonEmptySubtitleEntryContainer;
                for (const subTitleEntryElement of subTitleEntryContainers) {
                    subTitleEntryElement.classList.remove('last-non-empty');
                    if (subTitleEntryElement.children.length > 0) {
                        lastNonEmptySubtitleEntryContainer = subTitleEntryElement;
                    }
                }
                if (lastNonEmptySubtitleEntryContainer) {
                    lastNonEmptySubtitleEntryContainer.classList.add('last-non-empty');
                }
            }
        };
    }
    async setInput(input, options, context, token) {
        await super.setInput(input, options, context, token);
        if (this.template) {
            await this.render(input.mcpServer, this.template, !!options?.preserveFocus);
        }
    }
    async render(mcpServer, template, preserveFocus) {
        this.activeElement = null;
        this.transientDisposables.clear();
        const token = this.transientDisposables.add(new cancellation_js_1.CancellationTokenSource()).token;
        this.mcpServerReadme = new cache_js_1.Cache(() => mcpServer.getReadme(token));
        this.mcpServerManifest = new cache_js_1.Cache(() => mcpServer.getManifest(token));
        template.mcpServer = mcpServer;
        template.name.textContent = mcpServer.label;
        template.name.classList.toggle('clickable', !!mcpServer.gallery?.webUrl);
        template.description.textContent = mcpServer.description;
        if (mcpServer.gallery?.webUrl) {
            this.transientDisposables.add((0, mcpServerWidgets_js_1.onClick)(template.name, () => this.openerService.open(uri_js_1.URI.parse(mcpServer.gallery?.webUrl))));
        }
        this.renderNavbar(mcpServer, template, preserveFocus);
    }
    setOptions(options) {
        super.setOptions(options);
        if (options?.tab) {
            this.template?.navbar.switch(options.tab);
        }
    }
    renderNavbar(extension, template, preserveFocus) {
        template.content.innerText = '';
        template.navbar.clear();
        if (this.currentIdentifier !== extension.id) {
            this.initialScrollProgress.clear();
            this.currentIdentifier = extension.id;
        }
        if (extension.readmeUrl || extension.gallery?.readme) {
            template.navbar.push("readme" /* McpServerEditorTab.Readme */, (0, nls_js_1.localize)('details', "Details"), (0, nls_js_1.localize)('detailstooltip', "Extension details, rendered from the extension's 'README.md' file"));
        }
        if (extension.gallery || extension.local?.manifest) {
            template.navbar.push("manifest" /* McpServerEditorTab.Manifest */, (0, nls_js_1.localize)('manifest', "Manifest"), (0, nls_js_1.localize)('manifesttooltip', "Server manifest details"));
        }
        if (extension.config) {
            template.navbar.push("configuration" /* McpServerEditorTab.Configuration */, (0, nls_js_1.localize)('configuration', "Configuration"), (0, nls_js_1.localize)('configurationtooltip', "Server configuration details"));
        }
        this.transientDisposables.add(this.mcpWorkbenchService.onChange(e => {
            if (e === extension) {
                if (e.config && !template.navbar.has("configuration" /* McpServerEditorTab.Configuration */)) {
                    template.navbar.push("configuration" /* McpServerEditorTab.Configuration */, (0, nls_js_1.localize)('configuration', "Configuration"), (0, nls_js_1.localize)('configurationtooltip', "Server configuration details"), extension.readmeUrl ? 1 : 0);
                }
                if (!e.config && template.navbar.has("configuration" /* McpServerEditorTab.Configuration */)) {
                    template.navbar.remove("configuration" /* McpServerEditorTab.Configuration */);
                }
            }
        }));
        if (this.options?.tab) {
            template.navbar.switch(this.options.tab);
        }
        if (template.navbar.currentId) {
            this.onNavbarChange(extension, { id: template.navbar.currentId, focus: !preserveFocus }, template);
        }
        template.navbar.onChange(e => this.onNavbarChange(extension, e, template), this, this.transientDisposables);
    }
    clearInput() {
        this.contentDisposables.clear();
        this.transientDisposables.clear();
        super.clearInput();
    }
    focus() {
        super.focus();
        this.activeElement?.focus();
    }
    showFind() {
        this.activeWebview?.showFind();
    }
    runFindAction(previous) {
        this.activeWebview?.runFindAction(previous);
    }
    get activeWebview() {
        if (!this.activeElement || !this.activeElement.runFindAction) {
            return undefined;
        }
        return this.activeElement;
    }
    onNavbarChange(extension, { id, focus }, template) {
        this.contentDisposables.clear();
        template.content.innerText = '';
        this.activeElement = null;
        if (id) {
            const cts = new cancellation_js_1.CancellationTokenSource();
            this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(() => cts.dispose(true)));
            this.open(id, extension, template, cts.token)
                .then(activeElement => {
                if (cts.token.isCancellationRequested) {
                    return;
                }
                this.activeElement = activeElement;
                if (focus) {
                    this.focus();
                }
            });
        }
    }
    open(id, extension, template, token) {
        switch (id) {
            case "configuration" /* McpServerEditorTab.Configuration */: return this.openConfiguration(extension, template, token);
            case "readme" /* McpServerEditorTab.Readme */: return this.openDetails(extension, template, token);
            case "manifest" /* McpServerEditorTab.Manifest */: return extension.readmeUrl ? this.openManifest(extension, template.content, token) : this.openManifestWithAdditionalDetails(extension, template, token);
        }
        return Promise.resolve(null);
    }
    async openMarkdown(extension, cacheResult, noContentCopy, container, webviewIndex, title, token) {
        try {
            const body = await this.renderMarkdown(extension, cacheResult, container, token);
            if (token.isCancellationRequested) {
                return Promise.resolve(null);
            }
            const webview = this.contentDisposables.add(this.webviewService.createWebviewOverlay({
                title,
                options: {
                    enableFindWidget: true,
                    tryRestoreScrollPosition: true,
                    disableServiceWorker: true,
                },
                contentOptions: {},
                extension: undefined,
            }));
            webview.initialScrollProgress = this.initialScrollProgress.get(webviewIndex) || 0;
            webview.claim(this, this.window, this.scopedContextKeyService);
            (0, dom_js_1.setParentFlowTo)(webview.container, container);
            webview.layoutWebviewOverElement(container);
            webview.setHtml(body);
            webview.claim(this, this.window, undefined);
            this.contentDisposables.add(webview.onDidFocus(() => this._onDidFocus?.fire()));
            this.contentDisposables.add(webview.onDidScroll(() => this.initialScrollProgress.set(webviewIndex, webview.initialScrollProgress)));
            const removeLayoutParticipant = arrays.insert(this.layoutParticipants, {
                layout: () => {
                    webview.layoutWebviewOverElement(container);
                }
            });
            this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(removeLayoutParticipant));
            let isDisposed = false;
            this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(() => { isDisposed = true; }));
            this.contentDisposables.add(this.themeService.onDidColorThemeChange(async () => {
                // Render again since syntax highlighting of code blocks may have changed
                const body = await this.renderMarkdown(extension, cacheResult, container);
                if (!isDisposed) { // Make sure we weren't disposed of in the meantime
                    webview.setHtml(body);
                }
            }));
            this.contentDisposables.add(webview.onDidClickLink(link => {
                if (!link) {
                    return;
                }
                // Only allow links with specific schemes
                if ((0, network_js_1.matchesScheme)(link, network_js_1.Schemas.http) || (0, network_js_1.matchesScheme)(link, network_js_1.Schemas.https) || (0, network_js_1.matchesScheme)(link, network_js_1.Schemas.mailto)) {
                    this.openerService.open(link);
                }
            }));
            return webview;
        }
        catch (e) {
            const p = (0, dom_js_1.append)(container, (0, dom_js_1.$)('p.nocontent'));
            p.textContent = noContentCopy;
            return p;
        }
    }
    async renderMarkdown(extension, cacheResult, container, token) {
        const contents = await this.loadContents(() => cacheResult, container);
        if (token?.isCancellationRequested) {
            return '';
        }
        const content = await (0, markdownDocumentRenderer_js_1.renderMarkdownDocument)(contents, this.extensionService, this.languageService, {}, token);
        if (token?.isCancellationRequested) {
            return '';
        }
        return this.renderBody(content);
    }
    renderBody(body) {
        const nonce = (0, uuid_js_1.generateUuid)();
        const colorMap = languages_js_1.TokenizationRegistry.getColorMap();
        const css = colorMap ? (0, tokenization_js_1.generateTokensCSSForColorMap)(colorMap) : '';
        return `<!DOCTYPE html>
		<html>
			<head>
				<meta http-equiv="Content-type" content="text/html;charset=UTF-8">
				<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data:; media-src https:; script-src 'none'; style-src 'nonce-${nonce}';">
				<style nonce="${nonce}">
					${markdownDocumentRenderer_js_1.DEFAULT_MARKDOWN_STYLES}

					/* prevent scroll-to-top button from blocking the body text */
					body {
						padding-bottom: 75px;
					}

					#scroll-to-top {
						position: fixed;
						width: 32px;
						height: 32px;
						right: 25px;
						bottom: 25px;
						background-color: var(--vscode-button-secondaryBackground);
						border-color: var(--vscode-button-border);
						border-radius: 50%;
						cursor: pointer;
						box-shadow: 1px 1px 1px rgba(0,0,0,.25);
						outline: none;
						display: flex;
						justify-content: center;
						align-items: center;
					}

					#scroll-to-top:hover {
						background-color: var(--vscode-button-secondaryHoverBackground);
						box-shadow: 2px 2px 2px rgba(0,0,0,.25);
					}

					body.vscode-high-contrast #scroll-to-top {
						border-width: 2px;
						border-style: solid;
						box-shadow: none;
					}

					#scroll-to-top span.icon::before {
						content: "";
						display: block;
						background: var(--vscode-button-secondaryForeground);
						/* Chevron up icon */
						webkit-mask-image: url('data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4KPCEtLSBHZW5lcmF0b3I6IEFkb2JlIElsbHVzdHJhdG9yIDE5LjIuMCwgU1ZHIEV4cG9ydCBQbHVnLUluIC4gU1ZHIFZlcnNpb246IDYuMDAgQnVpbGQgMCkgIC0tPgo8c3ZnIHZlcnNpb249IjEuMSIgaWQ9IkxheWVyXzEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHg9IjBweCIgeT0iMHB4IgoJIHZpZXdCb3g9IjAgMCAxNiAxNiIgc3R5bGU9ImVuYWJsZS1iYWNrZ3JvdW5kOm5ldyAwIDAgMTYgMTY7IiB4bWw6c3BhY2U9InByZXNlcnZlIj4KPHN0eWxlIHR5cGU9InRleHQvY3NzIj4KCS5zdDB7ZmlsbDojRkZGRkZGO30KCS5zdDF7ZmlsbDpub25lO30KPC9zdHlsZT4KPHRpdGxlPnVwY2hldnJvbjwvdGl0bGU+CjxwYXRoIGNsYXNzPSJzdDAiIGQ9Ik04LDUuMWwtNy4zLDcuM0wwLDExLjZsOC04bDgsOGwtMC43LDAuN0w4LDUuMXoiLz4KPHJlY3QgY2xhc3M9InN0MSIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2Ii8+Cjwvc3ZnPgo=');
						-webkit-mask-image: url('data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4KPCEtLSBHZW5lcmF0b3I6IEFkb2JlIElsbHVzdHJhdG9yIDE5LjIuMCwgU1ZHIEV4cG9ydCBQbHVnLUluIC4gU1ZHIFZlcnNpb246IDYuMDAgQnVpbGQgMCkgIC0tPgo8c3ZnIHZlcnNpb249IjEuMSIgaWQ9IkxheWVyXzEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHg9IjBweCIgeT0iMHB4IgoJIHZpZXdCb3g9IjAgMCAxNiAxNiIgc3R5bGU9ImVuYWJsZS1iYWNrZ3JvdW5kOm5ldyAwIDAgMTYgMTY7IiB4bWw6c3BhY2U9InByZXNlcnZlIj4KPHN0eWxlIHR5cGU9InRleHQvY3NzIj4KCS5zdDB7ZmlsbDojRkZGRkZGO30KCS5zdDF7ZmlsbDpub25lO30KPC9zdHlsZT4KPHRpdGxlPnVwY2hldnJvbjwvdGl0bGU+CjxwYXRoIGNsYXNzPSJzdDAiIGQ9Ik04LDUuMWwtNy4zLDcuM0wwLDExLjZsOC04bDgsOGwtMC43LDAuN0w4LDUuMXoiLz4KPHJlY3QgY2xhc3M9InN0MSIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2Ii8+Cjwvc3ZnPgo=');
						width: 16px;
						height: 16px;
					}
					${css}
				</style>
			</head>
			<body>
				<a id="scroll-to-top" role="button" aria-label="scroll to top" href="#"><span class="icon"></span></a>
				${body}
			</body>
		</html>`;
    }
    async openDetails(extension, template, token) {
        const details = (0, dom_js_1.append)(template.content, (0, dom_js_1.$)('.details'));
        const readmeContainer = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.readme-container'));
        const additionalDetailsContainer = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.additional-details-container'));
        const layout = () => details.classList.toggle('narrow', this.dimension && this.dimension.width < 500);
        layout();
        this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(arrays.insert(this.layoutParticipants, { layout })));
        const activeElement = await this.openMarkdown(extension, this.mcpServerReadme.get(), (0, nls_js_1.localize)('noReadme', "No README available."), readmeContainer, 0 /* WebviewIndex.Readme */, (0, nls_js_1.localize)('Readme title', "Readme"), token);
        this.renderAdditionalDetails(additionalDetailsContainer, extension);
        return activeElement;
    }
    async openConfiguration(mcpServer, template, token) {
        const configContainer = (0, dom_js_1.append)(template.content, (0, dom_js_1.$)('.configuration'));
        const content = (0, dom_js_1.$)('div', { class: 'configuration-content' });
        this.renderConfigurationDetails(content, mcpServer);
        const scrollableContent = new scrollableElement_js_1.DomScrollableElement(content, {});
        const layout = () => scrollableContent.scanDomNode();
        this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(arrays.insert(this.layoutParticipants, { layout })));
        (0, dom_js_1.append)(configContainer, scrollableContent.getDomNode());
        return { focus: () => content.focus() };
    }
    async openManifestWithAdditionalDetails(mcpServer, template, token) {
        const details = (0, dom_js_1.append)(template.content, (0, dom_js_1.$)('.details'));
        const readmeContainer = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.readme-container'));
        const additionalDetailsContainer = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.additional-details-container'));
        const layout = () => details.classList.toggle('narrow', this.dimension && this.dimension.width < 500);
        layout();
        this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(arrays.insert(this.layoutParticipants, { layout })));
        const activeElement = await this.openManifest(mcpServer, readmeContainer, token);
        this.renderAdditionalDetails(additionalDetailsContainer, mcpServer);
        return activeElement;
    }
    async openManifest(mcpServer, parent, token) {
        const manifestContainer = (0, dom_js_1.append)(parent, (0, dom_js_1.$)('.manifest'));
        const content = (0, dom_js_1.$)('div', { class: 'manifest-content' });
        try {
            const manifest = await this.loadContents(() => this.mcpServerManifest.get(), content);
            if (token.isCancellationRequested) {
                return null;
            }
            this.renderManifestDetails(content, manifest);
        }
        catch (error) {
            // Handle error - show no manifest message
            while (content.firstChild) {
                content.removeChild(content.firstChild);
            }
            const noManifestMessage = (0, dom_js_1.append)(content, (0, dom_js_1.$)('.no-manifest'));
            noManifestMessage.textContent = (0, nls_js_1.localize)('noManifest', "No manifest available for this MCP server.");
        }
        const scrollableContent = new scrollableElement_js_1.DomScrollableElement(content, {});
        const layout = () => scrollableContent.scanDomNode();
        this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(arrays.insert(this.layoutParticipants, { layout })));
        (0, dom_js_1.append)(manifestContainer, scrollableContent.getDomNode());
        return { focus: () => content.focus() };
    }
    renderConfigurationDetails(container, mcpServer) {
        (0, dom_js_1.clearNode)(container);
        const config = mcpServer.config;
        if (!config) {
            const noConfigMessage = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.no-config'));
            noConfigMessage.textContent = (0, nls_js_1.localize)('noConfig', "No configuration available for this MCP server.");
            return;
        }
        // Server Name
        const nameSection = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.config-section'));
        const nameLabel = (0, dom_js_1.append)(nameSection, (0, dom_js_1.$)('.config-label'));
        nameLabel.textContent = (0, nls_js_1.localize)('serverName', "Name:");
        const nameValue = (0, dom_js_1.append)(nameSection, (0, dom_js_1.$)('.config-value'));
        nameValue.textContent = mcpServer.name;
        // Server Type
        const typeSection = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.config-section'));
        const typeLabel = (0, dom_js_1.append)(typeSection, (0, dom_js_1.$)('.config-label'));
        typeLabel.textContent = (0, nls_js_1.localize)('serverType', "Type:");
        const typeValue = (0, dom_js_1.append)(typeSection, (0, dom_js_1.$)('.config-value'));
        typeValue.textContent = config.type;
        // Type-specific configuration
        if (config.type === mcpPlatformTypes_js_1.McpServerType.LOCAL) {
            // Command
            const commandSection = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.config-section'));
            const commandLabel = (0, dom_js_1.append)(commandSection, (0, dom_js_1.$)('.config-label'));
            commandLabel.textContent = (0, nls_js_1.localize)('command', "Command:");
            const commandValue = (0, dom_js_1.append)(commandSection, (0, dom_js_1.$)('code.config-value'));
            commandValue.textContent = config.command;
            // Arguments (if present)
            if (config.args && config.args.length > 0) {
                const argsSection = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.config-section'));
                const argsLabel = (0, dom_js_1.append)(argsSection, (0, dom_js_1.$)('.config-label'));
                argsLabel.textContent = (0, nls_js_1.localize)('arguments', "Arguments:");
                const argsValue = (0, dom_js_1.append)(argsSection, (0, dom_js_1.$)('code.config-value'));
                argsValue.textContent = config.args.join(' ');
            }
        }
        else if (config.type === mcpPlatformTypes_js_1.McpServerType.REMOTE) {
            // URL
            const urlSection = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.config-section'));
            const urlLabel = (0, dom_js_1.append)(urlSection, (0, dom_js_1.$)('.config-label'));
            urlLabel.textContent = (0, nls_js_1.localize)('url', "URL:");
            const urlValue = (0, dom_js_1.append)(urlSection, (0, dom_js_1.$)('code.config-value'));
            urlValue.textContent = config.url;
        }
    }
    renderManifestDetails(container, manifest) {
        (0, dom_js_1.clearNode)(container);
        if (manifest.packages && manifest.packages.length > 0) {
            const packagesByType = new Map();
            for (const pkg of manifest.packages) {
                const type = pkg.registryType;
                let packages = packagesByType.get(type);
                if (!packages) {
                    packagesByType.set(type, packages = []);
                }
                packages.push(pkg);
            }
            (0, dom_js_1.append)(container, (0, dom_js_1.$)('.manifest-section', undefined, (0, dom_js_1.$)('.manifest-section-title', undefined, (0, nls_js_1.localize)('packages', "Packages"))));
            for (const [packageType, packages] of packagesByType) {
                const packageSection = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.package-section', undefined, (0, dom_js_1.$)('.package-section-title', undefined, packageType.toUpperCase())));
                const packagesGrid = (0, dom_js_1.append)(packageSection, (0, dom_js_1.$)('.package-details'));
                for (let i = 0; i < packages.length; i++) {
                    const pkg = packages[i];
                    (0, dom_js_1.append)(packagesGrid, (0, dom_js_1.$)('.package-detail', undefined, (0, dom_js_1.$)('.detail-label', undefined, (0, nls_js_1.localize)('packageName', "Package:")), (0, dom_js_1.$)('.detail-value', undefined, pkg.identifier)));
                    if (pkg.packageArguments && pkg.packageArguments.length > 0) {
                        const argStrings = [];
                        for (const arg of pkg.packageArguments) {
                            if (arg.type === 'named') {
                                argStrings.push(arg.name);
                                if (arg.value) {
                                    argStrings.push(arg.value);
                                }
                            }
                            if (arg.type === 'positional') {
                                const val = arg.value ?? arg.valueHint;
                                if (val) {
                                    argStrings.push(val);
                                }
                            }
                        }
                        (0, dom_js_1.append)(packagesGrid, (0, dom_js_1.$)('.package-detail', undefined, (0, dom_js_1.$)('.detail-label', undefined, (0, nls_js_1.localize)('packagearguments', "Package Arguments:")), (0, dom_js_1.$)('code.detail-value', undefined, argStrings.join(' '))));
                    }
                    if (pkg.runtimeArguments && pkg.runtimeArguments.length > 0) {
                        const argStrings = [];
                        for (const arg of pkg.runtimeArguments) {
                            if (arg.type === 'named') {
                                argStrings.push(arg.name);
                                if (arg.value) {
                                    argStrings.push(arg.value);
                                }
                            }
                            if (arg.type === 'positional') {
                                const val = arg.value ?? arg.valueHint;
                                if (val) {
                                    argStrings.push(val);
                                }
                            }
                        }
                        (0, dom_js_1.append)(packagesGrid, (0, dom_js_1.$)('.package-detail', undefined, (0, dom_js_1.$)('.detail-label', undefined, (0, nls_js_1.localize)('runtimeargs', "Runtime Arguments:")), (0, dom_js_1.$)('code.detail-value', undefined, argStrings.join(' '))));
                    }
                    if (pkg.environmentVariables && pkg.environmentVariables.length > 0) {
                        const envStrings = pkg.environmentVariables.map((envVar) => `${envVar.name}=${envVar.value ?? ''}`);
                        (0, dom_js_1.append)(packagesGrid, (0, dom_js_1.$)('.package-detail', undefined, (0, dom_js_1.$)('.detail-label', undefined, (0, nls_js_1.localize)('environmentVariables', "Environment Variables:")), (0, dom_js_1.$)('code.detail-value', undefined, envStrings.join(' '))));
                    }
                    if (i < packages.length - 1) {
                        (0, dom_js_1.append)(packagesGrid, (0, dom_js_1.$)('.package-separator'));
                    }
                }
            }
        }
        if (manifest.remotes && manifest.remotes.length > 0) {
            const packageSection = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.package-section', undefined, (0, dom_js_1.$)('.package-section-title', undefined, (0, nls_js_1.localize)('remotes', "Remote").toLocaleUpperCase())));
            for (const remote of manifest.remotes) {
                const packagesGrid = (0, dom_js_1.append)(packageSection, (0, dom_js_1.$)('.package-details'));
                (0, dom_js_1.append)(packagesGrid, (0, dom_js_1.$)('.package-detail', undefined, (0, dom_js_1.$)('.detail-label', undefined, (0, nls_js_1.localize)('url', "URL:")), (0, dom_js_1.$)('.detail-value', undefined, remote.url)));
                if (remote.type) {
                    (0, dom_js_1.append)(packagesGrid, (0, dom_js_1.$)('.package-detail', undefined, (0, dom_js_1.$)('.detail-label', undefined, (0, nls_js_1.localize)('transport', "Transport:")), (0, dom_js_1.$)('.detail-value', undefined, remote.type)));
                }
                if (remote.headers && remote.headers.length > 0) {
                    const headerStrings = remote.headers.map((header) => `${header.name}: ${header.value ?? ''}`);
                    (0, dom_js_1.append)(packagesGrid, (0, dom_js_1.$)('.package-detail', undefined, (0, dom_js_1.$)('.detail-label', undefined, (0, nls_js_1.localize)('headers', "Headers:")), (0, dom_js_1.$)('.detail-value', undefined, headerStrings.join(', '))));
                }
            }
        }
    }
    renderAdditionalDetails(container, extension) {
        const content = (0, dom_js_1.$)('div', { class: 'additional-details-content', tabindex: '0' });
        const scrollableContent = new scrollableElement_js_1.DomScrollableElement(content, {});
        const layout = () => scrollableContent.scanDomNode();
        const removeLayoutParticipant = arrays.insert(this.layoutParticipants, { layout });
        this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(removeLayoutParticipant));
        this.contentDisposables.add(scrollableContent);
        this.contentDisposables.add(this.instantiationService.createInstance(AdditionalDetailsWidget, content, extension));
        (0, dom_js_1.append)(container, scrollableContent.getDomNode());
        scrollableContent.scanDomNode();
    }
    loadContents(loadingTask, container) {
        container.classList.add('loading');
        const result = this.contentDisposables.add(loadingTask());
        const onDone = () => container.classList.remove('loading');
        result.promise.then(onDone, onDone);
        return result.promise;
    }
    layout(dimension) {
        this.dimension = dimension;
        this.layoutParticipants.forEach(p => p.layout());
    }
    onError(err) {
        if ((0, errors_js_1.isCancellationError)(err)) {
            return;
        }
        this.notificationService.error(err);
    }
}
exports.McpServerEditor = McpServerEditor;
McpServerEditor.ID = 'workbench.editor.mcpServer';
class AdditionalDetailsWidget extends lifecycle_js_1.Disposable {
    constructor(container, extension, mcpGalleryManifestService, hoverService, openerService) {
        super();
        this.container = container;
        this.mcpGalleryManifestService = mcpGalleryManifestService;
        this.hoverService = hoverService;
        this.openerService = openerService;
        this.disposables = this._register(new lifecycle_js_1.DisposableStore());
        this.render(extension);
        this._register(this.mcpGalleryManifestService.onDidChangeMcpGalleryManifest(() => this.render(extension)));
    }
    render(extension) {
        this.container.innerText = '';
        this.disposables.clear();
        if (extension.local) {
            this.renderInstallInfo(this.container, extension.local);
        }
        if (extension.gallery) {
            this.renderMarketplaceInfo(this.container, extension);
        }
        this.renderTags(this.container, extension);
        this.renderExtensionResources(this.container, extension);
    }
    renderTags(container, extension) {
        if (extension.gallery?.topics?.length) {
            const categoriesContainer = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.categories-container.additional-details-element'));
            (0, dom_js_1.append)(categoriesContainer, (0, dom_js_1.$)('.additional-details-title', undefined, (0, nls_js_1.localize)('tags', "Tags")));
            const categoriesElement = (0, dom_js_1.append)(categoriesContainer, (0, dom_js_1.$)('.categories'));
            for (const category of extension.gallery.topics) {
                (0, dom_js_1.append)(categoriesElement, (0, dom_js_1.$)('span.category', { tabindex: '0' }, category));
            }
        }
    }
    async renderExtensionResources(container, extension) {
        const resources = [];
        const manifest = await this.mcpGalleryManifestService.getMcpGalleryManifest();
        if (extension.repository) {
            try {
                resources.push([(0, nls_js_1.localize)('repository', "Repository"), themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.repo.id), uri_js_1.URI.parse(extension.repository)]);
            }
            catch (error) { /* Ignore */ }
        }
        if (manifest) {
            const supportUri = (0, mcpGalleryManifest_js_1.getMcpGalleryManifestResourceUri)(manifest, mcpGalleryManifest_js_1.McpGalleryResourceType.ContactSupportUri);
            if (supportUri) {
                try {
                    resources.push([(0, nls_js_1.localize)('support', "Contact Support"), themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.commentDiscussion.id), uri_js_1.URI.parse(supportUri)]);
                }
                catch (error) { /* Ignore */ }
            }
        }
        if (resources.length) {
            const extensionResourcesContainer = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.resources-container.additional-details-element'));
            (0, dom_js_1.append)(extensionResourcesContainer, (0, dom_js_1.$)('.additional-details-title', undefined, (0, nls_js_1.localize)('resources', "Resources")));
            const resourcesElement = (0, dom_js_1.append)(extensionResourcesContainer, (0, dom_js_1.$)('.resources'));
            for (const [label, icon, uri] of resources) {
                const resourceElement = (0, dom_js_1.append)(resourcesElement, (0, dom_js_1.$)('.resource'));
                (0, dom_js_1.append)(resourceElement, (0, dom_js_1.$)(themables_js_1.ThemeIcon.asCSSSelector(icon)));
                (0, dom_js_1.append)(resourceElement, (0, dom_js_1.$)('a', { tabindex: '0' }, label));
                this.disposables.add((0, mcpServerWidgets_js_1.onClick)(resourceElement, () => this.openerService.open(uri)));
                this.disposables.add(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('mouse'), resourceElement, uri.toString()));
            }
        }
    }
    renderInstallInfo(container, extension) {
        const installInfoContainer = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.more-info-container.additional-details-element'));
        (0, dom_js_1.append)(installInfoContainer, (0, dom_js_1.$)('.additional-details-title', undefined, (0, nls_js_1.localize)('Install Info', "Installation")));
        const installInfo = (0, dom_js_1.append)(installInfoContainer, (0, dom_js_1.$)('.more-info'));
        (0, dom_js_1.append)(installInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('id', "Identifier")), (0, dom_js_1.$)('code', undefined, extension.name)));
        if (extension.version) {
            (0, dom_js_1.append)(installInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('Version', "Version")), (0, dom_js_1.$)('code', undefined, extension.version)));
        }
    }
    renderMarketplaceInfo(container, extension) {
        const gallery = extension.gallery;
        const moreInfoContainer = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.more-info-container.additional-details-element'));
        (0, dom_js_1.append)(moreInfoContainer, (0, dom_js_1.$)('.additional-details-title', undefined, (0, nls_js_1.localize)('Marketplace Info', "Marketplace")));
        const moreInfo = (0, dom_js_1.append)(moreInfoContainer, (0, dom_js_1.$)('.more-info'));
        if (gallery) {
            if (!extension.local) {
                (0, dom_js_1.append)(moreInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('id', "Identifier")), (0, dom_js_1.$)('code', undefined, extension.name)));
                if (gallery.version) {
                    (0, dom_js_1.append)(moreInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('Version', "Version")), (0, dom_js_1.$)('code', undefined, gallery.version)));
                }
            }
            if (gallery.lastUpdated) {
                (0, dom_js_1.append)(moreInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('last updated', "Last Released")), (0, dom_js_1.$)('div', {
                    'title': new Date(gallery.lastUpdated).toString()
                }, (0, date_js_1.fromNow)(gallery.lastUpdated, true, true, true))));
            }
            if (gallery.publishDate) {
                (0, dom_js_1.append)(moreInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('published', "Published")), (0, dom_js_1.$)('div', {
                    'title': new Date(gallery.publishDate).toString()
                }, (0, date_js_1.fromNow)(gallery.publishDate, true, true, true))));
            }
        }
    }
}
