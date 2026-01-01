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
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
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
exports.ExplorerView = void 0;
exports.getContext = getContext;
exports.createFileIconThemableTreeContainerScope = createFileIconThemableTreeContainerScope;
const nls = __importStar(require("../../../../../nls.js"));
const perf = __importStar(require("../../../../../base/common/performance.js"));
const decorators_js_1 = require("../../../../../base/common/decorators.js");
const files_js_1 = require("../../common/files.js");
const fileActions_js_1 = require("../fileActions.js");
const DOM = __importStar(require("../../../../../base/browser/dom.js"));
const explorerDecorationsProvider_js_1 = require("./explorerDecorationsProvider.js");
const workspace_js_1 = require("../../../../../platform/workspace/common/workspace.js");
const progress_js_1 = require("../../../../../platform/progress/common/progress.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const contextkeys_js_1 = require("../../../../common/contextkeys.js");
const listService_js_1 = require("../../../../../platform/list/browser/listService.js");
const dnd_js_1 = require("../../../../../base/browser/dnd.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
const viewPane_js_1 = require("../../../../browser/parts/views/viewPane.js");
const explorerViewer_js_1 = require("./explorerViewer.js");
const tree_js_1 = require("../../../../../base/browser/ui/tree/tree.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const explorerModel_js_1 = require("../../common/explorerModel.js");
const labels_js_1 = require("../../../../browser/labels.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const files_js_2 = require("../../../../../platform/files/common/files.js");
const event_js_1 = require("../../../../../base/common/event.js");
const viewsService_js_1 = require("../../../../services/views/common/viewsService.js");
const editor_js_1 = require("../../../../common/editor.js");
const files_js_3 = require("../files.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const editor_js_2 = require("../../../../../platform/editor/common/editor.js");
const map_js_1 = require("../../../../../base/common/map.js");
const abstractTree_js_1 = require("../../../../../base/browser/ui/tree/abstractTree.js");
function hasExpandedRootChild(tree, treeInput) {
    for (const folder of treeInput) {
        if (tree.hasNode(folder) && !tree.isCollapsed(folder)) {
            for (const [, child] of folder.children.entries()) {
                if (tree.hasNode(child) && tree.isCollapsible(child) && !tree.isCollapsed(child)) {
                    return true;
                }
            }
        }
    }
    return false;
}
/**
 * Whether or not any of the nodes in the tree are expanded
 */
function hasExpandedNode(tree, treeInput) {
    for (const folder of treeInput) {
        if (tree.hasNode(folder) && !tree.isCollapsed(folder)) {
            return true;
        }
    }
    return false;
}
const identityProvider = {
    getId: (stat) => {
        if (stat instanceof explorerModel_js_1.NewExplorerItem) {
            return `new:${stat.getId()}`;
        }
        return stat.getId();
    }
};
function getContext(focus, selection, respectMultiSelection, compressedNavigationControllerProvider) {
    let focusedStat;
    focusedStat = focus.length ? focus[0] : undefined;
    // If we are respecting multi-select and we have a multi-selection we ignore focus as we want to act on the selection
    if (respectMultiSelection && selection.length > 1) {
        focusedStat = undefined;
    }
    const compressedNavigationControllers = focusedStat && compressedNavigationControllerProvider.getCompressedNavigationController(focusedStat);
    const compressedNavigationController = compressedNavigationControllers?.length ? compressedNavigationControllers[0] : undefined;
    focusedStat = compressedNavigationController ? compressedNavigationController.current : focusedStat;
    const selectedStats = [];
    for (const stat of selection) {
        const controllers = compressedNavigationControllerProvider.getCompressedNavigationController(stat);
        const controller = controllers?.at(0);
        if (controller && focusedStat && controller === compressedNavigationController) {
            if (stat === focusedStat) {
                selectedStats.push(stat);
            }
            // Ignore stats which are selected but are part of the same compact node as the focused stat
            continue;
        }
        if (controller) {
            selectedStats.push(...controller.items);
        }
        else {
            selectedStats.push(stat);
        }
    }
    if (!focusedStat) {
        if (respectMultiSelection) {
            return selectedStats;
        }
        else {
            return [];
        }
    }
    if (respectMultiSelection && selectedStats.indexOf(focusedStat) >= 0) {
        return selectedStats;
    }
    return [focusedStat];
}
let ExplorerView = (() => {
    var _a;
    let _classSuper = viewPane_js_1.ViewPane;
    let _instanceExtraInitializers = [];
    let _get_fileCopiedContextKey_decorators;
    let _get_resourceCutContextKey_decorators;
    return _a = class ExplorerView extends _classSuper {
            get singleViewPaneContainerTitle() {
                return this.name;
            }
            constructor(options, contextMenuService, viewDescriptorService, instantiationService, contextService, progressService, editorService, editorResolverService, layoutService, keybindingService, contextKeyService, configurationService, decorationService, labelService, themeService, telemetryService, hoverService, explorerService, storageService, clipboardService, fileService, uriIdentityService, commandService, openerService) {
                super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);
                this.contextService = (__runInitializers(this, _instanceExtraInitializers), contextService);
                this.progressService = progressService;
                this.editorService = editorService;
                this.editorResolverService = editorResolverService;
                this.layoutService = layoutService;
                this.decorationService = decorationService;
                this.labelService = labelService;
                this.telemetryService = telemetryService;
                this.explorerService = explorerService;
                this.storageService = storageService;
                this.clipboardService = clipboardService;
                this.fileService = fileService;
                this.uriIdentityService = uriIdentityService;
                this.commandService = commandService;
                this._autoReveal = false;
                this.delegate = options.delegate;
                this.resourceContext = instantiationService.createInstance(contextkeys_js_1.ResourceContextKey);
                this._register(this.resourceContext);
                this.parentReadonlyContext = files_js_1.ExplorerResourceParentReadOnlyContext.bindTo(contextKeyService);
                this.folderContext = files_js_1.ExplorerFolderContext.bindTo(contextKeyService);
                this.readonlyContext = files_js_1.ExplorerResourceReadonlyContext.bindTo(contextKeyService);
                this.availableEditorIdsContext = files_js_1.ExplorerResourceAvailableEditorIdsContext.bindTo(contextKeyService);
                this.rootContext = files_js_1.ExplorerRootContext.bindTo(contextKeyService);
                this.resourceMoveableToTrash = files_js_1.ExplorerResourceMoveableToTrash.bindTo(contextKeyService);
                this.compressedFocusContext = files_js_1.ExplorerCompressedFocusContext.bindTo(contextKeyService);
                this.compressedFocusFirstContext = files_js_1.ExplorerCompressedFirstFocusContext.bindTo(contextKeyService);
                this.compressedFocusLastContext = files_js_1.ExplorerCompressedLastFocusContext.bindTo(contextKeyService);
                this.viewHasSomeCollapsibleRootItem = files_js_1.ViewHasSomeCollapsibleRootItemContext.bindTo(contextKeyService);
                this.viewVisibleContextKey = files_js_1.FoldersViewVisibleContext.bindTo(contextKeyService);
                this.explorerService.registerView(this);
            }
            get autoReveal() {
                return this._autoReveal;
            }
            set autoReveal(autoReveal) {
                this._autoReveal = autoReveal;
            }
            get name() {
                return this.labelService.getWorkspaceLabel(this.contextService.getWorkspace());
            }
            get title() {
                return this.name;
            }
            set title(_) {
                // noop
            }
            setVisible(visible) {
                this.viewVisibleContextKey.set(visible);
                super.setVisible(visible);
            }
            get fileCopiedContextKey() {
                return fileActions_js_1.FileCopiedContext.bindTo(this.contextKeyService);
            }
            get resourceCutContextKey() {
                return files_js_1.ExplorerResourceCut.bindTo(this.contextKeyService);
            }
            // Split view methods
            renderHeader(container) {
                super.renderHeader(container);
                // Expand on drag over
                this.dragHandler = new dnd_js_1.DelayedDragHandler(container, () => this.setExpanded(true));
                // eslint-disable-next-line no-restricted-syntax
                const titleElement = container.querySelector('.title');
                const setHeader = () => {
                    titleElement.textContent = this.name;
                    this.updateTitle(this.name);
                    this.ariaHeaderLabel = nls.localize('explorerSection', "Explorer Section: {0}", this.name);
                    titleElement.setAttribute('aria-label', this.ariaHeaderLabel);
                };
                this._register(this.contextService.onDidChangeWorkspaceName(setHeader));
                this._register(this.labelService.onDidChangeFormatters(setHeader));
                setHeader();
            }
            layoutBody(height, width) {
                super.layoutBody(height, width);
                this.tree.layout(height, width);
            }
            renderBody(container) {
                super.renderBody(container);
                this.container = container;
                this.treeContainer = DOM.append(container, DOM.$('.explorer-folders-view'));
                this.createTree(this.treeContainer);
                this._register(this.labelService.onDidChangeFormatters(() => {
                    this._onDidChangeTitleArea.fire();
                }));
                // Update configuration
                this.onConfigurationUpdated(undefined);
                // When the explorer viewer is loaded, listen to changes to the editor input
                this._register(this.editorService.onDidActiveEditorChange(() => {
                    this.selectActiveFile();
                }));
                // Also handle configuration updates
                this._register(this.configurationService.onDidChangeConfiguration(e => this.onConfigurationUpdated(e)));
                this._register(this.onDidChangeBodyVisibility(async (visible) => {
                    if (visible) {
                        // Always refresh explorer when it becomes visible to compensate for missing file events #126817
                        await this.setTreeInput();
                        // Update the collapse / expand  button state
                        this.updateAnyCollapsedContext();
                        // Find resource to focus from active editor input if set
                        this.selectActiveFile(true);
                    }
                }));
                // Support for paste of files into explorer
                this._register(DOM.addDisposableListener(DOM.getWindow(this.container), DOM.EventType.PASTE, async (event) => {
                    if (!this.hasFocus() || this.readonlyContext.get()) {
                        return;
                    }
                    if (event.clipboardData?.files?.length) {
                        await this.commandService.executeCommand('filesExplorer.paste', event.clipboardData?.files);
                    }
                }));
            }
            focus() {
                super.focus();
                this.tree.domFocus();
                if (this.tree.getFocusedPart() === abstractTree_js_1.AbstractTreePart.Tree) {
                    const focused = this.tree.getFocus();
                    if (focused.length === 1 && this._autoReveal) {
                        this.tree.reveal(focused[0], 0.5);
                    }
                }
            }
            hasFocus() {
                return DOM.isAncestorOfActiveElement(this.container);
            }
            getFocus() {
                return this.tree.getFocus();
            }
            focusNext() {
                this.tree.focusNext();
            }
            focusLast() {
                this.tree.focusLast();
            }
            getContext(respectMultiSelection) {
                const focusedItems = this.tree.getFocusedPart() === abstractTree_js_1.AbstractTreePart.StickyScroll ?
                    this.tree.getStickyScrollFocus() :
                    this.tree.getFocus();
                return getContext(focusedItems, this.tree.getSelection(), respectMultiSelection, this.renderer);
            }
            isItemVisible(item) {
                // If filter is undefined it means the tree hasn't been rendered yet, so nothing is visible
                if (!this.filter) {
                    return false;
                }
                return this.filter.filter(item, tree_js_1.TreeVisibility.Visible);
            }
            isItemCollapsed(item) {
                return this.tree.isCollapsed(item);
            }
            async setEditable(stat, isEditing) {
                if (isEditing) {
                    this.horizontalScrolling = this.tree.options.horizontalScrolling;
                    if (this.horizontalScrolling) {
                        this.tree.updateOptions({ horizontalScrolling: false });
                    }
                    await this.tree.expand(stat.parent);
                }
                else {
                    if (this.horizontalScrolling !== undefined) {
                        this.tree.updateOptions({ horizontalScrolling: this.horizontalScrolling });
                    }
                    this.horizontalScrolling = undefined;
                    this.treeContainer.classList.remove('highlight');
                }
                await this.refresh(false, stat.parent, false);
                if (isEditing) {
                    this.treeContainer.classList.add('highlight');
                    this.tree.reveal(stat);
                }
                else {
                    this.tree.domFocus();
                }
            }
            async selectActiveFile(reveal = this._autoReveal) {
                if (this._autoReveal) {
                    const activeFile = editor_js_1.EditorResourceAccessor.getCanonicalUri(this.editorService.activeEditor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
                    if (activeFile) {
                        const focus = this.tree.getFocus();
                        const selection = this.tree.getSelection();
                        if (focus.length === 1 && this.uriIdentityService.extUri.isEqual(focus[0].resource, activeFile) && selection.length === 1 && this.uriIdentityService.extUri.isEqual(selection[0].resource, activeFile)) {
                            // No action needed, active file is already focused and selected
                            return;
                        }
                        return this.explorerService.select(activeFile, reveal);
                    }
                }
            }
            createTree(container) {
                this.filter = this.instantiationService.createInstance(explorerViewer_js_1.FilesFilter);
                this._register(this.filter);
                this._register(this.filter.onDidChange(() => this.refresh(true)));
                const explorerLabels = this.instantiationService.createInstance(labels_js_1.ResourceLabels, { onDidChangeVisibility: this.onDidChangeBodyVisibility });
                this._register(explorerLabels);
                this.findProvider = this.instantiationService.createInstance(explorerViewer_js_1.ExplorerFindProvider, this.filter, () => this.tree);
                const updateWidth = (stat) => this.tree.updateWidth(stat);
                this.renderer = this.instantiationService.createInstance(explorerViewer_js_1.FilesRenderer, container, explorerLabels, this.findProvider.highlightTree, updateWidth);
                this._register(this.renderer);
                this._register(createFileIconThemableTreeContainerScope(container, this.themeService));
                const isCompressionEnabled = () => this.configurationService.getValue('explorer.compactFolders');
                const getFileNestingSettings = (item) => this.configurationService.getValue({ resource: item?.root.resource }).explorer.fileNesting;
                this.tree = this.instantiationService.createInstance((listService_js_1.WorkbenchCompressibleAsyncDataTree), 'FileExplorer', container, new explorerViewer_js_1.ExplorerDelegate(), new explorerViewer_js_1.ExplorerCompressionDelegate(), [this.renderer], this.instantiationService.createInstance(explorerViewer_js_1.ExplorerDataSource, this.filter, this.findProvider), {
                    compressionEnabled: isCompressionEnabled(),
                    accessibilityProvider: this.renderer,
                    identityProvider,
                    keyboardNavigationLabelProvider: {
                        getKeyboardNavigationLabel: (stat) => {
                            if (this.explorerService.isEditable(stat)) {
                                return undefined;
                            }
                            return stat.name;
                        },
                        getCompressedNodeKeyboardNavigationLabel: (stats) => {
                            if (stats.some(stat => this.explorerService.isEditable(stat))) {
                                return undefined;
                            }
                            return stats.map(stat => stat.name).join('/');
                        }
                    },
                    multipleSelectionSupport: true,
                    filter: this.filter,
                    sorter: this.instantiationService.createInstance(explorerViewer_js_1.FileSorter),
                    dnd: this.instantiationService.createInstance(explorerViewer_js_1.FileDragAndDrop, (item) => this.isItemCollapsed(item)),
                    collapseByDefault: (e) => {
                        if (e instanceof explorerModel_js_1.ExplorerItem) {
                            if (e.hasNests && getFileNestingSettings(e).expand) {
                                return false;
                            }
                            if (this.findProvider.isShowingFilterResults()) {
                                return false;
                            }
                        }
                        return true;
                    },
                    autoExpandSingleChildren: true,
                    expandOnlyOnTwistieClick: (e) => {
                        if (e instanceof explorerModel_js_1.ExplorerItem) {
                            if (e.hasNests) {
                                return true;
                            }
                            else if (this.configurationService.getValue('workbench.tree.expandMode') === 'doubleClick') {
                                return true;
                            }
                        }
                        return false;
                    },
                    paddingBottom: explorerViewer_js_1.ExplorerDelegate.ITEM_HEIGHT,
                    overrideStyles: this.getLocationBasedColors().listOverrideStyles,
                    findProvider: this.findProvider,
                });
                this._register(this.tree);
                this._register(this.themeService.onDidColorThemeChange(() => this.tree.rerender()));
                // Bind configuration
                const onDidChangeCompressionConfiguration = event_js_1.Event.filter(this.configurationService.onDidChangeConfiguration, e => e.affectsConfiguration('explorer.compactFolders'));
                this._register(onDidChangeCompressionConfiguration(_ => this.tree.updateOptions({ compressionEnabled: isCompressionEnabled() })));
                // Bind context keys
                files_js_1.FilesExplorerFocusedContext.bindTo(this.tree.contextKeyService);
                files_js_1.ExplorerFocusedContext.bindTo(this.tree.contextKeyService);
                // Update resource context based on focused element
                this._register(this.tree.onDidChangeFocus(e => this.onFocusChanged(e.elements)));
                this.onFocusChanged([]);
                // Open when selecting via keyboard
                this._register(this.tree.onDidOpen(async (e) => {
                    const element = e.element;
                    if (!element) {
                        return;
                    }
                    // Do not react if the user is expanding selection via keyboard.
                    // Check if the item was previously also selected, if yes the user is simply expanding / collapsing current selection #66589.
                    const shiftDown = DOM.isKeyboardEvent(e.browserEvent) && e.browserEvent.shiftKey;
                    if (!shiftDown) {
                        if (element.isDirectory || this.explorerService.isEditable(undefined)) {
                            // Do not react if user is clicking on explorer items while some are being edited #70276
                            // Do not react if clicking on directories
                            return;
                        }
                        this.telemetryService.publicLog2('workbenchActionExecuted', { id: 'workbench.files.openFile', from: 'explorer' });
                        try {
                            this.delegate?.willOpenElement(e.browserEvent);
                            await this.editorService.openEditor({ resource: element.resource, options: { preserveFocus: e.editorOptions.preserveFocus, pinned: e.editorOptions.pinned, source: editor_js_2.EditorOpenSource.USER } }, e.sideBySide ? editorService_js_1.SIDE_GROUP : editorService_js_1.ACTIVE_GROUP);
                        }
                        finally {
                            this.delegate?.didOpenElement();
                        }
                    }
                }));
                this._register(this.tree.onContextMenu(e => this.onContextMenu(e)));
                this._register(this.tree.onDidScroll(async (e) => {
                    const editable = this.explorerService.getEditable();
                    if (e.scrollTopChanged && editable && this.tree.getRelativeTop(editable.stat) === null) {
                        await editable.data.onFinish('', false);
                    }
                }));
                this._register(this.tree.onDidChangeCollapseState(e => {
                    const element = e.node.element?.element;
                    if (element) {
                        const navigationControllers = this.renderer.getCompressedNavigationController(Array.isArray(element) ? element[0] : element);
                        navigationControllers?.forEach(controller => controller.updateCollapsed(e.node.collapsed));
                    }
                    // Update showing expand / collapse button
                    this.updateAnyCollapsedContext();
                }));
                this.updateAnyCollapsedContext();
                this._register(this.tree.onMouseDblClick(e => {
                    // If empty space is clicked, and not scrolling by page enabled #173261
                    const scrollingByPage = this.configurationService.getValue('workbench.list.scrollByPage');
                    if (e.element === null && !scrollingByPage) {
                        // click in empty area -> create a new file #116676
                        this.commandService.executeCommand(fileActions_js_1.NEW_FILE_COMMAND_ID);
                    }
                }));
                // save view state
                this._register(this.storageService.onWillSaveState(() => {
                    this.storeTreeViewState();
                }));
            }
            // React on events
            onConfigurationUpdated(event) {
                if (!event || event.affectsConfiguration('explorer.autoReveal')) {
                    const configuration = this.configurationService.getValue();
                    this._autoReveal = configuration?.explorer?.autoReveal;
                }
                // Push down config updates to components of viewer
                if (event && (event.affectsConfiguration('explorer.decorations.colors') || event.affectsConfiguration('explorer.decorations.badges'))) {
                    this.refresh(true);
                }
            }
            storeTreeViewState() {
                this.storageService.store(_a.TREE_VIEW_STATE_STORAGE_KEY, JSON.stringify(this.tree.getViewState()), storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
            }
            setContextKeys(stat) {
                const folders = this.contextService.getWorkspace().folders;
                const resource = stat ? stat.resource : folders[folders.length - 1].uri;
                stat = stat || this.explorerService.findClosest(resource);
                this.resourceContext.set(resource);
                this.folderContext.set(!!stat && stat.isDirectory);
                this.readonlyContext.set(!!stat && !!stat.isReadonly);
                this.parentReadonlyContext.set(Boolean(stat?.parent?.isReadonly));
                this.rootContext.set(!!stat && stat.isRoot);
                if (resource) {
                    const overrides = resource ? this.editorResolverService.getEditors(resource).map(editor => editor.id) : [];
                    this.availableEditorIdsContext.set(overrides.join(','));
                }
                else {
                    this.availableEditorIdsContext.reset();
                }
            }
            async onContextMenu(e) {
                if (DOM.isEditableElement(e.browserEvent.target)) {
                    return;
                }
                const stat = e.element;
                let anchor = e.anchor;
                // Adjust for compressed folders (except when mouse is used)
                if (DOM.isHTMLElement(anchor)) {
                    if (stat) {
                        const controllers = this.renderer.getCompressedNavigationController(stat);
                        if (controllers && controllers.length > 0) {
                            if (DOM.isKeyboardEvent(e.browserEvent) || (0, explorerViewer_js_1.isCompressedFolderName)(e.browserEvent.target)) {
                                anchor = controllers[0].labels[controllers[0].index];
                            }
                            else {
                                controllers.forEach(controller => controller.last());
                            }
                        }
                    }
                }
                // update dynamic contexts
                this.fileCopiedContextKey.set(await this.clipboardService.hasResources());
                this.setContextKeys(stat);
                const selection = this.tree.getSelection();
                const roots = this.explorerService.roots; // If the click is outside of the elements pass the root resource if there is only one root. If there are multiple roots pass empty object.
                let arg;
                if (stat instanceof explorerModel_js_1.ExplorerItem) {
                    const compressedControllers = this.renderer.getCompressedNavigationController(stat);
                    arg = compressedControllers?.length ? compressedControllers[0].current.resource : stat.resource;
                }
                else {
                    arg = roots.length === 1 ? roots[0].resource : {};
                }
                this.contextMenuService.showContextMenu({
                    menuId: actions_js_1.MenuId.ExplorerContext,
                    menuActionOptions: { arg, shouldForwardArgs: true },
                    contextKeyService: this.tree.contextKeyService,
                    getAnchor: () => anchor,
                    onHide: (wasCancelled) => {
                        if (wasCancelled) {
                            this.tree.domFocus();
                        }
                    },
                    getActionsContext: () => stat && selection && selection.indexOf(stat) >= 0
                        ? selection.map((fs) => fs.resource)
                        : stat instanceof explorerModel_js_1.ExplorerItem ? [stat.resource] : []
                });
            }
            onFocusChanged(elements) {
                const stat = elements.at(0);
                this.setContextKeys(stat);
                if (stat) {
                    const enableTrash = Boolean(this.configurationService.getValue().files?.enableTrash);
                    const hasCapability = this.fileService.hasCapability(stat.resource, files_js_2.FileSystemProviderCapabilities.Trash);
                    this.resourceMoveableToTrash.set(enableTrash && hasCapability);
                }
                else {
                    this.resourceMoveableToTrash.reset();
                }
                const compressedNavigationControllers = stat && this.renderer.getCompressedNavigationController(stat);
                if (!compressedNavigationControllers) {
                    this.compressedFocusContext.set(false);
                    return;
                }
                this.compressedFocusContext.set(true);
                compressedNavigationControllers.forEach(controller => {
                    this.updateCompressedNavigationContextKeys(controller);
                });
            }
            // General methods
            /**
             * Refresh the contents of the explorer to get up to date data from the disk about the file structure.
             * If the item is passed we refresh only that level of the tree, otherwise we do a full refresh.
             */
            refresh(recursive, item, cancelEditing = true) {
                if (!this.tree || !this.isBodyVisible() || (item && !this.tree.hasNode(item)) || (this.findProvider?.isShowingFilterResults() && recursive)) {
                    // Tree node doesn't exist yet, when it becomes visible we will refresh
                    return Promise.resolve(undefined);
                }
                if (cancelEditing && this.explorerService.isEditable(undefined)) {
                    this.tree.domFocus();
                }
                const toRefresh = item || this.tree.getInput();
                return this.tree.updateChildren(toRefresh, recursive, !!item);
            }
            getOptimalWidth() {
                const parentNode = this.tree.getHTMLElement();
                // eslint-disable-next-line no-restricted-syntax
                const childNodes = [].slice.call(parentNode.querySelectorAll('.explorer-item .label-name')); // select all file labels
                return DOM.getLargestChildWidth(parentNode, childNodes);
            }
            async setTreeInput() {
                if (!this.isBodyVisible()) {
                    return Promise.resolve(undefined);
                }
                // Wait for the last execution to complete before executing
                if (this.setTreeInputPromise) {
                    await this.setTreeInputPromise;
                }
                const initialInputSetup = !this.tree.getInput();
                if (initialInputSetup) {
                    perf.mark('code/willResolveExplorer');
                }
                const roots = this.explorerService.roots;
                let input = roots[0];
                if (this.contextService.getWorkbenchState() !== workspace_js_1.WorkbenchState.FOLDER || roots[0].error) {
                    // Display roots only when multi folder workspace
                    input = roots;
                }
                let viewState;
                if (this.tree?.getInput()) {
                    viewState = this.tree.getViewState();
                }
                else {
                    const rawViewState = this.storageService.get(_a.TREE_VIEW_STATE_STORAGE_KEY, storage_js_1.StorageScope.WORKSPACE);
                    if (rawViewState) {
                        viewState = JSON.parse(rawViewState);
                    }
                }
                const previousInput = this.tree.getInput();
                const promise = this.setTreeInputPromise = this.tree.setInput(input, viewState).then(async () => {
                    if (Array.isArray(input)) {
                        if (!viewState || previousInput instanceof explorerModel_js_1.ExplorerItem) {
                            // There is no view state for this workspace (we transitioned from a folder workspace?), expand up to five roots.
                            // If there are many roots in a workspace, expanding them all would can cause performance issues #176226
                            for (let i = 0; i < Math.min(input.length, 5); i++) {
                                try {
                                    await this.tree.expand(input[i]);
                                }
                                catch (e) { }
                            }
                        }
                        // Reloaded or transitioned from an empty workspace, but only have a single folder in the workspace.
                        if (!previousInput && input.length === 1 && this.configurationService.getValue().explorer.expandSingleFolderWorkspaces) {
                            await this.tree.expand(input[0]).catch(() => { });
                        }
                        if (Array.isArray(previousInput)) {
                            const previousRoots = new map_js_1.ResourceMap();
                            previousInput.forEach(previousRoot => previousRoots.set(previousRoot.resource, true));
                            // Roots added to the explorer -> expand them.
                            await Promise.all(input.map(async (item) => {
                                if (!previousRoots.has(item.resource)) {
                                    try {
                                        await this.tree.expand(item);
                                    }
                                    catch (e) { }
                                }
                            }));
                        }
                    }
                    if (initialInputSetup) {
                        perf.mark('code/didResolveExplorer');
                    }
                });
                this.progressService.withProgress({
                    location: progress_js_1.ProgressLocation.Explorer,
                    delay: this.layoutService.isRestored() ? 800 : 1500 // reduce progress visibility when still restoring
                }, _progress => promise);
                await promise;
                if (!this.decorationsProvider) {
                    this.decorationsProvider = new explorerDecorationsProvider_js_1.ExplorerDecorationsProvider(this.explorerService, this.contextService);
                    this._register(this.decorationService.registerDecorationsProvider(this.decorationsProvider));
                }
            }
            async selectResource(resource, reveal = this._autoReveal, retry = 0) {
                // do no retry more than once to prevent infinite loops in cases of inconsistent model
                if (retry === 2) {
                    return;
                }
                if (!resource || !this.isBodyVisible()) {
                    return;
                }
                // If something is refreshing the explorer, we must await it or else a selection race condition can occur
                if (this.setTreeInputPromise) {
                    await this.setTreeInputPromise;
                }
                // Expand all stats in the parent chain.
                let item = this.explorerService.findClosestRoot(resource);
                while (item && item.resource.toString() !== resource.toString()) {
                    try {
                        await this.tree.expand(item);
                    }
                    catch (e) {
                        return this.selectResource(resource, reveal, retry + 1);
                    }
                    if (!item.children.size) {
                        item = null;
                    }
                    else {
                        for (const child of item.children.values()) {
                            if (this.uriIdentityService.extUri.isEqualOrParent(resource, child.resource)) {
                                item = child;
                                break;
                            }
                            item = null;
                        }
                    }
                }
                if (item) {
                    if (item === this.tree.getInput()) {
                        this.tree.setFocus([]);
                        this.tree.setSelection([]);
                        return;
                    }
                    try {
                        // We must expand the nest to have it be populated in the tree
                        if (item.nestedParent) {
                            await this.tree.expand(item.nestedParent);
                        }
                        if ((reveal === true || reveal === 'force') && this.tree.getRelativeTop(item) === null) {
                            // Don't scroll to the item if it's already visible, or if set not to.
                            this.tree.reveal(item, 0.5);
                        }
                        this.tree.setFocus([item]);
                        this.tree.setSelection([item]);
                    }
                    catch (e) {
                        // Element might not be in the tree, try again and silently fail
                        return this.selectResource(resource, reveal, retry + 1);
                    }
                }
            }
            itemsCopied(stats, cut, previousCut) {
                this.fileCopiedContextKey.set(stats.length > 0);
                this.resourceCutContextKey.set(cut && stats.length > 0);
                previousCut?.forEach(item => this.tree.rerender(item));
                if (cut) {
                    stats.forEach(s => this.tree.rerender(s));
                }
            }
            expandAll() {
                if (this.explorerService.isEditable(undefined)) {
                    this.tree.domFocus();
                }
                this.tree.expandAll();
            }
            collapseAll() {
                if (this.explorerService.isEditable(undefined)) {
                    this.tree.domFocus();
                }
                const treeInput = this.tree.getInput();
                if (Array.isArray(treeInput)) {
                    if (hasExpandedRootChild(this.tree, treeInput)) {
                        treeInput.forEach(folder => {
                            folder.children.forEach(child => this.tree.hasNode(child) && this.tree.collapse(child, true));
                        });
                        return;
                    }
                }
                this.tree.collapseAll();
            }
            previousCompressedStat() {
                const focused = this.tree.getFocus();
                if (!focused.length) {
                    return;
                }
                const compressedNavigationControllers = this.renderer.getCompressedNavigationController(focused[0]);
                compressedNavigationControllers.forEach(controller => {
                    controller.previous();
                    this.updateCompressedNavigationContextKeys(controller);
                });
            }
            nextCompressedStat() {
                const focused = this.tree.getFocus();
                if (!focused.length) {
                    return;
                }
                const compressedNavigationControllers = this.renderer.getCompressedNavigationController(focused[0]);
                compressedNavigationControllers.forEach(controller => {
                    controller.next();
                    this.updateCompressedNavigationContextKeys(controller);
                });
            }
            firstCompressedStat() {
                const focused = this.tree.getFocus();
                if (!focused.length) {
                    return;
                }
                const compressedNavigationControllers = this.renderer.getCompressedNavigationController(focused[0]);
                compressedNavigationControllers.forEach(controller => {
                    controller.first();
                    this.updateCompressedNavigationContextKeys(controller);
                });
            }
            lastCompressedStat() {
                const focused = this.tree.getFocus();
                if (!focused.length) {
                    return;
                }
                const compressedNavigationControllers = this.renderer.getCompressedNavigationController(focused[0]);
                compressedNavigationControllers.forEach(controller => {
                    controller.last();
                    this.updateCompressedNavigationContextKeys(controller);
                });
            }
            updateCompressedNavigationContextKeys(controller) {
                this.compressedFocusFirstContext.set(controller.index === 0);
                this.compressedFocusLastContext.set(controller.index === controller.count - 1);
            }
            updateAnyCollapsedContext() {
                const treeInput = this.tree.getInput();
                if (treeInput === undefined) {
                    return;
                }
                const treeInputArray = Array.isArray(treeInput) ? treeInput : Array.from(treeInput.children.values());
                // Has collapsible root when anything is expanded
                this.viewHasSomeCollapsibleRootItem.set(hasExpandedNode(this.tree, treeInputArray));
                // synchronize state to cache
                this.storeTreeViewState();
            }
            hasPhantomElements() {
                return !!this.findProvider?.isShowingFilterResults();
            }
            dispose() {
                this.dragHandler?.dispose();
                super.dispose();
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _get_fileCopiedContextKey_decorators = [decorators_js_1.memoize];
            _get_resourceCutContextKey_decorators = [decorators_js_1.memoize];
            __esDecorate(_a, null, _get_fileCopiedContextKey_decorators, { kind: "getter", name: "fileCopiedContextKey", static: false, private: false, access: { has: obj => "fileCopiedContextKey" in obj, get: obj => obj.fileCopiedContextKey }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_resourceCutContextKey_decorators, { kind: "getter", name: "resourceCutContextKey", static: false, private: false, access: { has: obj => "resourceCutContextKey" in obj, get: obj => obj.resourceCutContextKey }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a.TREE_VIEW_STATE_STORAGE_KEY = 'workbench.explorer.treeViewState',
        _a;
})();
exports.ExplorerView = ExplorerView;
function createFileIconThemableTreeContainerScope(container, themeService) {
    container.classList.add('file-icon-themable-tree');
    container.classList.add('show-file-icons');
    const onDidChangeFileIconTheme = (theme) => {
        container.classList.toggle('align-icons-and-twisties', theme.hasFileIcons && !theme.hasFolderIcons);
        container.classList.toggle('hide-arrows', theme.hidesExplorerArrows === true);
    };
    onDidChangeFileIconTheme(themeService.getFileIconTheme());
    return themeService.onDidFileIconThemeChange(onDidChangeFileIconTheme);
}
const CanCreateContext = contextkey_js_1.ContextKeyExpr.or(
// Folder: can create unless readonly
contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerFolderContext, files_js_1.ExplorerResourceWritableContext), 
// File: can create unless parent is readonly
contextkey_js_1.ContextKeyExpr.and(files_js_1.ExplorerFolderContext.toNegated(), files_js_1.ExplorerResourceParentReadOnlyContext.toNegated()));
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.files.action.createFileFromExplorer',
            title: nls.localize('createNewFile', "New File..."),
            f1: false,
            icon: codicons_js_1.Codicon.newFile,
            precondition: CanCreateContext,
            menu: {
                id: actions_js_1.MenuId.ViewTitle,
                group: 'navigation',
                when: contextkey_js_1.ContextKeyExpr.equals('view', files_js_1.VIEW_ID),
                order: 10
            }
        });
    }
    run(accessor) {
        const commandService = accessor.get(commands_js_1.ICommandService);
        commandService.executeCommand(fileActions_js_1.NEW_FILE_COMMAND_ID);
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.files.action.createFolderFromExplorer',
            title: nls.localize('createNewFolder', "New Folder..."),
            f1: false,
            icon: codicons_js_1.Codicon.newFolder,
            precondition: CanCreateContext,
            menu: {
                id: actions_js_1.MenuId.ViewTitle,
                group: 'navigation',
                when: contextkey_js_1.ContextKeyExpr.equals('view', files_js_1.VIEW_ID),
                order: 20
            }
        });
    }
    run(accessor) {
        const commandService = accessor.get(commands_js_1.ICommandService);
        commandService.executeCommand(fileActions_js_1.NEW_FOLDER_COMMAND_ID);
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.files.action.refreshFilesExplorer',
            title: nls.localize2('refreshExplorer', "Refresh Explorer"),
            f1: true,
            icon: codicons_js_1.Codicon.refresh,
            menu: {
                id: actions_js_1.MenuId.ViewTitle,
                group: 'navigation',
                when: contextkey_js_1.ContextKeyExpr.equals('view', files_js_1.VIEW_ID),
                order: 30,
            },
            metadata: {
                description: nls.localize2('refreshExplorerMetadata', "Forces a refresh of the Explorer.")
            },
            precondition: files_js_1.ExplorerFindProviderActive.negate()
        });
    }
    async run(accessor) {
        const viewsService = accessor.get(viewsService_js_1.IViewsService);
        const explorerService = accessor.get(files_js_3.IExplorerService);
        await viewsService.openView(files_js_1.VIEW_ID);
        await explorerService.refresh();
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.files.action.collapseExplorerFolders',
            title: nls.localize2('collapseExplorerFolders', "Collapse Folders in Explorer"),
            f1: true,
            icon: codicons_js_1.Codicon.collapseAll,
            menu: {
                id: actions_js_1.MenuId.ViewTitle,
                group: 'navigation',
                when: contextkey_js_1.ContextKeyExpr.equals('view', files_js_1.VIEW_ID),
                order: 40
            },
            metadata: {
                description: nls.localize2('collapseExplorerFoldersMetadata', "Folds all folders in the Explorer.")
            }
        });
    }
    run(accessor) {
        const viewsService = accessor.get(viewsService_js_1.IViewsService);
        const view = viewsService.getViewWithId(files_js_1.VIEW_ID);
        if (view !== null) {
            const explorerView = view;
            explorerView.collapseAll();
        }
    }
});
