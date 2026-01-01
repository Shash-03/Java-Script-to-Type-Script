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
exports.TerminalTabbedView = void 0;
const splitview_js_1 = require("../../../../base/browser/ui/splitview/splitview.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const event_js_1 = require("../../../../base/common/event.js");
const terminal_js_1 = require("./terminal.js");
const terminalTabsList_js_1 = require("./terminalTabsList.js");
const dom = __importStar(require("../../../../base/browser/dom.js"));
const actions_js_1 = require("../../../../base/common/actions.js");
const actions_js_2 = require("../../../../platform/actions/common/actions.js");
const terminal_js_2 = require("../../../../platform/terminal/common/terminal.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const nls_js_1 = require("../../../../nls.js");
const terminalContextMenu_js_1 = require("./terminalContextMenu.js");
const terminalStorageKeys_js_1 = require("../common/terminalStorageKeys.js");
const terminalContextKey_js_1 = require("../common/terminalContextKey.js");
const terminalTooltip_js_1 = require("./terminalTooltip.js");
const terminalTabsChatEntry_js_1 = require("./terminalTabsChatEntry.js");
const dnd_js_1 = require("../../../../platform/dnd/browser/dnd.js");
const terminalUri_js_1 = require("./terminalUri.js");
const terminalContribExports_js_1 = require("../terminalContribExports.js");
const $ = dom.$;
class TerminalTabbedView extends lifecycle_js_1.Disposable {
    constructor(parentElement, _terminalService, _terminalChatService, _terminalConfigurationService, _terminalGroupService, _instantiationService, _contextMenuService, _configurationService, menuService, _storageService, contextKeyService, _hoverService) {
        super();
        this._terminalService = _terminalService;
        this._terminalChatService = _terminalChatService;
        this._terminalConfigurationService = _terminalConfigurationService;
        this._terminalGroupService = _terminalGroupService;
        this._instantiationService = _instantiationService;
        this._contextMenuService = _contextMenuService;
        this._configurationService = _configurationService;
        this._storageService = _storageService;
        this._hoverService = _hoverService;
        this._cancelContextMenu = false;
        this._emptyAreaDropTargetCount = 0;
        this._tabContainer = $('.tabs-container');
        const tabListContainer = $('.tabs-list-container');
        this._tabListContainer = tabListContainer;
        this._tabListElement = $('.tabs-list');
        tabListContainer.appendChild(this._tabListElement);
        this._tabContainer.appendChild(tabListContainer);
        this._instanceMenu = this._register(menuService.createMenu(actions_js_2.MenuId.TerminalInstanceContext, contextKeyService));
        this._tabsListMenu = this._register(menuService.createMenu(actions_js_2.MenuId.TerminalTabContext, contextKeyService));
        this._tabsListEmptyMenu = this._register(menuService.createMenu(actions_js_2.MenuId.TerminalTabEmptyAreaContext, contextKeyService));
        this._tabList = this._register(this._instantiationService.createInstance(terminalTabsList_js_1.TerminalTabList, this._tabListElement));
        this._tabListDomElement = this._tabList.getHTMLElement();
        this._chatEntry = this._register(this._instantiationService.createInstance(terminalTabsChatEntry_js_1.TerminalTabsChatEntry, tabListContainer, this._tabContainer));
        const terminalOuterContainer = $('.terminal-outer-container');
        this._terminalContainer = $('.terminal-groups-container');
        terminalOuterContainer.appendChild(this._terminalContainer);
        this._terminalService.setContainers(parentElement, this._terminalContainer);
        this._terminalIsTabsNarrowContextKey = terminalContextKey_js_1.TerminalContextKeys.tabsNarrow.bindTo(contextKeyService);
        this._terminalTabsFocusContextKey = terminalContextKey_js_1.TerminalContextKeys.tabsFocus.bindTo(contextKeyService);
        this._terminalTabsMouseContextKey = terminalContextKey_js_1.TerminalContextKeys.tabsMouse.bindTo(contextKeyService);
        this._tabTreeIndex = this._terminalConfigurationService.config.tabs.location === 'left' ? 0 : 1;
        this._terminalContainerIndex = this._terminalConfigurationService.config.tabs.location === 'left' ? 1 : 0;
        this._register(_configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(terminal_js_2.TerminalSettingId.TabsEnabled) ||
                e.affectsConfiguration(terminal_js_2.TerminalSettingId.TabsHideCondition)) {
                this._refreshShowTabs();
            }
            else if (e.affectsConfiguration(terminal_js_2.TerminalSettingId.TabsLocation)) {
                this._tabTreeIndex = this._terminalConfigurationService.config.tabs.location === 'left' ? 0 : 1;
                this._terminalContainerIndex = this._terminalConfigurationService.config.tabs.location === 'left' ? 1 : 0;
                if (this._shouldShowTabs()) {
                    this._splitView.swapViews(0, 1);
                    this._removeSashListener();
                    this._addSashListener();
                    this._splitView.resizeView(this._tabTreeIndex, this._getLastListWidth());
                }
            }
        }));
        this._register(event_js_1.Event.any(this._terminalGroupService.onDidChangeInstances, this._terminalGroupService.onDidChangeGroups)(() => {
            this._refreshShowTabs();
            this._updateChatTerminalsEntry();
        }));
        this._register(event_js_1.Event.any(this._terminalChatService.onDidRegisterTerminalInstanceWithToolSession, this._terminalService.onDidChangeInstances)(() => {
            this._refreshShowTabs();
            this._updateChatTerminalsEntry();
        }));
        this._register(contextKeyService.onDidChangeContext(e => {
            if (e.affectsSome(new Set([terminalContribExports_js_1.TerminalContribContextKeyStrings.ChatHasHiddenTerminals]))) {
                this._refreshShowTabs();
                this._updateChatTerminalsEntry();
            }
        }));
        this._attachEventListeners(parentElement, this._terminalContainer);
        this._register(this._terminalGroupService.onDidChangePanelOrientation((orientation) => {
            this._panelOrientation = orientation;
            if (this._panelOrientation === splitview_js_1.Orientation.VERTICAL) {
                this._terminalContainer.classList.add("terminal-side-view" /* CssClass.ViewIsVertical */);
            }
            else {
                this._terminalContainer.classList.remove("terminal-side-view" /* CssClass.ViewIsVertical */);
            }
        }));
        this._splitView = new splitview_js_1.SplitView(parentElement, { orientation: splitview_js_1.Orientation.HORIZONTAL, proportionalLayout: false });
        this._setupSplitView(terminalOuterContainer);
        this._updateChatTerminalsEntry();
    }
    _shouldShowTabs() {
        const enabled = this._terminalConfigurationService.config.tabs.enabled;
        const hide = this._terminalConfigurationService.config.tabs.hideCondition;
        const hiddenChatTerminals = this._terminalChatService.getToolSessionTerminalInstances(true);
        if (!enabled) {
            return false;
        }
        if (hiddenChatTerminals.length > 0) {
            return true;
        }
        switch (hide) {
            case 'never':
                return true;
            case 'singleTerminal':
                if (this._terminalGroupService.instances.length > 1) {
                    return true;
                }
                break;
            case 'singleGroup':
                if (this._terminalGroupService.groups.length > 1) {
                    return true;
                }
                break;
        }
        return false;
    }
    _refreshShowTabs() {
        if (this._shouldShowTabs()) {
            if (this._splitView.length === 1) {
                this._addTabTree();
                this._addSashListener();
                this._splitView.resizeView(this._tabTreeIndex, this._getLastListWidth());
                this.rerenderTabs();
            }
        }
        else {
            if (this._splitView.length === 2 && !this._terminalTabsMouseContextKey.get()) {
                this._splitView.removeView(this._tabTreeIndex);
                this._plusButton?.remove();
                this._removeSashListener();
            }
        }
    }
    _updateChatTerminalsEntry() {
        this._chatEntry?.update();
    }
    _getLastListWidth() {
        const widthKey = this._panelOrientation === splitview_js_1.Orientation.VERTICAL ? terminalStorageKeys_js_1.TerminalStorageKeys.TabsListWidthVertical : terminalStorageKeys_js_1.TerminalStorageKeys.TabsListWidthHorizontal;
        const storedValue = this._storageService.get(widthKey, storage_js_1.StorageScope.PROFILE);
        if (!storedValue || !parseInt(storedValue)) {
            // we want to use the min width by default for the vertical orientation bc
            // there is such a limited width for the terminal panel to begin w there.
            return this._panelOrientation === splitview_js_1.Orientation.VERTICAL ? terminalTabsList_js_1.TerminalTabsListSizes.NarrowViewWidth : terminalTabsList_js_1.TerminalTabsListSizes.DefaultWidth;
        }
        return parseInt(storedValue);
    }
    _handleOnDidSashReset() {
        // Calculate ideal size of list to display all text based on its contents
        let idealWidth = terminalTabsList_js_1.TerminalTabsListSizes.WideViewMinimumWidth;
        const offscreenCanvas = document.createElement('canvas');
        offscreenCanvas.width = 1;
        offscreenCanvas.height = 1;
        const ctx = offscreenCanvas.getContext('2d');
        if (ctx) {
            const style = dom.getWindow(this._tabListElement).getComputedStyle(this._tabListElement);
            ctx.font = `${style.fontStyle} ${style.fontSize} ${style.fontFamily}`;
            const maxInstanceWidth = this._terminalGroupService.instances.reduce((p, c) => {
                return Math.max(p, ctx.measureText(c.title + (c.description || '')).width + this._getAdditionalWidth(c));
            }, 0);
            idealWidth = Math.ceil(Math.max(maxInstanceWidth, terminalTabsList_js_1.TerminalTabsListSizes.WideViewMinimumWidth));
        }
        // If the size is already ideal, toggle to collapsed
        const currentWidth = Math.ceil(this._splitView.getViewSize(this._tabTreeIndex));
        if (currentWidth === idealWidth) {
            idealWidth = terminalTabsList_js_1.TerminalTabsListSizes.NarrowViewWidth;
        }
        this._splitView.resizeView(this._tabTreeIndex, idealWidth);
        this._updateListWidth(idealWidth);
    }
    _getAdditionalWidth(instance) {
        // Size to include padding, icon, status icon (if any), split annotation (if any), + a little more
        const additionalWidth = 40;
        const statusIconWidth = instance.statusList.statuses.length > 0 ? 30 /* WidthConstants.StatusIcon */ : 0;
        const splitAnnotationWidth = (this._terminalGroupService.getGroupForInstance(instance)?.terminalInstances.length || 0) > 1 ? 30 /* WidthConstants.SplitAnnotation */ : 0;
        return additionalWidth + splitAnnotationWidth + statusIconWidth;
    }
    _handleOnDidSashChange() {
        const listWidth = this._splitView.getViewSize(this._tabTreeIndex);
        if (!this._width || listWidth <= 0) {
            return;
        }
        this._updateListWidth(listWidth);
    }
    _updateListWidth(width) {
        if (width < terminalTabsList_js_1.TerminalTabsListSizes.MidpointViewWidth && width >= terminalTabsList_js_1.TerminalTabsListSizes.NarrowViewWidth) {
            width = terminalTabsList_js_1.TerminalTabsListSizes.NarrowViewWidth;
            this._splitView.resizeView(this._tabTreeIndex, width);
        }
        else if (width >= terminalTabsList_js_1.TerminalTabsListSizes.MidpointViewWidth && width < terminalTabsList_js_1.TerminalTabsListSizes.WideViewMinimumWidth) {
            width = terminalTabsList_js_1.TerminalTabsListSizes.WideViewMinimumWidth;
            this._splitView.resizeView(this._tabTreeIndex, width);
        }
        this.rerenderTabs();
        const widthKey = this._panelOrientation === splitview_js_1.Orientation.VERTICAL ? terminalStorageKeys_js_1.TerminalStorageKeys.TabsListWidthVertical : terminalStorageKeys_js_1.TerminalStorageKeys.TabsListWidthHorizontal;
        this._storageService.store(widthKey, width, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.USER);
    }
    _setupSplitView(terminalOuterContainer) {
        this._register(this._splitView.onDidSashReset(() => this._handleOnDidSashReset()));
        this._register(this._splitView.onDidSashChange(() => this._handleOnDidSashChange()));
        if (this._shouldShowTabs()) {
            this._addTabTree();
        }
        this._splitView.addView({
            element: terminalOuterContainer,
            layout: width => this._terminalGroupService.groups.forEach(tab => tab.layout(width, this._height || 0)),
            minimumSize: 120,
            maximumSize: Number.POSITIVE_INFINITY,
            onDidChange: () => lifecycle_js_1.Disposable.None,
            priority: splitview_js_1.LayoutPriority.High
        }, splitview_js_1.Sizing.Distribute, this._terminalContainerIndex);
        if (this._shouldShowTabs()) {
            this._addSashListener();
        }
    }
    _addTabTree() {
        this._splitView.addView({
            element: this._tabContainer,
            layout: width => this._tabList.layout(this._height || 0, width),
            minimumSize: terminalTabsList_js_1.TerminalTabsListSizes.NarrowViewWidth,
            maximumSize: terminalTabsList_js_1.TerminalTabsListSizes.MaximumWidth,
            onDidChange: () => lifecycle_js_1.Disposable.None,
            priority: splitview_js_1.LayoutPriority.Low
        }, splitview_js_1.Sizing.Distribute, this._tabTreeIndex);
        this.rerenderTabs();
    }
    rerenderTabs() {
        this._updateHasText();
        this._tabList.refresh();
    }
    _addSashListener() {
        let interval;
        this._sashDisposables = [
            this._splitView.sashes[0].onDidStart(e => {
                interval = dom.disposableWindowInterval(dom.getWindow(this._splitView.el), () => {
                    this.rerenderTabs();
                }, 100);
            }),
            this._splitView.sashes[0].onDidEnd(e => {
                interval.dispose();
            })
        ];
    }
    _removeSashListener() {
        if (this._sashDisposables) {
            (0, lifecycle_js_1.dispose)(this._sashDisposables);
            this._sashDisposables = undefined;
        }
    }
    _updateHasText() {
        const hasText = this._tabListElement.clientWidth > terminalTabsList_js_1.TerminalTabsListSizes.MidpointViewWidth;
        this._tabContainer.classList.toggle('has-text', hasText);
        this._terminalIsTabsNarrowContextKey.set(!hasText);
        this._updateChatTerminalsEntry();
    }
    layout(width, height) {
        const chatItemHeight = this._chatEntry?.element.style.display === 'none' ? 0 : this._chatEntry?.element.clientHeight;
        this._height = height - (chatItemHeight ?? 0);
        this._width = width;
        this._splitView.layout(width);
        if (this._shouldShowTabs()) {
            this._splitView.resizeView(this._tabTreeIndex, this._getLastListWidth());
        }
        this._updateHasText();
    }
    _attachEventListeners(parentDomElement, terminalContainer) {
        this._register(dom.addDisposableListener(this._tabContainer, 'mouseleave', async (event) => {
            this._terminalTabsMouseContextKey.set(false);
            this._refreshShowTabs();
            event.stopPropagation();
        }));
        this._register(dom.addDisposableListener(this._tabContainer, 'mouseenter', async (event) => {
            this._terminalTabsMouseContextKey.set(true);
            event.stopPropagation();
        }));
        this._register(dom.addDisposableListener(this._tabContainer, 'dragenter', (event) => {
            if (!this._shouldHandleEmptyAreaDrop(event)) {
                this._resetEmptyAreaDropState();
                return;
            }
            this._emptyAreaDropTargetCount++;
            this._setEmptyAreaDropState(true);
        }));
        this._register(dom.addDisposableListener(this._tabContainer, 'dragover', (event) => {
            if (!this._shouldHandleEmptyAreaDrop(event)) {
                this._resetEmptyAreaDropState();
                return;
            }
            event.preventDefault();
            this._setEmptyAreaDropState(true);
            if (event.dataTransfer) {
                event.dataTransfer.dropEffect = 'move';
            }
        }));
        this._register(dom.addDisposableListener(this._tabContainer, 'dragleave', (event) => {
            if (!this._shouldHandleEmptyAreaDrop(event)) {
                if (!this._tabContainer.contains(event.relatedTarget)) {
                    this._resetEmptyAreaDropState();
                }
                return;
            }
            if (this._tabContainer.contains(event.relatedTarget)) {
                return;
            }
            this._emptyAreaDropTargetCount = Math.max(0, this._emptyAreaDropTargetCount - 1);
            if (this._emptyAreaDropTargetCount === 0) {
                this._resetEmptyAreaDropState();
            }
        }));
        this._register(dom.addDisposableListener(this._tabContainer, 'drop', (event) => {
            if (!this._shouldHandleEmptyAreaDrop(event)) {
                return;
            }
            void this._handleContainerDrop(event);
        }));
        this._register(dom.addDisposableListener(terminalContainer, 'mousedown', async (event) => {
            const terminal = this._terminalGroupService.activeInstance;
            if (this._terminalGroupService.instances.length > 0 && terminal) {
                const result = await terminal.handleMouseEvent(event, this._instanceMenu);
                if (typeof result === 'object' && result.cancelContextMenu) {
                    this._cancelContextMenu = true;
                }
            }
        }));
        this._register(dom.addDisposableListener(terminalContainer, 'contextmenu', (event) => {
            const rightClickBehavior = this._terminalConfigurationService.config.rightClickBehavior;
            if (rightClickBehavior === 'nothing' && !event.shiftKey) {
                this._cancelContextMenu = true;
            }
            terminalContainer.focus();
            if (!this._cancelContextMenu) {
                (0, terminalContextMenu_js_1.openContextMenu)(dom.getWindow(terminalContainer), event, this._terminalGroupService.activeInstance, this._instanceMenu, this._contextMenuService);
            }
            event.preventDefault();
            event.stopImmediatePropagation();
            this._cancelContextMenu = false;
        }));
        this._register(dom.addDisposableListener(this._tabContainer, 'contextmenu', (event) => {
            const rightClickBehavior = this._terminalConfigurationService.config.rightClickBehavior;
            if (rightClickBehavior === 'nothing' && !event.shiftKey) {
                this._cancelContextMenu = true;
            }
            if (!this._cancelContextMenu) {
                const emptyList = this._tabList.getFocus().length === 0;
                if (!emptyList) {
                    this._terminalGroupService.lastAccessedMenu = 'tab-list';
                }
                // Put the focused item first as it's used as the first positional argument
                const selectedInstances = this._tabList.getSelectedElements();
                const focusedInstance = this._tabList.getFocusedElements()?.[0];
                if (focusedInstance) {
                    selectedInstances.splice(selectedInstances.findIndex(e => e.instanceId === focusedInstance.instanceId), 1);
                    selectedInstances.unshift(focusedInstance);
                }
                (0, terminalContextMenu_js_1.openContextMenu)(dom.getWindow(this._tabContainer), event, selectedInstances, emptyList ? this._tabsListEmptyMenu : this._tabsListMenu, this._contextMenuService, emptyList ? this._getTabActions() : undefined);
            }
            event.preventDefault();
            event.stopImmediatePropagation();
            this._cancelContextMenu = false;
        }));
        this._register(dom.addDisposableListener(terminalContainer.ownerDocument, 'keydown', (event) => {
            terminalContainer.classList.toggle('alt-active', !!event.altKey);
        }));
        this._register(dom.addDisposableListener(terminalContainer.ownerDocument, 'keyup', (event) => {
            terminalContainer.classList.toggle('alt-active', !!event.altKey);
        }));
        this._register(dom.addDisposableListener(parentDomElement, 'keyup', (event) => {
            if (event.keyCode === 27) {
                // Keep terminal open on escape
                event.stopPropagation();
            }
        }));
        this._register(dom.addDisposableListener(this._tabContainer, dom.EventType.FOCUS_IN, () => {
            this._terminalTabsFocusContextKey.set(true);
        }));
        this._register(dom.addDisposableListener(this._tabContainer, dom.EventType.FOCUS_OUT, () => {
            this._terminalTabsFocusContextKey.set(false);
        }));
    }
    _shouldHandleEmptyAreaDrop(event) {
        const targetNode = event.target;
        if (targetNode && (this._tabListDomElement.contains(targetNode) || this._tabListElement.contains(targetNode))) {
            return false;
        }
        return !!event.dataTransfer && (0, dnd_js_1.containsDragType)(event, terminal_js_1.TerminalDataTransfers.Terminals);
    }
    _setEmptyAreaDropState(active) {
        this._tabListContainer.classList.toggle('drop-target', active);
        this._tabContainer.classList.toggle('drop-target', active);
        this._chatEntry?.element.classList.toggle('drop-target', active);
    }
    _resetEmptyAreaDropState() {
        this._emptyAreaDropTargetCount = 0;
        this._setEmptyAreaDropState(false);
    }
    async _handleContainerDrop(event) {
        event.preventDefault();
        event.stopPropagation();
        this._resetEmptyAreaDropState();
        const primaryBackend = this._terminalService.getPrimaryBackend();
        const resources = (0, terminalUri_js_1.getTerminalResourcesFromDragEvent)(event);
        let sourceInstances;
        const promises = [];
        if (resources) {
            for (const uri of resources) {
                const instance = this._terminalService.getInstanceFromResource(uri);
                if (instance) {
                    if (sourceInstances) {
                        sourceInstances.push(instance);
                    }
                    else {
                        sourceInstances = [instance];
                    }
                    this._terminalService.moveToTerminalView(instance);
                }
                else if (primaryBackend) {
                    const terminalIdentifier = (0, terminalUri_js_1.parseTerminalUri)(uri);
                    if (terminalIdentifier.instanceId) {
                        promises.push(primaryBackend.requestDetachInstance(terminalIdentifier.workspaceId, terminalIdentifier.instanceId));
                    }
                }
            }
        }
        if (promises.length) {
            const processes = (await Promise.all(promises)).filter((process) => !!process);
            let lastInstance;
            for (const attachPersistentProcess of processes) {
                lastInstance = await this._terminalService.createTerminal({ config: { attachPersistentProcess } });
            }
            if (lastInstance) {
                this._terminalService.setActiveInstance(lastInstance);
            }
            return;
        }
        if (!sourceInstances || !sourceInstances.length) {
            sourceInstances = this._tabList.getSelectedElements();
            if (!sourceInstances.length) {
                return;
            }
        }
        this._terminalGroupService.moveGroupToEnd(sourceInstances);
        this._terminalService.setActiveInstance(sourceInstances[0]);
        const indexes = sourceInstances
            .map(instance => this._terminalGroupService.instances.indexOf(instance))
            .filter(index => index >= 0);
        if (indexes.length) {
            this._tabList.setSelection(indexes);
            this._tabList.setFocus([indexes[0]]);
        }
    }
    _getTabActions() {
        return [
            new actions_js_1.Separator(),
            this._configurationService.inspect(terminal_js_2.TerminalSettingId.TabsLocation).userValue === 'left' ?
                new actions_js_1.Action('moveRight', (0, nls_js_1.localize)('moveTabsRight', "Move Tabs Right"), undefined, undefined, async () => {
                    this._configurationService.updateValue(terminal_js_2.TerminalSettingId.TabsLocation, 'right');
                }) :
                new actions_js_1.Action('moveLeft', (0, nls_js_1.localize)('moveTabsLeft', "Move Tabs Left"), undefined, undefined, async () => {
                    this._configurationService.updateValue(terminal_js_2.TerminalSettingId.TabsLocation, 'left');
                }),
            new actions_js_1.Action('hideTabs', (0, nls_js_1.localize)('hideTabs', "Hide Tabs"), undefined, undefined, async () => {
                this._configurationService.updateValue(terminal_js_2.TerminalSettingId.TabsEnabled, false);
            })
        ];
    }
    setEditable(isEditing) {
        if (!isEditing) {
            this._tabList.domFocus();
        }
        this._tabList.refresh(false);
    }
    focusTabs() {
        if (!this._shouldShowTabs()) {
            return;
        }
        this._terminalTabsFocusContextKey.set(true);
        const selected = this._tabList.getSelection();
        this._tabList.domFocus();
        if (selected) {
            this._tabList.setFocus(selected);
        }
    }
    focus() {
        if (this._terminalService.connectionState === terminal_js_1.TerminalConnectionState.Connected) {
            this._focus();
            return;
        }
        // If the terminal is waiting to reconnect to remote terminals, then there is no TerminalInstance yet that can
        // be focused. So wait for connection to finish, then focus.
        const previousActiveElement = this._tabListElement.ownerDocument.activeElement;
        if (previousActiveElement) {
            // TODO: Improve lifecycle management this event should be disposed after first fire
            this._register(this._terminalService.onDidChangeConnectionState(() => {
                // Only focus the terminal if the activeElement has not changed since focus() was called
                // TODO: Hack
                if (dom.isActiveElement(previousActiveElement)) {
                    this._focus();
                }
            }));
        }
    }
    focusHover() {
        if (this._shouldShowTabs()) {
            this._tabList.focusHover();
            return;
        }
        const instance = this._terminalGroupService.activeInstance;
        if (!instance) {
            return;
        }
        this._hoverService.showInstantHover({
            ...(0, terminalTooltip_js_1.getInstanceHoverInfo)(instance, this._storageService),
            target: this._terminalContainer,
            trapFocus: true
        }, true);
    }
    _focus() {
        this._terminalGroupService.activeInstance?.focusWhenReady();
    }
}
exports.TerminalTabbedView = TerminalTabbedView;
