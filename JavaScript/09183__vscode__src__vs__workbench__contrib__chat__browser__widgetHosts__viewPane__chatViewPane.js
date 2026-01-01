"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatViewPane = void 0;
require("./media/chatViewPane.css");
const dom_js_1 = require("../../../../../../base/browser/dom.js");
const mouseEvent_js_1 = require("../../../../../../base/browser/mouseEvent.js");
const cancellation_js_1 = require("../../../../../../base/common/cancellation.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const marshallingIds_js_1 = require("../../../../../../base/common/marshallingIds.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const nls_js_1 = require("../../../../../../nls.js");
const toolbar_js_1 = require("../../../../../../platform/actions/browser/toolbar.js");
const actions_js_1 = require("../../../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../../../platform/contextkey/common/contextkey.js");
const serviceCollection_js_1 = require("../../../../../../platform/instantiation/common/serviceCollection.js");
const storage_js_1 = require("../../../../../../platform/storage/common/storage.js");
const colorRegistry_js_1 = require("../../../../../../platform/theme/common/colorRegistry.js");
const chatViewTitleControl_js_1 = require("./chatViewTitleControl.js");
const viewPane_js_1 = require("../../../../../browser/parts/views/viewPane.js");
const memento_js_1 = require("../../../../../common/memento.js");
const theme_js_1 = require("../../../../../common/theme.js");
const views_js_1 = require("../../../../../common/views.js");
const lifecycle_js_2 = require("../../../../../services/lifecycle/common/lifecycle.js");
const chatContextKeys_js_1 = require("../../../common/actions/chatContextKeys.js");
const chatParticipantContribTypes_js_1 = require("../../../common/participants/chatParticipantContribTypes.js");
const chatSessionsService_js_1 = require("../../../common/chatSessionsService.js");
const chatUri_js_1 = require("../../../common/model/chatUri.js");
const constants_js_1 = require("../../../common/constants.js");
const agentSessionsControl_js_1 = require("../../agentSessions/agentSessionsControl.js");
const agentSessionsViewer_js_1 = require("../../agentSessions/agentSessionsViewer.js");
const chatWidget_js_1 = require("../../widget/chatWidget.js");
const chatViewWelcomeController_js_1 = require("../../viewsWelcome/chatViewWelcomeController.js");
const layoutService_js_1 = require("../../../../../services/layout/browser/layoutService.js");
const agentSessions_js_1 = require("../../agentSessions/agentSessions.js");
const link_js_1 = require("../../../../../../platform/opener/browser/link.js");
const chat_js_1 = require("../../chat.js");
const async_js_1 = require("../../../../../../base/common/async.js");
const agentSessionsFilter_js_1 = require("../../agentSessions/agentSessionsFilter.js");
const hoverWidget_js_1 = require("../../../../../../base/browser/ui/hover/hoverWidget.js");
class ChatViewPane extends viewPane_js_1.ViewPane {
    constructor(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService, storageService, chatService, chatAgentService, logService, layoutService, chatSessionsService, telemetryService, lifecycleService, progressService, agentSessionsService) {
        super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);
        this.storageService = storageService;
        this.chatService = chatService;
        this.chatAgentService = chatAgentService;
        this.logService = logService;
        this.layoutService = layoutService;
        this.chatSessionsService = chatSessionsService;
        this.telemetryService = telemetryService;
        this.progressService = progressService;
        this.agentSessionsService = agentSessionsService;
        this.lastDimensionsPerOrientation = new Map();
        this.modelRef = this._register(new lifecycle_js_1.MutableDisposable());
        this.sessionsCount = 0;
        this.sessionsViewerLimited = true;
        this.sessionsViewerOrientation = agentSessions_js_1.AgentSessionsViewerOrientation.Stacked;
        this.sessionsViewerOrientationConfiguration = 'sideBySide';
        // View state for the ViewPane is currently global per-provider basically,
        // but some other strictly per-model state will require a separate memento.
        this.memento = new memento_js_1.Memento(`interactive-session-view-${chatParticipantContribTypes_js_1.CHAT_PROVIDER_ID}`, this.storageService);
        this.viewState = this.memento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        if (lifecycleService.startupKind !== lifecycle_js_2.StartupKind.ReloadedWindow &&
            this.configurationService.getValue(constants_js_1.ChatConfiguration.RestoreLastPanelSession) === false) {
            this.viewState.sessionId = undefined; // clear persisted session on fresh start
        }
        this.sessionsViewerLimited = this.viewState.sessionsViewerLimited ?? true;
        // Contextkeys
        this.chatViewLocationContext = chatContextKeys_js_1.ChatContextKeys.panelLocation.bindTo(contextKeyService);
        this.sessionsViewerLimitedContext = chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerLimited.bindTo(contextKeyService);
        this.sessionsViewerOrientationContext = chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerOrientation.bindTo(contextKeyService);
        this.sessionsViewerPositionContext = chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerPosition.bindTo(contextKeyService);
        this.sessionsViewerVisibilityContext = chatContextKeys_js_1.ChatContextKeys.agentSessionsViewerVisible.bindTo(contextKeyService);
        this.updateContextKeys(false);
        this.registerListeners();
    }
    updateContextKeys(fromEvent) {
        const { position, location } = this.getViewPositionAndLocation();
        this.sessionsViewerLimitedContext.set(this.sessionsViewerLimited);
        this.chatViewLocationContext.set(location ?? views_js_1.ViewContainerLocation.AuxiliaryBar);
        this.sessionsViewerOrientationContext.set(this.sessionsViewerOrientation);
        this.sessionsViewerPositionContext.set(position === layoutService_js_1.Position.RIGHT ? agentSessions_js_1.AgentSessionsViewerPosition.Right : agentSessions_js_1.AgentSessionsViewerPosition.Left);
        if (fromEvent && this.lastDimensions) {
            this.layoutBody(this.lastDimensions.height, this.lastDimensions.width);
        }
    }
    getViewPositionAndLocation() {
        const viewLocation = this.viewDescriptorService.getViewLocationById(this.id);
        const sideBarPosition = this.layoutService.getSideBarPosition();
        const panelPosition = this.layoutService.getPanelPosition();
        let sideSessionsOnRightPosition;
        switch (viewLocation) {
            case views_js_1.ViewContainerLocation.Sidebar:
                sideSessionsOnRightPosition = sideBarPosition === layoutService_js_1.Position.RIGHT;
                break;
            case views_js_1.ViewContainerLocation.Panel:
                sideSessionsOnRightPosition = panelPosition !== layoutService_js_1.Position.LEFT;
                break;
            default:
                sideSessionsOnRightPosition = sideBarPosition === layoutService_js_1.Position.LEFT;
                break;
        }
        return {
            position: sideSessionsOnRightPosition ? layoutService_js_1.Position.RIGHT : layoutService_js_1.Position.LEFT,
            location: viewLocation ?? views_js_1.ViewContainerLocation.AuxiliaryBar
        };
    }
    updateViewPaneClasses(fromEvent) {
        const welcomeEnabled = this.configurationService.getValue(constants_js_1.ChatConfiguration.ChatViewWelcomeEnabled) !== false;
        this.viewPaneContainer?.classList.toggle('chat-view-welcome-enabled', welcomeEnabled);
        const activityBarLocationDefault = this.configurationService.getValue(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION) === 'default';
        this.viewPaneContainer?.classList.toggle('activity-bar-location-default', activityBarLocationDefault);
        this.viewPaneContainer?.classList.toggle('activity-bar-location-other', !activityBarLocationDefault);
        const { position, location } = this.getViewPositionAndLocation();
        this.viewPaneContainer?.classList.toggle('chat-view-location-auxiliarybar', location === views_js_1.ViewContainerLocation.AuxiliaryBar);
        this.viewPaneContainer?.classList.toggle('chat-view-location-sidebar', location === views_js_1.ViewContainerLocation.Sidebar);
        this.viewPaneContainer?.classList.toggle('chat-view-location-panel', location === views_js_1.ViewContainerLocation.Panel);
        this.viewPaneContainer?.classList.toggle('chat-view-position-left', position === layoutService_js_1.Position.LEFT);
        this.viewPaneContainer?.classList.toggle('chat-view-position-right', position === layoutService_js_1.Position.RIGHT);
        if (fromEvent && this.lastDimensions) {
            this.layoutBody(this.lastDimensions.height, this.lastDimensions.width);
        }
    }
    registerListeners() {
        // Agent changes
        this._register(this.chatAgentService.onDidChangeAgents(() => this.onDidChangeAgents()));
        // Layout changes
        this._register(event_js_1.Event.any(event_js_1.Event.filter(this.configurationService.onDidChangeConfiguration, e => e.affectsConfiguration('workbench.sideBar.location')), this.layoutService.onDidChangePanelPosition, event_js_1.Event.filter(this.viewDescriptorService.onDidChangeContainerLocation, e => e.viewContainer === this.viewDescriptorService.getViewContainerByViewId(this.id)))(() => {
            this.updateContextKeys(false);
            this.updateViewPaneClasses(true /* layout here */);
        }));
        // Settings changes
        this._register(event_js_1.Event.filter(this.configurationService.onDidChangeConfiguration, e => {
            return e.affectsConfiguration(constants_js_1.ChatConfiguration.ChatViewWelcomeEnabled) || e.affectsConfiguration(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION);
        })(() => this.updateViewPaneClasses(true)));
    }
    onDidChangeAgents() {
        if (this.chatAgentService.getDefaultAgent(constants_js_1.ChatAgentLocation.Chat)) {
            if (!this._widget?.viewModel && !this.restoringSession) {
                const sessionResource = this.getTransferredOrPersistedSessionInfo();
                this.restoringSession =
                    (sessionResource ? this.chatService.getOrRestoreSession(sessionResource) : Promise.resolve(undefined)).then(async (modelRef) => {
                        if (!this._widget) {
                            return; // renderBody has not been called yet
                        }
                        // The widget may be hidden at this point, because welcome views were allowed. Use setVisible to
                        // avoid doing a render while the widget is hidden. This is changing the condition in `shouldShowWelcome`
                        // so it should fire onDidChangeViewWelcomeState.
                        const wasVisible = this._widget.visible;
                        try {
                            this._widget.setVisible(false);
                            await this.showModel(modelRef);
                        }
                        finally {
                            this._widget.setVisible(wasVisible);
                        }
                    });
                this.restoringSession.finally(() => this.restoringSession = undefined);
            }
        }
        this._onDidChangeViewWelcomeState.fire();
    }
    getTransferredOrPersistedSessionInfo() {
        if (this.chatService.transferredSessionResource) {
            return this.chatService.transferredSessionResource;
        }
        return this.viewState.sessionId ? chatUri_js_1.LocalChatSessionUri.forSession(this.viewState.sessionId) : undefined;
    }
    renderBody(parent) {
        super.renderBody(parent);
        this.telemetryService.publicLog2('chatViewPaneOpened');
        this.viewPaneContainer = parent;
        this.viewPaneContainer.classList.add('chat-viewpane');
        this.updateViewPaneClasses(false);
        this.createControls(parent);
        this.setupContextMenu(parent);
        this.applyModel();
    }
    createControls(parent) {
        // Sessions Control
        const sessionsControl = this.createSessionsControl(parent);
        // Welcome Control (used to show chat specific extension provided welcome views via `chatViewsWelcome` contribution point)
        const welcomeController = this.welcomeController = this._register(this.instantiationService.createInstance(chatViewWelcomeController_js_1.ChatViewWelcomeController, parent, this, constants_js_1.ChatAgentLocation.Chat));
        // Chat Control
        const chatWidget = this.createChatControl(parent);
        // Controls Listeners
        this.registerControlsListeners(sessionsControl, chatWidget, welcomeController);
        // Update sessions control visibility when all controls are created
        this.updateSessionsControlVisibility();
    }
    createSessionsControl(parent) {
        const that = this;
        const sessionsContainer = this.sessionsContainer = parent.appendChild((0, dom_js_1.$)('.agent-sessions-container'));
        // Sessions Title
        const sessionsTitleContainer = this.sessionsTitleContainer = (0, dom_js_1.append)(sessionsContainer, (0, dom_js_1.$)('.agent-sessions-title-container'));
        const sessionsTitle = this.sessionsTitle = (0, dom_js_1.append)(sessionsTitleContainer, (0, dom_js_1.$)('span.agent-sessions-title'));
        this.updateSessionsControlTitle();
        this._register((0, dom_js_1.addDisposableListener)(sessionsTitle, dom_js_1.EventType.CLICK, () => {
            this.sessionsControl?.scrollToTop();
            this.sessionsControl?.focus();
        }));
        // Sessions Toolbar
        const sessionsToolbarContainer = (0, dom_js_1.append)(sessionsTitleContainer, (0, dom_js_1.$)('.agent-sessions-toolbar'));
        const sessionsToolbar = this._register(this.instantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, sessionsToolbarContainer, actions_js_1.MenuId.AgentSessionsToolbar, {
            menuOptions: { shouldForwardArgs: true }
        }));
        // Sessions Filter
        const sessionsFilter = this._register(this.instantiationService.createInstance(agentSessionsFilter_js_1.AgentSessionsFilter, {
            filterMenuId: actions_js_1.MenuId.AgentSessionsViewerFilterSubMenu,
            limitResults: () => {
                return that.sessionsViewerLimited ? _a.SESSIONS_LIMIT : undefined;
            },
            groupResults: () => {
                return !that.sessionsViewerLimited;
            },
            overrideExclude(session) {
                if (that.sessionsViewerLimited) {
                    if (session.isArchived()) {
                        return true; // exclude archived sessions when limited
                    }
                    return false;
                }
                return undefined; // leave up to the filter settings
            },
            notifyResults(count) {
                that.notifySessionsControlCountChanged(count);
            },
        }));
        this._register(event_js_1.Event.runAndSubscribe(sessionsFilter.onDidChange, () => {
            sessionsToolbarContainer.classList.toggle('filtered', !sessionsFilter.isDefault());
        }));
        // Sessions Control
        this.sessionsControlContainer = (0, dom_js_1.append)(sessionsContainer, (0, dom_js_1.$)('.agent-sessions-control-container'));
        const sessionsControl = this.sessionsControl = this._register(this.instantiationService.createInstance(agentSessionsControl_js_1.AgentSessionsControl, this.sessionsControlContainer, {
            filter: sessionsFilter,
            overrideStyles: this.getLocationBasedColors().listOverrideStyles,
            getHoverPosition: () => {
                const { position } = this.getViewPositionAndLocation();
                return position === layoutService_js_1.Position.RIGHT ? hoverWidget_js_1.HoverPosition.LEFT : hoverWidget_js_1.HoverPosition.RIGHT;
            },
            trackActiveEditorSession: () => {
                return !this._widget || this._widget.isEmpty(); // only track and reveal if chat widget is empty
            },
            overrideCompare(sessionA, sessionB) {
                // When limited where only few sessions show, sort unread sessions to the top
                if (that.sessionsViewerLimited) {
                    const aIsUnread = !sessionA.isRead();
                    const bIsUnread = !sessionB.isRead();
                    if (aIsUnread && !bIsUnread) {
                        return -1; // a (unread) comes before b (read)
                    }
                    if (!aIsUnread && bIsUnread) {
                        return 1; // a (read) comes after b (unread)
                    }
                }
                return undefined;
            }
        }));
        this._register(this.onDidChangeBodyVisibility(visible => sessionsControl.setVisible(visible)));
        sessionsToolbar.context = sessionsControl;
        // Link to Sessions View
        this.sessionsLinkContainer = (0, dom_js_1.append)(sessionsContainer, (0, dom_js_1.$)('.agent-sessions-link-container'));
        this.sessionsLink = this._register(this.instantiationService.createInstance(link_js_1.Link, this.sessionsLinkContainer, {
            label: this.sessionsViewerLimited ? (0, nls_js_1.localize)('showAllSessions', "Show More") : (0, nls_js_1.localize)('showRecentSessions', "Show Less"),
            href: '',
        }, {
            opener: () => {
                this.sessionsViewerLimited = !this.sessionsViewerLimited;
                this.viewState.sessionsViewerLimited = this.sessionsViewerLimited;
                this.notifySessionsControlLimitedChanged(true /* layout */, true /* update */);
                sessionsControl.focus();
            }
        }));
        // Deal with orientation configuration
        this._register(event_js_1.Event.runAndSubscribe(event_js_1.Event.filter(this.configurationService.onDidChangeConfiguration, e => e.affectsConfiguration(constants_js_1.ChatConfiguration.ChatViewSessionsOrientation)), e => {
            const newSessionsViewerOrientationConfiguration = this.configurationService.getValue(constants_js_1.ChatConfiguration.ChatViewSessionsOrientation);
            this.doUpdateConfiguredSessionsViewerOrientation(newSessionsViewerOrientationConfiguration, { updateConfiguration: false, layout: !!e });
        }));
        return sessionsControl;
    }
    getSessionsViewerOrientation() {
        return this.sessionsViewerOrientation;
    }
    updateConfiguredSessionsViewerOrientation(orientation) {
        return this.doUpdateConfiguredSessionsViewerOrientation(orientation, { updateConfiguration: true, layout: true });
    }
    doUpdateConfiguredSessionsViewerOrientation(orientation, options) {
        const oldSessionsViewerOrientationConfiguration = this.sessionsViewerOrientationConfiguration;
        let validatedOrientation;
        if (orientation === 'stacked' || orientation === 'sideBySide') {
            validatedOrientation = orientation;
        }
        else {
            validatedOrientation = 'sideBySide'; // default
        }
        this.sessionsViewerOrientationConfiguration = validatedOrientation;
        if (oldSessionsViewerOrientationConfiguration === this.sessionsViewerOrientationConfiguration) {
            return; // no change from our existing config
        }
        if (options.updateConfiguration) {
            this.configurationService.updateValue(constants_js_1.ChatConfiguration.ChatViewSessionsOrientation, validatedOrientation);
        }
        if (options.layout && this.lastDimensions) {
            this.layoutBody(this.lastDimensions.height, this.lastDimensions.width);
        }
    }
    notifySessionsControlLimitedChanged(triggerLayout, triggerUpdate) {
        this.sessionsViewerLimitedContext.set(this.sessionsViewerLimited);
        this.updateSessionsControlTitle();
        if (this.sessionsLink) {
            this.sessionsLink.link = {
                label: this.sessionsViewerLimited ? (0, nls_js_1.localize)('showAllSessions', "Show More") : (0, nls_js_1.localize)('showRecentSessions', "Show Less"),
                href: ''
            };
        }
        const updatePromise = triggerUpdate ? this.sessionsControl?.update() : undefined;
        if (triggerLayout && this.lastDimensions) {
            this.layoutBody(this.lastDimensions.height, this.lastDimensions.width);
        }
        return updatePromise ?? Promise.resolve();
    }
    notifySessionsControlCountChanged(newSessionsCount) {
        const countChanged = typeof newSessionsCount === 'number' && newSessionsCount !== this.sessionsCount;
        this.sessionsCount = newSessionsCount ?? this.sessionsCount;
        const { changed: visibilityChanged, visible } = this.updateSessionsControlVisibility();
        if (visibilityChanged || (countChanged && visible)) {
            if (this.lastDimensions) {
                this.layoutBody(this.lastDimensions.height, this.lastDimensions.width);
            }
        }
    }
    updateSessionsControlTitle() {
        if (!this.sessionsTitle) {
            return;
        }
        this.sessionsTitle.textContent = this.sessionsViewerLimited ? (0, nls_js_1.localize)('recentSessions', "Recent Sessions") : (0, nls_js_1.localize)('allSessions', "Sessions");
    }
    updateSessionsControlVisibility() {
        if (!this.sessionsContainer || !this.viewPaneContainer) {
            return { changed: false, visible: false };
        }
        let newSessionsContainerVisible;
        if (!this.configurationService.getValue(constants_js_1.ChatConfiguration.ChatViewSessionsEnabled)) {
            newSessionsContainerVisible = false; // disabled in settings
        }
        else {
            // Sessions control: stacked
            if (this.sessionsViewerOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.Stacked) {
                newSessionsContainerVisible =
                    (!this._widget || this._widget?.isEmpty()) && // chat widget empty
                        !this.welcomeController?.isShowingWelcome.get() && // welcome not showing
                        (this.sessionsCount > 0 || !this.sessionsViewerLimited); // has sessions or is showing all sessions
            }
            // Sessions control: sidebar
            else {
                newSessionsContainerVisible =
                    !this.welcomeController?.isShowingWelcome.get() && // welcome not showing
                        !!this.lastDimensions && this.lastDimensions.width >= _a.SESSIONS_SIDEBAR_VIEW_MIN_WIDTH; // has sessions or is showing all sessions
            }
        }
        this.viewPaneContainer.classList.toggle('has-sessions-control', newSessionsContainerVisible);
        const sessionsContainerVisible = this.sessionsContainer.style.display !== 'none';
        (0, dom_js_1.setVisibility)(newSessionsContainerVisible, this.sessionsContainer);
        this.sessionsViewerVisibilityContext.set(newSessionsContainerVisible);
        return {
            changed: sessionsContainerVisible !== newSessionsContainerVisible,
            visible: newSessionsContainerVisible
        };
    }
    getFocusedSessions() {
        return this.sessionsControl?.getFocus() ?? [];
    }
    get widget() { return this._widget; }
    createChatControl(parent) {
        const chatControlsContainer = (0, dom_js_1.append)(parent, (0, dom_js_1.$)('.chat-controls-container'));
        const locationBasedColors = this.getLocationBasedColors();
        const editorOverflowWidgetsDomNode = this.layoutService.getContainer((0, dom_js_1.getWindow)(chatControlsContainer)).appendChild((0, dom_js_1.$)('.chat-editor-overflow.monaco-editor'));
        this._register((0, lifecycle_js_1.toDisposable)(() => editorOverflowWidgetsDomNode.remove()));
        // Chat Title
        this.createChatTitleControl(chatControlsContainer);
        // Chat Widget
        const scopedInstantiationService = this._register(this.instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, this.scopedContextKeyService])));
        this._widget = this._register(scopedInstantiationService.createInstance(chatWidget_js_1.ChatWidget, constants_js_1.ChatAgentLocation.Chat, { viewId: this.id }, {
            autoScroll: mode => mode !== constants_js_1.ChatModeKind.Ask,
            renderFollowups: true,
            supportsFileReferences: true,
            clear: () => this.clear(),
            rendererOptions: {
                renderTextEditsAsSummary: (uri) => {
                    return true;
                },
                referencesExpandedWhenEmptyResponse: false,
                progressMessageAtBottomOfResponse: mode => mode !== constants_js_1.ChatModeKind.Ask,
            },
            editorOverflowWidgetsDomNode,
            enableImplicitContext: true,
            enableWorkingSet: 'explicit',
            supportsChangingModes: true,
        }, {
            listForeground: theme_js_1.SIDE_BAR_FOREGROUND,
            listBackground: locationBasedColors.background,
            overlayBackground: locationBasedColors.overlayBackground,
            inputEditorBackground: locationBasedColors.background,
            resultEditorBackground: colorRegistry_js_1.editorBackground,
        }));
        this._widget.render(chatControlsContainer);
        const updateWidgetVisibility = (reader) => this._widget.setVisible(this.isBodyVisible() && !this.welcomeController?.isShowingWelcome.read(reader));
        this._register(this.onDidChangeBodyVisibility(() => updateWidgetVisibility()));
        this._register((0, observable_js_1.autorun)(reader => updateWidgetVisibility(reader)));
        return this._widget;
    }
    createChatTitleControl(parent) {
        this.titleControl = this._register(this.instantiationService.createInstance(chatViewTitleControl_js_1.ChatViewTitleControl, parent, {
            focusChat: () => this._widget.focusInput()
        }));
        this._register(this.titleControl.onDidChangeHeight(() => {
            if (this.lastDimensions) {
                this.layoutBody(this.lastDimensions.height, this.lastDimensions.width);
            }
        }));
    }
    //#endregion
    registerControlsListeners(sessionsControl, chatWidget, welcomeController) {
        // Sessions control visibility is impacted by multiple things:
        // - chat widget being in empty state or showing a chat
        // - extensions provided welcome view showing or not
        // - configuration setting
        this._register(event_js_1.Event.any(chatWidget.onDidChangeEmptyState, event_js_1.Event.fromObservable(welcomeController.isShowingWelcome), event_js_1.Event.filter(this.configurationService.onDidChangeConfiguration, e => e.affectsConfiguration(constants_js_1.ChatConfiguration.ChatViewSessionsEnabled)))(() => {
            if (this.sessionsViewerOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.Stacked) {
                sessionsControl.clearFocus(); // improve visual appearance when switching visibility by clearing focus
            }
            this.notifySessionsControlCountChanged();
        }));
        // Track the active chat model and reveal it in the sessions control if side-by-side
        this._register(chatWidget.onDidChangeViewModel(() => {
            if (this.sessionsViewerOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.Stacked) {
                return; // only reveal in side-by-side mode
            }
            const sessionResource = chatWidget.viewModel?.sessionResource;
            if (sessionResource) {
                sessionsControl.reveal(sessionResource);
            }
        }));
    }
    setupContextMenu(parent) {
        this._register((0, dom_js_1.addDisposableListener)(parent, dom_js_1.EventType.CONTEXT_MENU, e => {
            dom_js_1.EventHelper.stop(e, true);
            this.contextMenuService.showContextMenu({
                menuId: actions_js_1.MenuId.ChatWelcomeContext,
                contextKeyService: this.contextKeyService,
                getAnchor: () => new mouseEvent_js_1.StandardMouseEvent((0, dom_js_1.getWindow)(parent), e)
            });
        }));
    }
    //#region Model Management
    async applyModel() {
        const sessionResource = this.getTransferredOrPersistedSessionInfo();
        const modelRef = sessionResource ? await this.chatService.getOrRestoreSession(sessionResource) : undefined;
        await this.showModel(modelRef);
    }
    async showModel(modelRef, startNewSession = true) {
        const oldModelResource = this.modelRef.value?.object.sessionResource;
        this.modelRef.value = undefined;
        let ref;
        if (startNewSession) {
            ref = modelRef ?? (this.chatService.transferredSessionResource
                ? await this.chatService.getOrRestoreSession(this.chatService.transferredSessionResource)
                : this.chatService.startSession(constants_js_1.ChatAgentLocation.Chat));
            if (!ref) {
                throw new Error('Could not start chat session');
            }
        }
        this.modelRef.value = ref;
        const model = ref?.object;
        if (model) {
            await this.updateWidgetLockState(model.sessionResource); // Update widget lock state based on session type
            this.viewState.sessionId = model.sessionId; // remember as model to restore in view state
        }
        this._widget.setModel(model);
        // Update title control
        this.titleControl?.update(model);
        // Update the toolbar context with new sessionId
        this.updateActions();
        // Mark the old model as read when closing
        if (oldModelResource) {
            this.agentSessionsService.model.getSession(oldModelResource)?.setRead(true);
        }
        return model;
    }
    async updateWidgetLockState(sessionResource) {
        const sessionType = (0, chatUri_js_1.getChatSessionType)(sessionResource);
        if (sessionType === chatSessionsService_js_1.localChatSessionType) {
            this._widget.unlockFromCodingAgent();
            return;
        }
        let canResolve = false;
        try {
            canResolve = await this.chatSessionsService.canResolveChatSession(sessionResource);
        }
        catch (error) {
            this.logService.warn(`Failed to resolve chat session '${sessionResource.toString()}' for locking`, error);
        }
        if (!canResolve) {
            this._widget.unlockFromCodingAgent();
            return;
        }
        const contribution = this.chatSessionsService.getChatSessionContribution(sessionType);
        if (contribution) {
            this._widget.lockToCodingAgent(contribution.name, contribution.displayName, contribution.type);
        }
        else {
            this._widget.unlockFromCodingAgent();
        }
    }
    async clear() {
        // Grab the widget's latest view state because it will be loaded back into the widget
        this.updateViewState();
        await this.showModel(undefined);
        // Update the toolbar context with new sessionId
        this.updateActions();
    }
    async loadSession(sessionResource) {
        return this.progressService.withProgress({ location: chat_js_1.ChatViewId, delay: 200 }, async () => {
            let queue = Promise.resolve();
            // A delay here to avoid blinking because only Cloud sessions are slow, most others are fast
            const clearWidget = (0, async_js_1.disposableTimeout)(() => {
                // clear current model without starting a new one
                queue = this.showModel(undefined, false).then(() => { });
            }, 100);
            const sessionType = (0, chatUri_js_1.getChatSessionType)(sessionResource);
            if (sessionType !== chatSessionsService_js_1.localChatSessionType) {
                await this.chatSessionsService.canResolveChatSession(sessionResource);
            }
            const newModelRef = await this.chatService.loadSessionForResource(sessionResource, constants_js_1.ChatAgentLocation.Chat, cancellation_js_1.CancellationToken.None);
            clearWidget.dispose();
            await queue;
            return this.showModel(newModelRef);
        });
    }
    //#endregion
    focus() {
        super.focus();
        this.focusInput();
    }
    focusInput() {
        this._widget.focusInput();
    }
    focusSessions() {
        if (this.sessionsContainer?.style.display === 'none') {
            return false; // not visible
        }
        this.sessionsControl?.focus();
        return true;
    }
    //#region Layout
    layoutBody(height, width) {
        super.layoutBody(height, width);
        this.lastDimensions = { height, width };
        let remainingHeight = height;
        let remainingWidth = width;
        // Sessions Control
        const { heightReduction, widthReduction } = this.layoutSessionsControl(remainingHeight, remainingWidth);
        remainingHeight -= heightReduction;
        remainingWidth -= widthReduction;
        // Title Control
        remainingHeight -= this.titleControl?.getHeight() ?? 0;
        // Chat Widget
        this._widget.layout(remainingHeight, remainingWidth);
        // Remember last dimensions per orientation
        this.lastDimensionsPerOrientation.set(this.sessionsViewerOrientation, { height, width });
    }
    layoutSessionsControl(height, width) {
        let heightReduction = 0;
        let widthReduction = 0;
        if (!this.sessionsContainer || !this.sessionsControlContainer || !this.sessionsControl || !this.viewPaneContainer || !this.sessionsTitleContainer || !this.sessionsLinkContainer || !this.sessionsTitle || !this.sessionsLink) {
            return { heightReduction, widthReduction };
        }
        const oldSessionsViewerOrientation = this.sessionsViewerOrientation;
        let newSessionsViewerOrientation;
        switch (this.sessionsViewerOrientationConfiguration) {
            // Stacked
            case 'stacked':
                newSessionsViewerOrientation = agentSessions_js_1.AgentSessionsViewerOrientation.Stacked;
                break;
            // Update orientation based on available width
            default:
                newSessionsViewerOrientation = width >= _a.SESSIONS_SIDEBAR_VIEW_MIN_WIDTH ? agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide : agentSessions_js_1.AgentSessionsViewerOrientation.Stacked;
        }
        this.sessionsViewerOrientation = newSessionsViewerOrientation;
        if (newSessionsViewerOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide) {
            this.viewPaneContainer.classList.toggle('sessions-control-orientation-sidebyside', true);
            this.viewPaneContainer.classList.toggle('sessions-control-orientation-stacked', false);
            this.sessionsViewerOrientationContext.set(agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide);
        }
        else {
            this.viewPaneContainer.classList.toggle('sessions-control-orientation-sidebyside', false);
            this.viewPaneContainer.classList.toggle('sessions-control-orientation-stacked', true);
            this.sessionsViewerOrientationContext.set(agentSessions_js_1.AgentSessionsViewerOrientation.Stacked);
        }
        // Update limited state based on orientation change
        if (oldSessionsViewerOrientation !== this.sessionsViewerOrientation) {
            const oldSessionsViewerLimited = this.sessionsViewerLimited;
            if (this.sessionsViewerOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide) {
                this.sessionsViewerLimited = false; // side by side always shows all
            }
            else {
                this.sessionsViewerLimited = this.viewState.sessionsViewerLimited ?? true;
            }
            let updatePromise;
            if (oldSessionsViewerLimited !== this.sessionsViewerLimited) {
                updatePromise = this.notifySessionsControlLimitedChanged(false /* already in layout */, true /* update */);
            }
            else {
                updatePromise = this.sessionsControl?.update(); // still need to update for section visibility
            }
            // Switching to side-by-side, reveal the current session after elements have loaded
            if (this.sessionsViewerOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide) {
                updatePromise.then(() => {
                    const sessionResource = this._widget?.viewModel?.sessionResource;
                    if (sessionResource) {
                        this.sessionsControl?.reveal(sessionResource);
                    }
                });
            }
        }
        // Ensure visibility is in sync before we layout
        const { visible: sessionsContainerVisible } = this.updateSessionsControlVisibility();
        if (!sessionsContainerVisible) {
            return { heightReduction: 0, widthReduction: 0 };
        }
        let availableSessionsHeight = height - this.sessionsTitleContainer.offsetHeight - this.sessionsLinkContainer.offsetHeight;
        if (this.sessionsViewerOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.Stacked) {
            availableSessionsHeight -= _a.MIN_CHAT_WIDGET_HEIGHT; // always reserve some space for chat input
        }
        // Show as sidebar
        if (this.sessionsViewerOrientation === agentSessions_js_1.AgentSessionsViewerOrientation.SideBySide) {
            this.sessionsControlContainer.style.height = `${availableSessionsHeight}px`;
            this.sessionsControlContainer.style.width = `${_a.SESSIONS_SIDEBAR_WIDTH}px`;
            this.sessionsControl.layout(availableSessionsHeight, _a.SESSIONS_SIDEBAR_WIDTH);
            heightReduction = 0; // side by side to chat widget
            widthReduction = this.sessionsContainer.offsetWidth;
        }
        // Show stacked (grows with the number of items displayed)
        else {
            let sessionsHeight;
            if (this.sessionsViewerLimited) {
                sessionsHeight = this.sessionsCount * agentSessionsViewer_js_1.AgentSessionsListDelegate.ITEM_HEIGHT;
            }
            else {
                sessionsHeight = (_a.SESSIONS_LIMIT * 2 /* expand a bit to indicate more items */) * agentSessionsViewer_js_1.AgentSessionsListDelegate.ITEM_HEIGHT;
            }
            sessionsHeight = Math.min(availableSessionsHeight, sessionsHeight);
            this.sessionsControlContainer.style.height = `${sessionsHeight}px`;
            this.sessionsControlContainer.style.width = ``;
            this.sessionsControl.layout(sessionsHeight, width);
            heightReduction = this.sessionsContainer.offsetHeight;
            widthReduction = 0; // stacked on top of the chat widget
        }
        return { heightReduction, widthReduction };
    }
    getLastDimensions(orientation) {
        return this.lastDimensionsPerOrientation.get(orientation);
    }
    //#endregion
    saveState() {
        // Don't do saveState when no widget, or no viewModel in which case
        // the state has not yet been restored - in that case the default
        // state would overwrite the real state
        if (this._widget?.viewModel) {
            this._widget.saveState();
            this.updateViewState();
            this.memento.saveMemento();
        }
        super.saveState();
    }
    updateViewState(viewState) {
        const newViewState = viewState ?? this._widget.getViewState();
        if (newViewState) {
            for (const [key, value] of Object.entries(newViewState)) {
                this.viewState[key] = value; // Assign all props to the memento so they get saved
            }
        }
    }
    shouldShowWelcome() {
        const noPersistedSessions = !this.chatService.hasSessions();
        const hasCoreAgent = this.chatAgentService.getAgents().some(agent => agent.isCore && agent.locations.includes(constants_js_1.ChatAgentLocation.Chat));
        const hasDefaultAgent = this.chatAgentService.getDefaultAgent(constants_js_1.ChatAgentLocation.Chat) !== undefined; // only false when Hide AI Features has run and unregistered the setup agents
        const shouldShow = !hasCoreAgent && (!hasDefaultAgent || !this._widget?.viewModel && noPersistedSessions);
        this.logService.trace(`ChatViewPane#shouldShowWelcome() = ${shouldShow}: hasCoreAgent=${hasCoreAgent} hasDefaultAgent=${hasDefaultAgent} || noViewModel=${!this._widget?.viewModel} && noPersistedSessions=${noPersistedSessions}`);
        return !!shouldShow;
    }
    getActionsContext() {
        return this._widget?.viewModel ? {
            sessionResource: this._widget.viewModel.sessionResource,
            $mid: marshallingIds_js_1.MarshalledId.ChatViewContext
        } : undefined;
    }
}
exports.ChatViewPane = ChatViewPane;
_a = ChatViewPane;
//#region Sessions Control
ChatViewPane.SESSIONS_LIMIT = 3;
ChatViewPane.SESSIONS_SIDEBAR_WIDTH = 300;
ChatViewPane.SESSIONS_SIDEBAR_VIEW_MIN_WIDTH = 300 /* default chat width */ + _a.SESSIONS_SIDEBAR_WIDTH;
//#endregion
//#region Chat Control
ChatViewPane.MIN_CHAT_WIDGET_HEIGHT = 120;
