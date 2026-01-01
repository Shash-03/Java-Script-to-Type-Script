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
exports.mcpStarredIconColor = exports.McpServerStatusWidget = exports.McpServerScopeBadgeWidget = exports.McpServerHoverWidget = exports.LicenseWidget = exports.StarredWidget = exports.PublisherWidget = exports.McpServerIconWidget = exports.McpServerWidget = void 0;
exports.onClick = onClick;
const dom = __importStar(require("../../../../base/browser/dom.js"));
const keyboardEvent_js_1 = require("../../../../base/browser/keyboardEvent.js");
const hoverDelegateFactory_js_1 = require("../../../../base/browser/ui/hover/hoverDelegateFactory.js");
const iconLabels_js_1 = require("../../../../base/browser/ui/iconLabel/iconLabels.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const nls_js_1 = require("../../../../nls.js");
const extensionsIcons_js_1 = require("../../../services/extensionManagement/common/extensionsIcons.js");
const mcpTypes_js_1 = require("../common/mcpTypes.js");
const themeService_js_1 = require("../../../../platform/theme/common/themeService.js");
const theme_js_1 = require("../../../../platform/theme/common/theme.js");
const event_js_1 = require("../../../../base/common/event.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const mcpServerIcons_js_1 = require("./mcpServerIcons.js");
const htmlContent_js_1 = require("../../../../base/common/htmlContent.js");
const extensionsWidgets_js_1 = require("../../extensions/browser/extensionsWidgets.js");
const mcpWorkbenchManagementService_js_1 = require("../../../services/mcp/common/mcpWorkbenchManagementService.js");
const colorUtils_js_1 = require("../../../../platform/theme/common/colorUtils.js");
const colorRegistry_js_1 = require("../../../../platform/theme/common/colorRegistry.js");
class McpServerWidget extends lifecycle_js_1.Disposable {
    constructor() {
        super(...arguments);
        this._mcpServer = null;
    }
    get mcpServer() { return this._mcpServer; }
    set mcpServer(mcpServer) { this._mcpServer = mcpServer; this.update(); }
    update() { this.render(); }
}
exports.McpServerWidget = McpServerWidget;
function onClick(element, callback) {
    const disposables = new lifecycle_js_1.DisposableStore();
    disposables.add(dom.addDisposableListener(element, dom.EventType.CLICK, dom.finalHandler(callback)));
    disposables.add(dom.addDisposableListener(element, dom.EventType.KEY_UP, e => {
        const keyboardEvent = new keyboardEvent_js_1.StandardKeyboardEvent(e);
        if (keyboardEvent.equals(keyCodes_js_1.KeyCode.Space) || keyboardEvent.equals(keyCodes_js_1.KeyCode.Enter)) {
            e.preventDefault();
            e.stopPropagation();
            callback();
        }
    }));
    return disposables;
}
class McpServerIconWidget extends McpServerWidget {
    constructor(container, themeService) {
        super();
        this.themeService = themeService;
        this.iconLoadingDisposable = this._register(new lifecycle_js_1.MutableDisposable());
        this.element = dom.append(container, dom.$('.extension-icon'));
        this.iconElement = dom.append(this.element, dom.$('img.icon', { alt: '' }));
        this.iconElement.style.display = 'none';
        this.codiconIconElement = dom.append(this.element, dom.$(themables_js_1.ThemeIcon.asCSSSelector(mcpServerIcons_js_1.mcpServerIcon)));
        this.codiconIconElement.style.display = 'none';
        this.render();
        this._register((0, lifecycle_js_1.toDisposable)(() => this.clear()));
        this._register(this.themeService.onDidColorThemeChange(() => this.render()));
    }
    clear() {
        this.iconUrl = undefined;
        this.iconElement.src = '';
        this.iconElement.style.display = 'none';
        this.codiconIconElement.style.display = 'none';
        this.codiconIconElement.className = themables_js_1.ThemeIcon.asClassName(mcpServerIcons_js_1.mcpServerIcon);
        this.iconLoadingDisposable.clear();
    }
    render() {
        if (!this.mcpServer) {
            this.clear();
            return;
        }
        if (this.mcpServer.icon) {
            const type = this.themeService.getColorTheme().type;
            const iconUrl = (0, theme_js_1.isDark)(type) ? this.mcpServer.icon.dark : this.mcpServer.icon.light;
            if (this.iconUrl !== iconUrl) {
                this.iconElement.style.display = 'inherit';
                this.codiconIconElement.style.display = 'none';
                this.iconUrl = iconUrl;
                this.iconLoadingDisposable.value = dom.addDisposableListener(this.iconElement, 'error', () => {
                    this.iconElement.style.display = 'none';
                    this.codiconIconElement.style.display = 'inherit';
                }, { once: true });
                this.iconElement.src = this.iconUrl;
                if (!this.iconElement.complete) {
                    this.iconElement.style.visibility = 'hidden';
                    this.iconElement.onload = () => this.iconElement.style.visibility = 'inherit';
                }
                else {
                    this.iconElement.style.visibility = 'inherit';
                }
            }
        }
        else {
            this.iconUrl = undefined;
            this.iconElement.style.display = 'none';
            this.iconElement.src = '';
            this.codiconIconElement.className = this.mcpServer.codicon ? `codicon ${this.mcpServer.codicon}` : themables_js_1.ThemeIcon.asClassName(mcpServerIcons_js_1.mcpServerIcon);
            this.codiconIconElement.style.display = 'inherit';
            this.iconLoadingDisposable.clear();
        }
    }
}
exports.McpServerIconWidget = McpServerIconWidget;
class PublisherWidget extends McpServerWidget {
    constructor(container, small, hoverService, openerService) {
        super();
        this.container = container;
        this.small = small;
        this.hoverService = hoverService;
        this.openerService = openerService;
        this.disposables = this._register(new lifecycle_js_1.DisposableStore());
        this.render();
        this._register((0, lifecycle_js_1.toDisposable)(() => this.clear()));
    }
    clear() {
        this.element?.remove();
        this.disposables.clear();
    }
    render() {
        this.clear();
        if (!this.mcpServer?.publisherDisplayName) {
            return;
        }
        this.element = dom.append(this.container, dom.$('.publisher'));
        const publisherDisplayName = dom.$('.publisher-name.ellipsis');
        publisherDisplayName.textContent = this.mcpServer.publisherDisplayName;
        const verifiedPublisher = dom.$('.verified-publisher');
        dom.append(verifiedPublisher, dom.$('span.extension-verified-publisher.clickable'), (0, iconLabels_js_1.renderIcon)(extensionsIcons_js_1.verifiedPublisherIcon));
        if (this.small) {
            if (this.mcpServer.gallery?.publisherDomain?.verified) {
                dom.append(this.element, verifiedPublisher);
            }
            dom.append(this.element, publisherDisplayName);
        }
        else {
            this.element.classList.toggle('clickable', !!this.mcpServer.gallery?.publisherUrl);
            this.element.setAttribute('role', 'button');
            this.element.tabIndex = 0;
            this.containerHover = this.disposables.add(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('mouse'), this.element, (0, nls_js_1.localize)('publisher', "Publisher ({0})", this.mcpServer.publisherDisplayName)));
            dom.append(this.element, publisherDisplayName);
            if (this.mcpServer.gallery?.publisherDomain?.verified) {
                dom.append(this.element, verifiedPublisher);
                const publisherDomainLink = uri_js_1.URI.parse(this.mcpServer.gallery?.publisherDomain.link);
                verifiedPublisher.tabIndex = 0;
                verifiedPublisher.setAttribute('role', 'button');
                this.containerHover.update((0, nls_js_1.localize)('verified publisher', "This publisher has verified ownership of {0}", this.mcpServer.gallery?.publisherDomain.link));
                verifiedPublisher.setAttribute('role', 'link');
                dom.append(verifiedPublisher, dom.$('span.extension-verified-publisher-domain', undefined, publisherDomainLink.authority.startsWith('www.') ? publisherDomainLink.authority.substring(4) : publisherDomainLink.authority));
                this.disposables.add(onClick(verifiedPublisher, () => this.openerService.open(publisherDomainLink)));
            }
            if (this.mcpServer.gallery?.publisherUrl) {
                this.disposables.add(onClick(this.element, () => this.openerService.open(this.mcpServer?.gallery?.publisherUrl)));
            }
        }
    }
}
exports.PublisherWidget = PublisherWidget;
class StarredWidget extends McpServerWidget {
    constructor(container, small) {
        super();
        this.container = container;
        this.small = small;
        this.disposables = this._register(new lifecycle_js_1.DisposableStore());
        this.container.classList.add('extension-ratings');
        if (this.small) {
            container.classList.add('small');
        }
        this.render();
        this._register((0, lifecycle_js_1.toDisposable)(() => this.clear()));
    }
    clear() {
        this.container.innerText = '';
        this.disposables.clear();
    }
    render() {
        this.clear();
        if (!this.mcpServer?.starsCount) {
            return;
        }
        if (this.small && this.mcpServer.installState !== mcpTypes_js_1.McpServerInstallState.Uninstalled) {
            return;
        }
        const parent = this.small ? this.container : dom.append(this.container, dom.$('span.rating', { tabIndex: 0 }));
        dom.append(parent, dom.$('span' + themables_js_1.ThemeIcon.asCSSSelector(mcpServerIcons_js_1.mcpStarredIcon)));
        const ratingCountElement = dom.append(parent, dom.$('span.count', undefined, StarredWidget.getCountLabel(this.mcpServer.starsCount)));
        if (!this.small) {
            ratingCountElement.style.paddingLeft = '3px';
        }
    }
    static getCountLabel(starsCount) {
        if (starsCount > 1000000) {
            return `${Math.floor(starsCount / 100000) / 10}M`;
        }
        else if (starsCount > 1000) {
            return `${Math.floor(starsCount / 1000)}K`;
        }
        else {
            return String(starsCount);
        }
    }
}
exports.StarredWidget = StarredWidget;
class LicenseWidget extends McpServerWidget {
    constructor(container) {
        super();
        this.container = container;
        this.disposables = this._register(new lifecycle_js_1.DisposableStore());
        this.container.classList.add('license');
        this.render();
        this._register((0, lifecycle_js_1.toDisposable)(() => this.clear()));
    }
    clear() {
        this.container.innerText = '';
        this.disposables.clear();
    }
    render() {
        this.clear();
        if (!this.mcpServer?.license) {
            return;
        }
        const parent = dom.append(this.container, dom.$('span.license', { tabIndex: 0 }));
        dom.append(parent, dom.$('span' + themables_js_1.ThemeIcon.asCSSSelector(mcpServerIcons_js_1.mcpLicenseIcon)));
        const licenseElement = dom.append(parent, dom.$('span', undefined, this.mcpServer.license));
        licenseElement.style.paddingLeft = '3px';
    }
}
exports.LicenseWidget = LicenseWidget;
class McpServerHoverWidget extends McpServerWidget {
    constructor(options, mcpServerStatusAction, hoverService, configurationService) {
        super();
        this.options = options;
        this.mcpServerStatusAction = mcpServerStatusAction;
        this.hoverService = hoverService;
        this.configurationService = configurationService;
        this.hover = this._register(new lifecycle_js_1.MutableDisposable());
    }
    render() {
        this.hover.value = undefined;
        if (this.mcpServer) {
            this.hover.value = this.hoverService.setupManagedHover({
                delay: this.configurationService.getValue('workbench.hover.delay'),
                showHover: (options, focus) => {
                    return this.hoverService.showInstantHover({
                        ...options,
                        additionalClasses: ['extension-hover'],
                        position: {
                            hoverPosition: this.options.position(),
                            forcePosition: true,
                        },
                        persistence: {
                            hideOnKeyDown: true,
                        }
                    }, focus);
                },
                placement: 'element'
            }, this.options.target, {
                markdown: () => Promise.resolve(this.getHoverMarkdown()),
                markdownNotSupportedFallback: undefined
            }, {
                appearance: {
                    showHoverHint: true
                }
            });
        }
    }
    getHoverMarkdown() {
        if (!this.mcpServer) {
            return undefined;
        }
        const markdown = new htmlContent_js_1.MarkdownString('', { isTrusted: true, supportThemeIcons: true });
        markdown.appendMarkdown(`**${this.mcpServer.label}**`);
        markdown.appendText(`\n`);
        let addSeparator = false;
        if (this.mcpServer.local?.scope === mcpWorkbenchManagementService_js_1.LocalMcpServerScope.Workspace) {
            markdown.appendMarkdown(`$(${mcpServerIcons_js_1.mcpServerWorkspaceIcon.id})&nbsp;`);
            markdown.appendMarkdown((0, nls_js_1.localize)('workspace extension', "Workspace MCP Server"));
            addSeparator = true;
        }
        if (this.mcpServer.local?.scope === mcpWorkbenchManagementService_js_1.LocalMcpServerScope.RemoteUser) {
            markdown.appendMarkdown(`$(${mcpServerIcons_js_1.mcpServerRemoteIcon.id})&nbsp;`);
            markdown.appendMarkdown((0, nls_js_1.localize)('remote user extension', "Remote MCP Server"));
            addSeparator = true;
        }
        if (this.mcpServer.installState === mcpTypes_js_1.McpServerInstallState.Installed) {
            if (this.mcpServer.starsCount) {
                if (addSeparator) {
                    markdown.appendText(`  |  `);
                }
                const starsCountLabel = StarredWidget.getCountLabel(this.mcpServer.starsCount);
                markdown.appendMarkdown(`$(${mcpServerIcons_js_1.mcpStarredIcon.id}) ${starsCountLabel}`);
                addSeparator = true;
            }
        }
        if (addSeparator) {
            markdown.appendText(`\n`);
        }
        if (this.mcpServer.description) {
            markdown.appendMarkdown(`${this.mcpServer.description}`);
        }
        const extensionStatus = this.mcpServerStatusAction.status;
        if (extensionStatus.length) {
            markdown.appendMarkdown(`---`);
            markdown.appendText(`\n`);
            for (const status of extensionStatus) {
                if (status.icon) {
                    markdown.appendMarkdown(`$(${status.icon.id})&nbsp;`);
                }
                markdown.appendMarkdown(status.message.value);
                markdown.appendText(`\n`);
            }
        }
        return markdown;
    }
}
exports.McpServerHoverWidget = McpServerHoverWidget;
class McpServerScopeBadgeWidget extends McpServerWidget {
    constructor(container, instantiationService) {
        super();
        this.container = container;
        this.instantiationService = instantiationService;
        this.badge = this._register(new lifecycle_js_1.MutableDisposable());
        this.element = dom.append(this.container, dom.$(''));
        this.render();
        this._register((0, lifecycle_js_1.toDisposable)(() => this.clear()));
    }
    clear() {
        this.badge.value?.element.remove();
        this.badge.clear();
    }
    render() {
        this.clear();
        const scope = this.mcpServer?.local?.scope;
        if (!scope || scope === mcpWorkbenchManagementService_js_1.LocalMcpServerScope.User) {
            return;
        }
        let icon;
        switch (scope) {
            case mcpWorkbenchManagementService_js_1.LocalMcpServerScope.Workspace: {
                icon = mcpServerIcons_js_1.mcpServerWorkspaceIcon;
                break;
            }
            case mcpWorkbenchManagementService_js_1.LocalMcpServerScope.RemoteUser: {
                icon = mcpServerIcons_js_1.mcpServerRemoteIcon;
                break;
            }
        }
        this.badge.value = this.instantiationService.createInstance(extensionsWidgets_js_1.ExtensionIconBadge, icon, undefined);
        dom.append(this.element, this.badge.value.element);
    }
}
exports.McpServerScopeBadgeWidget = McpServerScopeBadgeWidget;
class McpServerStatusWidget extends McpServerWidget {
    constructor(container, extensionStatusAction, markdownRendererService) {
        super();
        this.container = container;
        this.extensionStatusAction = extensionStatusAction;
        this.markdownRendererService = markdownRendererService;
        this.renderDisposables = this._register(new lifecycle_js_1.MutableDisposable());
        this._onDidRender = this._register(new event_js_1.Emitter());
        this.onDidRender = this._onDidRender.event;
        this.render();
        this._register(extensionStatusAction.onDidChangeStatus(() => this.render()));
    }
    render() {
        (0, dom_js_1.reset)(this.container);
        this.renderDisposables.value = undefined;
        const disposables = new lifecycle_js_1.DisposableStore();
        this.renderDisposables.value = disposables;
        const extensionStatus = this.extensionStatusAction.status;
        if (extensionStatus.length) {
            const markdown = new htmlContent_js_1.MarkdownString('', { isTrusted: true, supportThemeIcons: true });
            for (let i = 0; i < extensionStatus.length; i++) {
                const status = extensionStatus[i];
                if (status.icon) {
                    markdown.appendMarkdown(`$(${status.icon.id})&nbsp;`);
                }
                markdown.appendMarkdown(status.message.value);
                if (i < extensionStatus.length - 1) {
                    markdown.appendText(`\n`);
                }
            }
            const rendered = disposables.add(this.markdownRendererService.render(markdown));
            dom.append(this.container, rendered.element);
        }
        this._onDidRender.fire();
    }
}
exports.McpServerStatusWidget = McpServerStatusWidget;
exports.mcpStarredIconColor = (0, colorUtils_js_1.registerColor)('mcpIcon.starForeground', { light: '#DF6100', dark: '#FF8E00', hcDark: '#FF8E00', hcLight: colorRegistry_js_1.textLinkForeground }, (0, nls_js_1.localize)('mcpIconStarForeground', "The icon color for mcp starred."), false);
(0, themeService_js_1.registerThemingParticipant)((theme, collector) => {
    const mcpStarredIconColorValue = theme.getColor(exports.mcpStarredIconColor);
    if (mcpStarredIconColorValue) {
        collector.addRule(`.extension-ratings .codicon-mcp-server-starred { color: ${mcpStarredIconColorValue}; }`);
        collector.addRule(`.monaco-hover.extension-hover .markdown-hover .hover-contents ${themables_js_1.ThemeIcon.asCSSSelector(mcpServerIcons_js_1.mcpStarredIcon)} { color: ${mcpStarredIconColorValue}; }`);
    }
});
