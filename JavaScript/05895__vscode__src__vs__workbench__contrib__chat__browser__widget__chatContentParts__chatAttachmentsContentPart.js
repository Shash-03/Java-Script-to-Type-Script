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
exports.ChatAttachmentsContentPart = void 0;
const dom = __importStar(require("../../../../../../base/browser/dom.js"));
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const path_js_1 = require("../../../../../../base/common/path.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const range_js_1 = require("../../../../../../editor/common/core/range.js");
const labels_js_1 = require("../../../../../browser/labels.js");
const chatVariableEntries_js_1 = require("../../../common/attachments/chatVariableEntries.js");
const chatService_js_1 = require("../../../common/chatService/chatService.js");
const chatAttachmentWidgets_js_1 = require("../../attachments/chatAttachmentWidgets.js");
class ChatAttachmentsContentPart extends lifecycle_js_1.Disposable {
    constructor(options, instantiationService) {
        super();
        this.instantiationService = instantiationService;
        this.attachedContextDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this._onDidChangeVisibility = this._register(new event_js_1.Emitter());
        this._showingAll = false;
        this.variables = options.variables;
        this.contentReferences = options.contentReferences ?? [];
        this.limit = options.limit;
        this.domNode = options.domNode ?? dom.$('.chat-attached-context');
        this._contextResourceLabels = this._register(this.instantiationService.createInstance(labels_js_1.ResourceLabels, { onDidChangeVisibility: this._onDidChangeVisibility.event }));
        this.initAttachedContext(this.domNode);
        if (!this.domNode.childElementCount) {
            this.domNode = undefined;
        }
    }
    initAttachedContext(container) {
        dom.clearNode(container);
        this.attachedContextDisposables.clear();
        const visibleAttachments = this.getVisibleAttachments();
        const hasMoreAttachments = this.limit && this.variables.length > this.limit && !this._showingAll;
        for (const attachment of visibleAttachments) {
            this.renderAttachment(attachment, container);
        }
        if (hasMoreAttachments) {
            this.renderShowMoreButton(container);
        }
    }
    getVisibleAttachments() {
        if (!this.limit || this._showingAll) {
            return this.variables;
        }
        return this.variables.slice(0, this.limit);
    }
    renderShowMoreButton(container) {
        const remainingCount = this.variables.length - (this.limit ?? 0);
        // Create a button that looks like the attachment pills
        const showMoreButton = dom.$('div.chat-attached-context-attachment.chat-attachments-show-more-button');
        showMoreButton.setAttribute('role', 'button');
        showMoreButton.setAttribute('tabindex', '0');
        showMoreButton.style.cursor = 'pointer';
        // Add pill icon (ellipsis)
        const pillIcon = dom.$('div.chat-attached-context-pill', {}, dom.$('span.codicon.codicon-ellipsis'));
        // Add text label
        const textLabel = dom.$('span.chat-attached-context-custom-text');
        textLabel.textContent = `${remainingCount} more`;
        showMoreButton.appendChild(pillIcon);
        showMoreButton.appendChild(textLabel);
        // Add click and keyboard event handlers
        const clickHandler = () => {
            this._showingAll = true;
            this.initAttachedContext(container);
        };
        this.attachedContextDisposables.add(dom.addDisposableListener(showMoreButton, 'click', clickHandler));
        this.attachedContextDisposables.add(dom.addDisposableListener(showMoreButton, 'keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                clickHandler();
            }
        }));
        container.appendChild(showMoreButton);
        this.attachedContextDisposables.add({ dispose: () => showMoreButton.remove() });
    }
    renderAttachment(attachment, container) {
        const resource = uri_js_1.URI.isUri(attachment.value) ? attachment.value : attachment.value && typeof attachment.value === 'object' && 'uri' in attachment.value && uri_js_1.URI.isUri(attachment.value.uri) ? attachment.value.uri : undefined;
        const range = attachment.value && typeof attachment.value === 'object' && 'range' in attachment.value && range_js_1.Range.isIRange(attachment.value.range) ? attachment.value.range : undefined;
        const correspondingContentReference = this.contentReferences.find((ref) => (typeof ref.reference === 'object' && 'variableName' in ref.reference && ref.reference.variableName === attachment.name) || (uri_js_1.URI.isUri(ref.reference) && (0, path_js_1.basename)(ref.reference.path) === attachment.name));
        const isAttachmentOmitted = correspondingContentReference?.options?.status?.kind === chatService_js_1.ChatResponseReferencePartStatusKind.Omitted;
        const isAttachmentPartialOrOmitted = isAttachmentOmitted || correspondingContentReference?.options?.status?.kind === chatService_js_1.ChatResponseReferencePartStatusKind.Partial;
        let widget;
        if (attachment.kind === 'tool' || attachment.kind === 'toolset') {
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.ToolSetOrToolItemAttachmentWidget, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if ((0, chatVariableEntries_js_1.isElementVariableEntry)(attachment)) {
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.ElementChatAttachmentWidget, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if ((0, chatVariableEntries_js_1.isImageVariableEntry)(attachment)) {
            attachment.omittedState = isAttachmentPartialOrOmitted ? chatVariableEntries_js_1.OmittedState.Full : attachment.omittedState;
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.ImageAttachmentWidget, resource, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if ((0, chatVariableEntries_js_1.isPromptFileVariableEntry)(attachment)) {
            if (attachment.automaticallyAdded) {
                return; // Skip automatically added prompt files
            }
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.PromptFileAttachmentWidget, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if ((0, chatVariableEntries_js_1.isPromptTextVariableEntry)(attachment)) {
            if (attachment.automaticallyAdded) {
                return; // Skip automatically added prompt text
            }
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.PromptTextAttachmentWidget, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if (resource && (attachment.kind === 'file' || attachment.kind === 'directory')) {
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.FileAttachmentWidget, resource, range, attachment, correspondingContentReference, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if ((0, chatVariableEntries_js_1.isTerminalVariableEntry)(attachment)) {
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.TerminalCommandAttachmentWidget, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if ((0, chatVariableEntries_js_1.isPasteVariableEntry)(attachment)) {
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.PasteAttachmentWidget, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if (resource && (0, chatVariableEntries_js_1.isNotebookOutputVariableEntry)(attachment)) {
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.NotebookCellOutputChatAttachmentWidget, resource, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if ((0, chatVariableEntries_js_1.isSCMHistoryItemVariableEntry)(attachment)) {
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.SCMHistoryItemAttachmentWidget, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if ((0, chatVariableEntries_js_1.isSCMHistoryItemChangeVariableEntry)(attachment)) {
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.SCMHistoryItemChangeAttachmentWidget, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if ((0, chatVariableEntries_js_1.isSCMHistoryItemChangeRangeVariableEntry)(attachment)) {
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.SCMHistoryItemChangeRangeAttachmentWidget, attachment, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        else if ((0, chatVariableEntries_js_1.isWorkspaceVariableEntry)(attachment)) {
            // skip workspace attachments
            return;
        }
        else {
            widget = this.instantiationService.createInstance(chatAttachmentWidgets_js_1.DefaultChatAttachmentWidget, resource, range, attachment, correspondingContentReference, undefined, { shouldFocusClearButton: false, supportsDeletion: false }, container, this._contextResourceLabels);
        }
        let ariaLabel = null;
        if (isAttachmentPartialOrOmitted) {
            widget.element.classList.add('warning');
        }
        const description = correspondingContentReference?.options?.status?.description;
        if (isAttachmentPartialOrOmitted) {
            ariaLabel = `${ariaLabel}${description ? ` ${description}` : ''}`;
            for (const selector of ['.monaco-icon-suffix-container', '.monaco-icon-name-container']) {
                // eslint-disable-next-line no-restricted-syntax
                const element = widget.label.element.querySelector(selector);
                if (element) {
                    element.classList.add('warning');
                }
            }
        }
        this._register(dom.addDisposableListener(widget.element, 'contextmenu', e => this.contextMenuHandler?.(attachment, e)));
        if (this.attachedContextDisposables.isDisposed) {
            widget.dispose();
            return;
        }
        if (ariaLabel) {
            widget.element.ariaLabel = ariaLabel;
        }
        this.attachedContextDisposables.add(widget);
    }
}
exports.ChatAttachmentsContentPart = ChatAttachmentsContentPart;
