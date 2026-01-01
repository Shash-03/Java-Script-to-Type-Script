"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatCollapsibleContentPart = void 0;
const dom_js_1 = require("../../../../../../base/browser/dom.js");
const button_js_1 = require("../../../../../../base/browser/ui/button/button.js");
const codicons_js_1 = require("../../../../../../base/common/codicons.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const chatInlineAnchorWidget_js_1 = require("./chatInlineAnchorWidget.js");
class ChatCollapsibleContentPart extends lifecycle_js_1.Disposable {
    constructor(title, context) {
        super();
        this.title = title;
        this.context = context;
        this._renderedTitleWithWidgets = this._register(new lifecycle_js_1.MutableDisposable());
        this._onDidChangeHeight = this._register(new event_js_1.Emitter());
        this.onDidChangeHeight = this._onDidChangeHeight.event;
        this._isExpanded = (0, observable_js_1.observableValue)(this, false);
        this.hasFollowingContent = this.context.contentIndex + 1 < this.context.content.length;
    }
    get domNode() {
        this._domNode ?? (this._domNode = this.init());
        return this._domNode;
    }
    init() {
        const referencesLabel = this.title;
        const buttonElement = (0, dom_js_1.$)('.chat-used-context-label', undefined);
        const collapseButton = this._register(new button_js_1.ButtonWithIcon(buttonElement, {
            buttonBackground: undefined,
            buttonBorder: undefined,
            buttonForeground: undefined,
            buttonHoverBackground: undefined,
            buttonSecondaryBackground: undefined,
            buttonSecondaryForeground: undefined,
            buttonSecondaryHoverBackground: undefined,
            buttonSeparator: undefined
        }));
        this._collapseButton = collapseButton;
        this._domNode = (0, dom_js_1.$)('.chat-used-context', undefined, buttonElement);
        collapseButton.label = referencesLabel;
        this._register(collapseButton.onDidClick(() => {
            const value = this._isExpanded.get();
            this._isExpanded.set(!value, undefined);
        }));
        this._register((0, observable_js_1.autorun)(r => {
            const expanded = this._isExpanded.read(r);
            collapseButton.icon = expanded ? codicons_js_1.Codicon.chevronDown : codicons_js_1.Codicon.chevronRight;
            this._domNode?.classList.toggle('chat-used-context-collapsed', !expanded);
            this.updateAriaLabel(collapseButton.element, typeof referencesLabel === 'string' ? referencesLabel : referencesLabel.value, expanded);
            if (this._domNode?.isConnected) {
                queueMicrotask(() => {
                    this._onDidChangeHeight.fire();
                });
            }
        }));
        const content = this.initContent();
        this._domNode.appendChild(content);
        return this._domNode;
    }
    updateAriaLabel(element, label, expanded) {
        element.ariaLabel = label;
        element.ariaExpanded = String(expanded);
    }
    addDisposable(disposable) {
        this._register(disposable);
    }
    get expanded() {
        return this._isExpanded;
    }
    isExpanded() {
        return this._isExpanded.get();
    }
    setExpanded(value) {
        this._isExpanded.set(value, undefined);
    }
    setTitle(title) {
        this.title = title;
        if (this._collapseButton) {
            this._collapseButton.label = title;
            this.updateAriaLabel(this._collapseButton.element, title, this.isExpanded());
        }
    }
    // Render collapsible dropdown title with widgets
    setTitleWithWidgets(content, instantiationService, chatMarkdownAnchorService, chatContentMarkdownRenderer) {
        if (this._store.isDisposed || !this._collapseButton) {
            return;
        }
        const result = chatContentMarkdownRenderer.render(content);
        result.element.classList.add('collapsible-title-content');
        (0, chatInlineAnchorWidget_js_1.renderFileWidgets)(result.element, instantiationService, chatMarkdownAnchorService, this._store);
        const labelElement = this._collapseButton.labelElement;
        labelElement.textContent = '';
        labelElement.appendChild(result.element);
        const textContent = result.element.textContent || '';
        this.updateAriaLabel(this._collapseButton.element, textContent, this.isExpanded());
        this._renderedTitleWithWidgets.value = result;
    }
}
exports.ChatCollapsibleContentPart = ChatCollapsibleContentPart;
