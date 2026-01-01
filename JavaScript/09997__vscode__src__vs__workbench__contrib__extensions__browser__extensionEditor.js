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
exports.ExtensionEditor = void 0;
const dom_js_1 = require("../../../../base/browser/dom.js");
const actionbar_js_1 = require("../../../../base/browser/ui/actionbar/actionbar.js");
const hoverDelegateFactory_js_1 = require("../../../../base/browser/ui/hover/hoverDelegateFactory.js");
const scrollableElement_js_1 = require("../../../../base/browser/ui/scrollbar/scrollableElement.js");
const toggle_js_1 = require("../../../../base/browser/ui/toggle/toggle.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const arrays = __importStar(require("../../../../base/common/arrays.js"));
const cache_js_1 = require("../../../../base/common/cache.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const event_js_1 = require("../../../../base/common/event.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../base/common/network.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const types_js_1 = require("../../../../base/common/types.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const uuid_js_1 = require("../../../../base/common/uuid.js");
require("./media/extensionEditor.css");
const editorContextKeys_js_1 = require("../../../../editor/common/editorContextKeys.js");
const languages_js_1 = require("../../../../editor/common/languages.js");
const tokenization_js_1 = require("../../../../editor/common/languages/supports/tokenization.js");
const nls_js_1 = require("../../../../nls.js");
const actions_js_2 = require("../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const extensionManagement_js_1 = require("../../../../platform/extensionManagement/common/extensionManagement.js");
const extensionManagementUtil_js_1 = require("../../../../platform/extensionManagement/common/extensionManagementUtil.js");
const extensions_js_1 = require("../../../../platform/extensions/common/extensions.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const defaultStyles_js_1 = require("../../../../platform/theme/browser/defaultStyles.js");
const colorRegistry_js_1 = require("../../../../platform/theme/common/colorRegistry.js");
const themeService_js_1 = require("../../../../platform/theme/common/themeService.js");
const editorPane_js_1 = require("../../../browser/parts/editor/editorPane.js");
const extensionFeaturesTab_js_1 = require("./extensionFeaturesTab.js");
const extensionsActions_js_1 = require("./extensionsActions.js");
const extensionsList_js_1 = require("./extensionsList.js");
const extensionsViewer_js_1 = require("./extensionsViewer.js");
const extensionsWidgets_js_1 = require("./extensionsWidgets.js");
const extensions_js_2 = require("../common/extensions.js");
const markdownDocumentRenderer_js_1 = require("../../markdown/browser/markdownDocumentRenderer.js");
const webview_js_1 = require("../../webview/browser/webview.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const files_js_1 = require("../../../../platform/files/common/files.js");
const update_js_1 = require("../../update/common/update.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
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
    push(id, label, tooltip) {
        const action = new actions_js_1.Action(id, label, undefined, true, () => this.update(id, true));
        action.tooltip = tooltip;
        this.actions.push(action);
        this.actionbar.push(action);
        if (this.actions.length === 1) {
            this.update(id);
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
    update(id, focus) {
        this._currentId = id;
        this._onChange.fire({ id, focus: !!focus });
        this.actions.forEach(a => a.checked = a.id === id);
    }
}
const CONTEXT_SHOW_PRE_RELEASE_VERSION = new contextkey_js_1.RawContextKey('showPreReleaseVersion', false);
class ExtensionWithDifferentGalleryVersionWidget extends extensionsWidgets_js_1.ExtensionWidget {
    constructor() {
        super(...arguments);
        this._gallery = null;
    }
    get gallery() { return this._gallery; }
    set gallery(gallery) {
        if (this.extension && gallery && !(0, extensionManagementUtil_js_1.areSameExtensions)(this.extension.identifier, gallery.identifier)) {
            return;
        }
        this._gallery = gallery;
        this.update();
    }
}
class VersionWidget extends ExtensionWithDifferentGalleryVersionWidget {
    constructor(container, hoverService) {
        super();
        this.element = (0, dom_js_1.append)(container, (0, dom_js_1.$)('code.version', undefined, 'pre-release'));
        this._register(hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('mouse'), this.element, (0, nls_js_1.localize)('extension version', "Extension Version")));
        this.render();
    }
    render() {
        if (this.extension?.preRelease) {
            (0, dom_js_1.show)(this.element);
        }
        else {
            (0, dom_js_1.hide)(this.element);
        }
    }
}
class ExtensionEditor extends editorPane_js_1.EditorPane {
    constructor(group, telemetryService, instantiationService, extensionsWorkbenchService, extensionGalleryService, themeService, notificationService, openerService, extensionRecommendationsService, storageService, extensionService, webviewService, languageService, contextMenuService, contextKeyService, hoverService) {
        super(ExtensionEditor.ID, group, telemetryService, themeService, storageService);
        this.instantiationService = instantiationService;
        this.extensionsWorkbenchService = extensionsWorkbenchService;
        this.extensionGalleryService = extensionGalleryService;
        this.notificationService = notificationService;
        this.openerService = openerService;
        this.extensionRecommendationsService = extensionRecommendationsService;
        this.extensionService = extensionService;
        this.webviewService = webviewService;
        this.languageService = languageService;
        this.contextMenuService = contextMenuService;
        this.contextKeyService = contextKeyService;
        this.hoverService = hoverService;
        this._scopedContextKeyService = this._register(new lifecycle_js_1.MutableDisposable());
        // Some action bar items use a webview whose vertical scroll position we track in this map
        this.initialScrollProgress = new Map();
        // Spot when an ExtensionEditor instance gets reused for a different extension, in which case the vertical scroll positions must be zeroed
        this.currentIdentifier = '';
        this.layoutParticipants = [];
        this.contentDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.transientDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.activeElement = null;
        this.extensionReadme = null;
        this.extensionChangelog = null;
        this.extensionManifest = null;
    }
    get scopedContextKeyService() {
        return this._scopedContextKeyService.value;
    }
    createEditor(parent) {
        const root = (0, dom_js_1.append)(parent, (0, dom_js_1.$)('.extension-editor'));
        this._scopedContextKeyService.value = this.contextKeyService.createScoped(root);
        this._scopedContextKeyService.value.createKey('inExtensionEditor', true);
        this.showPreReleaseVersionContextKey = CONTEXT_SHOW_PRE_RELEASE_VERSION.bindTo(this._scopedContextKeyService.value);
        root.tabIndex = 0; // this is required for the focus tracker on the editor
        root.style.outline = 'none';
        root.setAttribute('role', 'document');
        const header = (0, dom_js_1.append)(root, (0, dom_js_1.$)('.header'));
        const iconContainer = (0, dom_js_1.append)(header, (0, dom_js_1.$)('.icon-container'));
        const iconWidget = this.instantiationService.createInstance(extensionsWidgets_js_1.ExtensionIconWidget, iconContainer);
        const remoteBadge = this.instantiationService.createInstance(extensionsWidgets_js_1.RemoteBadgeWidget, iconContainer, true);
        const details = (0, dom_js_1.append)(header, (0, dom_js_1.$)('.details'));
        const title = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.title'));
        const name = (0, dom_js_1.append)(title, (0, dom_js_1.$)('span.name.clickable', { role: 'heading', tabIndex: 0 }));
        this._register(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('mouse'), name, (0, nls_js_1.localize)('name', "Extension name")));
        const versionWidget = new VersionWidget(title, this.hoverService);
        const preview = (0, dom_js_1.append)(title, (0, dom_js_1.$)('span.preview'));
        this._register(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('mouse'), preview, (0, nls_js_1.localize)('preview', "Preview")));
        preview.textContent = (0, nls_js_1.localize)('preview', "Preview");
        const builtin = (0, dom_js_1.append)(title, (0, dom_js_1.$)('span.builtin'));
        builtin.textContent = (0, nls_js_1.localize)('builtin', "Built-in");
        const subtitle = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.subtitle'));
        const subTitleEntryContainers = [];
        const publisherContainer = (0, dom_js_1.append)(subtitle, (0, dom_js_1.$)('.subtitle-entry'));
        subTitleEntryContainers.push(publisherContainer);
        const publisherWidget = this.instantiationService.createInstance(extensionsWidgets_js_1.PublisherWidget, publisherContainer, false);
        const extensionKindContainer = (0, dom_js_1.append)(subtitle, (0, dom_js_1.$)('.subtitle-entry'));
        subTitleEntryContainers.push(extensionKindContainer);
        const extensionKindWidget = this.instantiationService.createInstance(extensionsWidgets_js_1.ExtensionKindIndicatorWidget, extensionKindContainer, false);
        const installCountContainer = (0, dom_js_1.append)(subtitle, (0, dom_js_1.$)('.subtitle-entry'));
        subTitleEntryContainers.push(installCountContainer);
        const installCountWidget = this.instantiationService.createInstance(extensionsWidgets_js_1.InstallCountWidget, installCountContainer, false);
        const ratingsContainer = (0, dom_js_1.append)(subtitle, (0, dom_js_1.$)('.subtitle-entry'));
        subTitleEntryContainers.push(ratingsContainer);
        const ratingsWidget = this.instantiationService.createInstance(extensionsWidgets_js_1.RatingsWidget, ratingsContainer, false);
        const sponsorContainer = (0, dom_js_1.append)(subtitle, (0, dom_js_1.$)('.subtitle-entry'));
        subTitleEntryContainers.push(sponsorContainer);
        const sponsorWidget = this.instantiationService.createInstance(extensionsWidgets_js_1.SponsorWidget, sponsorContainer);
        const widgets = [
            iconWidget,
            remoteBadge,
            versionWidget,
            publisherWidget,
            extensionKindWidget,
            installCountWidget,
            ratingsWidget,
            sponsorWidget,
        ];
        const description = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.description'));
        const installAction = this.instantiationService.createInstance(extensionsActions_js_1.InstallDropdownAction);
        const actions = [
            this.instantiationService.createInstance(extensionsActions_js_1.ExtensionRuntimeStateAction),
            this.instantiationService.createInstance(extensionsActions_js_1.ExtensionStatusLabelAction),
            this.instantiationService.createInstance(extensionsActions_js_1.UpdateAction, true),
            this.instantiationService.createInstance(extensionsActions_js_1.SetColorThemeAction),
            this.instantiationService.createInstance(extensionsActions_js_1.SetFileIconThemeAction),
            this.instantiationService.createInstance(extensionsActions_js_1.SetProductIconThemeAction),
            this.instantiationService.createInstance(extensionsActions_js_1.SetLanguageAction),
            this.instantiationService.createInstance(extensionsActions_js_1.ClearLanguageAction),
            this.instantiationService.createInstance(extensionsActions_js_1.EnableDropDownAction),
            this.instantiationService.createInstance(extensionsActions_js_1.DisableDropDownAction),
            this.instantiationService.createInstance(extensionsActions_js_1.RemoteInstallAction, false),
            this.instantiationService.createInstance(extensionsActions_js_1.LocalInstallAction),
            this.instantiationService.createInstance(extensionsActions_js_1.WebInstallAction),
            installAction,
            this.instantiationService.createInstance(extensionsActions_js_1.InstallingLabelAction),
            this.instantiationService.createInstance(extensionsActions_js_1.ButtonWithDropDownExtensionAction, 'extensions.uninstall', extensionsActions_js_1.UninstallAction.UninstallClass, [
                [
                    this.instantiationService.createInstance(extensionsActions_js_1.MigrateDeprecatedExtensionAction, false),
                    this.instantiationService.createInstance(extensionsActions_js_1.UninstallAction),
                    this.instantiationService.createInstance(extensionsActions_js_1.InstallAnotherVersionAction, null, true),
                ]
            ]),
            this.instantiationService.createInstance(extensionsActions_js_1.TogglePreReleaseExtensionAction),
            this.instantiationService.createInstance(extensionsActions_js_1.ToggleAutoUpdateForExtensionAction),
            new extensionsActions_js_1.ExtensionEditorManageExtensionAction(this.scopedContextKeyService || this.contextKeyService, this.instantiationService),
        ];
        const actionsAndStatusContainer = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.actions-status-container'));
        const extensionActionBar = this._register(new actionbar_js_1.ActionBar(actionsAndStatusContainer, {
            actionViewItemProvider: (action, options) => {
                if (action instanceof extensionsActions_js_1.DropDownExtensionAction) {
                    return action.createActionViewItem(options);
                }
                if (action instanceof extensionsActions_js_1.ButtonWithDropDownExtensionAction) {
                    return new extensionsActions_js_1.ButtonWithDropdownExtensionActionViewItem(action, {
                        ...options,
                        icon: true,
                        label: true,
                        menuActionsOrProvider: { getActions: () => action.menuActions },
                        menuActionClassNames: action.menuActionClassNames
                    }, this.contextMenuService);
                }
                if (action instanceof extensionsActions_js_1.ToggleAutoUpdateForExtensionAction) {
                    return new toggle_js_1.CheckboxActionViewItem(undefined, action, { ...options, icon: true, label: true, checkboxStyles: defaultStyles_js_1.defaultCheckboxStyles });
                }
                return undefined;
            },
            focusOnlyEnabledItems: true
        }));
        extensionActionBar.push(actions, { icon: true, label: true });
        extensionActionBar.setFocusable(true);
        // update focusable elements when the enablement of an action changes
        this._register(event_js_1.Event.any(...actions.map(a => event_js_1.Event.filter(a.onDidChange, e => e.enabled !== undefined)))(() => {
            extensionActionBar.setFocusable(false);
            extensionActionBar.setFocusable(true);
        }));
        const otherExtensionContainers = [];
        const extensionStatusAction = this.instantiationService.createInstance(extensionsActions_js_1.ExtensionStatusAction);
        const extensionStatusWidget = this._register(this.instantiationService.createInstance(extensionsWidgets_js_1.ExtensionStatusWidget, (0, dom_js_1.append)(actionsAndStatusContainer, (0, dom_js_1.$)('.status')), extensionStatusAction));
        otherExtensionContainers.push(extensionStatusAction, new class extends extensionsWidgets_js_1.ExtensionWidget {
            render() {
                actionsAndStatusContainer.classList.toggle('list-layout', this.extension?.state === extensions_js_2.ExtensionState.Installed);
            }
        }());
        const recommendationWidget = this.instantiationService.createInstance(extensionsWidgets_js_1.ExtensionRecommendationWidget, (0, dom_js_1.append)(details, (0, dom_js_1.$)('.recommendation')));
        widgets.push(recommendationWidget);
        this._register(event_js_1.Event.any(extensionStatusWidget.onDidRender, recommendationWidget.onDidRender)(() => {
            if (this.dimension) {
                this.layout(this.dimension);
            }
        }));
        const extensionContainers = this.instantiationService.createInstance(extensions_js_2.ExtensionContainers, [...actions, ...widgets, ...otherExtensionContainers]);
        for (const disposable of [...actions, ...widgets, ...otherExtensionContainers, extensionContainers]) {
            this._register(disposable);
        }
        const onError = event_js_1.Event.chain(extensionActionBar.onDidRun, $ => $.map(({ error }) => error)
            .filter(error => !!error));
        this._register(onError(this.onError, this));
        const body = (0, dom_js_1.append)(root, (0, dom_js_1.$)('.body'));
        const navbar = new NavBar(body);
        const content = (0, dom_js_1.append)(body, (0, dom_js_1.$)('.content'));
        content.id = (0, uuid_js_1.generateUuid)(); // An id is needed for the webview parent flow to
        this.template = {
            builtin,
            content,
            description,
            header,
            name,
            navbar,
            preview,
            actionsAndStatusContainer,
            extensionActionBar,
            set extension(extension) {
                extensionContainers.extension = extension;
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
            },
            set gallery(gallery) {
                versionWidget.gallery = gallery;
            },
            set manifest(manifest) {
                installAction.manifest = manifest;
            }
        };
    }
    async setInput(input, options, context, token) {
        await super.setInput(input, options, context, token);
        this.updatePreReleaseVersionContext();
        if (this.template) {
            await this.render(input.extension, this.template, !!options?.preserveFocus);
        }
    }
    setOptions(options) {
        const currentOptions = this.options;
        super.setOptions(options);
        this.updatePreReleaseVersionContext();
        if (this.input && this.template && currentOptions?.showPreReleaseVersion !== options?.showPreReleaseVersion) {
            this.render(this.input.extension, this.template, !!options?.preserveFocus);
            return;
        }
        if (options?.tab) {
            this.template?.navbar.switch(options.tab);
        }
    }
    updatePreReleaseVersionContext() {
        let showPreReleaseVersion = this.options?.showPreReleaseVersion;
        if ((0, types_js_1.isUndefined)(showPreReleaseVersion)) {
            showPreReleaseVersion = !!this.input.extension.gallery?.properties.isPreReleaseVersion;
        }
        this.showPreReleaseVersionContextKey?.set(showPreReleaseVersion);
    }
    async openTab(tab) {
        if (!this.input || !this.template) {
            return;
        }
        if (this.template.navbar.switch(tab)) {
            return;
        }
        // Fallback to Readme tab if ExtensionPack tab does not exist
        if (tab === extensions_js_2.ExtensionEditorTab.ExtensionPack) {
            this.template.navbar.switch(extensions_js_2.ExtensionEditorTab.Readme);
        }
    }
    async getGalleryVersionToShow(extension, preRelease) {
        if (extension.resourceExtension) {
            return null;
        }
        if (extension.local?.source === 'resource') {
            return null;
        }
        if ((0, types_js_1.isUndefined)(preRelease)) {
            return null;
        }
        if (preRelease === extension.gallery?.properties.isPreReleaseVersion) {
            return null;
        }
        if (preRelease && !extension.hasPreReleaseVersion) {
            return null;
        }
        if (!preRelease && !extension.hasReleaseVersion) {
            return null;
        }
        return (await this.extensionGalleryService.getExtensions([{ ...extension.identifier, preRelease, hasPreRelease: extension.hasPreReleaseVersion }], cancellation_js_1.CancellationToken.None))[0] || null;
    }
    async render(extension, template, preserveFocus) {
        this.activeElement = null;
        this.transientDisposables.clear();
        const token = this.transientDisposables.add(new cancellation_js_1.CancellationTokenSource()).token;
        const gallery = await this.getGalleryVersionToShow(extension, this.options?.showPreReleaseVersion);
        if (token.isCancellationRequested) {
            return;
        }
        this.extensionReadme = new cache_js_1.Cache(() => gallery ? this.extensionGalleryService.getReadme(gallery, token) : extension.getReadme(token));
        this.extensionChangelog = new cache_js_1.Cache(() => gallery ? this.extensionGalleryService.getChangelog(gallery, token) : extension.getChangelog(token));
        this.extensionManifest = new cache_js_1.Cache(() => gallery ? this.extensionGalleryService.getManifest(gallery, token) : extension.getManifest(token));
        template.extension = extension;
        template.gallery = gallery;
        template.manifest = null;
        template.name.textContent = extension.displayName;
        template.name.classList.toggle('clickable', !!extension.url);
        template.name.classList.toggle('deprecated', !!extension.deprecationInfo);
        template.preview.style.display = extension.preview ? 'inherit' : 'none';
        template.builtin.style.display = extension.isBuiltin ? 'inherit' : 'none';
        template.description.textContent = extension.description;
        if (extension.url) {
            this.transientDisposables.add((0, extensionsWidgets_js_1.onClick)(template.name, () => this.openerService.open(uri_js_1.URI.parse(extension.url))));
        }
        const manifest = await this.extensionManifest.get().promise;
        if (token.isCancellationRequested) {
            return;
        }
        if (manifest) {
            template.manifest = manifest;
        }
        this.renderNavbar(extension, manifest, template, preserveFocus);
        // report telemetry
        const extRecommendations = this.extensionRecommendationsService.getAllRecommendationsWithReason();
        let recommendationsData = {};
        if (extRecommendations[extension.identifier.id.toLowerCase()]) {
            recommendationsData = { recommendationReason: extRecommendations[extension.identifier.id.toLowerCase()].reasonId };
        }
        /* __GDPR__
        "extensionGallery:openExtension" : {
            "owner": "sandy081",
            "recommendationReason": { "classification": "SystemMetaData", "purpose": "FeatureInsight", "isMeasurement": true },
            "${include}": [
                "${GalleryExtensionTelemetryData}"
            ]
        }
        */
        this.telemetryService.publicLog('extensionGallery:openExtension', { ...extension.telemetryData, ...recommendationsData });
    }
    renderNavbar(extension, manifest, template, preserveFocus) {
        template.content.innerText = '';
        template.navbar.clear();
        if (this.currentIdentifier !== extension.identifier.id) {
            this.initialScrollProgress.clear();
            this.currentIdentifier = extension.identifier.id;
        }
        template.navbar.push(extensions_js_2.ExtensionEditorTab.Readme, (0, nls_js_1.localize)('details', "Details"), (0, nls_js_1.localize)('detailstooltip', "Extension details, rendered from the extension's 'README.md' file"));
        if (manifest) {
            template.navbar.push(extensions_js_2.ExtensionEditorTab.Features, (0, nls_js_1.localize)('features', "Features"), (0, nls_js_1.localize)('featurestooltip', "Lists features contributed by this extension"));
        }
        if (extension.hasChangelog()) {
            template.navbar.push(extensions_js_2.ExtensionEditorTab.Changelog, (0, nls_js_1.localize)('changelog', "Changelog"), (0, nls_js_1.localize)('changelogtooltip', "Extension update history, rendered from the extension's 'CHANGELOG.md' file"));
        }
        if (extension.dependencies.length) {
            template.navbar.push(extensions_js_2.ExtensionEditorTab.Dependencies, (0, nls_js_1.localize)('dependencies', "Dependencies"), (0, nls_js_1.localize)('dependenciestooltip', "Lists extensions this extension depends on"));
        }
        if (manifest && manifest.extensionPack?.length && !this.shallRenderAsExtensionPack(manifest)) {
            template.navbar.push(extensions_js_2.ExtensionEditorTab.ExtensionPack, (0, nls_js_1.localize)('extensionpack', "Extension Pack"), (0, nls_js_1.localize)('extensionpacktooltip', "Lists extensions those will be installed together with this extension"));
        }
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
        // Setup common container structure for all tabs
        const details = (0, dom_js_1.append)(template.content, (0, dom_js_1.$)('.details'));
        const contentContainer = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.content-container'));
        const additionalDetailsContainer = (0, dom_js_1.append)(details, (0, dom_js_1.$)('.additional-details-container'));
        const layout = () => details.classList.toggle('narrow', this.dimension && this.dimension.width < 500);
        layout();
        this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(arrays.insert(this.layoutParticipants, { layout })));
        // Render additional details synchronously to avoid flicker
        this.renderAdditionalDetails(additionalDetailsContainer, extension);
        switch (id) {
            case extensions_js_2.ExtensionEditorTab.Readme: return this.openDetails(extension, contentContainer, token);
            case extensions_js_2.ExtensionEditorTab.Features: return this.openFeatures(extension, contentContainer, token);
            case extensions_js_2.ExtensionEditorTab.Changelog: return this.openChangelog(extension, contentContainer, token);
            case extensions_js_2.ExtensionEditorTab.Dependencies: return this.openExtensionDependencies(extension, contentContainer, token);
            case extensions_js_2.ExtensionEditorTab.ExtensionPack: return this.openExtensionPack(extension, contentContainer, token);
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
                else if ((0, network_js_1.matchesScheme)(link, network_js_1.Schemas.command) && extension.type === extensions_js_1.ExtensionType.System) {
                    this.openerService.open(link, {
                        allowCommands: [
                            update_js_1.ShowCurrentReleaseNotesActionId
                        ]
                    });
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
        const allowedLinkProtocols = [network_js_1.Schemas.http, network_js_1.Schemas.https, network_js_1.Schemas.mailto];
        const content = await (0, markdownDocumentRenderer_js_1.renderMarkdownDocument)(contents, this.extensionService, this.languageService, {
            sanitizerConfig: {
                allowedLinkProtocols: {
                    override: extension.type === extensions_js_1.ExtensionType.System
                        ? [...allowedLinkProtocols, network_js_1.Schemas.command]
                        : allowedLinkProtocols
                }
            }
        }, token);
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
    async openDetails(extension, contentContainer, token) {
        let activeElement = null;
        const manifest = await this.extensionManifest.get().promise;
        if (manifest && manifest.extensionPack?.length && this.shallRenderAsExtensionPack(manifest)) {
            activeElement = await this.openExtensionPackReadme(extension, manifest, contentContainer, token);
        }
        else {
            activeElement = await this.openMarkdown(extension, this.extensionReadme.get(), (0, nls_js_1.localize)('noReadme', "No README available."), contentContainer, 0 /* WebviewIndex.Readme */, (0, nls_js_1.localize)('Readme title', "Readme"), token);
        }
        return activeElement;
    }
    shallRenderAsExtensionPack(manifest) {
        return !!(manifest.categories?.some(category => category.toLowerCase() === 'extension packs'));
    }
    async openExtensionPackReadme(extension, manifest, container, token) {
        if (token.isCancellationRequested) {
            return Promise.resolve(null);
        }
        const extensionPackReadme = (0, dom_js_1.append)(container, (0, dom_js_1.$)('div', { class: 'extension-pack-readme' }));
        extensionPackReadme.style.margin = '0 auto';
        extensionPackReadme.style.maxWidth = '882px';
        const extensionPack = (0, dom_js_1.append)(extensionPackReadme, (0, dom_js_1.$)('div', { class: 'extension-pack' }));
        const packCount = manifest.extensionPack.length;
        const headerHeight = 37; // navbar height
        const contentMinHeight = 200; // minimum height for readme content
        const layout = () => {
            extensionPackReadme.classList.remove('one-row', 'two-rows', 'three-rows', 'more-rows');
            const availableHeight = container.clientHeight;
            const availableForPack = Math.max(availableHeight - headerHeight - contentMinHeight, 0);
            let rowClass = 'one-row';
            if (availableForPack >= 302 && packCount > 6) {
                rowClass = 'more-rows';
            }
            else if (availableForPack >= 282 && packCount > 4) {
                rowClass = 'three-rows';
            }
            else if (availableForPack >= 200 && packCount > 2) {
                rowClass = 'two-rows';
            }
            else {
                rowClass = 'one-row';
            }
            extensionPackReadme.classList.add(rowClass);
        };
        layout();
        this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(arrays.insert(this.layoutParticipants, { layout })));
        const extensionPackHeader = (0, dom_js_1.append)(extensionPack, (0, dom_js_1.$)('div.header'));
        extensionPackHeader.textContent = (0, nls_js_1.localize)('extension pack', "Extension Pack ({0})", manifest.extensionPack.length);
        const extensionPackContent = (0, dom_js_1.append)(extensionPack, (0, dom_js_1.$)('div', { class: 'extension-pack-content' }));
        extensionPackContent.setAttribute('tabindex', '0');
        const readmeContent = (0, dom_js_1.append)(extensionPackReadme, (0, dom_js_1.$)('div.readme-content'));
        await Promise.all([
            this.renderExtensionPack(manifest, extensionPackContent, token),
            this.openMarkdown(extension, this.extensionReadme.get(), (0, nls_js_1.localize)('noReadme', "No README available."), readmeContent, 0 /* WebviewIndex.Readme */, (0, nls_js_1.localize)('Readme title', "Readme"), token),
        ]);
        return { focus: () => extensionPackContent.focus() };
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
    async openChangelog(extension, contentContainer, token) {
        const activeElement = await this.openMarkdown(extension, this.extensionChangelog.get(), (0, nls_js_1.localize)('noChangelog', "No Changelog available."), contentContainer, 1 /* WebviewIndex.Changelog */, (0, nls_js_1.localize)('Changelog title', "Changelog"), token);
        return activeElement;
    }
    async openFeatures(extension, contentContainer, token) {
        const manifest = await this.loadContents(() => this.extensionManifest.get(), contentContainer);
        if (token.isCancellationRequested) {
            return null;
        }
        if (!manifest) {
            return null;
        }
        const extensionFeaturesTab = this.contentDisposables.add(this.instantiationService.createInstance(extensionFeaturesTab_js_1.ExtensionFeaturesTab, manifest, this.options?.feature));
        const featureLayout = () => extensionFeaturesTab.layout(contentContainer.clientHeight, contentContainer.clientWidth);
        const removeLayoutParticipant = arrays.insert(this.layoutParticipants, { layout: featureLayout });
        this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(removeLayoutParticipant));
        (0, dom_js_1.append)(contentContainer, extensionFeaturesTab.domNode);
        featureLayout();
        return extensionFeaturesTab.domNode;
    }
    openExtensionDependencies(extension, contentContainer, token) {
        if (token.isCancellationRequested) {
            return Promise.resolve(null);
        }
        if (arrays.isFalsyOrEmpty(extension.dependencies)) {
            (0, dom_js_1.append)(contentContainer, (0, dom_js_1.$)('p.nocontent')).textContent = (0, nls_js_1.localize)('noDependencies', "No Dependencies");
            return Promise.resolve(contentContainer);
        }
        const content = (0, dom_js_1.$)('div', { class: 'subcontent' });
        const scrollableContent = new scrollableElement_js_1.DomScrollableElement(content, {});
        (0, dom_js_1.append)(contentContainer, scrollableContent.getDomNode());
        this.contentDisposables.add(scrollableContent);
        const dependenciesTree = this.instantiationService.createInstance(extensionsViewer_js_1.ExtensionsTree, new extensionsViewer_js_1.ExtensionData(extension, null, extension => extension.dependencies || [], this.extensionsWorkbenchService), content, {
            listBackground: colorRegistry_js_1.editorBackground
        });
        const depLayout = () => {
            scrollableContent.scanDomNode();
            const scrollDimensions = scrollableContent.getScrollDimensions();
            dependenciesTree.layout(scrollDimensions.height);
        };
        const removeLayoutParticipant = arrays.insert(this.layoutParticipants, { layout: depLayout });
        this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(removeLayoutParticipant));
        this.contentDisposables.add(dependenciesTree);
        scrollableContent.scanDomNode();
        return Promise.resolve({ focus() { dependenciesTree.domFocus(); } });
    }
    async openExtensionPack(extension, contentContainer, token) {
        if (token.isCancellationRequested) {
            return Promise.resolve(null);
        }
        const manifest = await this.loadContents(() => this.extensionManifest.get(), contentContainer);
        if (token.isCancellationRequested) {
            return null;
        }
        if (!manifest) {
            return null;
        }
        return this.renderExtensionPack(manifest, contentContainer, token);
    }
    async renderExtensionPack(manifest, parent, token) {
        if (token.isCancellationRequested) {
            return null;
        }
        const content = (0, dom_js_1.$)('div', { class: 'subcontent' });
        const scrollableContent = new scrollableElement_js_1.DomScrollableElement(content, { useShadows: false });
        (0, dom_js_1.append)(parent, scrollableContent.getDomNode());
        const extensionsGridView = this.instantiationService.createInstance(extensionsViewer_js_1.ExtensionsGridView, content, new extensionsList_js_1.Delegate());
        const extensions = await (0, extensionsViewer_js_1.getExtensions)(manifest.extensionPack, this.extensionsWorkbenchService);
        extensionsGridView.setExtensions(extensions);
        scrollableContent.scanDomNode();
        this.contentDisposables.add(scrollableContent);
        this.contentDisposables.add(extensionsGridView);
        this.contentDisposables.add((0, lifecycle_js_1.toDisposable)(arrays.insert(this.layoutParticipants, { layout: () => scrollableContent.scanDomNode() })));
        return content;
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
exports.ExtensionEditor = ExtensionEditor;
ExtensionEditor.ID = 'workbench.editor.extension';
class AdditionalDetailsWidget extends lifecycle_js_1.Disposable {
    constructor(container, extension, hoverService, openerService, userDataProfilesService, remoteAgentService, fileService, uriIdentityService, extensionsWorkbenchService, extensionGalleryManifestService) {
        super();
        this.container = container;
        this.hoverService = hoverService;
        this.openerService = openerService;
        this.userDataProfilesService = userDataProfilesService;
        this.remoteAgentService = remoteAgentService;
        this.fileService = fileService;
        this.uriIdentityService = uriIdentityService;
        this.extensionsWorkbenchService = extensionsWorkbenchService;
        this.extensionGalleryManifestService = extensionGalleryManifestService;
        this.disposables = this._register(new lifecycle_js_1.DisposableStore());
        this.render(extension);
        this._register(this.extensionsWorkbenchService.onChange(e => {
            if (e && (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, extension.identifier) && e.server === extension.server) {
                this.render(e);
            }
        }));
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
        this.renderCategories(this.container, extension);
        this.renderExtensionResources(this.container, extension);
    }
    renderCategories(container, extension) {
        if (extension.categories.length) {
            const categoriesContainer = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.categories-container.additional-details-element'));
            (0, dom_js_1.append)(categoriesContainer, (0, dom_js_1.$)('.additional-details-title', undefined, (0, nls_js_1.localize)('categories', "Categories")));
            const categoriesElement = (0, dom_js_1.append)(categoriesContainer, (0, dom_js_1.$)('.categories'));
            this.extensionGalleryManifestService.getExtensionGalleryManifest()
                .then(manifest => {
                const hasCategoryFilter = manifest?.capabilities.extensionQuery.filtering?.some(({ name }) => name === extensionManagement_js_1.FilterType.Category);
                for (const category of extension.categories) {
                    const categoryElement = (0, dom_js_1.append)(categoriesElement, (0, dom_js_1.$)('span.category', { tabindex: '0' }, category));
                    if (hasCategoryFilter) {
                        categoryElement.classList.add('clickable');
                        this.disposables.add((0, extensionsWidgets_js_1.onClick)(categoryElement, () => this.extensionsWorkbenchService.openSearch(`@category:"${category}"`)));
                    }
                }
            });
        }
    }
    renderExtensionResources(container, extension) {
        const resources = [];
        if (extension.repository) {
            try {
                resources.push([(0, nls_js_1.localize)('repository', "Repository"), themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.repo.id), uri_js_1.URI.parse(extension.repository)]);
            }
            catch (error) { /* Ignore */ }
        }
        if (extension.supportUrl) {
            try {
                resources.push([(0, nls_js_1.localize)('issues', "Issues"), themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.issues.id), uri_js_1.URI.parse(extension.supportUrl)]);
            }
            catch (error) { /* Ignore */ }
        }
        if (extension.licenseUrl) {
            try {
                resources.push([(0, nls_js_1.localize)('license', "License"), themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.linkExternal.id), uri_js_1.URI.parse(extension.licenseUrl)]);
            }
            catch (error) { /* Ignore */ }
        }
        if (extension.publisherUrl) {
            resources.push([extension.publisherDisplayName, themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.linkExternal.id), extension.publisherUrl]);
        }
        if (extension.url) {
            resources.push([(0, nls_js_1.localize)('Marketplace', "Marketplace"), themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.linkExternal.id), uri_js_1.URI.parse(extension.url)]);
        }
        if (resources.length || extension.publisherSponsorLink) {
            const extensionResourcesContainer = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.resources-container.additional-details-element'));
            (0, dom_js_1.append)(extensionResourcesContainer, (0, dom_js_1.$)('.additional-details-title', undefined, (0, nls_js_1.localize)('resources', "Resources")));
            const resourcesElement = (0, dom_js_1.append)(extensionResourcesContainer, (0, dom_js_1.$)('.resources'));
            for (const [label, icon, uri] of resources) {
                const resourceElement = (0, dom_js_1.append)(resourcesElement, (0, dom_js_1.$)('.resource'));
                (0, dom_js_1.append)(resourceElement, (0, dom_js_1.$)(themables_js_1.ThemeIcon.asCSSSelector(icon)));
                (0, dom_js_1.append)(resourceElement, (0, dom_js_1.$)('a', { tabindex: '0' }, label));
                this.disposables.add((0, extensionsWidgets_js_1.onClick)(resourceElement, () => this.openerService.open(uri)));
                this.disposables.add(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('mouse'), resourceElement, uri.toString()));
            }
        }
    }
    renderInstallInfo(container, extension) {
        const installInfoContainer = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.more-info-container.additional-details-element'));
        (0, dom_js_1.append)(installInfoContainer, (0, dom_js_1.$)('.additional-details-title', undefined, (0, nls_js_1.localize)('Install Info', "Installation")));
        const installInfo = (0, dom_js_1.append)(installInfoContainer, (0, dom_js_1.$)('.more-info'));
        (0, dom_js_1.append)(installInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('id', "Identifier")), (0, dom_js_1.$)('code', undefined, extension.identifier.id)));
        if (extension.type !== extensions_js_1.ExtensionType.System) {
            (0, dom_js_1.append)(installInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('Version', "Version")), (0, dom_js_1.$)('code', undefined, extension.manifest.version)));
        }
        if (extension.installedTimestamp) {
            (0, dom_js_1.append)(installInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('last updated', "Last Updated")), (0, dom_js_1.$)('div', {
                'title': new Date(extension.installedTimestamp).toString()
            }, (0, date_js_1.fromNow)(extension.installedTimestamp, true, true, true))));
        }
        if (!extension.isBuiltin && extension.source !== 'gallery') {
            const element = (0, dom_js_1.$)('div', undefined, extension.source === 'vsix' ? (0, nls_js_1.localize)('vsix', "VSIX") : (0, nls_js_1.localize)('other', "Local"));
            (0, dom_js_1.append)(installInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('source', "Source")), element));
            if (platform_js_1.isNative && extension.source === 'resource' && extension.location.scheme === network_js_1.Schemas.file) {
                element.classList.add('link');
                element.title = extension.location.fsPath;
                this.disposables.add((0, extensionsWidgets_js_1.onClick)(element, () => this.openerService.open(extension.location, { openExternal: true })));
            }
        }
        if (extension.size) {
            const element = (0, dom_js_1.$)('div', undefined, files_js_1.ByteSize.formatSize(extension.size));
            (0, dom_js_1.append)(installInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', { title: (0, nls_js_1.localize)('size when installed', "Size when installed") }, (0, nls_js_1.localize)('size', "Size")), element));
            if (platform_js_1.isNative && extension.location.scheme === network_js_1.Schemas.file) {
                element.classList.add('link');
                element.title = extension.location.fsPath;
                this.disposables.add((0, extensionsWidgets_js_1.onClick)(element, () => this.openerService.open(extension.location, { openExternal: true })));
            }
        }
        this.getCacheLocation(extension).then(cacheLocation => {
            if (!cacheLocation) {
                return;
            }
            (0, extensionManagement_js_1.computeSize)(cacheLocation, this.fileService).then(cacheSize => {
                if (!cacheSize) {
                    return;
                }
                const element = (0, dom_js_1.$)('div', undefined, files_js_1.ByteSize.formatSize(cacheSize));
                (0, dom_js_1.append)(installInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', { title: (0, nls_js_1.localize)('disk space used', "Cache size") }, (0, nls_js_1.localize)('cache size', "Cache")), element));
                if (platform_js_1.isNative && extension.location.scheme === network_js_1.Schemas.file) {
                    element.classList.add('link');
                    element.title = cacheLocation.fsPath;
                    this.disposables.add((0, extensionsWidgets_js_1.onClick)(element, () => this.openerService.open(cacheLocation.with({ scheme: network_js_1.Schemas.file }), { openExternal: true })));
                }
            });
        });
    }
    async getCacheLocation(extension) {
        let extensionCacheLocation = this.uriIdentityService.extUri.joinPath(this.userDataProfilesService.defaultProfile.globalStorageHome, extension.identifier.id.toLowerCase());
        if (extension.location.scheme === network_js_1.Schemas.vscodeRemote) {
            const environment = await this.remoteAgentService.getEnvironment();
            if (!environment) {
                return undefined;
            }
            extensionCacheLocation = this.uriIdentityService.extUri.joinPath(environment.globalStorageHome, extension.identifier.id.toLowerCase());
        }
        return extensionCacheLocation;
    }
    renderMarketplaceInfo(container, extension) {
        const gallery = extension.gallery;
        const moreInfoContainer = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.more-info-container.additional-details-element'));
        (0, dom_js_1.append)(moreInfoContainer, (0, dom_js_1.$)('.additional-details-title', undefined, (0, nls_js_1.localize)('Marketplace Info', "Marketplace")));
        const moreInfo = (0, dom_js_1.append)(moreInfoContainer, (0, dom_js_1.$)('.more-info'));
        if (gallery) {
            if (!extension.local) {
                (0, dom_js_1.append)(moreInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('id', "Identifier")), (0, dom_js_1.$)('code', undefined, extension.identifier.id)));
                (0, dom_js_1.append)(moreInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('Version', "Version")), (0, dom_js_1.$)('code', undefined, gallery.version)));
            }
            (0, dom_js_1.append)(moreInfo, (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('published', "Published")), (0, dom_js_1.$)('div', {
                'title': new Date(gallery.releaseDate).toString()
            }, (0, date_js_1.fromNow)(gallery.releaseDate, true, true, true))), (0, dom_js_1.$)('.more-info-entry', undefined, (0, dom_js_1.$)('div.more-info-entry-name', undefined, (0, nls_js_1.localize)('last released', "Last Released")), (0, dom_js_1.$)('div', {
                'title': new Date(gallery.lastUpdated).toString()
            }, (0, date_js_1.fromNow)(gallery.lastUpdated, true, true, true))));
        }
    }
}
const contextKeyExpr = contextkey_js_1.ContextKeyExpr.and(contextkey_js_1.ContextKeyExpr.equals('activeEditor', ExtensionEditor.ID), editorContextKeys_js_1.EditorContextKeys.focus.toNegated());
(0, actions_js_2.registerAction2)(class ShowExtensionEditorFindAction extends actions_js_2.Action2 {
    constructor() {
        super({
            id: 'editor.action.extensioneditor.showfind',
            title: (0, nls_js_1.localize)('find', "Find"),
            keybinding: {
                when: contextKeyExpr,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyF,
            }
        });
    }
    run(accessor) {
        const extensionEditor = getExtensionEditor(accessor);
        extensionEditor?.showFind();
    }
});
(0, actions_js_2.registerAction2)(class StartExtensionEditorFindNextAction extends actions_js_2.Action2 {
    constructor() {
        super({
            id: 'editor.action.extensioneditor.findNext',
            title: (0, nls_js_1.localize)('find next', "Find Next"),
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(contextKeyExpr, webview_js_1.KEYBINDING_CONTEXT_WEBVIEW_FIND_WIDGET_FOCUSED),
                primary: keyCodes_js_1.KeyCode.Enter,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            }
        });
    }
    run(accessor) {
        const extensionEditor = getExtensionEditor(accessor);
        extensionEditor?.runFindAction(false);
    }
});
(0, actions_js_2.registerAction2)(class StartExtensionEditorFindPreviousAction extends actions_js_2.Action2 {
    constructor() {
        super({
            id: 'editor.action.extensioneditor.findPrevious',
            title: (0, nls_js_1.localize)('find previous', "Find Previous"),
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(contextKeyExpr, webview_js_1.KEYBINDING_CONTEXT_WEBVIEW_FIND_WIDGET_FOCUSED),
                primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Enter,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib
            }
        });
    }
    run(accessor) {
        const extensionEditor = getExtensionEditor(accessor);
        extensionEditor?.runFindAction(true);
    }
});
(0, themeService_js_1.registerThemingParticipant)((theme, collector) => {
    const link = theme.getColor(colorRegistry_js_1.textLinkForeground);
    if (link) {
        collector.addRule(`.monaco-workbench .extension-editor .content .details .additional-details-container .resources-container a.resource { color: ${link}; }`);
        collector.addRule(`.monaco-workbench .extension-editor .content .feature-contributions a { color: ${link}; }`);
    }
    const activeLink = theme.getColor(colorRegistry_js_1.textLinkActiveForeground);
    if (activeLink) {
        collector.addRule(`.monaco-workbench .extension-editor .content .details .additional-details-container .resources-container a.resource:hover,
			.monaco-workbench .extension-editor .content .details .additional-details-container .resources-container a.resource:active { color: ${activeLink}; }`);
        collector.addRule(`.monaco-workbench .extension-editor .content .feature-contributions a:hover,
			.monaco-workbench .extension-editor .content .feature-contributions a:active { color: ${activeLink}; }`);
    }
    const buttonHoverBackgroundColor = theme.getColor(colorRegistry_js_1.buttonHoverBackground);
    if (buttonHoverBackgroundColor) {
        collector.addRule(`.monaco-workbench .extension-editor .content > .details > .additional-details-container .categories-container > .categories > .category.clickable:hover { background-color: ${buttonHoverBackgroundColor}; border-color: ${buttonHoverBackgroundColor}; }`);
    }
    const buttonForegroundColor = theme.getColor(colorRegistry_js_1.buttonForeground);
    if (buttonForegroundColor) {
        collector.addRule(`.monaco-workbench .extension-editor .content > .details > .additional-details-container .categories-container > .categories > .category.clickable:hover { color: ${buttonForegroundColor}; }`);
    }
});
function getExtensionEditor(accessor) {
    const activeEditorPane = accessor.get(editorService_js_1.IEditorService).activeEditorPane;
    if (activeEditorPane instanceof ExtensionEditor) {
        return activeEditorPane;
    }
    return null;
}
