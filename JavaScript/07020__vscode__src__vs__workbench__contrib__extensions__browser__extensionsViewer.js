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
exports.ExtensionData = exports.ExtensionsTree = exports.ExtensionsGridView = exports.ExtensionsList = void 0;
exports.getExtensions = getExtensions;
const dom = __importStar(require("../../../../base/browser/dom.js"));
const nls_js_1 = require("../../../../nls.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const event_js_1 = require("../../../../base/common/event.js");
const listService_js_1 = require("../../../../platform/list/browser/listService.js");
const themeService_js_1 = require("../../../../platform/theme/common/themeService.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const arrays_js_1 = require("../../../../base/common/arrays.js");
const extensionsList_js_1 = require("./extensionsList.js");
const colorRegistry_js_1 = require("../../../../platform/theme/common/colorRegistry.js");
const keyboardEvent_js_1 = require("../../../../base/browser/keyboardEvent.js");
const mouseEvent_js_1 = require("../../../../base/browser/mouseEvent.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const hoverWidget_js_1 = require("../../../../base/browser/ui/hover/hoverWidget.js");
const views_js_1 = require("../../../common/views.js");
const layoutService_js_1 = require("../../../services/layout/browser/layoutService.js");
const extensionManagementUtil_js_1 = require("../../../../platform/extensionManagement/common/extensionManagementUtil.js");
const extensionsActions_js_1 = require("./extensionsActions.js");
const viewPane_js_1 = require("../../../browser/parts/views/viewPane.js");
const paging_js_1 = require("../../../../base/common/paging.js");
const extensionsWidgets_js_1 = require("./extensionsWidgets.js");
function getAriaLabelForExtension(extension) {
    if (!extension) {
        return '';
    }
    const publisher = extension.publisherDomain?.verified ? (0, nls_js_1.localize)('extension.arialabel.verifiedPublisher', "Verified Publisher {0}", extension.publisherDisplayName) : (0, nls_js_1.localize)('extension.arialabel.publisher', "Publisher {0}", extension.publisherDisplayName);
    const deprecated = extension?.deprecationInfo ? (0, nls_js_1.localize)('extension.arialabel.deprecated', "Deprecated") : '';
    const rating = extension?.rating ? (0, nls_js_1.localize)('extension.arialabel.rating', "Rated {0} out of 5 stars by {1} users", extension.rating.toFixed(2), extension.ratingCount) : '';
    return `${extension.displayName}, ${deprecated ? `${deprecated}, ` : ''}${extension.version}, ${publisher}, ${extension.description} ${rating ? `, ${rating}` : ''}`;
}
class ExtensionsList extends lifecycle_js_1.Disposable {
    constructor(parent, viewId, options, extensionsViewState, extensionsWorkbenchService, viewDescriptorService, layoutService, notificationService, contextMenuService, contextKeyService, instantiationService) {
        super();
        this.extensionsWorkbenchService = extensionsWorkbenchService;
        this.contextMenuService = contextMenuService;
        this.contextKeyService = contextKeyService;
        this.instantiationService = instantiationService;
        this.contextMenuActionRunner = this._register(new actions_js_1.ActionRunner());
        this._register(this.contextMenuActionRunner.onDidRun(({ error }) => error && notificationService.error(error)));
        const delegate = new extensionsList_js_1.Delegate();
        const renderer = instantiationService.createInstance(extensionsList_js_1.Renderer, extensionsViewState, {
            hoverOptions: {
                position: () => {
                    const viewLocation = viewDescriptorService.getViewLocationById(viewId);
                    if (viewLocation === views_js_1.ViewContainerLocation.Sidebar) {
                        return layoutService.getSideBarPosition() === layoutService_js_1.Position.LEFT ? hoverWidget_js_1.HoverPosition.RIGHT : hoverWidget_js_1.HoverPosition.LEFT;
                    }
                    if (viewLocation === views_js_1.ViewContainerLocation.AuxiliaryBar) {
                        return layoutService.getSideBarPosition() === layoutService_js_1.Position.LEFT ? hoverWidget_js_1.HoverPosition.LEFT : hoverWidget_js_1.HoverPosition.RIGHT;
                    }
                    return hoverWidget_js_1.HoverPosition.RIGHT;
                }
            }
        });
        this.list = instantiationService.createInstance(listService_js_1.WorkbenchPagedList, `${viewId}-Extensions`, parent, delegate, [renderer], {
            multipleSelectionSupport: false,
            setRowLineHeight: false,
            horizontalScrolling: false,
            accessibilityProvider: {
                getAriaLabel(extension) {
                    return getAriaLabelForExtension(extension);
                },
                getWidgetAriaLabel() {
                    return (0, nls_js_1.localize)('extensions', "Extensions");
                }
            },
            overrideStyles: (0, viewPane_js_1.getLocationBasedViewColors)(viewDescriptorService.getViewLocationById(viewId)).listOverrideStyles,
            openOnSingleClick: true,
            ...options
        });
        this._register(this.list.onContextMenu(e => this.onContextMenu(e), this));
        this._register(this.list);
        this._register(event_js_1.Event.debounce(event_js_1.Event.filter(this.list.onDidOpen, e => e.element !== null), (_, event) => event, 75, true)(options => {
            this.openExtension(options.element, { sideByside: options.sideBySide, ...options.editorOptions });
        }));
    }
    setModel(model) {
        this.list.model = new paging_js_1.DelayedPagedModel(model);
    }
    layout(height, width) {
        this.list.layout(height, width);
    }
    openExtension(extension, options) {
        extension = this.extensionsWorkbenchService.local.filter(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e.identifier, extension.identifier))[0] || extension;
        this.extensionsWorkbenchService.open(extension, options);
    }
    async onContextMenu(e) {
        if (e.element) {
            const disposables = new lifecycle_js_1.DisposableStore();
            const manageExtensionAction = disposables.add(this.instantiationService.createInstance(extensionsActions_js_1.ManageExtensionAction));
            const extension = e.element ? this.extensionsWorkbenchService.local.find(local => (0, extensionManagementUtil_js_1.areSameExtensions)(local.identifier, e.element.identifier) && (!e.element.server || e.element.server === local.server)) || e.element
                : e.element;
            manageExtensionAction.extension = extension;
            let groups = [];
            if (manageExtensionAction.enabled) {
                groups = await manageExtensionAction.getActionGroups();
            }
            else if (extension) {
                groups = await (0, extensionsActions_js_1.getContextMenuActions)(extension, this.contextKeyService, this.instantiationService);
                groups.forEach(group => group.forEach(extensionAction => {
                    if (extensionAction instanceof extensionsActions_js_1.ExtensionAction) {
                        extensionAction.extension = extension;
                    }
                }));
            }
            const actions = [];
            for (const menuActions of groups) {
                for (const menuAction of menuActions) {
                    actions.push(menuAction);
                    if ((0, lifecycle_js_1.isDisposable)(menuAction)) {
                        disposables.add(menuAction);
                    }
                }
                actions.push(new actions_js_1.Separator());
            }
            actions.pop();
            this.contextMenuService.showContextMenu({
                getAnchor: () => e.anchor,
                getActions: () => actions,
                actionRunner: this.contextMenuActionRunner,
                onHide: () => disposables.dispose()
            });
        }
    }
}
exports.ExtensionsList = ExtensionsList;
class ExtensionsGridView extends lifecycle_js_1.Disposable {
    constructor(parent, delegate, instantiationService) {
        super();
        this.instantiationService = instantiationService;
        this.element = dom.append(parent, dom.$('.extensions-grid-view'));
        this.renderer = this.instantiationService.createInstance(extensionsList_js_1.Renderer, { onFocus: event_js_1.Event.None, onBlur: event_js_1.Event.None, filters: {} }, { hoverOptions: { position() { return hoverWidget_js_1.HoverPosition.BELOW; } } });
        this.delegate = delegate;
        this.disposableStore = this._register(new lifecycle_js_1.DisposableStore());
    }
    setExtensions(extensions) {
        this.disposableStore.clear();
        extensions.forEach((e, index) => this.renderExtension(e, index));
    }
    renderExtension(extension, index) {
        const extensionContainer = dom.append(this.element, dom.$('.extension-container'));
        extensionContainer.style.height = `${this.delegate.getHeight()}px`;
        extensionContainer.setAttribute('tabindex', '0');
        const template = this.renderer.renderTemplate(extensionContainer);
        this.disposableStore.add((0, lifecycle_js_1.toDisposable)(() => this.renderer.disposeTemplate(template)));
        const openExtensionAction = this.instantiationService.createInstance(OpenExtensionAction);
        openExtensionAction.extension = extension;
        template.name.setAttribute('tabindex', '0');
        const handleEvent = (e) => {
            if (e instanceof keyboardEvent_js_1.StandardKeyboardEvent && e.keyCode !== keyCodes_js_1.KeyCode.Enter) {
                return;
            }
            openExtensionAction.run(e.ctrlKey || e.metaKey);
            e.stopPropagation();
            e.preventDefault();
        };
        this.disposableStore.add(dom.addDisposableListener(template.name, dom.EventType.CLICK, (e) => handleEvent(new mouseEvent_js_1.StandardMouseEvent(dom.getWindow(template.name), e))));
        this.disposableStore.add(dom.addDisposableListener(template.name, dom.EventType.KEY_DOWN, (e) => handleEvent(new keyboardEvent_js_1.StandardKeyboardEvent(e))));
        this.disposableStore.add(dom.addDisposableListener(extensionContainer, dom.EventType.KEY_DOWN, (e) => handleEvent(new keyboardEvent_js_1.StandardKeyboardEvent(e))));
        this.renderer.renderElement(extension, index, template);
    }
}
exports.ExtensionsGridView = ExtensionsGridView;
class AsyncDataSource {
    hasChildren({ hasChildren }) {
        return hasChildren;
    }
    getChildren(extensionData) {
        return extensionData.getChildren();
    }
}
class VirualDelegate {
    getHeight(element) {
        return 62;
    }
    getTemplateId({ extension }) {
        return extension ? ExtensionRenderer.TEMPLATE_ID : UnknownExtensionRenderer.TEMPLATE_ID;
    }
}
class ExtensionRenderer {
    constructor(instantiationService) {
        this.instantiationService = instantiationService;
    }
    get templateId() {
        return ExtensionRenderer.TEMPLATE_ID;
    }
    renderTemplate(container) {
        container.classList.add('extension');
        const iconWidget = this.instantiationService.createInstance(extensionsWidgets_js_1.ExtensionIconWidget, container);
        const details = dom.append(container, dom.$('.details'));
        const header = dom.append(details, dom.$('.header'));
        const name = dom.append(header, dom.$('span.name'));
        const openExtensionAction = this.instantiationService.createInstance(OpenExtensionAction);
        const extensionDisposables = [dom.addDisposableListener(name, 'click', (e) => {
                openExtensionAction.run(e.ctrlKey || e.metaKey);
                e.stopPropagation();
                e.preventDefault();
            }), iconWidget, openExtensionAction];
        const identifier = dom.append(header, dom.$('span.identifier'));
        const footer = dom.append(details, dom.$('.footer'));
        const author = dom.append(footer, dom.$('.author'));
        return {
            name,
            identifier,
            author,
            extensionDisposables,
            set extensionData(extensionData) {
                iconWidget.extension = extensionData.extension;
                openExtensionAction.extension = extensionData.extension;
            }
        };
    }
    renderElement(node, index, data) {
        const extension = node.element.extension;
        data.name.textContent = extension.displayName;
        data.identifier.textContent = extension.identifier.id;
        data.author.textContent = extension.publisherDisplayName;
        data.extensionData = node.element;
    }
    disposeTemplate(templateData) {
        templateData.extensionDisposables = (0, lifecycle_js_1.dispose)(templateData.extensionDisposables);
    }
}
ExtensionRenderer.TEMPLATE_ID = 'extension-template';
class UnknownExtensionRenderer {
    get templateId() {
        return UnknownExtensionRenderer.TEMPLATE_ID;
    }
    renderTemplate(container) {
        const messageContainer = dom.append(container, dom.$('div.unknown-extension'));
        dom.append(messageContainer, dom.$('span.error-marker')).textContent = (0, nls_js_1.localize)('error', "Error");
        dom.append(messageContainer, dom.$('span.message')).textContent = (0, nls_js_1.localize)('Unknown Extension', "Unknown Extension:");
        const identifier = dom.append(messageContainer, dom.$('span.message'));
        return { identifier };
    }
    renderElement(node, index, data) {
        data.identifier.textContent = node.element.extension.identifier.id;
    }
    disposeTemplate(data) {
    }
}
UnknownExtensionRenderer.TEMPLATE_ID = 'unknown-extension-template';
class OpenExtensionAction extends actions_js_1.Action {
    constructor(extensionsWorkdbenchService) {
        super('extensions.action.openExtension', '');
        this.extensionsWorkdbenchService = extensionsWorkdbenchService;
    }
    set extension(extension) {
        this._extension = extension;
    }
    run(sideByside) {
        if (this._extension) {
            return this.extensionsWorkdbenchService.open(this._extension, { sideByside });
        }
        return Promise.resolve();
    }
}
class ExtensionsTree extends listService_js_1.WorkbenchAsyncDataTree {
    constructor(input, container, overrideStyles, contextKeyService, listService, instantiationService, configurationService, extensionsWorkdbenchService) {
        const delegate = new VirualDelegate();
        const dataSource = new AsyncDataSource();
        const renderers = [instantiationService.createInstance(ExtensionRenderer), instantiationService.createInstance(UnknownExtensionRenderer)];
        const identityProvider = {
            getId({ extension, parent }) {
                return parent ? this.getId(parent) + '/' + extension.identifier.id : extension.identifier.id;
            }
        };
        super('ExtensionsTree', container, delegate, renderers, dataSource, {
            indent: 40,
            identityProvider,
            multipleSelectionSupport: false,
            overrideStyles,
            accessibilityProvider: {
                getAriaLabel(extensionData) {
                    return getAriaLabelForExtension(extensionData.extension);
                },
                getWidgetAriaLabel() {
                    return (0, nls_js_1.localize)('extensions', "Extensions");
                }
            }
        }, instantiationService, contextKeyService, listService, configurationService);
        this.setInput(input);
        this.disposables.add(this.onDidChangeSelection(event => {
            if (dom.isKeyboardEvent(event.browserEvent)) {
                extensionsWorkdbenchService.open(event.elements[0].extension, { sideByside: false });
            }
        }));
    }
}
exports.ExtensionsTree = ExtensionsTree;
class ExtensionData {
    constructor(extension, parent, getChildrenExtensionIds, extensionsWorkbenchService) {
        this.extension = extension;
        this.parent = parent;
        this.getChildrenExtensionIds = getChildrenExtensionIds;
        this.extensionsWorkbenchService = extensionsWorkbenchService;
        this.childrenExtensionIds = this.getChildrenExtensionIds(extension);
    }
    get hasChildren() {
        return (0, arrays_js_1.isNonEmptyArray)(this.childrenExtensionIds);
    }
    async getChildren() {
        if (this.hasChildren) {
            const result = await getExtensions(this.childrenExtensionIds, this.extensionsWorkbenchService);
            return result.map(extension => new ExtensionData(extension, this, this.getChildrenExtensionIds, this.extensionsWorkbenchService));
        }
        return null;
    }
}
exports.ExtensionData = ExtensionData;
async function getExtensions(extensions, extensionsWorkbenchService) {
    const localById = extensionsWorkbenchService.local.reduce((result, e) => { result.set(e.identifier.id.toLowerCase(), e); return result; }, new Map());
    const result = [];
    const toQuery = [];
    for (const extensionId of extensions) {
        const id = extensionId.toLowerCase();
        const local = localById.get(id);
        if (local) {
            result.push(local);
        }
        else {
            toQuery.push(id);
        }
    }
    if (toQuery.length) {
        const galleryResult = await extensionsWorkbenchService.getExtensions(toQuery.map(id => ({ id })), cancellation_js_1.CancellationToken.None);
        result.push(...galleryResult);
    }
    return result;
}
(0, themeService_js_1.registerThemingParticipant)((theme, collector) => {
    const focusBackground = theme.getColor(colorRegistry_js_1.listFocusBackground);
    if (focusBackground) {
        collector.addRule(`.extensions-grid-view .extension-container:focus { background-color: ${focusBackground}; outline: none; }`);
    }
    const focusForeground = theme.getColor(colorRegistry_js_1.listFocusForeground);
    if (focusForeground) {
        collector.addRule(`.extensions-grid-view .extension-container:focus { color: ${focusForeground}; }`);
    }
    const foregroundColor = theme.getColor(colorRegistry_js_1.foreground);
    const editorBackgroundColor = theme.getColor(colorRegistry_js_1.editorBackground);
    if (foregroundColor && editorBackgroundColor) {
        const authorForeground = foregroundColor.transparent(.9).makeOpaque(editorBackgroundColor);
        collector.addRule(`.extensions-grid-view .extension-container:not(.disabled) .author { color: ${authorForeground}; }`);
        const disabledExtensionForeground = foregroundColor.transparent(.5).makeOpaque(editorBackgroundColor);
        collector.addRule(`.extensions-grid-view .extension-container.disabled { color: ${disabledExtensionForeground}; }`);
    }
});
