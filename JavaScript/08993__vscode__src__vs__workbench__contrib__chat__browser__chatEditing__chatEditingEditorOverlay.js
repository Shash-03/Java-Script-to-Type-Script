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
exports.ChatEditingEditorOverlay = void 0;
require("./media/chatEditingEditorOverlay.css");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const toolbar_js_1 = require("../../../../../platform/actions/browser/toolbar.js");
const chatEditingService_js_1 = require("../../common/editing/chatEditingService.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const actionViewItems_js_1 = require("../../../../../base/browser/ui/actionbar/actionViewItems.js");
const dom_js_1 = require("../../../../../base/browser/dom.js");
const types_js_1 = require("../../../../../base/common/types.js");
const nls_js_1 = require("../../../../../nls.js");
const chatEditingEditorActions_js_1 = require("./chatEditingEditorActions.js");
const editorGroupView_js_1 = require("../../../../browser/parts/editor/editorGroupView.js");
const event_js_1 = require("../../../../../base/common/event.js");
const serviceCollection_js_1 = require("../../../../../platform/instantiation/common/serviceCollection.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const editor_js_1 = require("../../../../common/editor.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const chatEditingEditorContextKeys_js_1 = require("./chatEditingEditorContextKeys.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const iconLabels_js_1 = require("../../../../../base/browser/ui/iconLabel/iconLabels.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const arrays = __importStar(require("../../../../../base/common/arrays.js"));
const markdownRenderer_js_1 = require("../../../../../base/browser/markdownRenderer.js");
class ChatEditorOverlayWidget extends lifecycle_js_1.Disposable {
    constructor(_editor, _chatService, _keybindingService, _instaService) {
        super();
        this._editor = _editor;
        this._chatService = _chatService;
        this._keybindingService = _keybindingService;
        this._instaService = _instaService;
        this._showStore = this._store.add(new lifecycle_js_1.DisposableStore());
        this._session = (0, observable_js_1.observableValue)(this, undefined);
        this._entry = (0, observable_js_1.observableValue)(this, undefined);
        this._navigationBearings = (0, observable_js_1.observableValue)(this, { changeCount: -1, activeIdx: -1, entriesCount: -1 });
        this._domNode = document.createElement('div');
        this._domNode.classList.add('chat-editor-overlay-widget');
        this._isBusy = (0, observable_js_1.derived)(r => {
            const entry = this._entry.read(r);
            const session = this._session.read(r);
            return entry?.waitsForLastEdits.read(r) ?? !session?.isGlobalEditingSession; // aka inline chat
        });
        const requestMessage = (0, observable_js_1.derived)(r => {
            const session = this._session.read(r);
            const chatModel = session?.chatSessionResource && this._chatService.getSession(session?.chatSessionResource);
            if (!session || !chatModel) {
                return undefined;
            }
            const response = this._entry.read(r)?.lastModifyingResponse.read(r);
            if (!response) {
                return { message: (0, nls_js_1.localize)('working', "Working...") };
            }
            const lastPart = (0, observable_js_1.observableFromEventOpts)({ equalsFn: arrays.equals }, response.onDidChange, () => response.response.value)
                .read(r)
                .filter(part => part.kind === 'progressMessage' || part.kind === 'toolInvocation')
                .at(-1);
            if (lastPart?.kind === 'toolInvocation') {
                return { message: lastPart.invocationMessage };
            }
            else if (lastPart?.kind === 'progressMessage') {
                return { message: lastPart.content };
            }
            else {
                return { message: (0, nls_js_1.localize)('working', "Working...") };
            }
        });
        const progressNode = document.createElement('div');
        progressNode.classList.add('chat-editor-overlay-progress');
        (0, dom_js_1.append)(progressNode, (0, iconLabels_js_1.renderIcon)(themables_js_1.ThemeIcon.modify(codicons_js_1.Codicon.loading, 'spin')));
        const textProgress = (0, dom_js_1.append)(progressNode, (0, dom_js_1.$)('span.progress-message'));
        this._domNode.appendChild(progressNode);
        this._store.add((0, observable_js_1.autorun)(r => {
            const value = requestMessage.read(r);
            const busy = this._isBusy.read(r);
            this._domNode.classList.toggle('busy', busy);
            if (!busy || !value || this._session.read(r)?.isGlobalEditingSession) {
                textProgress.innerText = '';
            }
            else if (value) {
                textProgress.innerText = (0, markdownRenderer_js_1.renderAsPlaintext)(value.message);
            }
        }));
        this._toolbarNode = document.createElement('div');
        this._toolbarNode.classList.add('chat-editor-overlay-toolbar');
    }
    dispose() {
        this.hide();
        super.dispose();
    }
    getDomNode() {
        return this._domNode;
    }
    show(session, entry, indicies) {
        this._showStore.clear();
        (0, observable_js_1.transaction)(tx => {
            this._session.set(session, tx);
            this._entry.set(entry, tx);
        });
        this._showStore.add((0, observable_js_1.autorun)(r => {
            const entryIndex = indicies.entryIndex.read(r);
            const changeIndex = indicies.changeIndex.read(r);
            const entries = session.entries.read(r);
            let activeIdx = entryIndex !== undefined && changeIndex !== undefined
                ? changeIndex
                : -1;
            let totalChangesCount = 0;
            for (let i = 0; i < entries.length; i++) {
                const changesCount = entries[i].changesCount.read(r);
                totalChangesCount += changesCount;
                if (entryIndex !== undefined && i < entryIndex) {
                    activeIdx += changesCount;
                }
            }
            this._navigationBearings.set({ changeCount: totalChangesCount, activeIdx, entriesCount: entries.length }, undefined);
        }));
        this._domNode.appendChild(this._toolbarNode);
        this._showStore.add((0, lifecycle_js_1.toDisposable)(() => this._toolbarNode.remove()));
        this._showStore.add(this._instaService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, this._toolbarNode, actions_js_1.MenuId.ChatEditingEditorContent, {
            telemetrySource: 'chatEditor.overlayToolbar',
            hiddenItemStrategy: toolbar_js_1.HiddenItemStrategy.Ignore,
            toolbarOptions: {
                primaryGroup: () => true,
                useSeparatorsInPrimaryActions: true
            },
            menuOptions: { renderShortTitle: true },
            actionViewItemProvider: (action, options) => {
                const that = this;
                if (action.id === chatEditingEditorActions_js_1.navigationBearingFakeActionId) {
                    return new class extends actionViewItems_js_1.ActionViewItem {
                        constructor() {
                            super(undefined, action, { ...options, icon: false, label: true, keybindingNotRenderedWithLabel: true });
                        }
                        render(container) {
                            super.render(container);
                            container.classList.add('label-item');
                            this._store.add((0, observable_js_1.autorun)(r => {
                                (0, types_js_1.assertType)(this.label);
                                const { changeCount, activeIdx } = that._navigationBearings.read(r);
                                if (changeCount > 0) {
                                    const n = activeIdx === -1 ? '1' : `${activeIdx + 1}`;
                                    this.label.innerText = (0, nls_js_1.localize)('nOfM', "{0} of {1}", n, changeCount);
                                }
                                else {
                                    // allow-any-unicode-next-line
                                    this.label.innerText = (0, nls_js_1.localize)('0Of0', "—");
                                }
                                this.updateTooltip();
                            }));
                        }
                        getTooltip() {
                            const { changeCount, entriesCount } = that._navigationBearings.get();
                            if (changeCount === -1 || entriesCount === -1) {
                                return undefined;
                            }
                            let result;
                            if (changeCount === 1 && entriesCount === 1) {
                                result = (0, nls_js_1.localize)('tooltip_11', "1 change in 1 file");
                            }
                            else if (changeCount === 1) {
                                result = (0, nls_js_1.localize)('tooltip_1n', "1 change in {0} files", entriesCount);
                            }
                            else if (entriesCount === 1) {
                                result = (0, nls_js_1.localize)('tooltip_n1', "{0} changes in 1 file", changeCount);
                            }
                            else {
                                result = (0, nls_js_1.localize)('tooltip_nm', "{0} changes in {1} files", changeCount, entriesCount);
                            }
                            if (!that._isBusy.get()) {
                                return result;
                            }
                            return (0, nls_js_1.localize)('tooltip_busy', "{0} - Working...", result);
                        }
                    };
                }
                if (action.id === chatEditingEditorActions_js_1.AcceptAction.ID || action.id === chatEditingEditorActions_js_1.RejectAction.ID) {
                    return new class extends actionViewItems_js_1.ActionViewItem {
                        constructor() {
                            super(undefined, action, { ...options, icon: false, label: true, keybindingNotRenderedWithLabel: true });
                            this._reveal = this._store.add(new lifecycle_js_1.MutableDisposable());
                        }
                        render(container) {
                            super.render(container);
                            if (action.id === chatEditingEditorActions_js_1.AcceptAction.ID) {
                                const listener = this._store.add(new lifecycle_js_1.MutableDisposable());
                                this._store.add((0, observable_js_1.autorun)(r => {
                                    (0, types_js_1.assertType)(this.label);
                                    (0, types_js_1.assertType)(this.element);
                                    const ctrl = that._entry.read(r)?.autoAcceptController.read(r);
                                    if (ctrl) {
                                        const r = -100 * (ctrl.remaining / ctrl.total);
                                        this.element.style.setProperty('--vscode-action-item-auto-timeout', `${r}%`);
                                        this.element.classList.toggle('auto', true);
                                        listener.value = (0, dom_js_1.addDisposableGenericMouseMoveListener)(this.element, () => ctrl.cancel());
                                    }
                                    else {
                                        this.element.classList.toggle('auto', false);
                                        listener.clear();
                                    }
                                }));
                            }
                        }
                        set actionRunner(actionRunner) {
                            super.actionRunner = actionRunner;
                            this._reveal.value = actionRunner.onWillRun(_e => {
                                that._editor.focus();
                            });
                        }
                        get actionRunner() {
                            return super.actionRunner;
                        }
                        getTooltip() {
                            const value = super.getTooltip();
                            if (!value) {
                                return value;
                            }
                            const kb = that._keybindingService.lookupKeybinding(this.action.id);
                            if (!kb) {
                                return value;
                            }
                            return (0, nls_js_1.localize)('tooltip', "{0} ({1})", value, kb.getLabel());
                        }
                    };
                }
                return undefined;
            }
        }));
    }
    hide() {
        (0, observable_js_1.transaction)(tx => {
            this._session.set(undefined, tx);
            this._entry.set(undefined, tx);
            this._navigationBearings.set({ changeCount: -1, activeIdx: -1, entriesCount: -1 }, tx);
        });
        this._showStore.clear();
    }
}
class ChatEditingOverlayController {
    constructor(container, group, instaService, chatService, chatEditingService, inlineChatService) {
        this._store = new lifecycle_js_1.DisposableStore();
        this._domNode = document.createElement('div');
        this._domNode.classList.add('chat-editing-editor-overlay');
        this._domNode.style.position = 'absolute';
        this._domNode.style.bottom = `24px`;
        this._domNode.style.right = `24px`;
        this._domNode.style.zIndex = `100`;
        const widget = instaService.createInstance(ChatEditorOverlayWidget, group);
        this._domNode.appendChild(widget.getDomNode());
        this._store.add((0, lifecycle_js_1.toDisposable)(() => this._domNode.remove()));
        this._store.add(widget);
        const show = () => {
            if (!container.contains(this._domNode)) {
                container.appendChild(this._domNode);
            }
        };
        const hide = () => {
            if (container.contains(this._domNode)) {
                widget.hide();
                this._domNode.remove();
            }
        };
        const activeEditorSignal = (0, observable_js_1.observableSignalFromEvent)(this, event_js_1.Event.any(group.onDidActiveEditorChange, group.onDidModelChange));
        const activeUriObs = (0, observable_js_1.derivedOpts)({ equalsFn: resources_js_1.isEqual }, r => {
            activeEditorSignal.read(r); // signal
            const editor = group.activeEditorPane;
            const uri = editor_js_1.EditorResourceAccessor.getOriginalUri(editor?.input, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
            return uri;
        });
        const sessionAndEntry = (0, observable_js_1.derived)(r => {
            activeEditorSignal.read(r); // signal to ensure activeEditor and activeEditorPane don't go out of sync
            const uri = activeUriObs.read(r);
            if (!uri) {
                return undefined;
            }
            return new chatEditingEditorContextKeys_js_1.ObservableEditorSession(uri, chatEditingService, inlineChatService).value.read(r);
        });
        const isInProgress = (0, observable_js_1.derived)(r => {
            const session = sessionAndEntry.read(r)?.session;
            if (!session) {
                return false;
            }
            const chatModel = chatService.getSession(session.chatSessionResource);
            return chatModel.requestInProgress.read(r);
        });
        this._store.add((0, observable_js_1.autorun)(r => {
            const data = sessionAndEntry.read(r);
            if (!data) {
                hide();
                return;
            }
            const { session, entry } = data;
            if (!session.isGlobalEditingSession) {
                // inline chat - no chat overlay unless hideOnRequest is on
                hide();
                return;
            }
            if (entry?.state.read(r) === chatEditingService_js_1.ModifiedFileEntryState.Modified // any entry changing
                || (!session.isGlobalEditingSession && isInProgress.read(r)) // inline chat request
            ) {
                // any session with changes
                const editorPane = group.activeEditorPane;
                (0, types_js_1.assertType)(editorPane);
                const changeIndex = (0, observable_js_1.derived)(r => entry
                    ? entry.getEditorIntegration(editorPane).currentIndex.read(r)
                    : 0);
                const entryIndex = (0, observable_js_1.derived)(r => entry
                    ? session.entries.read(r).indexOf(entry)
                    : 0);
                widget.show(session, entry, { entryIndex, changeIndex });
                show();
            }
            else {
                // nothing
                hide();
            }
        }));
    }
    dispose() {
        this._store.dispose();
    }
}
class ChatEditingEditorOverlay {
    constructor(editorGroupsService, instantiationService) {
        this._store = new lifecycle_js_1.DisposableStore();
        const editorGroups = (0, observable_js_1.observableFromEvent)(this, event_js_1.Event.any(editorGroupsService.onDidAddGroup, editorGroupsService.onDidRemoveGroup), () => editorGroupsService.groups);
        const overlayWidgets = new lifecycle_js_1.DisposableMap();
        this._store.add((0, observable_js_1.autorun)(r => {
            const toDelete = new Set(overlayWidgets.keys());
            const groups = editorGroups.read(r);
            for (const group of groups) {
                if (!(group instanceof editorGroupView_js_1.EditorGroupView)) {
                    // TODO@jrieken better with https://github.com/microsoft/vscode/tree/ben/layout-group-container
                    continue;
                }
                toDelete.delete(group); // we keep the widget for this group!
                if (!overlayWidgets.has(group)) {
                    const scopedInstaService = instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, group.scopedContextKeyService]));
                    const container = group.element;
                    const ctrl = scopedInstaService.createInstance(ChatEditingOverlayController, container, group);
                    overlayWidgets.set(group, (0, lifecycle_js_1.combinedDisposable)(ctrl, scopedInstaService));
                }
            }
            for (const group of toDelete) {
                overlayWidgets.deleteAndDispose(group);
            }
        }));
    }
    dispose() {
        this._store.dispose();
    }
}
exports.ChatEditingEditorOverlay = ChatEditingEditorOverlay;
ChatEditingEditorOverlay.ID = 'chat.edits.editorOverlay';
