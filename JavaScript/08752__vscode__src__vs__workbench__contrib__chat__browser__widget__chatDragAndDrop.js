"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatDragAndDrop = void 0;
const dnd_js_1 = require("../../../../../base/browser/dnd.js");
const dom_js_1 = require("../../../../../base/browser/dom.js");
const iconLabels_js_1 = require("../../../../../base/browser/ui/iconLabel/iconLabels.js");
const arrays_js_1 = require("../../../../../base/common/arrays.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const dataTransfer_js_1 = require("../../../../../base/common/dataTransfer.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const mime_js_1 = require("../../../../../base/common/mime.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const nls_js_1 = require("../../../../../nls.js");
const dnd_js_2 = require("../../../../../platform/dnd/browser/dnd.js");
const themeService_js_1 = require("../../../../../platform/theme/common/themeService.js");
const extensions_js_1 = require("../../../../services/extensions/common/extensions.js");
const scmHistoryChatContext_js_1 = require("../../../scm/browser/scmHistoryChatContext.js");
const chatImageUtils_js_1 = require("../chatImageUtils.js");
var ChatDragAndDropType;
(function (ChatDragAndDropType) {
    ChatDragAndDropType[ChatDragAndDropType["FILE_INTERNAL"] = 0] = "FILE_INTERNAL";
    ChatDragAndDropType[ChatDragAndDropType["FILE_EXTERNAL"] = 1] = "FILE_EXTERNAL";
    ChatDragAndDropType[ChatDragAndDropType["FOLDER"] = 2] = "FOLDER";
    ChatDragAndDropType[ChatDragAndDropType["IMAGE"] = 3] = "IMAGE";
    ChatDragAndDropType[ChatDragAndDropType["SYMBOL"] = 4] = "SYMBOL";
    ChatDragAndDropType[ChatDragAndDropType["HTML"] = 5] = "HTML";
    ChatDragAndDropType[ChatDragAndDropType["MARKER"] = 6] = "MARKER";
    ChatDragAndDropType[ChatDragAndDropType["NOTEBOOK_CELL_OUTPUT"] = 7] = "NOTEBOOK_CELL_OUTPUT";
    ChatDragAndDropType[ChatDragAndDropType["SCM_HISTORY_ITEM"] = 8] = "SCM_HISTORY_ITEM";
})(ChatDragAndDropType || (ChatDragAndDropType = {}));
const IMAGE_DATA_REGEX = /^data:image\/[a-z]+;base64,/;
const URL_REGEX = /^https?:\/\/.+/;
class ChatDragAndDrop extends themeService_js_1.Themable {
    constructor(widgetRef, attachmentModel, styles, themeService, extensionService, webContentExtractorService, logService, chatAttachmentResolveService) {
        super(themeService);
        this.widgetRef = widgetRef;
        this.attachmentModel = attachmentModel;
        this.styles = styles;
        this.extensionService = extensionService;
        this.webContentExtractorService = webContentExtractorService;
        this.logService = logService;
        this.chatAttachmentResolveService = chatAttachmentResolveService;
        this.overlays = new Map();
        this.overlayTextBackground = '';
        this.disableOverlay = false;
        this.currentActiveTarget = undefined;
        this.updateStyles();
        this._register((0, lifecycle_js_1.toDisposable)(() => {
            this.overlays.forEach(({ overlay, disposable }) => {
                disposable.dispose();
                overlay.remove();
            });
            this.overlays.clear();
            this.currentActiveTarget = undefined;
            this.overlayText?.remove();
            this.overlayText = undefined;
        }));
    }
    addOverlay(target, overlayContainer) {
        this.removeOverlay(target);
        const { overlay, disposable } = this.createOverlay(target, overlayContainer);
        this.overlays.set(target, { overlay, disposable });
    }
    removeOverlay(target) {
        if (this.currentActiveTarget === target) {
            this.currentActiveTarget = undefined;
        }
        const existingOverlay = this.overlays.get(target);
        if (existingOverlay) {
            existingOverlay.overlay.remove();
            existingOverlay.disposable.dispose();
            this.overlays.delete(target);
        }
    }
    setDisabledOverlay(disable) {
        this.disableOverlay = disable;
    }
    createOverlay(target, overlayContainer) {
        const overlay = document.createElement('div');
        overlay.classList.add('chat-dnd-overlay');
        this.updateOverlayStyles(overlay);
        overlayContainer.appendChild(overlay);
        const disposable = new dom_js_1.DragAndDropObserver(target, {
            onDragOver: (e) => {
                if (this.disableOverlay) {
                    return;
                }
                e.stopPropagation();
                e.preventDefault();
                if (target === this.currentActiveTarget) {
                    return;
                }
                if (this.currentActiveTarget) {
                    this.setOverlay(this.currentActiveTarget, undefined);
                }
                this.currentActiveTarget = target;
                this.onDragEnter(e, target);
            },
            onDragLeave: (e) => {
                if (this.disableOverlay) {
                    return;
                }
                if (target === this.currentActiveTarget) {
                    this.currentActiveTarget = undefined;
                }
                this.onDragLeave(e, target);
            },
            onDrop: (e) => {
                if (this.disableOverlay) {
                    return;
                }
                e.stopPropagation();
                e.preventDefault();
                if (target !== this.currentActiveTarget) {
                    return;
                }
                this.currentActiveTarget = undefined;
                this.onDrop(e, target);
            },
        });
        return { overlay, disposable };
    }
    onDragEnter(e, target) {
        const estimatedDropType = this.guessDropType(e);
        this.updateDropFeedback(e, target, estimatedDropType);
    }
    onDragLeave(e, target) {
        this.updateDropFeedback(e, target, undefined);
    }
    onDrop(e, target) {
        this.updateDropFeedback(e, target, undefined);
        this.drop(e);
    }
    async drop(e) {
        const contexts = await this.resolveAttachmentsFromDragEvent(e);
        if (contexts.length === 0) {
            return;
        }
        this.attachmentModel.addContext(...contexts);
    }
    updateDropFeedback(e, target, dropType) {
        const showOverlay = dropType !== undefined;
        if (e.dataTransfer) {
            e.dataTransfer.dropEffect = showOverlay ? 'copy' : 'none';
        }
        this.setOverlay(target, dropType);
    }
    guessDropType(e) {
        // This is an estimation based on the datatransfer types/items
        if ((0, dnd_js_2.containsDragType)(e, dnd_js_2.CodeDataTransfers.NOTEBOOK_CELL_OUTPUT)) {
            return ChatDragAndDropType.NOTEBOOK_CELL_OUTPUT;
        }
        else if ((0, dnd_js_2.containsDragType)(e, dnd_js_2.CodeDataTransfers.SCM_HISTORY_ITEM)) {
            return ChatDragAndDropType.SCM_HISTORY_ITEM;
        }
        else if (containsImageDragType(e)) {
            return this.extensionService.extensions.some(ext => (0, extensions_js_1.isProposedApiEnabled)(ext, 'chatReferenceBinaryData')) ? ChatDragAndDropType.IMAGE : undefined;
        }
        else if ((0, dnd_js_2.containsDragType)(e, 'text/html')) {
            return ChatDragAndDropType.HTML;
        }
        else if ((0, dnd_js_2.containsDragType)(e, dnd_js_2.CodeDataTransfers.SYMBOLS)) {
            return ChatDragAndDropType.SYMBOL;
        }
        else if ((0, dnd_js_2.containsDragType)(e, dnd_js_2.CodeDataTransfers.MARKERS)) {
            return ChatDragAndDropType.MARKER;
        }
        else if ((0, dnd_js_2.containsDragType)(e, dnd_js_1.DataTransfers.FILES)) {
            return ChatDragAndDropType.FILE_EXTERNAL;
        }
        else if ((0, dnd_js_2.containsDragType)(e, dnd_js_2.CodeDataTransfers.EDITORS)) {
            return ChatDragAndDropType.FILE_INTERNAL;
        }
        else if ((0, dnd_js_2.containsDragType)(e, mime_js_1.Mimes.uriList, dnd_js_2.CodeDataTransfers.FILES, dnd_js_1.DataTransfers.RESOURCES, dnd_js_1.DataTransfers.INTERNAL_URI_LIST)) {
            return ChatDragAndDropType.FOLDER;
        }
        return undefined;
    }
    isDragEventSupported(e) {
        // if guessed drop type is undefined, it means the drop is not supported
        const dropType = this.guessDropType(e);
        return dropType !== undefined;
    }
    getDropTypeName(type) {
        switch (type) {
            case ChatDragAndDropType.FILE_INTERNAL: return (0, nls_js_1.localize)('file', 'File');
            case ChatDragAndDropType.FILE_EXTERNAL: return (0, nls_js_1.localize)('file', 'File');
            case ChatDragAndDropType.FOLDER: return (0, nls_js_1.localize)('folder', 'Folder');
            case ChatDragAndDropType.IMAGE: return (0, nls_js_1.localize)('image', 'Image');
            case ChatDragAndDropType.SYMBOL: return (0, nls_js_1.localize)('symbol', 'Symbol');
            case ChatDragAndDropType.MARKER: return (0, nls_js_1.localize)('problem', 'Problem');
            case ChatDragAndDropType.HTML: return (0, nls_js_1.localize)('url', 'URL');
            case ChatDragAndDropType.NOTEBOOK_CELL_OUTPUT: return (0, nls_js_1.localize)('notebookOutput', 'Output');
            case ChatDragAndDropType.SCM_HISTORY_ITEM: return (0, nls_js_1.localize)('scmHistoryItem', 'Change');
        }
    }
    async resolveAttachmentsFromDragEvent(e) {
        if (!this.isDragEventSupported(e)) {
            return [];
        }
        if ((0, dnd_js_2.containsDragType)(e, dnd_js_2.CodeDataTransfers.NOTEBOOK_CELL_OUTPUT)) {
            const notebookOutputData = (0, dnd_js_2.extractNotebookCellOutputDropData)(e);
            if (notebookOutputData) {
                return this.chatAttachmentResolveService.resolveNotebookOutputAttachContext(notebookOutputData);
            }
        }
        if ((0, dnd_js_2.containsDragType)(e, dnd_js_2.CodeDataTransfers.SCM_HISTORY_ITEM)) {
            const scmHistoryItemData = (0, scmHistoryChatContext_js_1.extractSCMHistoryItemDropData)(e);
            if (scmHistoryItemData) {
                return this.chatAttachmentResolveService.resolveSourceControlHistoryItemAttachContext(scmHistoryItemData);
            }
        }
        const markerData = (0, dnd_js_2.extractMarkerDropData)(e);
        if (markerData) {
            return this.chatAttachmentResolveService.resolveMarkerAttachContext(markerData);
        }
        if ((0, dnd_js_2.containsDragType)(e, dnd_js_2.CodeDataTransfers.SYMBOLS)) {
            const symbolsData = (0, dnd_js_2.extractSymbolDropData)(e);
            return this.chatAttachmentResolveService.resolveSymbolsAttachContext(symbolsData);
        }
        const editorDragData = (0, dnd_js_2.extractEditorsDropData)(e);
        if (editorDragData.length > 0) {
            return (0, arrays_js_1.coalesce)(await Promise.all(editorDragData.map(editorInput => {
                return this.chatAttachmentResolveService.resolveEditorAttachContext(editorInput);
            })));
        }
        const internal = e.dataTransfer?.getData(dnd_js_1.DataTransfers.INTERNAL_URI_LIST);
        if (internal) {
            const uriList = dataTransfer_js_1.UriList.parse(internal);
            if (uriList.length) {
                return (0, arrays_js_1.coalesce)(await Promise.all(uriList.map(uri => this.chatAttachmentResolveService.resolveEditorAttachContext({ resource: uri_js_1.URI.parse(uri) }))));
            }
        }
        if (!(0, dnd_js_2.containsDragType)(e, dnd_js_1.DataTransfers.INTERNAL_URI_LIST) && (0, dnd_js_2.containsDragType)(e, mime_js_1.Mimes.uriList) && (((0, dnd_js_2.containsDragType)(e, mime_js_1.Mimes.html) || (0, dnd_js_2.containsDragType)(e, mime_js_1.Mimes.text) /* Text mime needed for safari support */))) {
            return this.resolveHTMLAttachContext(e);
        }
        return [];
    }
    async downloadImageAsUint8Array(url) {
        try {
            const extractedImages = await this.webContentExtractorService.readImage(uri_js_1.URI.parse(url), cancellation_js_1.CancellationToken.None);
            if (extractedImages) {
                return extractedImages.buffer;
            }
        }
        catch (error) {
            this.logService.warn('Fetch failed:', error);
        }
        // TODO: use dnd provider to insert text @justschen
        const widget = this.widgetRef();
        const selection = widget?.inputEditor.getSelection();
        if (selection && widget) {
            widget.inputEditor.executeEdits('chatInsertUrl', [{ range: selection, text: url }]);
        }
        this.logService.warn(`Image URLs must end in .jpg, .png, .gif, .webp, or .bmp. Failed to fetch image from this URL: ${url}`);
        return undefined;
    }
    async resolveHTMLAttachContext(e) {
        const existingAttachmentNames = new Set(this.attachmentModel.attachments.map(attachment => attachment.name));
        const createDisplayName = () => {
            const baseName = (0, nls_js_1.localize)('dragAndDroppedImageName', 'Image from URL');
            let uniqueName = baseName;
            let baseNameInstance = 1;
            while (existingAttachmentNames.has(uniqueName)) {
                uniqueName = `${baseName} ${++baseNameInstance}`;
            }
            existingAttachmentNames.add(uniqueName);
            return uniqueName;
        };
        const getImageTransferDataFromUrl = async (url) => {
            const resource = uri_js_1.URI.parse(url);
            if (IMAGE_DATA_REGEX.test(url)) {
                return { data: (0, chatImageUtils_js_1.convertStringToUInt8Array)(url), name: createDisplayName(), resource };
            }
            if (URL_REGEX.test(url)) {
                const data = await this.downloadImageAsUint8Array(url);
                if (data) {
                    return { data, name: createDisplayName(), resource, id: url };
                }
            }
            return undefined;
        };
        const getImageTransferDataFromFile = async (file) => {
            try {
                const buffer = await file.arrayBuffer();
                return { data: new Uint8Array(buffer), name: createDisplayName() };
            }
            catch (error) {
                this.logService.error('Error reading file:', error);
            }
            return undefined;
        };
        const imageTransferData = [];
        // Image Web File Drag and Drop
        const imageFiles = extractImageFilesFromDragEvent(e);
        if (imageFiles.length) {
            const imageTransferDataFromFiles = await Promise.all(imageFiles.map(file => getImageTransferDataFromFile(file)));
            imageTransferData.push(...imageTransferDataFromFiles.filter(data => !!data));
        }
        // Image Web URL Drag and Drop
        const imageUrls = extractUrlsFromDragEvent(e);
        if (imageUrls.length) {
            const imageTransferDataFromUrl = await Promise.all(imageUrls.map(getImageTransferDataFromUrl));
            imageTransferData.push(...imageTransferDataFromUrl.filter(data => !!data));
        }
        return await this.chatAttachmentResolveService.resolveImageAttachContext(imageTransferData);
    }
    setOverlay(target, type) {
        // Remove any previous overlay text
        this.overlayText?.remove();
        this.overlayText = undefined;
        const { overlay } = this.overlays.get(target);
        if (type !== undefined) {
            // Render the overlay text
            const iconAndtextElements = (0, iconLabels_js_1.renderLabelWithIcons)(`$(${codicons_js_1.Codicon.attach.id}) ${this.getOverlayText(type)}`);
            const htmlElements = iconAndtextElements.map(element => {
                if (typeof element === 'string') {
                    return (0, dom_js_1.$)('span.overlay-text', undefined, element);
                }
                return element;
            });
            this.overlayText = (0, dom_js_1.$)('span.attach-context-overlay-text', undefined, ...htmlElements);
            this.overlayText.style.backgroundColor = this.overlayTextBackground;
            overlay.appendChild(this.overlayText);
        }
        overlay.classList.toggle('visible', type !== undefined);
    }
    getOverlayText(type) {
        const typeName = this.getDropTypeName(type);
        return (0, nls_js_1.localize)('attacAsContext', 'Attach {0} as Context', typeName);
    }
    updateOverlayStyles(overlay) {
        overlay.style.backgroundColor = this.getColor(this.styles.overlayBackground) || '';
        overlay.style.color = this.getColor(this.styles.listForeground) || '';
    }
    updateStyles() {
        this.overlays.forEach(overlay => this.updateOverlayStyles(overlay.overlay));
        this.overlayTextBackground = this.getColor(this.styles.listBackground) || '';
    }
}
exports.ChatDragAndDrop = ChatDragAndDrop;
function containsImageDragType(e) {
    // Image detection should not have false positives, only false negatives are allowed
    if ((0, dnd_js_2.containsDragType)(e, 'image')) {
        return true;
    }
    if ((0, dnd_js_2.containsDragType)(e, dnd_js_1.DataTransfers.FILES)) {
        const files = e.dataTransfer?.files;
        if (files && files.length > 0) {
            return Array.from(files).some(file => file.type.startsWith('image/'));
        }
        const items = e.dataTransfer?.items;
        if (items && items.length > 0) {
            return Array.from(items).some(item => item.type.startsWith('image/'));
        }
    }
    return false;
}
function extractUrlsFromDragEvent(e, logService) {
    const textUrl = e.dataTransfer?.getData('text/uri-list');
    if (textUrl) {
        try {
            const urls = dataTransfer_js_1.UriList.parse(textUrl);
            if (urls.length > 0) {
                return urls;
            }
        }
        catch (error) {
            logService?.error('Error parsing URI list:', error);
            return [];
        }
    }
    return [];
}
function extractImageFilesFromDragEvent(e) {
    const files = e.dataTransfer?.files;
    if (!files) {
        return [];
    }
    return Array.from(files).filter(file => file.type.startsWith('image/'));
}
