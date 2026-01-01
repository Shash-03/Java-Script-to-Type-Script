"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtensionAccessibilityHelpDialogContribution = void 0;
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const accessibleView_js_1 = require("../../../../platform/accessibility/browser/accessibleView.js");
const accessibleViewRegistry_js_1 = require("../../../../platform/accessibility/browser/accessibleViewRegistry.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
const views_js_1 = require("../../../common/views.js");
const viewsService_js_1 = require("../../../services/views/common/viewsService.js");
class ExtensionAccessibilityHelpDialogContribution extends lifecycle_js_1.Disposable {
    constructor(keybindingService) {
        super();
        this._viewHelpDialogMap = this._register(new lifecycle_js_1.DisposableMap());
        this._register(platform_js_1.Registry.as(views_js_1.Extensions.ViewsRegistry).onViewsRegistered(e => {
            for (const view of e) {
                for (const viewDescriptor of view.views) {
                    if (viewDescriptor.accessibilityHelpContent) {
                        this._viewHelpDialogMap.set(viewDescriptor.id, registerAccessibilityHelpAction(keybindingService, viewDescriptor));
                    }
                }
            }
        }));
        this._register(platform_js_1.Registry.as(views_js_1.Extensions.ViewsRegistry).onViewsDeregistered(e => {
            for (const viewDescriptor of e.views) {
                if (viewDescriptor.accessibilityHelpContent) {
                    this._viewHelpDialogMap.get(viewDescriptor.id)?.dispose();
                }
            }
        }));
    }
}
exports.ExtensionAccessibilityHelpDialogContribution = ExtensionAccessibilityHelpDialogContribution;
ExtensionAccessibilityHelpDialogContribution.ID = 'extensionAccessibilityHelpDialogContribution';
function registerAccessibilityHelpAction(keybindingService, viewDescriptor) {
    const disposableStore = new lifecycle_js_1.DisposableStore();
    const content = viewDescriptor.accessibilityHelpContent?.value;
    if (!content) {
        throw new Error('No content provided for the accessibility help dialog');
    }
    disposableStore.add(accessibleViewRegistry_js_1.AccessibleViewRegistry.register({
        priority: 95,
        name: viewDescriptor.id,
        type: accessibleView_js_1.AccessibleViewType.Help,
        when: contextkeys_js_1.FocusedViewContext.isEqualTo(viewDescriptor.id),
        getProvider: (accessor) => {
            const viewsService = accessor.get(viewsService_js_1.IViewsService);
            return new accessibleView_js_1.ExtensionContentProvider(viewDescriptor.id, { type: accessibleView_js_1.AccessibleViewType.Help }, () => content, () => viewsService.openView(viewDescriptor.id, true));
        },
    }));
    disposableStore.add(keybindingService.onDidUpdateKeybindings(() => {
        disposableStore.clear();
        disposableStore.add(registerAccessibilityHelpAction(keybindingService, viewDescriptor));
    }));
    return disposableStore;
}
