"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuxiliaryBrowserTitlebarPart = exports.MainBrowserTitlebarPart = exports.BrowserTitlebarPart = exports.BrowserTitleService = void 0;
require("./media/titlebarpart.css");
const nls_js_1 = require("../../../../nls.js");
const part_js_1 = require("../../part.js");
const browser_js_1 = require("../../../../base/browser/browser.js");
const window_js_1 = require("../../../../platform/window/common/window.js");
const mouseEvent_js_1 = require("../../../../base/browser/mouseEvent.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const theme_js_1 = require("../../../common/theme.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const color_js_1 = require("../../../../base/common/color.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const menubarControl_js_1 = require("./menubarControl.js");
const event_js_1 = require("../../../../base/common/event.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const layoutService_js_1 = require("../../../services/layout/browser/layoutService.js");
const menuEntryActionViewItem_js_1 = require("../../../../platform/actions/browser/menuEntryActionViewItem.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const windowTitle_js_1 = require("./windowTitle.js");
const commandCenterControl_js_1 = require("./commandCenterControl.js");
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
const toolbar_js_1 = require("../../../../platform/actions/browser/toolbar.js");
const activity_js_1 = require("../../../common/activity.js");
const globalCompositeBar_js_1 = require("../globalCompositeBar.js");
const hoverWidget_js_1 = require("../../../../base/browser/ui/hover/hoverWidget.js");
const actions_js_2 = require("../../../../base/common/actions.js");
const actionbar_js_1 = require("../../../../base/browser/ui/actionbar/actionbar.js");
const editorCommands_js_1 = require("../editor/editorCommands.js");
const contextview_js_1 = require("../../../../base/browser/ui/contextview/contextview.js");
const editorPane_js_1 = require("../editor/editorPane.js");
const editorTabsControl_js_1 = require("../editor/editorTabsControl.js");
const window_js_2 = require("../../../../base/browser/window.js");
const titlebarActions_js_1 = require("./titlebarActions.js");
const hoverDelegateFactory_js_1 = require("../../../../base/browser/ui/hover/hoverDelegateFactory.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const date_js_1 = require("../../../../base/common/date.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
class BrowserTitleService extends part_js_1.MultiWindowParts {
    constructor(instantiationService, storageService, themeService) {
        super('workbench.titleService', themeService, storageService);
        this.instantiationService = instantiationService;
        this.properties = undefined;
        this.variables = new Map();
        this.mainPart = this._register(this.createMainTitlebarPart());
        this.onMenubarVisibilityChange = this.mainPart.onMenubarVisibilityChange;
        this._register(this.registerPart(this.mainPart));
        this.registerActions();
        this.registerAPICommands();
    }
    createMainTitlebarPart() {
        return this.instantiationService.createInstance(MainBrowserTitlebarPart);
    }
    registerActions() {
        // Focus action
        const that = this;
        this._register((0, actions_js_1.registerAction2)(class FocusTitleBar extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: `workbench.action.focusTitleBar`,
                    title: (0, nls_js_1.localize2)('focusTitleBar', 'Focus Title Bar'),
                    category: actionCommonCategories_js_1.Categories.View,
                    f1: true,
                    precondition: contextkeys_js_1.TitleBarVisibleContext
                });
            }
            run() {
                that.getPartByDocument((0, dom_js_1.getActiveDocument)())?.focus();
            }
        }));
    }
    registerAPICommands() {
        this._register(commands_js_1.CommandsRegistry.registerCommand({
            id: 'registerWindowTitleVariable',
            handler: (accessor, name, contextKey) => {
                this.registerVariables([{ name, contextKey }]);
            },
            metadata: {
                description: 'Registers a new title variable',
                args: [
                    { name: 'name', schema: { type: 'string' }, description: 'The name of the variable to register' },
                    { name: 'contextKey', schema: { type: 'string' }, description: 'The context key to use for the value of the variable' }
                ]
            }
        }));
    }
    //#region Auxiliary Titlebar Parts
    createAuxiliaryTitlebarPart(container, editorGroupsContainer, instantiationService) {
        const titlebarPartContainer = (0, dom_js_1.$)('.part.titlebar', { role: 'none' });
        titlebarPartContainer.style.position = 'relative';
        container.insertBefore(titlebarPartContainer, container.firstChild); // ensure we are first element
        const disposables = new lifecycle_js_1.DisposableStore();
        const titlebarPart = this.doCreateAuxiliaryTitlebarPart(titlebarPartContainer, editorGroupsContainer, instantiationService);
        disposables.add(this.registerPart(titlebarPart));
        disposables.add(event_js_1.Event.runAndSubscribe(titlebarPart.onDidChange, () => titlebarPartContainer.style.height = `${titlebarPart.height}px`));
        titlebarPart.create(titlebarPartContainer);
        if (this.properties) {
            titlebarPart.updateProperties(this.properties);
        }
        if (this.variables.size) {
            titlebarPart.registerVariables(Array.from(this.variables.values()));
        }
        event_js_1.Event.once(titlebarPart.onWillDispose)(() => disposables.dispose());
        return titlebarPart;
    }
    doCreateAuxiliaryTitlebarPart(container, editorGroupsContainer, instantiationService) {
        return instantiationService.createInstance(AuxiliaryBrowserTitlebarPart, container, editorGroupsContainer, this.mainPart);
    }
    updateProperties(properties) {
        this.properties = properties;
        for (const part of this.parts) {
            part.updateProperties(properties);
        }
    }
    registerVariables(variables) {
        const newVariables = [];
        for (const variable of variables) {
            if (!this.variables.has(variable.name)) {
                this.variables.set(variable.name, variable);
                newVariables.push(variable);
            }
        }
        for (const part of this.parts) {
            part.registerVariables(newVariables);
        }
    }
}
exports.BrowserTitleService = BrowserTitleService;
class BrowserTitlebarPart extends part_js_1.Part {
    get minimumHeight() {
        const wcoEnabled = platform_js_1.isWeb && (0, browser_js_1.isWCOEnabled)();
        let value = this.isCommandCenterVisible || wcoEnabled ? window_js_1.DEFAULT_CUSTOM_TITLEBAR_HEIGHT : 30;
        if (wcoEnabled) {
            value = Math.max(value, (0, browser_js_1.getWCOTitlebarAreaRect)((0, dom_js_1.getWindow)(this.element))?.height ?? 0);
        }
        return value / (this.preventZoom ? (0, browser_js_1.getZoomFactor)((0, dom_js_1.getWindow)(this.element)) : 1);
    }
    get maximumHeight() { return this.minimumHeight; }
    constructor(id, targetWindow, editorGroupsContainer, contextMenuService, configurationService, environmentService, instantiationService, themeService, storageService, layoutService, contextKeyService, hostService, editorService, menuService, keybindingService) {
        super(id, { hasTitle: false }, themeService, storageService, layoutService);
        this.editorGroupsContainer = editorGroupsContainer;
        this.contextMenuService = contextMenuService;
        this.configurationService = configurationService;
        this.environmentService = environmentService;
        this.instantiationService = instantiationService;
        this.storageService = storageService;
        this.contextKeyService = contextKeyService;
        this.hostService = hostService;
        this.editorService = editorService;
        this.menuService = menuService;
        this.keybindingService = keybindingService;
        //#region IView
        this.minimumWidth = 0;
        this.maximumWidth = Number.POSITIVE_INFINITY;
        //#endregion
        //#region Events
        this._onMenubarVisibilityChange = this._register(new event_js_1.Emitter());
        this.onMenubarVisibilityChange = this._onMenubarVisibilityChange.event;
        this._onWillDispose = this._register(new event_js_1.Emitter());
        this.onWillDispose = this._onWillDispose.event;
        this.customMenubar = this._register(new lifecycle_js_1.MutableDisposable());
        this.actionToolBarDisposable = this._register(new lifecycle_js_1.DisposableStore());
        this.editorActionsChangeDisposable = this._register(new lifecycle_js_1.DisposableStore());
        this.globalToolbarMenuDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.editorToolbarMenuDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.layoutToolbarMenuDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.activityToolbarDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.titleDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.isInactive = false;
        this.isCompact = false;
        this.isAuxiliary = targetWindow.vscodeWindowId !== window_js_2.mainWindow.vscodeWindowId;
        this.isCompactContextKey = contextkeys_js_1.IsCompactTitleBarContext.bindTo(this.contextKeyService);
        this.titleBarStyle = (0, window_js_1.getTitleBarStyle)(this.configurationService);
        this.windowTitle = this._register(instantiationService.createInstance(windowTitle_js_1.WindowTitle, targetWindow));
        this.hoverDelegate = this._register((0, hoverDelegateFactory_js_1.createInstantHoverDelegate)());
        this.registerListeners((0, dom_js_1.getWindowId)(targetWindow));
    }
    registerListeners(targetWindowId) {
        this._register(this.hostService.onDidChangeFocus(focused => focused ? this.onFocus() : this.onBlur()));
        this._register(this.hostService.onDidChangeActiveWindow(windowId => windowId === targetWindowId ? this.onFocus() : this.onBlur()));
        this._register(this.configurationService.onDidChangeConfiguration(e => this.onConfigurationChanged(e)));
        this._register(this.editorGroupsContainer.onDidChangeEditorPartOptions(e => this.onEditorPartConfigurationChange(e)));
    }
    onBlur() {
        this.isInactive = true;
        this.updateStyles();
    }
    onFocus() {
        this.isInactive = false;
        this.updateStyles();
    }
    onEditorPartConfigurationChange({ oldPartOptions, newPartOptions }) {
        if (oldPartOptions.editorActionsLocation !== newPartOptions.editorActionsLocation ||
            oldPartOptions.showTabs !== newPartOptions.showTabs) {
            if ((0, window_js_1.hasCustomTitlebar)(this.configurationService, this.titleBarStyle) && this.actionToolBar) {
                this.createActionToolBar();
                this.createActionToolBarMenus({ editorActions: true });
                this._onDidChange.fire(undefined);
            }
        }
    }
    onConfigurationChanged(event) {
        // Custom menu bar (disabled if auxiliary)
        if (!this.isAuxiliary && !(0, window_js_1.hasNativeMenu)(this.configurationService, this.titleBarStyle) && (!platform_js_1.isMacintosh || platform_js_1.isWeb)) {
            if (event.affectsConfiguration(window_js_1.MenuSettings.MenuBarVisibility)) {
                if (this.currentMenubarVisibility === 'compact') {
                    this.uninstallMenubar();
                }
                else {
                    this.installMenubar();
                }
            }
        }
        // Actions
        if ((0, window_js_1.hasCustomTitlebar)(this.configurationService, this.titleBarStyle) && this.actionToolBar) {
            const affectsLayoutControl = event.affectsConfiguration(layoutService_js_1.LayoutSettings.LAYOUT_ACTIONS);
            const affectsActivityControl = event.affectsConfiguration(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION);
            if (affectsLayoutControl || affectsActivityControl) {
                this.createActionToolBarMenus({ layoutActions: affectsLayoutControl, activityActions: affectsActivityControl });
                this._onDidChange.fire(undefined);
            }
        }
        // Command Center
        if (event.affectsConfiguration(layoutService_js_1.LayoutSettings.COMMAND_CENTER)) {
            this.recreateTitle();
        }
    }
    recreateTitle() {
        this.createTitle();
        this._onDidChange.fire(undefined);
    }
    updateOptions(options) {
        const oldIsCompact = this.isCompact;
        this.isCompact = options.compact;
        this.isCompactContextKey.set(this.isCompact);
        if (oldIsCompact !== this.isCompact) {
            this.recreateTitle();
            this.createActionToolBarMenus(true);
        }
    }
    installMenubar() {
        if (this.menubar) {
            return; // If the menubar is already installed, skip
        }
        this.customMenubar.value = this.instantiationService.createInstance(menubarControl_js_1.CustomMenubarControl);
        this.menubar = (0, dom_js_1.append)(this.leftContent, (0, dom_js_1.$)('div.menubar'));
        this.menubar.setAttribute('role', 'menubar');
        this._register(this.customMenubar.value.onVisibilityChange(e => this.onMenubarVisibilityChanged(e)));
        this.customMenubar.value.create(this.menubar);
    }
    uninstallMenubar() {
        this.customMenubar.value = undefined;
        this.menubar?.remove();
        this.menubar = undefined;
        this.onMenubarVisibilityChanged(false);
    }
    onMenubarVisibilityChanged(visible) {
        if (platform_js_1.isWeb || platform_js_1.isWindows || platform_js_1.isLinux) {
            if (this.lastLayoutDimensions) {
                this.layout(this.lastLayoutDimensions.width, this.lastLayoutDimensions.height);
            }
            this._onMenubarVisibilityChange.fire(visible);
        }
    }
    updateProperties(properties) {
        this.windowTitle.updateProperties(properties);
    }
    registerVariables(variables) {
        this.windowTitle.registerVariables(variables);
    }
    createContentArea(parent) {
        this.element = parent;
        this.rootContainer = (0, dom_js_1.append)(parent, (0, dom_js_1.$)('.titlebar-container'));
        this.leftContent = (0, dom_js_1.append)(this.rootContainer, (0, dom_js_1.$)('.titlebar-left'));
        this.centerContent = (0, dom_js_1.append)(this.rootContainer, (0, dom_js_1.$)('.titlebar-center'));
        this.rightContent = (0, dom_js_1.append)(this.rootContainer, (0, dom_js_1.$)('.titlebar-right'));
        // App Icon (Windows, Linux)
        if ((platform_js_1.isWindows || platform_js_1.isLinux) && !(0, window_js_1.hasNativeTitlebar)(this.configurationService, this.titleBarStyle)) {
            this.appIcon = (0, dom_js_1.prepend)(this.leftContent, (0, dom_js_1.$)('a.window-appicon'));
        }
        // Draggable region that we can manipulate for #52522
        this.dragRegion = (0, dom_js_1.prepend)(this.rootContainer, (0, dom_js_1.$)('div.titlebar-drag-region'));
        // Menubar: install a custom menu bar depending on configuration
        if (!this.isAuxiliary &&
            !(0, window_js_1.hasNativeMenu)(this.configurationService, this.titleBarStyle) &&
            (!platform_js_1.isMacintosh || platform_js_1.isWeb) &&
            this.currentMenubarVisibility !== 'compact') {
            this.installMenubar();
        }
        // Title
        this.title = (0, dom_js_1.append)(this.centerContent, (0, dom_js_1.$)('div.window-title'));
        this.createTitle();
        // Create Toolbar Actions
        if ((0, window_js_1.hasCustomTitlebar)(this.configurationService, this.titleBarStyle)) {
            this.actionToolBarElement = (0, dom_js_1.append)(this.rightContent, (0, dom_js_1.$)('div.action-toolbar-container'));
            this.createActionToolBar();
            this.createActionToolBarMenus();
        }
        // Window Controls Container
        if (!(0, window_js_1.hasNativeTitlebar)(this.configurationService, this.titleBarStyle)) {
            let primaryWindowControlsLocation = platform_js_1.isMacintosh ? 'left' : 'right';
            if (platform_js_1.isMacintosh && platform_js_1.isNative) {
                // Check if the locale is RTL, macOS will move traffic lights in RTL locales
                // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/textInfo
                const localeInfo = date_js_1.safeIntl.Locale(platform_js_1.platformLocale).value;
                const textInfo = localeInfo.textInfo;
                if (textInfo && typeof textInfo === 'object' && 'direction' in textInfo && textInfo.direction === 'rtl') {
                    primaryWindowControlsLocation = 'right';
                }
            }
            if (platform_js_1.isMacintosh && platform_js_1.isNative && primaryWindowControlsLocation === 'left') {
                // macOS native: controls are on the left and the container is not needed to make room
                // for something, except for web where a custom menu being supported). not putting the
                // container helps with allowing to move the window when clicking very close to the
                // window control buttons.
            }
            else if ((0, window_js_1.getWindowControlsStyle)(this.configurationService) === window_js_1.WindowControlsStyle.HIDDEN) {
                // Linux/Windows: controls are explicitly disabled
            }
            else {
                this.windowControlsContainer = (0, dom_js_1.append)(primaryWindowControlsLocation === 'left' ? this.leftContent : this.rightContent, (0, dom_js_1.$)('div.window-controls-container'));
                if (platform_js_1.isWeb) {
                    // Web: its possible to have control overlays on both sides, for example on macOS
                    // with window controls on the left and PWA controls on the right.
                    (0, dom_js_1.append)(primaryWindowControlsLocation === 'left' ? this.rightContent : this.leftContent, (0, dom_js_1.$)('div.window-controls-container'));
                }
                if ((0, browser_js_1.isWCOEnabled)()) {
                    this.windowControlsContainer.classList.add('wco-enabled');
                }
            }
        }
        // Context menu over title bar: depending on the OS and the location of the click this will either be
        // the overall context menu for the entire title bar or a specific title context menu.
        // Windows / Linux: we only support the overall context menu on the title bar
        // macOS: we support both the overall context menu and the title context menu.
        //        in addition, we allow Cmd+click to bring up the title context menu.
        {
            this._register((0, dom_js_1.addDisposableListener)(this.rootContainer, dom_js_1.EventType.CONTEXT_MENU, e => {
                dom_js_1.EventHelper.stop(e);
                let targetMenu;
                if (platform_js_1.isMacintosh && (0, dom_js_1.isHTMLElement)(e.target) && (0, dom_js_1.isAncestor)(e.target, this.title)) {
                    targetMenu = actions_js_1.MenuId.TitleBarTitleContext;
                }
                else {
                    targetMenu = actions_js_1.MenuId.TitleBarContext;
                }
                this.onContextMenu(e, targetMenu);
            }));
            if (platform_js_1.isMacintosh) {
                this._register((0, dom_js_1.addDisposableListener)(this.title, dom_js_1.EventType.MOUSE_DOWN, e => {
                    if (e.metaKey) {
                        dom_js_1.EventHelper.stop(e, true /* stop bubbling to prevent command center from opening */);
                        this.onContextMenu(e, actions_js_1.MenuId.TitleBarTitleContext);
                    }
                }, true /* capture phase to prevent command center from opening */));
            }
        }
        this.updateStyles();
        return this.element;
    }
    createTitle() {
        this.titleDisposables.clear();
        const isShowingTitleInNativeTitlebar = (0, window_js_1.hasNativeTitlebar)(this.configurationService, this.titleBarStyle);
        // Text Title
        if (!this.isCommandCenterVisible) {
            if (!isShowingTitleInNativeTitlebar) {
                this.title.textContent = this.windowTitle.value;
                this.titleDisposables.add(this.windowTitle.onDidChange(() => {
                    this.title.textContent = this.windowTitle.value;
                    if (this.lastLayoutDimensions) {
                        this.updateLayout(this.lastLayoutDimensions); // layout menubar and other renderings in the titlebar
                    }
                }));
            }
            else {
                (0, dom_js_1.reset)(this.title);
            }
        }
        // Menu Title
        else {
            const commandCenter = this.instantiationService.createInstance(commandCenterControl_js_1.CommandCenterControl, this.windowTitle, this.hoverDelegate);
            (0, dom_js_1.reset)(this.title, commandCenter.element);
            this.titleDisposables.add(commandCenter);
        }
    }
    actionViewItemProvider(action, options) {
        // --- Activity Actions
        if (!this.isAuxiliary) {
            if (action.id === activity_js_1.GLOBAL_ACTIVITY_ID) {
                return this.instantiationService.createInstance(globalCompositeBar_js_1.SimpleGlobalActivityActionViewItem, { position: () => hoverWidget_js_1.HoverPosition.BELOW }, options);
            }
            if (action.id === activity_js_1.ACCOUNTS_ACTIVITY_ID) {
                return this.instantiationService.createInstance(globalCompositeBar_js_1.SimpleAccountActivityActionViewItem, { position: () => hoverWidget_js_1.HoverPosition.BELOW }, options);
            }
        }
        // --- Editor Actions
        const activeEditorPane = this.editorGroupsContainer.activeGroup?.activeEditorPane;
        if (activeEditorPane && activeEditorPane instanceof editorPane_js_1.EditorPane) {
            const result = activeEditorPane.getActionViewItem(action, options);
            if (result) {
                return result;
            }
        }
        // Check extensions
        return (0, menuEntryActionViewItem_js_1.createActionViewItem)(this.instantiationService, action, { ...options, menuAsChild: false });
    }
    getKeybinding(action) {
        const editorPaneAwareContextKeyService = this.editorGroupsContainer.activeGroup?.activeEditorPane?.scopedContextKeyService ?? this.contextKeyService;
        return this.keybindingService.lookupKeybinding(action.id, editorPaneAwareContextKeyService);
    }
    createActionToolBar() {
        // Creates the action tool bar. Depends on the configuration of the title bar menus
        // Requires to be recreated whenever editor actions enablement changes
        this.actionToolBarDisposable.clear();
        this.actionToolBar = this.actionToolBarDisposable.add(this.instantiationService.createInstance(toolbar_js_1.WorkbenchToolBar, this.actionToolBarElement, {
            contextMenu: actions_js_1.MenuId.TitleBarContext,
            orientation: actionbar_js_1.ActionsOrientation.HORIZONTAL,
            ariaLabel: (0, nls_js_1.localize)('ariaLabelTitleActions', "Title actions"),
            getKeyBinding: action => this.getKeybinding(action),
            overflowBehavior: { maxItems: 9, exempted: [activity_js_1.ACCOUNTS_ACTIVITY_ID, activity_js_1.GLOBAL_ACTIVITY_ID, ...editorCommands_js_1.EDITOR_CORE_NAVIGATION_COMMANDS] },
            anchorAlignmentProvider: () => contextview_js_1.AnchorAlignment.RIGHT,
            telemetrySource: 'titlePart',
            highlightToggledItems: this.editorActionsEnabled || this.isAuxiliary, // Only show toggled state for editor actions or auxiliary title bars
            actionViewItemProvider: (action, options) => this.actionViewItemProvider(action, options),
            hoverDelegate: this.hoverDelegate
        }));
        if (this.editorActionsEnabled) {
            this.actionToolBarDisposable.add(this.editorGroupsContainer.onDidChangeActiveGroup(() => this.createActionToolBarMenus({ editorActions: true })));
        }
    }
    createActionToolBarMenus(update = true) {
        if (update === true) {
            update = { editorActions: true, layoutActions: true, globalActions: true, activityActions: true };
        }
        const updateToolBarActions = () => {
            const actions = { primary: [], secondary: [] };
            // --- Editor Actions
            if (this.editorActionsEnabled) {
                this.editorActionsChangeDisposable.clear();
                const activeGroup = this.editorGroupsContainer.activeGroup;
                if (activeGroup) {
                    const editorActions = activeGroup.createEditorActions(this.editorActionsChangeDisposable, this.isAuxiliary && this.isCompact ? actions_js_1.MenuId.CompactWindowEditorTitle : actions_js_1.MenuId.EditorTitle);
                    actions.primary.push(...editorActions.actions.primary);
                    actions.secondary.push(...editorActions.actions.secondary);
                    this.editorActionsChangeDisposable.add(editorActions.onDidChange(() => updateToolBarActions()));
                }
            }
            // --- Global Actions
            if (this.globalToolbarMenu) {
                (0, menuEntryActionViewItem_js_1.fillInActionBarActions)(this.globalToolbarMenu.getActions(), actions);
            }
            // --- Layout Actions
            if (this.layoutToolbarMenu) {
                (0, menuEntryActionViewItem_js_1.fillInActionBarActions)(this.layoutToolbarMenu.getActions(), actions, () => !this.editorActionsEnabled || this.isCompact // layout actions move to "..." if editor actions are enabled unless compact
                );
            }
            // --- Activity Actions (always at the end)
            if (this.activityActionsEnabled) {
                if ((0, globalCompositeBar_js_1.isAccountsActionVisible)(this.storageService)) {
                    actions.primary.push(titlebarActions_js_1.ACCOUNTS_ACTIVITY_TILE_ACTION);
                }
                actions.primary.push(titlebarActions_js_1.GLOBAL_ACTIVITY_TITLE_ACTION);
            }
            this.actionToolBar.setActions((0, actionbar_js_1.prepareActions)(actions.primary), (0, actionbar_js_1.prepareActions)(actions.secondary));
        };
        // Create/Update the menus which should be in the title tool bar
        if (update.editorActions) {
            this.editorToolbarMenuDisposables.clear();
            // The editor toolbar menu is handled by the editor group so we do not need to manage it here.
            // However, depending on the active editor, we need to update the context and action runner of the toolbar menu.
            if (this.editorActionsEnabled && this.editorService.activeEditor !== undefined) {
                const context = { groupId: this.editorGroupsContainer.activeGroup.id };
                this.actionToolBar.actionRunner = this.editorToolbarMenuDisposables.add(new editorTabsControl_js_1.EditorCommandsContextActionRunner(context));
                this.actionToolBar.context = context;
            }
            else {
                this.actionToolBar.actionRunner = this.editorToolbarMenuDisposables.add(new actions_js_2.ActionRunner());
                this.actionToolBar.context = undefined;
            }
        }
        if (update.layoutActions) {
            this.layoutToolbarMenuDisposables.clear();
            if (this.layoutControlEnabled) {
                this.layoutToolbarMenu = this.menuService.createMenu(actions_js_1.MenuId.LayoutControlMenu, this.contextKeyService);
                this.layoutToolbarMenuDisposables.add(this.layoutToolbarMenu);
                this.layoutToolbarMenuDisposables.add(this.layoutToolbarMenu.onDidChange(() => updateToolBarActions()));
            }
            else {
                this.layoutToolbarMenu = undefined;
            }
        }
        if (update.globalActions) {
            this.globalToolbarMenuDisposables.clear();
            if (this.globalActionsEnabled) {
                this.globalToolbarMenu = this.menuService.createMenu(actions_js_1.MenuId.TitleBar, this.contextKeyService);
                this.globalToolbarMenuDisposables.add(this.globalToolbarMenu);
                this.globalToolbarMenuDisposables.add(this.globalToolbarMenu.onDidChange(() => updateToolBarActions()));
            }
            else {
                this.globalToolbarMenu = undefined;
            }
        }
        if (update.activityActions) {
            this.activityToolbarDisposables.clear();
            if (this.activityActionsEnabled) {
                this.activityToolbarDisposables.add(this.storageService.onDidChangeValue(storage_js_1.StorageScope.PROFILE, globalCompositeBar_js_1.AccountsActivityActionViewItem.ACCOUNTS_VISIBILITY_PREFERENCE_KEY, this._store)(() => updateToolBarActions()));
            }
        }
        updateToolBarActions();
    }
    updateStyles() {
        super.updateStyles();
        // Part container
        if (this.element) {
            if (this.isInactive) {
                this.element.classList.add('inactive');
            }
            else {
                this.element.classList.remove('inactive');
            }
            const titleBackground = this.getColor(this.isInactive ? theme_js_1.TITLE_BAR_INACTIVE_BACKGROUND : theme_js_1.TITLE_BAR_ACTIVE_BACKGROUND, (color, theme) => {
                // LCD Rendering Support: the title bar part is a defining its own GPU layer.
                // To benefit from LCD font rendering, we must ensure that we always set an
                // opaque background color. As such, we compute an opaque color given we know
                // the background color is the workbench background.
                return color.isOpaque() ? color : color.makeOpaque((0, theme_js_1.WORKBENCH_BACKGROUND)(theme));
            }) || '';
            this.element.style.backgroundColor = titleBackground;
            if (this.appIconBadge) {
                this.appIconBadge.style.backgroundColor = titleBackground;
            }
            if (titleBackground && color_js_1.Color.fromHex(titleBackground).isLighter()) {
                this.element.classList.add('light');
            }
            else {
                this.element.classList.remove('light');
            }
            const titleForeground = this.getColor(this.isInactive ? theme_js_1.TITLE_BAR_INACTIVE_FOREGROUND : theme_js_1.TITLE_BAR_ACTIVE_FOREGROUND);
            this.element.style.color = titleForeground || '';
            const titleBorder = this.getColor(theme_js_1.TITLE_BAR_BORDER);
            this.element.style.borderBottom = titleBorder ? `1px solid ${titleBorder}` : '';
        }
    }
    onContextMenu(e, menuId) {
        const event = new mouseEvent_js_1.StandardMouseEvent((0, dom_js_1.getWindow)(this.element), e);
        // Show it
        this.contextMenuService.showContextMenu({
            getAnchor: () => event,
            menuId,
            contextKeyService: this.contextKeyService,
            domForShadowRoot: platform_js_1.isMacintosh && platform_js_1.isNative ? event.target : undefined
        });
    }
    get currentMenubarVisibility() {
        if (this.isAuxiliary) {
            return 'hidden';
        }
        return (0, window_js_1.getMenuBarVisibility)(this.configurationService);
    }
    get layoutControlEnabled() {
        return this.configurationService.getValue(layoutService_js_1.LayoutSettings.LAYOUT_ACTIONS) !== false;
    }
    get isCommandCenterVisible() {
        return !this.isCompact && this.configurationService.getValue(layoutService_js_1.LayoutSettings.COMMAND_CENTER) !== false;
    }
    get editorActionsEnabled() {
        return (this.editorGroupsContainer.partOptions.editorActionsLocation === layoutService_js_1.EditorActionsLocation.TITLEBAR ||
            (this.editorGroupsContainer.partOptions.editorActionsLocation === layoutService_js_1.EditorActionsLocation.DEFAULT &&
                this.editorGroupsContainer.partOptions.showTabs === layoutService_js_1.EditorTabsMode.NONE));
    }
    get activityActionsEnabled() {
        const activityBarPosition = this.configurationService.getValue(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION);
        return !this.isCompact && !this.isAuxiliary && (activityBarPosition === layoutService_js_1.ActivityBarPosition.TOP || activityBarPosition === layoutService_js_1.ActivityBarPosition.BOTTOM);
    }
    get globalActionsEnabled() {
        return !this.isCompact;
    }
    get hasZoomableElements() {
        const hasMenubar = !(this.currentMenubarVisibility === 'hidden' || this.currentMenubarVisibility === 'compact' || (!platform_js_1.isWeb && platform_js_1.isMacintosh));
        const hasCommandCenter = this.isCommandCenterVisible;
        const hasToolBarActions = this.globalActionsEnabled || this.layoutControlEnabled || this.editorActionsEnabled || this.activityActionsEnabled;
        return hasMenubar || hasCommandCenter || hasToolBarActions;
    }
    get preventZoom() {
        // Prevent zooming behavior if any of the following conditions are met:
        // 1. Shrinking below the window control size (zoom < 1)
        // 2. No custom items are present in the title bar
        return (0, browser_js_1.getZoomFactor)((0, dom_js_1.getWindow)(this.element)) < 1 || !this.hasZoomableElements;
    }
    layout(width, height) {
        this.updateLayout(new dom_js_1.Dimension(width, height));
        super.layoutContents(width, height);
    }
    updateLayout(dimension) {
        this.lastLayoutDimensions = dimension;
        if (!(0, window_js_1.hasCustomTitlebar)(this.configurationService, this.titleBarStyle)) {
            return;
        }
        const zoomFactor = (0, browser_js_1.getZoomFactor)((0, dom_js_1.getWindow)(this.element));
        this.element.style.setProperty('--zoom-factor', zoomFactor.toString());
        this.rootContainer.classList.toggle('counter-zoom', this.preventZoom);
        if (this.customMenubar.value) {
            const menubarDimension = new dom_js_1.Dimension(0, dimension.height);
            this.customMenubar.value.layout(menubarDimension);
        }
        const hasCenter = this.isCommandCenterVisible || this.title.textContent !== '';
        this.rootContainer.classList.toggle('has-center', hasCenter);
    }
    focus() {
        if (this.customMenubar.value) {
            this.customMenubar.value.toggleFocus();
        }
        else {
            // eslint-disable-next-line no-restricted-syntax
            this.element.querySelector('[tabindex]:not([tabindex="-1"])')?.focus();
        }
    }
    toJSON() {
        return {
            type: layoutService_js_1.Parts.TITLEBAR_PART
        };
    }
    dispose() {
        this._onWillDispose.fire();
        super.dispose();
    }
}
exports.BrowserTitlebarPart = BrowserTitlebarPart;
class MainBrowserTitlebarPart extends BrowserTitlebarPart {
    constructor(contextMenuService, configurationService, environmentService, instantiationService, themeService, storageService, layoutService, contextKeyService, hostService, editorGroupService, editorService, menuService, keybindingService) {
        super(layoutService_js_1.Parts.TITLEBAR_PART, window_js_2.mainWindow, editorGroupService.mainPart, contextMenuService, configurationService, environmentService, instantiationService, themeService, storageService, layoutService, contextKeyService, hostService, editorService, menuService, keybindingService);
    }
}
exports.MainBrowserTitlebarPart = MainBrowserTitlebarPart;
class AuxiliaryBrowserTitlebarPart extends BrowserTitlebarPart {
    get height() { return this.minimumHeight; }
    constructor(container, editorGroupsContainer, mainTitlebar, contextMenuService, configurationService, environmentService, instantiationService, themeService, storageService, layoutService, contextKeyService, hostService, editorGroupService, editorService, menuService, keybindingService) {
        const id = AuxiliaryBrowserTitlebarPart.COUNTER++;
        super(`workbench.parts.auxiliaryTitle.${id}`, (0, dom_js_1.getWindow)(container), editorGroupsContainer, contextMenuService, configurationService, environmentService, instantiationService, themeService, storageService, layoutService, contextKeyService, hostService, editorService, menuService, keybindingService);
        this.container = container;
        this.mainTitlebar = mainTitlebar;
    }
    get preventZoom() {
        // Prevent zooming behavior if any of the following conditions are met:
        // 1. Shrinking below the window control size (zoom < 1)
        // 2. No custom items are present in the main title bar
        // The auxiliary title bar never contains any zoomable items itself,
        // but we want to match the behavior of the main title bar.
        return (0, browser_js_1.getZoomFactor)((0, dom_js_1.getWindow)(this.element)) < 1 || !this.mainTitlebar.hasZoomableElements;
    }
}
exports.AuxiliaryBrowserTitlebarPart = AuxiliaryBrowserTitlebarPart;
AuxiliaryBrowserTitlebarPart.COUNTER = 1;
