"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SCMViewService = exports.RepositoryPicker = exports.RepositoryContextKeys = void 0;
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const event_js_1 = require("../../../../base/common/event.js");
const scm_js_1 = require("../common/scm.js");
const iterator_js_1 = require("../../../../base/common/iterator.js");
const menus_js_1 = require("./menus.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const decorators_js_1 = require("../../../../base/common/decorators.js");
const comparers_js_1 = require("../../../../base/common/comparers.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const arrays_js_1 = require("../../../../base/common/arrays.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const editor_js_1 = require("../../../common/editor.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const nls_js_1 = require("../../../../nls.js");
const platformObservableUtils_js_1 = require("../../../../platform/observable/common/platformObservableUtils.js");
const util_js_1 = require("./util.js");
function getProviderStorageKey(provider) {
    return `${provider.providerId}:${provider.label}${provider.rootUri ? `:${provider.rootUri.toString()}` : ''}`;
}
function getRepositoryName(workspaceContextService, repository) {
    if (!repository.provider.rootUri) {
        return repository.provider.label;
    }
    const folder = workspaceContextService.getWorkspaceFolder(repository.provider.rootUri);
    return folder?.uri.toString() === repository.provider.rootUri.toString() ? folder.name : (0, resources_js_1.basename)(repository.provider.rootUri);
}
exports.RepositoryContextKeys = {
    RepositorySortKey: new contextkey_js_1.RawContextKey('scmRepositorySortKey', scm_js_1.ISCMRepositorySortKey.DiscoveryTime),
    RepositorySelectionMode: new contextkey_js_1.RawContextKey('scmRepositorySelectionMode', scm_js_1.ISCMRepositorySelectionMode.Single),
};
class RepositoryPicker {
    constructor(_placeHolder, _autoQuickItemDescription, _quickInputService, _scmViewService) {
        this._placeHolder = _placeHolder;
        this._autoQuickItemDescription = _autoQuickItemDescription;
        this._quickInputService = _quickInputService;
        this._scmViewService = _scmViewService;
        this._autoQuickPickItem = {
            label: (0, nls_js_1.localize)('auto', "Auto"),
            description: this._autoQuickItemDescription,
            repository: 'auto'
        };
    }
    async pickRepository() {
        const picks = [
            this._autoQuickPickItem,
            { type: 'separator' }
        ];
        const activeRepository = this._scmViewService.activeRepository.get();
        const repository = activeRepository?.repository;
        const pinned = activeRepository?.pinned === true;
        picks.push(...this._scmViewService.repositories.map(r => {
            const icon = (0, util_js_1.getSCMRepositoryIcon)(activeRepository, r);
            return {
                label: r.provider.name,
                description: r.provider.rootUri?.fsPath,
                iconClass: themables_js_1.ThemeIcon.asClassName(icon),
                repository: r
            };
        }));
        const activeItem = pinned
            ? picks.find(p => p.type !== 'separator' && p.repository === repository)
            : this._autoQuickPickItem;
        return this._quickInputService.pick(picks, { placeHolder: this._placeHolder, activeItem });
    }
}
exports.RepositoryPicker = RepositoryPicker;
let SCMViewService = (() => {
    var _a;
    let _instanceExtraInitializers = [];
    let _eventuallyFinishLoading_decorators;
    return _a = class SCMViewService {
            get repositories() {
                return this._repositories
                    .filter(r => r.repository.provider.isHidden !== true)
                    .map(r => r.repository);
            }
            get visibleRepositories() {
                // In order to match the legacy behaviour, when the repositories are sorted by discovery time,
                // the visible repositories are sorted by the selection index instead of the discovery time.
                if (this._repositoriesSortKey === scm_js_1.ISCMRepositorySortKey.DiscoveryTime) {
                    return this._repositories.filter(r => r.selectionIndex !== -1)
                        .sort((r1, r2) => r1.selectionIndex - r2.selectionIndex)
                        .map(r => r.repository);
                }
                return this._repositories
                    .filter(r => r.selectionIndex !== -1)
                    .map(r => r.repository);
            }
            set visibleRepositories(visibleRepositories) {
                const set = new Set(visibleRepositories);
                const added = new Set();
                const removed = new Set();
                for (const repositoryView of this._repositories) {
                    // Selected -> !Selected
                    if (!set.has(repositoryView.repository) && repositoryView.selectionIndex !== -1) {
                        repositoryView.selectionIndex = -1;
                        removed.add(repositoryView.repository);
                    }
                    // Selected | !Selected -> Selected
                    if (set.has(repositoryView.repository)) {
                        if (repositoryView.selectionIndex === -1) {
                            added.add(repositoryView.repository);
                        }
                        repositoryView.selectionIndex = visibleRepositories.indexOf(repositoryView.repository);
                    }
                }
                if (added.size === 0 && removed.size === 0) {
                    return;
                }
                this._onDidSetVisibleRepositories.fire({ added, removed });
                // Update focus if the focused repository is not visible anymore
                if (this._repositories.find(r => r.focused && r.selectionIndex === -1)) {
                    this.focus(this._repositories.find(r => r.selectionIndex !== -1)?.repository);
                }
            }
            get focusedRepository() {
                return this._repositories.find(r => r.focused)?.repository;
            }
            constructor(scmService, contextKeyService, editorService, extensionService, instantiationService, configurationService, storageService, workspaceContextService) {
                this.scmService = (__runInitializers(this, _instanceExtraInitializers), scmService);
                this.editorService = editorService;
                this.configurationService = configurationService;
                this.storageService = storageService;
                this.workspaceContextService = workspaceContextService;
                this.didSelectRepository = false;
                this.disposables = new lifecycle_js_1.DisposableStore();
                this._repositories = [];
                this.didFinishLoadingRepositories = (0, observable_js_1.observableValue)(this, false);
                this._onDidChangeRepositories = new event_js_1.Emitter();
                this.onDidChangeRepositories = this._onDidChangeRepositories.event;
                this._onDidSetVisibleRepositories = new event_js_1.Emitter();
                this.onDidChangeVisibleRepositories = event_js_1.Event.any(this._onDidSetVisibleRepositories.event, event_js_1.Event.debounce(this._onDidChangeRepositories.event, (last, e) => {
                    if (!last) {
                        return e;
                    }
                    const added = new Set(last.added);
                    const removed = new Set(last.removed);
                    for (const repository of e.added) {
                        if (!removed.delete(repository)) {
                            added.add(repository);
                        }
                    }
                    for (const repository of e.removed) {
                        if (!added.delete(repository)) {
                            removed.add(repository);
                        }
                    }
                    return { added, removed };
                }, 0, undefined, undefined, undefined, this.disposables));
                this._onDidFocusRepository = new event_js_1.Emitter();
                this.onDidFocusRepository = this._onDidFocusRepository.event;
                this.menus = instantiationService.createInstance(menus_js_1.SCMMenus);
                const explorerEnabledConfig = (0, platformObservableUtils_js_1.observableConfigValue)('scm.repositories.explorer', false, this.configurationService);
                this.graphShowIncomingChangesConfig = (0, platformObservableUtils_js_1.observableConfigValue)('scm.graph.showIncomingChanges', true, this.configurationService);
                this.graphShowOutgoingChangesConfig = (0, platformObservableUtils_js_1.observableConfigValue)('scm.graph.showOutgoingChanges', true, this.configurationService);
                this.selectionModeConfig = (0, platformObservableUtils_js_1.observableConfigValue)('scm.repositories.selectionMode', scm_js_1.ISCMRepositorySelectionMode.Multiple, this.configurationService);
                this.explorerEnabledConfig = (0, observable_js_1.derived)(reader => {
                    return explorerEnabledConfig.read(reader) === true && this.selectionModeConfig.read(reader) === scm_js_1.ISCMRepositorySelectionMode.Single;
                });
                try {
                    this.previousState = JSON.parse(storageService.get('scm:view:visibleRepositories', storage_js_1.StorageScope.WORKSPACE, ''));
                    // If previously there were multiple visible repositories but the
                    // view mode is `single`, only restore the first visible repository.
                    if (this.previousState && this.previousState.visible.length > 1 && this.selectionModeConfig.get() === scm_js_1.ISCMRepositorySelectionMode.Single) {
                        this.previousState = {
                            ...this.previousState,
                            visible: [this.previousState.visible[0]]
                        };
                    }
                }
                catch {
                    // noop
                }
                this._focusedRepositoryObs = (0, observable_js_1.observableFromEventOpts)({
                    owner: this,
                    equalsFn: () => false
                }, this.onDidFocusRepository, () => this.focusedRepository);
                this._activeEditorObs = (0, observable_js_1.observableFromEventOpts)({
                    owner: this,
                    equalsFn: () => false
                }, this.editorService.onDidActiveEditorChange, () => this.editorService.activeEditor);
                this._activeEditorRepositoryObs = (0, observable_js_1.derivedObservableWithCache)(this, (reader, lastValue) => {
                    const activeEditor = this._activeEditorObs.read(reader);
                    const activeResource = editor_js_1.EditorResourceAccessor.getOriginalUri(activeEditor);
                    if (!activeResource) {
                        return lastValue;
                    }
                    const repository = this.scmService.getRepository(activeResource);
                    if (!repository) {
                        return lastValue;
                    }
                    return Object.create(repository);
                });
                this._activeRepositoryPinnedObs = (0, observable_js_1.observableValue)(this, undefined);
                this._activeRepositoryObs = (0, observable_js_1.latestChangedValue)(this, [this._activeEditorRepositoryObs, this._focusedRepositoryObs]);
                this.activeRepository = (0, observable_js_1.derivedOpts)({
                    owner: this,
                    equalsFn: (r1, r2) => r1?.repository.id === r2?.repository.id && r1?.pinned === r2?.pinned
                }, reader => {
                    const activeRepository = this._activeRepositoryObs.read(reader);
                    const activeRepositoryPinned = this._activeRepositoryPinnedObs.read(reader);
                    const repository = activeRepositoryPinned ?? activeRepository;
                    const pinned = !!activeRepositoryPinned;
                    return repository ? { repository, pinned } : undefined;
                });
                this.disposables.add((0, observable_js_1.runOnChange)(this.selectionModeConfig, selectionMode => {
                    if (selectionMode === scm_js_1.ISCMRepositorySelectionMode.Single && this.visibleRepositories.length > 1) {
                        const repository = this.visibleRepositories[0];
                        this.visibleRepositories = [repository];
                    }
                    else if (selectionMode === scm_js_1.ISCMRepositorySelectionMode.Multiple && this.repositories.length > 1) {
                        this.visibleRepositories = this.repositories;
                    }
                }));
                this._repositoriesSortKey = this.previousState?.sortKey ?? this.getViewSortOrder();
                this._sortKeyContextKey = exports.RepositoryContextKeys.RepositorySortKey.bindTo(contextKeyService);
                this._sortKeyContextKey.set(this._repositoriesSortKey);
                this._selectionModelContextKey = exports.RepositoryContextKeys.RepositorySelectionMode.bindTo(contextKeyService);
                this.disposables.add((0, observable_js_1.autorun)(reader => {
                    const selectionMode = this.selectionModeConfig.read(reader);
                    this._selectionModelContextKey.set(selectionMode);
                }));
                scmService.onDidAddRepository(this.onDidAddRepository, this, this.disposables);
                scmService.onDidRemoveRepository(this.onDidRemoveRepository, this, this.disposables);
                for (const repository of scmService.repositories) {
                    this.onDidAddRepository(repository);
                }
                storageService.onWillSaveState(this.onWillSaveState, this, this.disposables);
                // Maintain repository selection when the extension host restarts.
                // Extension host is restarted after installing an extension update
                // or during a profile switch.
                extensionService.onWillStop(() => {
                    this.onWillSaveState();
                    this.didFinishLoadingRepositories.set(false, undefined);
                }, this, this.disposables);
            }
            onDidAddRepository(repository) {
                if (!this.didFinishLoadingRepositories.get()) {
                    this.eventuallyFinishLoading();
                }
                const repositoryView = {
                    repository, discoveryTime: Date.now(), focused: false, selectionIndex: -1
                };
                let removed = iterator_js_1.Iterable.empty();
                if (this.previousState && !this.didFinishLoadingRepositories.get()) {
                    const index = this.previousState.all.indexOf(getProviderStorageKey(repository.provider));
                    if (index === -1) {
                        // This repository is not part of the previous state which means that it
                        // was either manually closed in the previous session, or the repository
                        // was added after the previous session. In this case, we should select
                        // all of the repositories.
                        const added = [];
                        this.insertRepositoryView(this._repositories, repositoryView);
                        if (this.selectionModeConfig.get() === scm_js_1.ISCMRepositorySelectionMode.Multiple || !this._repositories.find(r => r.selectionIndex !== -1)) {
                            // Multiple selection mode or single selection mode (select first repository)
                            this._repositories.forEach((repositoryView, index) => {
                                if (repositoryView.selectionIndex === -1) {
                                    added.push(repositoryView.repository);
                                }
                                repositoryView.selectionIndex = index;
                            });
                            this._onDidChangeRepositories.fire({ added, removed: iterator_js_1.Iterable.empty() });
                        }
                        this.didSelectRepository = false;
                        return;
                    }
                    if (this.previousState.visible.indexOf(index) === -1) {
                        // Explicit selection started
                        if (this.didSelectRepository) {
                            this.insertRepositoryView(this._repositories, repositoryView);
                            this._onDidChangeRepositories.fire({ added: iterator_js_1.Iterable.empty(), removed: iterator_js_1.Iterable.empty() });
                            return;
                        }
                    }
                    else {
                        // First visible repository
                        if (!this.didSelectRepository) {
                            removed = [...this.visibleRepositories];
                            this._repositories.forEach(r => {
                                r.focused = false;
                                r.selectionIndex = -1;
                            });
                            this.didSelectRepository = true;
                        }
                    }
                }
                if (this.selectionModeConfig.get() === scm_js_1.ISCMRepositorySelectionMode.Multiple || !this._repositories.find(r => r.selectionIndex !== -1)) {
                    // Multiple selection mode or single selection mode (select first repository)
                    const maxSelectionIndex = this.getMaxSelectionIndex();
                    this.insertRepositoryView(this._repositories, { ...repositoryView, selectionIndex: maxSelectionIndex + 1 });
                    this._onDidChangeRepositories.fire({ added: [repositoryView.repository], removed });
                }
                else {
                    // Single selection mode (add subsequent repository)
                    this.insertRepositoryView(this._repositories, repositoryView);
                    this._onDidChangeRepositories.fire({ added: iterator_js_1.Iterable.empty(), removed });
                }
                // Focus repository if nothing is focused
                if (!this._repositories.find(r => r.focused)) {
                    this.focus(repository);
                }
            }
            onDidRemoveRepository(repository) {
                if (!this.didFinishLoadingRepositories.get()) {
                    this.eventuallyFinishLoading();
                }
                const repositoriesIndex = this._repositories.findIndex(r => r.repository === repository);
                if (repositoriesIndex === -1) {
                    return;
                }
                let added = iterator_js_1.Iterable.empty();
                const removed = this._repositories.splice(repositoriesIndex, 1);
                if (this._repositories.length > 0 && this.visibleRepositories.length === 0) {
                    this._repositories[0].selectionIndex = 0;
                    added = [this._repositories[0].repository];
                }
                this._onDidChangeRepositories.fire({ added, removed: removed.map(r => r.repository) });
                // Check if the focused repository was removed
                if (removed.length === 1 && removed[0].focused && this.visibleRepositories.length > 0) {
                    this.focus(this.visibleRepositories[0]);
                }
                // Check if the last repository was removed
                if (removed.length === 1 && this._repositories.length === 0) {
                    this._onDidFocusRepository.fire(undefined);
                }
                // Check if the pinned repository was removed
                if (removed.length === 1 && removed[0].repository === this._activeRepositoryPinnedObs.get()) {
                    this._activeRepositoryPinnedObs.set(undefined, undefined);
                }
            }
            isVisible(repository) {
                return this._repositories.find(r => r.repository === repository)?.selectionIndex !== -1;
            }
            toggleVisibility(repository, visible) {
                if (typeof visible === 'undefined') {
                    visible = !this.isVisible(repository);
                }
                else if (this.isVisible(repository) === visible) {
                    return;
                }
                if (visible) {
                    if (this.selectionModeConfig.get() === scm_js_1.ISCMRepositorySelectionMode.Single) {
                        this.visibleRepositories = [repository];
                    }
                    else if (this.selectionModeConfig.get() === scm_js_1.ISCMRepositorySelectionMode.Multiple) {
                        this.visibleRepositories = [...this.visibleRepositories, repository];
                    }
                }
                else {
                    const index = this.visibleRepositories.indexOf(repository);
                    if (index > -1) {
                        this.visibleRepositories = [
                            ...this.visibleRepositories.slice(0, index),
                            ...this.visibleRepositories.slice(index + 1)
                        ];
                    }
                }
            }
            toggleSortKey(sortKey) {
                this._repositoriesSortKey = sortKey;
                this._sortKeyContextKey.set(this._repositoriesSortKey);
                this._repositories.sort(this.compareRepositories.bind(this));
                this._onDidChangeRepositories.fire({ added: iterator_js_1.Iterable.empty(), removed: iterator_js_1.Iterable.empty() });
            }
            toggleSelectionMode(selectionMode) {
                this.configurationService.updateValue('scm.repositories.selectionMode', selectionMode);
            }
            focus(repository) {
                if (repository && !this.isVisible(repository)) {
                    return;
                }
                this._repositories.forEach(r => r.focused = r.repository === repository);
                if (this._repositories.find(r => r.focused)) {
                    this._onDidFocusRepository.fire(repository);
                }
            }
            pinActiveRepository(repository) {
                this._activeRepositoryPinnedObs.set(repository, undefined);
            }
            compareRepositories(op1, op2) {
                // Sort by discovery time
                if (this._repositoriesSortKey === scm_js_1.ISCMRepositorySortKey.DiscoveryTime) {
                    return op1.discoveryTime - op2.discoveryTime;
                }
                // Sort by path
                if (this._repositoriesSortKey === 'path' && op1.repository.provider.rootUri && op2.repository.provider.rootUri) {
                    return (0, comparers_js_1.comparePaths)(op1.repository.provider.rootUri.fsPath, op2.repository.provider.rootUri.fsPath);
                }
                // Sort by name, path
                const name1 = getRepositoryName(this.workspaceContextService, op1.repository);
                const name2 = getRepositoryName(this.workspaceContextService, op2.repository);
                const nameComparison = (0, comparers_js_1.compareFileNames)(name1, name2);
                if (nameComparison === 0 && op1.repository.provider.rootUri && op2.repository.provider.rootUri) {
                    return (0, comparers_js_1.comparePaths)(op1.repository.provider.rootUri.fsPath, op2.repository.provider.rootUri.fsPath);
                }
                return nameComparison;
            }
            getMaxSelectionIndex() {
                return this._repositories.length === 0 ? -1 :
                    Math.max(...this._repositories.map(r => r.selectionIndex));
            }
            getViewSortOrder() {
                const sortOder = this.configurationService.getValue('scm.repositories.sortOrder');
                switch (sortOder) {
                    case 'discovery time':
                        return scm_js_1.ISCMRepositorySortKey.DiscoveryTime;
                    case 'name':
                        return scm_js_1.ISCMRepositorySortKey.Name;
                    case 'path':
                        return scm_js_1.ISCMRepositorySortKey.Path;
                    default:
                        return scm_js_1.ISCMRepositorySortKey.DiscoveryTime;
                }
            }
            insertRepositoryView(repositories, repositoryView) {
                const index = (0, arrays_js_1.binarySearch)(repositories, repositoryView, this.compareRepositories.bind(this));
                repositories.splice(index < 0 ? ~index : index, 0, repositoryView);
            }
            onWillSaveState() {
                if (!this.didFinishLoadingRepositories.get()) {
                    // Don't remember state, if the workbench didn't really finish loading
                    return;
                }
                const all = this.repositories.map(r => getProviderStorageKey(r.provider));
                const visible = this.visibleRepositories.map(r => all.indexOf(getProviderStorageKey(r.provider)));
                this.previousState = { all, visible, sortKey: this._repositoriesSortKey };
                this.storageService.store('scm:view:visibleRepositories', JSON.stringify(this.previousState), storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
            }
            eventuallyFinishLoading() {
                this.finishLoading();
            }
            finishLoading() {
                if (this.didFinishLoadingRepositories.get()) {
                    return;
                }
                this.didFinishLoadingRepositories.set(true, undefined);
            }
            dispose() {
                this.disposables.dispose();
                this._onDidChangeRepositories.dispose();
                this._onDidSetVisibleRepositories.dispose();
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _eventuallyFinishLoading_decorators = [(0, decorators_js_1.debounce)(5000)];
            __esDecorate(_a, null, _eventuallyFinishLoading_decorators, { kind: "method", name: "eventuallyFinishLoading", static: false, private: false, access: { has: obj => "eventuallyFinishLoading" in obj, get: obj => obj.eventuallyFinishLoading }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
exports.SCMViewService = SCMViewService;
