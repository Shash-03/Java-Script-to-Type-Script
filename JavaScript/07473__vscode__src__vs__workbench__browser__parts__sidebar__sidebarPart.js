"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.SidebarPart = void 0;
require("./media/sidebarpart.css");
require("./sidebarActions.js");
const layoutService_js_1 = require("../../../services/layout/browser/layoutService.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const colorRegistry_js_1 = require("../../../../platform/theme/common/colorRegistry.js");
const theme_js_1 = require("../../../common/theme.js");
const contextview_js_1 = require("../../../../base/browser/ui/contextview/contextview.js");
const grid_js_1 = require("../../../../base/browser/ui/grid/grid.js");
const types_js_1 = require("../../../../base/common/types.js");
const paneCompositePart_js_1 = require("../paneCompositePart.js");
const activitybarPart_js_1 = require("../activitybar/activitybarPart.js");
const actionbar_js_1 = require("../../../../base/browser/ui/actionbar/actionbar.js");
const hoverWidget_js_1 = require("../../../../base/browser/ui/hover/hoverWidget.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const actions_js_2 = require("../../../../base/common/actions.js");
const layoutActions_js_1 = require("../../actions/layoutActions.js");
const nls_js_1 = require("../../../../nls.js");
class SidebarPart extends paneCompositePart_js_1.AbstractPaneCompositePart {
    get snap() { return true; }
    get preferredWidth() {
        const viewlet = this.getActivePaneComposite();
        if (!viewlet) {
            return undefined;
        }
        const width = viewlet.getOptimalWidth();
        if (typeof width !== 'number') {
            return undefined;
        }
        return Math.max(width, 300);
    }
    //#endregion
    constructor(notificationService, storageService, contextMenuService, layoutService, keybindingService, hoverService, instantiationService, themeService, viewDescriptorService, contextKeyService, extensionService, configurationService, menuService) {
        super(layoutService_js_1.Parts.SIDEBAR_PART, { hasTitle: true, trailingSeparator: false, borderWidth: () => (this.getColor(theme_js_1.SIDE_BAR_BORDER) || this.getColor(colorRegistry_js_1.contrastBorder)) ? 1 : 0 }, SidebarPart.activeViewletSettingsKey, contextkeys_js_1.ActiveViewletContext.bindTo(contextKeyService), contextkeys_js_1.SidebarFocusContext.bindTo(contextKeyService), 'sideBar', 'viewlet', theme_js_1.SIDE_BAR_TITLE_FOREGROUND, theme_js_1.SIDE_BAR_TITLE_BORDER, notificationService, storageService, contextMenuService, layoutService, keybindingService, hoverService, instantiationService, themeService, viewDescriptorService, contextKeyService, extensionService, menuService);
        this.configurationService = configurationService;
        //#region IView
        this.minimumWidth = 170;
        this.maximumWidth = Number.POSITIVE_INFINITY;
        this.minimumHeight = 0;
        this.maximumHeight = Number.POSITIVE_INFINITY;
        this.priority = grid_js_1.LayoutPriority.Low;
        this.activityBarPart = this._register(this.instantiationService.createInstance(activitybarPart_js_1.ActivitybarPart, this));
        this.rememberActivityBarVisiblePosition();
        this._register(configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION)) {
                this.onDidChangeActivityBarLocation();
            }
        }));
        this.registerActions();
    }
    onDidChangeActivityBarLocation() {
        this.activityBarPart.hide();
        this.updateCompositeBar();
        const id = this.getActiveComposite()?.getId();
        if (id) {
            this.onTitleAreaUpdate(id);
        }
        if (this.shouldShowActivityBar()) {
            this.activityBarPart.show();
        }
        this.rememberActivityBarVisiblePosition();
    }
    updateStyles() {
        super.updateStyles();
        const container = (0, types_js_1.assertReturnsDefined)(this.getContainer());
        container.style.backgroundColor = this.getColor(theme_js_1.SIDE_BAR_BACKGROUND) || '';
        container.style.color = this.getColor(theme_js_1.SIDE_BAR_FOREGROUND) || '';
        const borderColor = this.getColor(theme_js_1.SIDE_BAR_BORDER) || this.getColor(colorRegistry_js_1.contrastBorder);
        const isPositionLeft = this.layoutService.getSideBarPosition() === layoutService_js_1.Position.LEFT;
        container.style.borderRightWidth = borderColor && isPositionLeft ? '1px' : '';
        container.style.borderRightStyle = borderColor && isPositionLeft ? 'solid' : '';
        container.style.borderRightColor = isPositionLeft ? borderColor || '' : '';
        container.style.borderLeftWidth = borderColor && !isPositionLeft ? '1px' : '';
        container.style.borderLeftStyle = borderColor && !isPositionLeft ? 'solid' : '';
        container.style.borderLeftColor = !isPositionLeft ? borderColor || '' : '';
        container.style.outlineColor = this.getColor(theme_js_1.SIDE_BAR_DRAG_AND_DROP_BACKGROUND) ?? '';
    }
    layout(width, height, top, left) {
        if (!this.layoutService.isVisible(layoutService_js_1.Parts.SIDEBAR_PART)) {
            return;
        }
        super.layout(width, height, top, left);
    }
    getTitleAreaDropDownAnchorAlignment() {
        return this.layoutService.getSideBarPosition() === layoutService_js_1.Position.LEFT ? contextview_js_1.AnchorAlignment.LEFT : contextview_js_1.AnchorAlignment.RIGHT;
    }
    createCompositeBar() {
        return this.instantiationService.createInstance(activitybarPart_js_1.ActivityBarCompositeBar, this.getCompositeBarOptions(), this.partId, this, false);
    }
    getCompositeBarOptions() {
        return {
            partContainerClass: 'sidebar',
            pinnedViewContainersKey: activitybarPart_js_1.ActivitybarPart.pinnedViewContainersKey,
            placeholderViewContainersKey: activitybarPart_js_1.ActivitybarPart.placeholderViewContainersKey,
            viewContainersWorkspaceStateKey: activitybarPart_js_1.ActivitybarPart.viewContainersWorkspaceStateKey,
            icon: true,
            orientation: actionbar_js_1.ActionsOrientation.HORIZONTAL,
            recomputeSizes: true,
            activityHoverOptions: {
                position: () => this.getCompositeBarPosition() === paneCompositePart_js_1.CompositeBarPosition.BOTTOM ? hoverWidget_js_1.HoverPosition.ABOVE : hoverWidget_js_1.HoverPosition.BELOW,
            },
            fillExtraContextMenuActions: actions => {
                if (this.getCompositeBarPosition() === paneCompositePart_js_1.CompositeBarPosition.TITLE) {
                    const viewsSubmenuAction = this.getViewsSubmenuAction();
                    if (viewsSubmenuAction) {
                        actions.push(new actions_js_2.Separator());
                        actions.push(viewsSubmenuAction);
                    }
                }
            },
            compositeSize: 0,
            iconSize: 16,
            overflowActionSize: 30,
            colors: theme => ({
                activeBackgroundColor: theme.getColor(theme_js_1.SIDE_BAR_BACKGROUND),
                inactiveBackgroundColor: theme.getColor(theme_js_1.SIDE_BAR_BACKGROUND),
                activeBorderBottomColor: theme.getColor(theme_js_1.ACTIVITY_BAR_TOP_ACTIVE_BORDER),
                activeForegroundColor: theme.getColor(theme_js_1.ACTIVITY_BAR_TOP_FOREGROUND),
                inactiveForegroundColor: theme.getColor(theme_js_1.ACTIVITY_BAR_TOP_INACTIVE_FOREGROUND),
                badgeBackground: theme.getColor(theme_js_1.ACTIVITY_BAR_BADGE_BACKGROUND),
                badgeForeground: theme.getColor(theme_js_1.ACTIVITY_BAR_BADGE_FOREGROUND),
                dragAndDropBorder: theme.getColor(theme_js_1.ACTIVITY_BAR_TOP_DRAG_AND_DROP_BORDER)
            }),
            compact: true
        };
    }
    shouldShowCompositeBar() {
        const activityBarPosition = this.configurationService.getValue(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION);
        return activityBarPosition === layoutService_js_1.ActivityBarPosition.TOP || activityBarPosition === layoutService_js_1.ActivityBarPosition.BOTTOM;
    }
    shouldShowActivityBar() {
        if (this.shouldShowCompositeBar()) {
            return false;
        }
        return this.configurationService.getValue(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION) !== layoutService_js_1.ActivityBarPosition.HIDDEN;
    }
    getCompositeBarPosition() {
        const activityBarPosition = this.configurationService.getValue(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION);
        switch (activityBarPosition) {
            case layoutService_js_1.ActivityBarPosition.TOP: return paneCompositePart_js_1.CompositeBarPosition.TOP;
            case layoutService_js_1.ActivityBarPosition.BOTTOM: return paneCompositePart_js_1.CompositeBarPosition.BOTTOM;
            case layoutService_js_1.ActivityBarPosition.HIDDEN:
            case layoutService_js_1.ActivityBarPosition.DEFAULT: // noop
            default: return paneCompositePart_js_1.CompositeBarPosition.TITLE;
        }
    }
    rememberActivityBarVisiblePosition() {
        const activityBarPosition = this.configurationService.getValue(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION);
        if (activityBarPosition !== layoutService_js_1.ActivityBarPosition.HIDDEN) {
            this.storageService.store(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION, activityBarPosition, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.USER);
        }
    }
    getRememberedActivityBarVisiblePosition() {
        const activityBarPosition = this.storageService.get(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION, storage_js_1.StorageScope.PROFILE);
        switch (activityBarPosition) {
            case layoutService_js_1.ActivityBarPosition.TOP: return layoutService_js_1.ActivityBarPosition.TOP;
            case layoutService_js_1.ActivityBarPosition.BOTTOM: return layoutService_js_1.ActivityBarPosition.BOTTOM;
            default: return layoutService_js_1.ActivityBarPosition.DEFAULT;
        }
    }
    getPinnedPaneCompositeIds() {
        return this.shouldShowCompositeBar() ? super.getPinnedPaneCompositeIds() : this.activityBarPart.getPinnedPaneCompositeIds();
    }
    getVisiblePaneCompositeIds() {
        return this.shouldShowCompositeBar() ? super.getVisiblePaneCompositeIds() : this.activityBarPart.getVisiblePaneCompositeIds();
    }
    getPaneCompositeIds() {
        return this.shouldShowCompositeBar() ? super.getPaneCompositeIds() : this.activityBarPart.getPaneCompositeIds();
    }
    async focusActivityBar() {
        if (this.configurationService.getValue(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION) === layoutService_js_1.ActivityBarPosition.HIDDEN) {
            await this.configurationService.updateValue(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION, this.getRememberedActivityBarVisiblePosition());
            this.onDidChangeActivityBarLocation();
        }
        if (this.shouldShowCompositeBar()) {
            this.focusCompositeBar();
        }
        else {
            if (!this.layoutService.isVisible(layoutService_js_1.Parts.ACTIVITYBAR_PART)) {
                this.layoutService.setPartHidden(false, layoutService_js_1.Parts.ACTIVITYBAR_PART);
            }
            this.activityBarPart.show(true);
        }
    }
    registerActions() {
        const that = this;
        this._register((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: layoutActions_js_1.ToggleActivityBarVisibilityActionId,
                    title: (0, nls_js_1.localize2)('toggleActivityBar', "Toggle Activity Bar Visibility"),
                });
            }
            run() {
                const value = that.configurationService.getValue(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION) === layoutService_js_1.ActivityBarPosition.HIDDEN ? that.getRememberedActivityBarVisiblePosition() : layoutService_js_1.ActivityBarPosition.HIDDEN;
                return that.configurationService.updateValue(layoutService_js_1.LayoutSettings.ACTIVITY_BAR_LOCATION, value);
            }
        }));
    }
    toJSON() {
        return {
            type: layoutService_js_1.Parts.SIDEBAR_PART
        };
    }
}
exports.SidebarPart = SidebarPart;
SidebarPart.activeViewletSettingsKey = 'workbench.sidebar.activeviewletid';
