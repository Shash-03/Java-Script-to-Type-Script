"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BannerController = void 0;
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
require("./bannerController.css");
const nls_js_1 = require("../../../../nls.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const actionbar_js_1 = require("../../../../base/browser/ui/actionbar/actionbar.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const link_js_1 = require("../../../../platform/opener/browser/link.js");
const iconRegistry_js_1 = require("../../../../platform/theme/common/iconRegistry.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const BANNER_ELEMENT_HEIGHT = 26;
class BannerController extends lifecycle_js_1.Disposable {
    constructor(_editor, instantiationService) {
        super();
        this._editor = _editor;
        this.instantiationService = instantiationService;
        this.banner = this._register(this.instantiationService.createInstance(Banner));
    }
    hide() {
        this._editor.setBanner(null, 0);
        this.banner.clear();
    }
    show(item) {
        this.banner.show({
            ...item,
            onClose: () => {
                this.hide();
                item.onClose?.();
            }
        });
        this._editor.setBanner(this.banner.element, BANNER_ELEMENT_HEIGHT);
    }
}
exports.BannerController = BannerController;
// TODO@hediet: Investigate if this can be reused by the workspace banner (bannerPart.ts).
class Banner extends lifecycle_js_1.Disposable {
    constructor(instantiationService, markdownRendererService) {
        super();
        this.instantiationService = instantiationService;
        this.markdownRendererService = markdownRendererService;
        this.element = (0, dom_js_1.$)('div.editor-banner');
        this.element.tabIndex = 0;
    }
    getAriaLabel(item) {
        if (item.ariaLabel) {
            return item.ariaLabel;
        }
        if (typeof item.message === 'string') {
            return item.message;
        }
        return undefined;
    }
    getBannerMessage(message) {
        if (typeof message === 'string') {
            const element = (0, dom_js_1.$)('span');
            element.innerText = message;
            return element;
        }
        return this.markdownRendererService.render(message).element;
    }
    clear() {
        (0, dom_js_1.clearNode)(this.element);
    }
    show(item) {
        // Clear previous item
        (0, dom_js_1.clearNode)(this.element);
        // Banner aria label
        const ariaLabel = this.getAriaLabel(item);
        if (ariaLabel) {
            this.element.setAttribute('aria-label', ariaLabel);
        }
        // Icon
        const iconContainer = (0, dom_js_1.append)(this.element, (0, dom_js_1.$)('div.icon-container'));
        iconContainer.setAttribute('aria-hidden', 'true');
        if (item.icon) {
            iconContainer.appendChild((0, dom_js_1.$)(`div${themables_js_1.ThemeIcon.asCSSSelector(item.icon)}`));
        }
        // Message
        const messageContainer = (0, dom_js_1.append)(this.element, (0, dom_js_1.$)('div.message-container'));
        messageContainer.setAttribute('aria-hidden', 'true');
        messageContainer.appendChild(this.getBannerMessage(item.message));
        // Message Actions
        this.messageActionsContainer = (0, dom_js_1.append)(this.element, (0, dom_js_1.$)('div.message-actions-container'));
        if (item.actions) {
            for (const action of item.actions) {
                this._register(this.instantiationService.createInstance(link_js_1.Link, this.messageActionsContainer, { ...action, tabIndex: -1 }, {}));
            }
        }
        // Action
        const actionBarContainer = (0, dom_js_1.append)(this.element, (0, dom_js_1.$)('div.action-container'));
        this.actionBar = this._register(new actionbar_js_1.ActionBar(actionBarContainer));
        this.actionBar.push(this._register(new actions_js_1.Action('banner.close', (0, nls_js_1.localize)('closeBanner', "Close Banner"), themables_js_1.ThemeIcon.asClassName(iconRegistry_js_1.widgetClose), true, () => {
            if (typeof item.onClose === 'function') {
                item.onClose();
            }
        })), { icon: true, label: false });
        this.actionBar.setFocusable(false);
    }
}
