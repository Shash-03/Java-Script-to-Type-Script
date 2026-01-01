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
exports.CollapsedCodeBlock = exports.ChatMarkdownContentPart = void 0;
exports.codeblockHasClosingBackticks = codeblockHasClosingBackticks;
const dom = __importStar(require("../../../../../../base/browser/dom.js"));
const markdownRenderer_js_1 = require("../../../../../../base/browser/markdownRenderer.js");
const mouseEvent_js_1 = require("../../../../../../base/browser/mouseEvent.js");
const aria_js_1 = require("../../../../../../base/browser/ui/aria/aria.js");
const hover_js_1 = require("../../../../../../base/browser/ui/hover/hover.js");
const hoverWidget_js_1 = require("../../../../../../base/browser/ui/hover/hoverWidget.js");
const scrollableElement_js_1 = require("../../../../../../base/browser/ui/scrollbar/scrollableElement.js");
const arrays_js_1 = require("../../../../../../base/common/arrays.js");
const arraysFind_js_1 = require("../../../../../../base/common/arraysFind.js");
const codicons_js_1 = require("../../../../../../base/common/codicons.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const lazy_js_1 = require("../../../../../../base/common/lazy.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const scrollable_js_1 = require("../../../../../../base/common/scrollable.js");
const strings_js_1 = require("../../../../../../base/common/strings.js");
const themables_js_1 = require("../../../../../../base/common/themables.js");
const range_js_1 = require("../../../../../../editor/common/core/range.js");
const getIconClasses_js_1 = require("../../../../../../editor/common/services/getIconClasses.js");
const textModelEditSource_js_1 = require("../../../../../../editor/common/textModelEditSource.js");
const nls_js_1 = require("../../../../../../nls.js");
const menuEntryActionViewItem_js_1 = require("../../../../../../platform/actions/browser/menuEntryActionViewItem.js");
const actions_js_1 = require("../../../../../../platform/actions/common/actions.js");
const editor_js_1 = require("../../../../../../platform/editor/browser/editor.js");
const files_js_1 = require("../../../../../../platform/files/common/files.js");
const editorService_js_1 = require("../../../../../services/editor/common/editorService.js");
const accessibilityConfiguration_js_1 = require("../../../../accessibility/browser/accessibilityConfiguration.js");
const markedKatexSupport_js_1 = require("../../../../markdown/browser/markedKatexSupport.js");
const annotations_js_1 = require("../../../common/widget/annotations.js");
const chatViewModel_js_1 = require("../../../common/model/chatViewModel.js");
const constants_js_1 = require("../../../common/constants.js");
const chatContentMarkdownRenderer_js_1 = require("../chatContentMarkdownRenderer.js");
const chatDiffBlockPart_js_1 = require("./chatDiffBlockPart.js");
const chatMarkdownDecorationsRenderer_js_1 = require("./chatMarkdownDecorationsRenderer.js");
const codeBlockPart_js_1 = require("./codeBlockPart.js");
require("./media/chatCodeBlockPill.css");
const chatExtensionsContentPart_js_1 = require("./chatExtensionsContentPart.js");
require("./media/chatMarkdownPart.css");
const $ = dom.$;
class ChatMarkdownContentPart extends lifecycle_js_1.Disposable {
    get codeblocks() {
        return this._codeblocks;
    }
    constructor(markdown, context, editorPool, fillInIncompleteTokens = false, codeBlockStartIndex = 0, renderer, markdownRenderOptions, currentWidth, codeBlockModelCollection, rendererOptions, contextKeyService, configurationService, textModelService, instantiationService, aiEditTelemetryService) {
        super();
        this.markdown = markdown;
        this.editorPool = editorPool;
        this.codeBlockModelCollection = codeBlockModelCollection;
        this.rendererOptions = rendererOptions;
        this.textModelService = textModelService;
        this.instantiationService = instantiationService;
        this.aiEditTelemetryService = aiEditTelemetryService;
        this.codeblocksPartId = String(++ChatMarkdownContentPart.ID_POOL);
        this.allRefs = [];
        this._onDidChangeHeight = this._register(new event_js_1.Emitter());
        this.onDidChangeHeight = this._onDidChangeHeight.event;
        this._codeblocks = [];
        this.mathLayoutParticipants = new Set();
        const element = context.element;
        const inUndoStop = (0, arraysFind_js_1.findLast)(context.content, e => e.kind === 'undoStop', context.contentIndex)?.id;
        // We release editors in order so that it's more likely that the same editor will
        // be assigned if this element is re-rendered right away, like it often is during
        // progressive rendering
        const orderedDisposablesList = [];
        // Need to track the index of the codeblock within the response so it can have a unique ID,
        // and within this part to find it within the codeblocks array
        let globalCodeBlockIndexStart = codeBlockStartIndex;
        let thisPartCodeBlockIndexStart = 0;
        this.domNode = $('div.chat-markdown-part');
        if (this.rendererOptions.accessibilityOptions?.statusMessage) {
            this.domNode.ariaLabel = this.rendererOptions.accessibilityOptions.statusMessage;
            if (configurationService.getValue(accessibilityConfiguration_js_1.AccessibilityWorkbenchSettingId.VerboseChatProgressUpdates)) {
                (0, aria_js_1.status)(this.rendererOptions.accessibilityOptions.statusMessage);
            }
        }
        const enableMath = configurationService.getValue(constants_js_1.ChatConfiguration.EnableMath);
        const doRenderMarkdown = () => {
            if (this._store.isDisposed) {
                return;
            }
            // TODO: Move katex support into chatMarkdownRenderer
            const markedExtensions = enableMath
                ? (0, arrays_js_1.coalesce)([markedKatexSupport_js_1.MarkedKatexSupport.getExtension(dom.getWindow(context.container), {
                        throwOnError: false
                    })])
                : [];
            // Enables github-flavored-markdown + line breaks with single newlines
            // (which matches typical expectations but isn't "proper" in markdown)
            const markedOpts = {
                gfm: true,
                breaks: true,
            };
            const result = this._register(renderer.render(markdown.content, {
                sanitizerConfig: markedKatexSupport_js_1.MarkedKatexSupport.getSanitizerOptions({
                    allowedTags: chatContentMarkdownRenderer_js_1.allowedChatMarkdownHtmlTags,
                    allowedAttributes: markdownRenderer_js_1.allowedMarkdownHtmlAttributes,
                }),
                fillInIncompleteTokens,
                codeBlockRendererSync: (languageId, text, raw) => {
                    const isCodeBlockComplete = !(0, chatViewModel_js_1.isResponseVM)(context.element) || context.element.isComplete || !raw || codeblockHasClosingBackticks(raw);
                    if ((!text || (text.startsWith('<vscode_codeblock_uri') && !text.includes('\n'))) && !isCodeBlockComplete) {
                        const hideEmptyCodeblock = $('div');
                        hideEmptyCodeblock.style.display = 'none';
                        return hideEmptyCodeblock;
                    }
                    if (languageId === 'diff' && raw && this.rendererOptions.allowInlineDiffs) {
                        const match = raw.match(/^```diff:(\w+)/);
                        if (match && (0, chatViewModel_js_1.isResponseVM)(context.element)) {
                            const actualLanguageId = match[1];
                            const codeBlockUri = (0, annotations_js_1.extractCodeblockUrisFromText)(text);
                            const { before, after } = (0, chatDiffBlockPart_js_1.parseUnifiedDiff)(codeBlockUri?.textWithoutResult ?? text);
                            const diffData = {
                                element: context.element,
                                codeBlockIndex: globalCodeBlockIndexStart++,
                                languageId: actualLanguageId,
                                beforeContent: before,
                                afterContent: after,
                                codeBlockResource: codeBlockUri?.uri,
                                isReadOnly: true,
                                horizontalPadding: this.rendererOptions.horizontalPadding,
                            };
                            const diffPart = this.instantiationService.createInstance(chatDiffBlockPart_js_1.MarkdownDiffBlockPart, diffData, context.diffEditorPool, context.currentWidth());
                            const ref = {
                                object: diffPart,
                                isStale: () => false,
                                dispose: () => diffPart.dispose()
                            };
                            this.allRefs.push(ref);
                            this._register(diffPart.onDidChangeContentHeight(() => this._onDidChangeHeight.fire()));
                            orderedDisposablesList.push(ref);
                            return diffPart.element;
                        }
                    }
                    if (languageId === 'vscode-extensions') {
                        const chatExtensions = this._register(instantiationService.createInstance(chatExtensionsContentPart_js_1.ChatExtensionsContentPart, { kind: 'extensions', extensions: text.split(',') }));
                        this._register(chatExtensions.onDidChangeHeight(() => this._onDidChangeHeight.fire()));
                        return chatExtensions.domNode;
                    }
                    const globalIndex = globalCodeBlockIndexStart++;
                    const thisPartIndex = thisPartCodeBlockIndexStart++;
                    let textModel;
                    let range;
                    let vulns;
                    let codeblockEntry;
                    if ((0, strings_js_1.equalsIgnoreCase)(languageId, codeBlockPart_js_1.localFileLanguageId)) {
                        try {
                            const parsedBody = (0, codeBlockPart_js_1.parseLocalFileData)(text);
                            range = parsedBody.range && range_js_1.Range.lift(parsedBody.range);
                            textModel = this.textModelService.createModelReference(parsedBody.uri).then(ref => ref.object.textEditorModel);
                        }
                        catch (e) {
                            return $('div');
                        }
                    }
                    else {
                        if ((0, chatViewModel_js_1.isResponseVM)(element) || (0, chatViewModel_js_1.isRequestVM)(element)) {
                            const modelEntry = this.codeBlockModelCollection.getOrCreate(element.sessionResource, element, globalIndex);
                            const fastUpdateModelEntry = this.codeBlockModelCollection.updateSync(element.sessionResource, element, globalIndex, { text, languageId, isComplete: isCodeBlockComplete });
                            vulns = modelEntry.vulns;
                            codeblockEntry = fastUpdateModelEntry;
                            textModel = modelEntry.model;
                        }
                        else {
                            textModel = undefined;
                        }
                    }
                    const hideToolbar = (0, chatViewModel_js_1.isResponseVM)(element) && element.errorDetails?.responseIsFiltered;
                    const renderOptions = {
                        ...this.rendererOptions.codeBlockRenderOptions,
                    };
                    if (hideToolbar !== undefined) {
                        renderOptions.hideToolbar = hideToolbar;
                    }
                    const codeBlockInfo = { languageId, textModel, codeBlockIndex: globalIndex, codeBlockPartIndex: thisPartIndex, element, range, parentContextKeyService: contextKeyService, vulns, codemapperUri: codeblockEntry?.codemapperUri, renderOptions, chatSessionResource: element.sessionResource };
                    if (element.isCompleteAddedRequest || !codeblockEntry?.codemapperUri || !codeblockEntry.isEdit) {
                        const ref = this.renderCodeBlock(codeBlockInfo, text, isCodeBlockComplete, currentWidth);
                        this.allRefs.push(ref);
                        // Attach this after updating text/layout of the editor, so it should only be fired when the size updates later (horizontal scrollbar, wrapping)
                        // not during a renderElement OR a progressive render (when we will be firing this event anyway at the end of the render)
                        this._register(ref.object.onDidChangeContentHeight(() => this._onDidChangeHeight.fire()));
                        const ownerMarkdownPartId = this.codeblocksPartId;
                        const info = new class {
                            constructor() {
                                this.ownerMarkdownPartId = ownerMarkdownPartId;
                                this.codeBlockIndex = globalIndex;
                                this.elementId = element.id;
                                this.chatSessionResource = element.sessionResource;
                                this.languageId = languageId;
                                this.isStreamingEdit = false;
                                this.editDeltaInfo = textModelEditSource_js_1.EditDeltaInfo.fromText(text);
                                this.codemapperUri = undefined; // will be set async
                                this.uriPromise = textModel?.then(model => model.uri) ?? Promise.resolve(undefined);
                            }
                            get uri() {
                                // here we must do a getter because the ref.object is rendered
                                // async and the uri might be undefined when it's read immediately
                                return ref.object.uri;
                            }
                            focus() {
                                ref.object.focus();
                            }
                        }();
                        this._codeblocks.push(info);
                        orderedDisposablesList.push(ref);
                        return ref.object.element;
                    }
                    else {
                        const requestId = (0, chatViewModel_js_1.isRequestVM)(element) ? element.id : element.requestId;
                        const ref = this.renderCodeBlockPill(element.sessionResource, requestId, inUndoStop, codeBlockInfo.codemapperUri, this.markdown.fromSubagent);
                        if ((0, chatViewModel_js_1.isResponseVM)(codeBlockInfo.element)) {
                            // TODO@joyceerhl: remove this code when we change the codeblockUri API to make the URI available synchronously
                            this.codeBlockModelCollection.update(codeBlockInfo.element.sessionResource, codeBlockInfo.element, codeBlockInfo.codeBlockIndex, { text, languageId: codeBlockInfo.languageId, isComplete: isCodeBlockComplete }).then((e) => {
                                // Update the existing object's codemapperUri
                                this._codeblocks[codeBlockInfo.codeBlockPartIndex].codemapperUri = e.codemapperUri;
                                this._onDidChangeHeight.fire();
                            });
                        }
                        this.allRefs.push(ref);
                        const ownerMarkdownPartId = this.codeblocksPartId;
                        const info = new class {
                            constructor() {
                                this.ownerMarkdownPartId = ownerMarkdownPartId;
                                this.codeBlockIndex = globalIndex;
                                this.elementId = element.id;
                                this.codemapperUri = codeblockEntry?.codemapperUri;
                                this.chatSessionResource = element.sessionResource;
                                this.isStreamingEdit = !isCodeBlockComplete;
                                this.uriPromise = Promise.resolve(undefined);
                                this.languageId = languageId;
                                this.editDeltaInfo = textModelEditSource_js_1.EditDeltaInfo.fromText(text);
                            }
                            get uri() {
                                return undefined;
                            }
                            focus() {
                                return ref.object.element.focus();
                            }
                        }();
                        this._codeblocks.push(info);
                        orderedDisposablesList.push(ref);
                        return ref.object.element;
                    }
                },
                asyncRenderCallback: () => this._onDidChangeHeight.fire(),
                markedOptions: markedOpts,
                markedExtensions,
                ...markdownRenderOptions,
            }, this.domNode));
            // Ideally this would happen earlier, but we need to parse the markdown.
            if ((0, chatViewModel_js_1.isResponseVM)(element) && !element.model.codeBlockInfos && element.model.isComplete) {
                element.model.initializeCodeBlockInfos(this._codeblocks.map(info => {
                    return {
                        suggestionId: this.aiEditTelemetryService.createSuggestionId({
                            presentation: 'codeBlock',
                            feature: 'sideBarChat',
                            editDeltaInfo: info.editDeltaInfo,
                            languageId: info.languageId,
                            modeId: element.model.request?.modeInfo?.modeId,
                            modelId: element.model.request?.modelId,
                            applyCodeBlockSuggestionId: undefined,
                            source: undefined,
                        })
                    };
                }));
            }
            const markdownDecorationsRenderer = instantiationService.createInstance(chatMarkdownDecorationsRenderer_js_1.ChatMarkdownDecorationsRenderer);
            this._register(markdownDecorationsRenderer.walkTreeAndAnnotateReferenceLinks(markdown, result.element));
            const layoutParticipants = new lazy_js_1.Lazy(() => {
                const observer = new ResizeObserver(() => this.mathLayoutParticipants.forEach(layout => layout()));
                observer.observe(this.domNode);
                this._register((0, lifecycle_js_1.toDisposable)(() => observer.disconnect()));
                return this.mathLayoutParticipants;
            });
            // Make katex blocks horizontally scrollable
            // eslint-disable-next-line no-restricted-syntax
            for (const katexBlock of this.domNode.querySelectorAll('.katex-display')) {
                if (!dom.isHTMLElement(katexBlock)) {
                    continue;
                }
                const scrollable = new scrollableElement_js_1.DomScrollableElement(katexBlock.cloneNode(true), {
                    vertical: scrollable_js_1.ScrollbarVisibility.Hidden,
                    horizontal: scrollable_js_1.ScrollbarVisibility.Auto,
                });
                orderedDisposablesList.push(scrollable);
                katexBlock.replaceWith(scrollable.getDomNode());
                layoutParticipants.value.add(() => { scrollable.scanDomNode(); });
                scrollable.scanDomNode();
            }
            orderedDisposablesList.reverse().forEach(d => this._register(d));
        };
        if (enableMath && !markedKatexSupport_js_1.MarkedKatexSupport.getExtension(dom.getWindow(context.container))) {
            // Need to load async
            markedKatexSupport_js_1.MarkedKatexSupport.loadExtension(dom.getWindow(context.container))
                .catch(e => {
                console.error('Failed to load MarkedKatexSupport extension:', e);
            }).finally(() => {
                doRenderMarkdown();
                if (!this._store.isDisposed) {
                    this._onDidChangeHeight.fire();
                }
            });
        }
        else {
            doRenderMarkdown();
        }
    }
    renderCodeBlockPill(sessionResource, requestId, inUndoStop, codemapperUri, fromSubagent) {
        const codeBlock = this.instantiationService.createInstance(CollapsedCodeBlock, sessionResource, requestId, inUndoStop);
        if (codemapperUri) {
            codeBlock.render(codemapperUri, fromSubagent);
        }
        return {
            object: codeBlock,
            isStale: () => false,
            dispose: () => codeBlock.dispose()
        };
    }
    renderCodeBlock(data, text, isComplete, currentWidth) {
        const ref = this.editorPool.get();
        const editorInfo = ref.object;
        if ((0, chatViewModel_js_1.isResponseVM)(data.element)) {
            this.codeBlockModelCollection.update(data.element.sessionResource, data.element, data.codeBlockIndex, { text, languageId: data.languageId, isComplete }).then((e) => {
                // Update the existing object's codemapperUri
                this._codeblocks[data.codeBlockPartIndex].codemapperUri = e.codemapperUri;
                this._onDidChangeHeight.fire();
            });
        }
        editorInfo.render(data, currentWidth).then(() => {
            this._onDidChangeHeight.fire();
        });
        return ref;
    }
    hasSameContent(other) {
        if (other.kind !== 'markdownContent') {
            return false;
        }
        if (other.content.value === this.markdown.content.value) {
            return true;
        }
        // If we are streaming in code shown in an edit pill, do not re-render the entire content as long as it's coming in
        const lastCodeblock = this._codeblocks.at(-1);
        if (lastCodeblock && lastCodeblock.codemapperUri !== undefined && lastCodeblock.isStreamingEdit) {
            return other.content.value.lastIndexOf('```') === this.markdown.content.value.lastIndexOf('```');
        }
        return false;
    }
    layout(width) {
        this.allRefs.forEach((ref, index) => {
            if (ref.object instanceof codeBlockPart_js_1.CodeBlockPart) {
                ref.object.layout(width);
            }
            else if (ref.object instanceof chatDiffBlockPart_js_1.MarkdownDiffBlockPart) {
                ref.object.layout(width);
            }
            else if (ref.object instanceof CollapsedCodeBlock) {
                const codeblockModel = this._codeblocks[index];
                if (codeblockModel.codemapperUri && ref.object.uri?.toString() !== codeblockModel.codemapperUri.toString()) {
                    ref.object.render(codeblockModel.codemapperUri);
                }
            }
        });
        this.mathLayoutParticipants.forEach(layout => layout());
    }
    addDisposable(disposable) {
        this._register(disposable);
    }
}
exports.ChatMarkdownContentPart = ChatMarkdownContentPart;
ChatMarkdownContentPart.ID_POOL = 0;
function codeblockHasClosingBackticks(str) {
    str = str.trim();
    return !!str.match(/\n```+$/);
}
class CollapsedCodeBlock extends lifecycle_js_1.Disposable {
    get uri() { return this._uri; }
    constructor(sessionResource, requestId, inUndoStop, labelService, editorService, modelService, languageService, contextMenuService, contextKeyService, menuService, hoverService, chatService, configurationService) {
        super();
        this.sessionResource = sessionResource;
        this.requestId = requestId;
        this.inUndoStop = inUndoStop;
        this.labelService = labelService;
        this.editorService = editorService;
        this.modelService = modelService;
        this.languageService = languageService;
        this.contextMenuService = contextMenuService;
        this.contextKeyService = contextKeyService;
        this.menuService = menuService;
        this.hoverService = hoverService;
        this.chatService = chatService;
        this.configurationService = configurationService;
        this.hover = this._register(new lifecycle_js_1.MutableDisposable());
        this.progressStore = this._store.add(new lifecycle_js_1.DisposableStore());
        this.element = $('div.chat-codeblock-pill-container');
        this.statusIndicatorContainer = $('div.status-indicator-container');
        this.pillElement = $('.chat-codeblock-pill-widget');
        this.pillElement.tabIndex = 0;
        this.pillElement.classList.add('show-file-icons');
        this.pillElement.role = 'button';
        this.element.appendChild(this.statusIndicatorContainer);
        this.element.appendChild(this.pillElement);
        this.registerListeners();
    }
    registerListeners() {
        this._register((0, editor_js_1.registerOpenEditorListeners)(this.pillElement, e => this.showDiff(e)));
        this._register(dom.addDisposableListener(this.pillElement, dom.EventType.CONTEXT_MENU, e => {
            const event = new mouseEvent_js_1.StandardMouseEvent(dom.getWindow(e), e);
            dom.EventHelper.stop(e, true);
            this.contextMenuService.showContextMenu({
                contextKeyService: this.contextKeyService,
                getAnchor: () => event,
                getActions: () => {
                    if (!this.uri) {
                        return [];
                    }
                    const menu = this.menuService.getMenuActions(actions_js_1.MenuId.ChatEditingCodeBlockContext, this.contextKeyService, {
                        arg: {
                            sessionResource: this.sessionResource,
                            requestId: this.requestId,
                            uri: this.uri,
                            stopId: this.inUndoStop
                        }
                    });
                    return (0, menuEntryActionViewItem_js_1.getFlatContextMenuActions)(menu);
                },
            });
        }));
    }
    showDiff({ editorOptions: options, openToSide }) {
        if (this.currentDiff) {
            this.editorService.openEditor({
                original: { resource: this.currentDiff.originalURI },
                modified: { resource: this.currentDiff.modifiedURI },
                options
            }, openToSide ? editorService_js_1.SIDE_GROUP : undefined);
        }
        else if (this.uri) {
            this.editorService.openEditor({ resource: this.uri, options }, openToSide ? editorService_js_1.SIDE_GROUP : undefined);
        }
    }
    /**
     * @param uri URI of the file on-disk being changed
     * @param isStreaming Whether the edit has completed (at the time of this being rendered)
     */
    render(uri, fromSubagent) {
        this.pillElement.classList.toggle('from-sub-agent', !!fromSubagent);
        this.progressStore.clear();
        this._uri = uri;
        const session = this.chatService.getSession(this.sessionResource);
        const iconText = this.labelService.getUriBasenameLabel(uri);
        const statusIconEl = dom.$('span.status-icon');
        const statusLabelEl = dom.$('span.status-label', {}, '');
        this.statusIndicatorContainer.replaceChildren(statusIconEl, statusLabelEl);
        const iconEl = dom.$('span.icon');
        const iconLabelEl = dom.$('span.icon-label', {}, iconText);
        const labelDetail = dom.$('span.label-detail', {}, '');
        // Create a progress fill element for the animation
        const progressFill = dom.$('span.progress-fill');
        this.pillElement.replaceChildren(progressFill, iconEl, iconLabelEl, labelDetail);
        const tooltipLabel = this.labelService.getUriLabel(uri, { relative: true });
        this.updateTooltip(tooltipLabel);
        const editSession = session?.editingSession;
        if (!editSession) {
            return;
        }
        const diffObservable = (0, observable_js_1.derived)(reader => {
            const entry = editSession.readEntry(uri, reader);
            return entry && editSession.getEntryDiffBetweenStops(entry.modifiedURI, this.requestId, this.inUndoStop);
        }).map((d, r) => d?.read(r));
        const isStreaming = (0, observable_js_1.derived)(r => {
            const entry = editSession.readEntry(uri, r);
            const currentlyModified = entry?.isCurrentlyBeingModifiedBy.read(r);
            return !!currentlyModified && currentlyModified.responseModel.requestId === this.requestId && currentlyModified.undoStopId === this.inUndoStop;
        });
        // Set the icon/classes while edits are streaming
        let statusIconClasses = [];
        let pillIconClasses = [];
        this.progressStore.add((0, observable_js_1.autorun)(r => {
            statusIconEl.classList.remove(...statusIconClasses);
            iconEl.classList.remove(...pillIconClasses);
            if (isStreaming.read(r)) {
                const codicon = themables_js_1.ThemeIcon.modify(codicons_js_1.Codicon.loading, 'spin');
                statusIconClasses = themables_js_1.ThemeIcon.asClassNameArray(codicon);
                statusIconEl.classList.add(...statusIconClasses);
                const entry = editSession.readEntry(uri, r);
                const rwRatio = Math.floor((entry?.rewriteRatio.read(r) || 0) * 100);
                statusLabelEl.textContent = (0, nls_js_1.localize)('chat.codeblock.applyingEdits', 'Applying edits');
                const showAnimation = this.configurationService.getValue(constants_js_1.ChatConfiguration.ShowCodeBlockProgressAnimation);
                if (showAnimation) {
                    progressFill.style.width = `${rwRatio}%`;
                    this.pillElement.classList.add('progress-filling');
                    labelDetail.textContent = '';
                }
                else {
                    progressFill.style.width = '0%';
                    this.pillElement.classList.remove('progress-filling');
                    labelDetail.textContent = rwRatio === 0 || !rwRatio ? (0, nls_js_1.localize)('chat.codeblock.generating', "Generating edits...") : (0, nls_js_1.localize)('chat.codeblock.applyingPercentage', "({0}%)...", rwRatio);
                }
            }
            else {
                const statusCodeicon = codicons_js_1.Codicon.check;
                statusIconClasses = themables_js_1.ThemeIcon.asClassNameArray(statusCodeicon);
                statusIconEl.classList.add(...statusIconClasses);
                statusLabelEl.textContent = (0, nls_js_1.localize)('chat.codeblock.edited', 'Edited');
                const fileKind = uri.path.endsWith('/') ? files_js_1.FileKind.FOLDER : files_js_1.FileKind.FILE;
                pillIconClasses = (0, getIconClasses_js_1.getIconClasses)(this.modelService, this.languageService, uri, fileKind);
                iconEl.classList.add(...pillIconClasses);
                this.pillElement.classList.remove('progress-filling');
                progressFill.style.width = '0%';
                labelDetail.textContent = '';
            }
        }));
        // Render the +/- diff
        this.progressStore.add((0, observable_js_1.autorunSelfDisposable)(r => {
            const changes = diffObservable.read(r);
            if (changes === undefined) {
                return;
            }
            // eslint-disable-next-line no-restricted-syntax
            const labelAdded = this.pillElement.querySelector('.label-added') ?? this.pillElement.appendChild(dom.$('span.label-added'));
            // eslint-disable-next-line no-restricted-syntax
            const labelRemoved = this.pillElement.querySelector('.label-removed') ?? this.pillElement.appendChild(dom.$('span.label-removed'));
            if (changes && !changes?.identical && !changes?.quitEarly) {
                this.currentDiff = changes;
                labelAdded.textContent = `+${changes.added}`;
                labelRemoved.textContent = `-${changes.removed}`;
                const insertionsFragment = changes.added === 1 ? (0, nls_js_1.localize)('chat.codeblock.insertions.one', "1 insertion") : (0, nls_js_1.localize)('chat.codeblock.insertions', "{0} insertions", changes.added);
                const deletionsFragment = changes.removed === 1 ? (0, nls_js_1.localize)('chat.codeblock.deletions.one', "1 deletion") : (0, nls_js_1.localize)('chat.codeblock.deletions', "{0} deletions", changes.removed);
                const summary = (0, nls_js_1.localize)('summary', 'Edited {0}, {1}, {2}', iconText, insertionsFragment, deletionsFragment);
                this.element.ariaLabel = summary;
                // No need to keep updating once we get the diff info
                if (changes.isFinal) {
                    r.dispose();
                }
            }
        }));
    }
    updateTooltip(tooltip) {
        this.tooltip = tooltip;
        if (!this.hover.value) {
            this.hover.value = this.hoverService.setupDelayedHover(this.pillElement, () => ({
                content: this.tooltip,
                style: hover_js_1.HoverStyle.Pointer,
                position: { hoverPosition: hoverWidget_js_1.HoverPosition.BELOW },
                persistence: { hideOnKeyDown: true },
            }));
        }
    }
}
exports.CollapsedCodeBlock = CollapsedCodeBlock;
