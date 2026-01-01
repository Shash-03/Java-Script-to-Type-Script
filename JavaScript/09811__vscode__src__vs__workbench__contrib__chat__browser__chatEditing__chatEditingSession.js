"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatEditingSession = void 0;
const async_js_1 = require("../../../../../base/common/async.js");
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const errors_js_1 = require("../../../../../base/common/errors.js");
const event_js_1 = require("../../../../../base/common/event.js");
const htmlContent_js_1 = require("../../../../../base/common/htmlContent.js");
const iterator_js_1 = require("../../../../../base/common/iterator.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const map_js_1 = require("../../../../../base/common/map.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const types_js_1 = require("../../../../../base/common/types.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const range_js_1 = require("../../../../../editor/common/core/range.js");
const nls_js_1 = require("../../../../../nls.js");
const accessibilitySignalService_js_1 = require("../../../../../platform/accessibilitySignal/browser/accessibilitySignalService.js");
const editor_js_1 = require("../../../../../platform/editor/common/editor.js");
const diffEditorInput_js_1 = require("../../../../common/editor/diffEditorInput.js");
const multiDiffEditorInput_js_1 = require("../../../multiDiffEditor/browser/multiDiffEditorInput.js");
const notebookCommon_js_1 = require("../../../notebook/common/notebookCommon.js");
const chatEditingService_js_1 = require("../../common/editing/chatEditingService.js");
const constants_js_1 = require("../../common/constants.js");
const chatEditingCheckpointTimelineImpl_js_1 = require("./chatEditingCheckpointTimelineImpl.js");
const chatEditingModifiedDocumentEntry_js_1 = require("./chatEditingModifiedDocumentEntry.js");
const chatEditingModifiedFileEntry_js_1 = require("./chatEditingModifiedFileEntry.js");
const chatEditingModifiedNotebookEntry_js_1 = require("./chatEditingModifiedNotebookEntry.js");
const chatEditingOperations_js_1 = require("./chatEditingOperations.js");
const chatEditingSessionStorage_js_1 = require("./chatEditingSessionStorage.js");
const chatEditingTextModelContentProviders_js_1 = require("./chatEditingTextModelContentProviders.js");
class ThrottledSequencer extends async_js_1.Sequencer {
    constructor(_minDuration, _maxOverallDelay) {
        super();
        this._minDuration = _minDuration;
        this._maxOverallDelay = _maxOverallDelay;
        this._size = 0;
    }
    queue(promiseTask) {
        this._size += 1;
        const noDelay = this._size * this._minDuration > this._maxOverallDelay;
        return super.queue(async () => {
            try {
                const p1 = promiseTask();
                const p2 = noDelay
                    ? Promise.resolve(undefined)
                    : (0, async_js_1.timeout)(this._minDuration, cancellation_js_1.CancellationToken.None);
                const [result] = await Promise.all([p1, p2]);
                return result;
            }
            finally {
                this._size -= 1;
            }
        });
    }
}
function createOpeningEditCodeBlock(uri, isNotebook, undoStopId) {
    return [
        {
            kind: 'markdownContent',
            content: new htmlContent_js_1.MarkdownString('\n````\n')
        },
        {
            kind: 'codeblockUri',
            uri,
            isEdit: true,
            undoStopId
        },
        {
            kind: 'markdownContent',
            content: new htmlContent_js_1.MarkdownString('\n````\n')
        },
        isNotebook
            ? {
                kind: 'notebookEdit',
                uri,
                edits: [],
                done: false,
                isExternalEdit: true
            }
            : {
                kind: 'textEdit',
                uri,
                edits: [],
                done: false,
                isExternalEdit: true
            },
    ];
}
class ChatEditingSession extends lifecycle_js_1.Disposable {
    get state() {
        return this._state;
    }
    get requestDisablement() {
        return this._timeline.requestDisablement;
    }
    get onDidDispose() {
        this._assertNotDisposed();
        return this._onDidDispose.event;
    }
    constructor(chatSessionResource, isGlobalEditingSession, _lookupExternalEntry, transferFrom, _instantiationService, _modelService, _languageService, _textModelService, _bulkEditService, _editorGroupsService, _editorService, _notebookService, _accessibilitySignalService, _logService, configurationService) {
        super();
        this.chatSessionResource = chatSessionResource;
        this.isGlobalEditingSession = isGlobalEditingSession;
        this._lookupExternalEntry = _lookupExternalEntry;
        this._instantiationService = _instantiationService;
        this._modelService = _modelService;
        this._languageService = _languageService;
        this._textModelService = _textModelService;
        this._bulkEditService = _bulkEditService;
        this._editorGroupsService = _editorGroupsService;
        this._editorService = _editorService;
        this._notebookService = _notebookService;
        this._accessibilitySignalService = _accessibilitySignalService;
        this._logService = _logService;
        this.configurationService = configurationService;
        this._state = (0, observable_js_1.observableValue)(this, chatEditingService_js_1.ChatEditingSessionState.Initial);
        /**
         * Contains the contents of a file when the AI first began doing edits to it.
         */
        this._initialFileContents = new map_js_1.ResourceMap();
        this._baselineCreationLocks = new async_js_1.SequencerByKey();
        this._streamingEditLocks = new async_js_1.SequencerByKey();
        /**
         * Tracks active external edit operations.
         * Key is operationId, value contains the operation state.
         */
        this._externalEditOperations = new Map();
        this._entriesObs = (0, observable_js_1.observableValue)(this, []);
        this.entries = (0, observable_js_1.derived)(reader => {
            const state = this._state.read(reader);
            if (state === chatEditingService_js_1.ChatEditingSessionState.Disposed || state === chatEditingService_js_1.ChatEditingSessionState.Initial) {
                return [];
            }
            else {
                return this._entriesObs.read(reader);
            }
        });
        this._onDidDispose = new event_js_1.Emitter();
        this._timeline = this._instantiationService.createInstance(chatEditingCheckpointTimelineImpl_js_1.ChatEditingCheckpointTimelineImpl, chatSessionResource, this._getTimelineDelegate());
        this.canRedo = this._timeline.canRedo.map((hasHistory, reader) => hasHistory && this._state.read(reader) === chatEditingService_js_1.ChatEditingSessionState.Idle);
        this.canUndo = this._timeline.canUndo.map((hasHistory, reader) => hasHistory && this._state.read(reader) === chatEditingService_js_1.ChatEditingSessionState.Idle);
        this._init(transferFrom);
    }
    _getTimelineDelegate() {
        return {
            createFile: (uri, content) => {
                return this._bulkEditService.apply({
                    edits: [{
                            newResource: uri,
                            options: {
                                overwrite: true,
                                contents: content ? Promise.resolve(buffer_js_1.VSBuffer.fromString(content)) : undefined,
                            },
                        }],
                });
            },
            deleteFile: async (uri) => {
                const entries = this._entriesObs.get().filter(e => !(0, resources_js_1.isEqual)(e.modifiedURI, uri));
                this._entriesObs.set(entries, undefined);
                await this._bulkEditService.apply({ edits: [{ oldResource: uri, options: { ignoreIfNotExists: true } }] });
            },
            renameFile: async (fromUri, toUri) => {
                const entries = this._entriesObs.get();
                const previousEntry = entries.find(e => (0, resources_js_1.isEqual)(e.modifiedURI, fromUri));
                if (previousEntry) {
                    const newEntry = await this._getOrCreateModifiedFileEntry(toUri, 0 /* NotExistBehavior.Create */, previousEntry.telemetryInfo, this._getCurrentTextOrNotebookSnapshot(previousEntry));
                    previousEntry.dispose();
                    this._entriesObs.set(entries.map(e => e === previousEntry ? newEntry : e), undefined);
                }
            },
            setContents: async (uri, content, telemetryInfo) => {
                const entry = await this._getOrCreateModifiedFileEntry(uri, 0 /* NotExistBehavior.Create */, telemetryInfo);
                if (entry instanceof chatEditingModifiedNotebookEntry_js_1.ChatEditingModifiedNotebookEntry) {
                    await entry.restoreModifiedModelFromSnapshot(content);
                }
                else {
                    await entry.acceptAgentEdits(uri, [{ range: new range_js_1.Range(1, 1, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER), text: content }], true, undefined);
                }
            }
        };
    }
    async _init(transferFrom) {
        const storage = this._instantiationService.createInstance(chatEditingSessionStorage_js_1.ChatEditingSessionStorage, this.chatSessionResource);
        let restoredSessionState;
        if (transferFrom instanceof ChatEditingSession) {
            restoredSessionState = transferFrom._getStoredState(this.chatSessionResource);
        }
        else {
            restoredSessionState = await storage.restoreState().catch(err => {
                this._logService.error(`Error restoring chat editing session state for ${this.chatSessionResource}`, err);
                return undefined;
            });
            if (this._store.isDisposed) {
                return; // disposed while restoring
            }
        }
        if (restoredSessionState) {
            for (const [uri, content] of restoredSessionState.initialFileContents) {
                this._initialFileContents.set(uri, content);
            }
            if (restoredSessionState.timeline) {
                (0, observable_js_1.transaction)(tx => this._timeline.restoreFromState(restoredSessionState.timeline, tx));
            }
            await this._initEntries(restoredSessionState.recentSnapshot);
        }
        this._state.set(chatEditingService_js_1.ChatEditingSessionState.Idle, undefined);
    }
    _getEntry(uri) {
        uri = notebookCommon_js_1.CellUri.parse(uri)?.notebook ?? uri;
        return this._entriesObs.get().find(e => (0, resources_js_1.isEqual)(e.modifiedURI, uri));
    }
    getEntry(uri) {
        return this._getEntry(uri);
    }
    readEntry(uri, reader) {
        uri = notebookCommon_js_1.CellUri.parse(uri)?.notebook ?? uri;
        return this._entriesObs.read(reader).find(e => (0, resources_js_1.isEqual)(e.modifiedURI, uri));
    }
    storeState() {
        const storage = this._instantiationService.createInstance(chatEditingSessionStorage_js_1.ChatEditingSessionStorage, this.chatSessionResource);
        return storage.storeState(this._getStoredState());
    }
    _getStoredState(sessionResource = this.chatSessionResource) {
        const entries = new map_js_1.ResourceMap();
        for (const entry of this._entriesObs.get()) {
            entries.set(entry.modifiedURI, entry.createSnapshot(sessionResource, undefined, undefined));
        }
        const state = {
            initialFileContents: this._initialFileContents,
            timeline: this._timeline.getStateForPersistence(),
            recentSnapshot: { entries, stopId: undefined },
        };
        return state;
    }
    getEntryDiffBetweenStops(uri, requestId, stopId) {
        return this._timeline.getEntryDiffBetweenStops(uri, requestId, stopId);
    }
    getEntryDiffBetweenRequests(uri, startRequestId, stopRequestId) {
        return this._timeline.getEntryDiffBetweenRequests(uri, startRequestId, stopRequestId);
    }
    getDiffsForFilesInSession() {
        return this._timeline.getDiffsForFilesInSession();
    }
    getDiffForSession() {
        return this._timeline.getDiffForSession();
    }
    getDiffsForFilesInRequest(requestId) {
        return this._timeline.getDiffsForFilesInRequest(requestId);
    }
    hasEditsInRequest(requestId, reader) {
        return this._timeline.hasEditsInRequest(requestId, reader);
    }
    createSnapshot(requestId, undoStop) {
        const label = undoStop ? `Request ${requestId} - Stop ${undoStop}` : `Request ${requestId}`;
        this._timeline.createCheckpoint(requestId, undoStop, label);
    }
    async getSnapshotContents(requestId, uri, stopId) {
        const content = await this._timeline.getContentAtStop(requestId, uri, stopId);
        return typeof content === 'string' ? buffer_js_1.VSBuffer.fromString(content) : content;
    }
    async getSnapshotModel(requestId, undoStop, snapshotUri) {
        await this._baselineCreationLocks.peek(snapshotUri.path);
        const content = await this._timeline.getContentAtStop(requestId, snapshotUri, undoStop);
        if (content === undefined) {
            return null;
        }
        const contentStr = typeof content === 'string' ? content : content.toString();
        const model = this._modelService.createModel(contentStr, this._languageService.createByFilepathOrFirstLine(snapshotUri), snapshotUri, false);
        const store = new lifecycle_js_1.DisposableStore();
        store.add(model.onWillDispose(() => store.dispose()));
        store.add(this._timeline.onDidChangeContentsAtStop(requestId, snapshotUri, undoStop, c => model.setValue(c)));
        return model;
    }
    getSnapshotUri(requestId, uri, stopId) {
        return this._timeline.getContentURIAtStop(requestId, uri, stopId);
    }
    async restoreSnapshot(requestId, stopId) {
        const checkpointId = this._timeline.getCheckpointIdForRequest(requestId, stopId);
        if (checkpointId) {
            await this._timeline.navigateToCheckpoint(checkpointId);
        }
    }
    _assertNotDisposed() {
        if (this._state.get() === chatEditingService_js_1.ChatEditingSessionState.Disposed) {
            throw new errors_js_1.BugIndicatingError(`Cannot access a disposed editing session`);
        }
    }
    async accept(...uris) {
        if (await this._operateEntry('accept', uris)) {
            this._accessibilitySignalService.playSignal(accessibilitySignalService_js_1.AccessibilitySignal.editsKept, { allowManyInParallel: true });
        }
    }
    async reject(...uris) {
        if (await this._operateEntry('reject', uris)) {
            this._accessibilitySignalService.playSignal(accessibilitySignalService_js_1.AccessibilitySignal.editsUndone, { allowManyInParallel: true });
        }
    }
    async _operateEntry(action, uris) {
        this._assertNotDisposed();
        const applicableEntries = this._entriesObs.get()
            .filter(e => uris.length === 0 || uris.some(u => (0, resources_js_1.isEqual)(u, e.modifiedURI)))
            .filter(e => !e.isCurrentlyBeingModifiedBy.get())
            .filter(e => e.state.get() === chatEditingService_js_1.ModifiedFileEntryState.Modified);
        if (applicableEntries.length === 0) {
            return 0;
        }
        // Perform all I/O operations in parallel, each resolving to a state transition callback
        const method = action === 'accept' ? 'acceptDeferred' : 'rejectDeferred';
        const transitionCallbacks = await Promise.all(applicableEntries.map(entry => entry[method]().catch(err => {
            this._logService.error(`Error calling ${method} on entry ${entry.modifiedURI}`, err);
        })));
        // Execute all state transitions atomically in a single transaction
        (0, observable_js_1.transaction)(tx => {
            transitionCallbacks.forEach(callback => callback?.(tx));
        });
        return applicableEntries.length;
    }
    async show(previousChanges) {
        this._assertNotDisposed();
        if (this._editorPane) {
            if (this._editorPane.isVisible()) {
                return;
            }
            else if (this._editorPane.input) {
                await this._editorGroupsService.activeGroup.openEditor(this._editorPane.input, { pinned: true, activation: editor_js_1.EditorActivation.ACTIVATE });
                return;
            }
        }
        const input = multiDiffEditorInput_js_1.MultiDiffEditorInput.fromResourceMultiDiffEditorInput({
            multiDiffSource: (0, chatEditingService_js_1.getMultiDiffSourceUri)(this, previousChanges),
            label: (0, nls_js_1.localize)('multiDiffEditorInput.name', "Suggested Edits")
        }, this._instantiationService);
        this._editorPane = await this._editorGroupsService.activeGroup.openEditor(input, { pinned: true, activation: editor_js_1.EditorActivation.ACTIVATE });
    }
    async stop(clearState = false) {
        this._stopPromise ?? (this._stopPromise = Promise.allSettled([this._performStop(), this.storeState()]).then(() => { }));
        await this._stopPromise;
        if (clearState) {
            await this._instantiationService.createInstance(chatEditingSessionStorage_js_1.ChatEditingSessionStorage, this.chatSessionResource).clearState();
        }
    }
    async _performStop() {
        // Close out all open files
        const schemes = [chatEditingModifiedFileEntry_js_1.AbstractChatEditingModifiedFileEntry.scheme, chatEditingTextModelContentProviders_js_1.ChatEditingTextModelContentProvider.scheme];
        await Promise.allSettled(this._editorGroupsService.groups.flatMap(async (g) => {
            return g.editors.map(async (e) => {
                if ((e instanceof multiDiffEditorInput_js_1.MultiDiffEditorInput && e.initialResources?.some(r => r.originalUri && schemes.indexOf(r.originalUri.scheme) !== -1))
                    || (e instanceof diffEditorInput_js_1.DiffEditorInput && e.original.resource && schemes.indexOf(e.original.resource.scheme) !== -1)) {
                    await g.closeEditor(e);
                }
            });
        }));
    }
    dispose() {
        this._assertNotDisposed();
        (0, lifecycle_js_1.dispose)(this._entriesObs.get());
        super.dispose();
        this._state.set(chatEditingService_js_1.ChatEditingSessionState.Disposed, undefined);
        this._onDidDispose.fire();
        this._onDidDispose.dispose();
    }
    get isDisposed() {
        return this._state.get() === chatEditingService_js_1.ChatEditingSessionState.Disposed;
    }
    startStreamingEdits(resource, responseModel, inUndoStop) {
        const completePromise = new async_js_1.DeferredPromise();
        const startPromise = new async_js_1.DeferredPromise();
        // Sequence all edits made this this resource in this streaming edits instance,
        // and also sequence the resource overall in the rare (currently invalid?) case
        // that edits are made in parallel to the same resource,
        const sequencer = new ThrottledSequencer(15, 1000);
        sequencer.queue(() => startPromise.p);
        // Lock around creating the baseline so we don't fail to resolve models
        // in the edit pills if they render quickly
        this._baselineCreationLocks.queue(resource.path, () => startPromise.p);
        this._streamingEditLocks.queue(resource.toString(), async () => {
            await (0, chatEditingService_js_1.chatEditingSessionIsReady)(this);
            if (!this.isDisposed) {
                await this._acceptStreamingEditsStart(responseModel, inUndoStop, resource);
            }
            startPromise.complete();
            return completePromise.p;
        });
        let didComplete = false;
        return {
            pushText: (edits, isLastEdits) => {
                sequencer.queue(async () => {
                    if (!this.isDisposed) {
                        await this._acceptEdits(resource, edits, isLastEdits, responseModel);
                    }
                });
            },
            pushNotebookCellText: (cell, edits, isLastEdits) => {
                sequencer.queue(async () => {
                    if (!this.isDisposed) {
                        await this._acceptEdits(cell, edits, isLastEdits, responseModel);
                    }
                });
            },
            pushNotebook: (edits, isLastEdits) => {
                sequencer.queue(async () => {
                    if (!this.isDisposed) {
                        await this._acceptEdits(resource, edits, isLastEdits, responseModel);
                    }
                });
            },
            complete: () => {
                if (didComplete) {
                    return;
                }
                didComplete = true;
                sequencer.queue(async () => {
                    if (!this.isDisposed) {
                        await this._acceptEdits(resource, [], true, responseModel);
                        await this._resolve(responseModel.requestId, inUndoStop, resource);
                        completePromise.complete();
                    }
                });
            },
        };
    }
    async startExternalEdits(responseModel, operationId, resources, undoStopId) {
        const snapshots = new map_js_1.ResourceMap();
        const acquiredLockPromises = [];
        const releaseLockPromises = [];
        const progress = [];
        const telemetryInfo = this._getTelemetryInfoForModel(responseModel);
        await (0, chatEditingService_js_1.chatEditingSessionIsReady)(this);
        // Acquire locks for each resource and take snapshots
        for (const resource of resources) {
            const releaseLock = new async_js_1.DeferredPromise();
            releaseLockPromises.push(releaseLock);
            const acquiredLock = new async_js_1.DeferredPromise();
            acquiredLockPromises.push(acquiredLock);
            this._streamingEditLocks.queue(resource.toString(), async () => {
                if (this.isDisposed) {
                    acquiredLock.complete();
                    return;
                }
                const entry = await this._getOrCreateModifiedFileEntry(resource, 1 /* NotExistBehavior.Abort */, telemetryInfo);
                if (entry) {
                    await this._acceptStreamingEditsStart(responseModel, undoStopId, resource);
                }
                const notebookUri = notebookCommon_js_1.CellUri.parse(resource)?.notebook || resource;
                progress.push(...createOpeningEditCodeBlock(resource, this._notebookService.hasSupportedNotebooks(notebookUri), undoStopId));
                // Save to disk to ensure disk state is current before external edits
                await entry?.save();
                // Take snapshot of current state
                snapshots.set(resource, entry && this._getCurrentTextOrNotebookSnapshot(entry));
                entry?.startExternalEdit();
                acquiredLock.complete();
                // Wait for the lock to be released by stopExternalEdits
                return releaseLock.p;
            });
        }
        await Promise.all(acquiredLockPromises.map(p => p.p));
        this.createSnapshot(responseModel.requestId, undoStopId);
        // Store the operation state
        this._externalEditOperations.set(operationId, {
            responseModel,
            snapshots,
            undoStopId,
            releaseLocks: () => releaseLockPromises.forEach(p => p.complete())
        });
        return progress;
    }
    async stopExternalEdits(responseModel, operationId) {
        const operation = this._externalEditOperations.get(operationId);
        if (!operation) {
            this._logService.warn(`stopExternalEdits called for unknown operation ${operationId}`);
            return [];
        }
        this._externalEditOperations.delete(operationId);
        const progress = [];
        try {
            // For each resource, compute the diff and create edit parts
            for (const [resource, beforeSnapshot] of operation.snapshots) {
                let entry = this._getEntry(resource);
                // Files that did not exist on disk before may not exist in our working
                // set yet. Create those if that's the case.
                if (!entry && beforeSnapshot === undefined) {
                    entry = await this._getOrCreateModifiedFileEntry(resource, 1 /* NotExistBehavior.Abort */, this._getTelemetryInfoForModel(responseModel), '');
                    if (entry) {
                        entry.startExternalEdit();
                        entry.acceptStreamingEditsStart(responseModel, operation.undoStopId, undefined);
                    }
                }
                if (!entry) {
                    continue;
                }
                // Reload from disk to ensure in-memory model is in sync with file system
                await entry.revertToDisk();
                // Take new snapshot after external changes
                const afterSnapshot = this._getCurrentTextOrNotebookSnapshot(entry);
                // Compute edits from the snapshots
                let edits = [];
                if (beforeSnapshot === undefined) {
                    this._timeline.recordFileOperation({
                        type: chatEditingOperations_js_1.FileOperationType.Create,
                        uri: resource,
                        requestId: responseModel.requestId,
                        epoch: this._timeline.incrementEpoch(),
                        initialContent: afterSnapshot,
                        telemetryInfo: entry.telemetryInfo,
                    });
                }
                else {
                    edits = await entry.computeEditsFromSnapshots(beforeSnapshot, afterSnapshot);
                    this._recordEditOperations(entry, resource, edits, responseModel);
                }
                progress.push(entry instanceof chatEditingModifiedNotebookEntry_js_1.ChatEditingModifiedNotebookEntry ? {
                    kind: 'notebookEdit',
                    uri: resource,
                    edits: edits,
                    done: true,
                    isExternalEdit: true
                } : {
                    kind: 'textEdit',
                    uri: resource,
                    edits: edits,
                    done: true,
                    isExternalEdit: true
                });
                // Mark as no longer being modified
                await entry.acceptStreamingEditsEnd();
                // Clear external edit mode
                entry.stopExternalEdit();
            }
        }
        finally {
            // Release all the locks
            operation.releaseLocks();
            const hasOtherTasks = iterator_js_1.Iterable.some(this._streamingEditLocks.keys(), k => !operation.snapshots.has(uri_js_1.URI.parse(k)));
            if (!hasOtherTasks) {
                this._state.set(chatEditingService_js_1.ChatEditingSessionState.Idle, undefined);
            }
        }
        return progress;
    }
    async undoInteraction() {
        await this._timeline.undoToLastCheckpoint();
    }
    async redoInteraction() {
        await this._timeline.redoToNextCheckpoint();
    }
    _recordEditOperations(entry, resource, edits, responseModel) {
        // Determine if these are text edits or notebook edits
        const isNotebookEdits = edits.length > 0 && (0, types_js_1.hasKey)(edits[0], { cells: true });
        if (isNotebookEdits) {
            // Record notebook edit operation
            const notebookEdits = edits;
            this._timeline.recordFileOperation({
                type: chatEditingOperations_js_1.FileOperationType.NotebookEdit,
                uri: resource,
                requestId: responseModel.requestId,
                epoch: this._timeline.incrementEpoch(),
                cellEdits: notebookEdits
            });
        }
        else {
            let cellIndex;
            if (entry instanceof chatEditingModifiedNotebookEntry_js_1.ChatEditingModifiedNotebookEntry) {
                const cellUri = notebookCommon_js_1.CellUri.parse(resource);
                if (cellUri) {
                    const i = entry.getIndexOfCellHandle(cellUri.handle);
                    if (i !== -1) {
                        cellIndex = i;
                    }
                }
            }
            const textEdits = edits;
            this._timeline.recordFileOperation({
                type: chatEditingOperations_js_1.FileOperationType.TextEdit,
                uri: resource,
                requestId: responseModel.requestId,
                epoch: this._timeline.incrementEpoch(),
                edits: textEdits,
                cellIndex,
            });
        }
    }
    _getCurrentTextOrNotebookSnapshot(entry) {
        if (entry instanceof chatEditingModifiedNotebookEntry_js_1.ChatEditingModifiedNotebookEntry) {
            return entry.getCurrentSnapshot();
        }
        else if (entry instanceof chatEditingModifiedDocumentEntry_js_1.ChatEditingModifiedDocumentEntry) {
            return entry.getCurrentContents();
        }
        else {
            throw new Error(`unknown entry type for ${entry.modifiedURI}`);
        }
    }
    async _acceptStreamingEditsStart(responseModel, undoStop, resource) {
        const entry = await this._getOrCreateModifiedFileEntry(resource, 0 /* NotExistBehavior.Create */, this._getTelemetryInfoForModel(responseModel));
        // Record file baseline if this is the first edit for this file in this request
        if (!this._timeline.hasFileBaseline(resource, responseModel.requestId)) {
            this._timeline.recordFileBaseline({
                uri: resource,
                requestId: responseModel.requestId,
                content: this._getCurrentTextOrNotebookSnapshot(entry),
                epoch: this._timeline.incrementEpoch(),
                telemetryInfo: entry.telemetryInfo,
                notebookViewType: entry instanceof chatEditingModifiedNotebookEntry_js_1.ChatEditingModifiedNotebookEntry ? entry.viewType : undefined,
            });
        }
        (0, observable_js_1.transaction)((tx) => {
            this._state.set(chatEditingService_js_1.ChatEditingSessionState.StreamingEdits, tx);
            entry.acceptStreamingEditsStart(responseModel, undoStop, tx);
            // Note: Individual edit operations will be recorded by the file entries
        });
        return entry;
    }
    async _initEntries({ entries }) {
        // Reset all the files which are modified in this session state
        // but which are not found in the snapshot
        for (const entry of this._entriesObs.get()) {
            const snapshotEntry = entries.get(entry.modifiedURI);
            if (!snapshotEntry) {
                await entry.resetToInitialContent();
                entry.dispose();
            }
        }
        const entriesArr = [];
        // Restore all entries from the snapshot
        for (const snapshotEntry of entries.values()) {
            const entry = await this._getOrCreateModifiedFileEntry(snapshotEntry.resource, 1 /* NotExistBehavior.Abort */, snapshotEntry.telemetryInfo);
            if (entry) {
                const restoreToDisk = snapshotEntry.state === chatEditingService_js_1.ModifiedFileEntryState.Modified;
                await entry.restoreFromSnapshot(snapshotEntry, restoreToDisk);
                entriesArr.push(entry);
            }
        }
        this._entriesObs.set(entriesArr, undefined);
    }
    async _acceptEdits(resource, textEdits, isLastEdits, responseModel) {
        const entry = await this._getOrCreateModifiedFileEntry(resource, 0 /* NotExistBehavior.Create */, this._getTelemetryInfoForModel(responseModel));
        // Record edit operations in the timeline if there are actual edits
        if (textEdits.length > 0) {
            this._recordEditOperations(entry, resource, textEdits, responseModel);
        }
        await entry.acceptAgentEdits(resource, textEdits, isLastEdits, responseModel);
    }
    _getTelemetryInfoForModel(responseModel) {
        // Make these getters because the response result is not available when the file first starts to be edited
        return new class {
            get agentId() { return responseModel.agent?.id; }
            get modelId() { return responseModel.request?.modelId; }
            get modeId() { return responseModel.request?.modeInfo?.modeId; }
            get command() { return responseModel.slashCommand?.name; }
            get sessionResource() { return responseModel.session.sessionResource; }
            get requestId() { return responseModel.requestId; }
            get result() { return responseModel.result; }
            get applyCodeBlockSuggestionId() { return responseModel.request?.modeInfo?.applyCodeBlockSuggestionId; }
            get feature() {
                if (responseModel.session.initialLocation === constants_js_1.ChatAgentLocation.Chat) {
                    return 'sideBarChat';
                }
                else if (responseModel.session.initialLocation === constants_js_1.ChatAgentLocation.EditorInline) {
                    return 'inlineChat';
                }
                return undefined;
            }
        };
    }
    async _resolve(requestId, undoStop, resource) {
        const hasOtherTasks = iterator_js_1.Iterable.some(this._streamingEditLocks.keys(), k => k !== resource.toString());
        if (!hasOtherTasks) {
            this._state.set(chatEditingService_js_1.ChatEditingSessionState.Idle, undefined);
        }
        const entry = this._getEntry(resource);
        if (!entry) {
            return;
        }
        // Create checkpoint for this edit completion
        const label = undoStop ? `Request ${requestId} - Stop ${undoStop}` : `Request ${requestId}`;
        this._timeline.createCheckpoint(requestId, undoStop, label);
        return entry.acceptStreamingEditsEnd();
    }
    async _getOrCreateModifiedFileEntry(resource, ifNotExists, telemetryInfo, _initialContent) {
        resource = notebookCommon_js_1.CellUri.parse(resource)?.notebook ?? resource;
        const existingEntry = this._entriesObs.get().find(e => (0, resources_js_1.isEqual)(e.modifiedURI, resource));
        if (existingEntry) {
            if (telemetryInfo.requestId !== existingEntry.telemetryInfo.requestId) {
                existingEntry.updateTelemetryInfo(telemetryInfo);
            }
            return existingEntry;
        }
        let entry;
        const existingExternalEntry = this._lookupExternalEntry(resource);
        if (existingExternalEntry) {
            entry = existingExternalEntry;
            if (telemetryInfo.requestId !== entry.telemetryInfo.requestId) {
                entry.updateTelemetryInfo(telemetryInfo);
            }
        }
        else {
            const initialContent = _initialContent ?? this._initialFileContents.get(resource);
            // This gets manually disposed in .dispose() or in .restoreSnapshot()
            const maybeEntry = await this._createModifiedFileEntry(resource, telemetryInfo, ifNotExists, initialContent);
            if (!maybeEntry) {
                return undefined;
            }
            entry = maybeEntry;
            if (initialContent === undefined) {
                this._initialFileContents.set(resource, entry.initialContent);
            }
        }
        // If an entry is deleted e.g. reverting a created file,
        // remove it from the entries and don't show it in the working set anymore
        // so that it can be recreated e.g. through retry
        const listener = entry.onDidDelete(() => {
            const newEntries = this._entriesObs.get().filter(e => !(0, resources_js_1.isEqual)(e.modifiedURI, entry.modifiedURI));
            this._entriesObs.set(newEntries, undefined);
            this._editorService.closeEditors(this._editorService.findEditors(entry.modifiedURI));
            if (!existingExternalEntry) {
                // don't dispose entries that are not yours!
                entry.dispose();
            }
            this._store.delete(listener);
        });
        this._store.add(listener);
        const entriesArr = [...this._entriesObs.get(), entry];
        this._entriesObs.set(entriesArr, undefined);
        return entry;
    }
    async _createModifiedFileEntry(resource, telemetryInfo, ifNotExists, initialContent) {
        const multiDiffEntryDelegate = {
            collapse: (transaction) => this._collapse(resource, transaction),
            recordOperation: (operation) => {
                operation.epoch = this._timeline.incrementEpoch();
                this._timeline.recordFileOperation(operation);
            },
        };
        const notebookUri = notebookCommon_js_1.CellUri.parse(resource)?.notebook || resource;
        const doCreate = async (chatKind) => {
            if (this._notebookService.hasSupportedNotebooks(notebookUri)) {
                return await chatEditingModifiedNotebookEntry_js_1.ChatEditingModifiedNotebookEntry.create(notebookUri, multiDiffEntryDelegate, telemetryInfo, chatKind, initialContent, this._instantiationService);
            }
            else {
                const ref = await this._textModelService.createModelReference(resource);
                return this._instantiationService.createInstance(chatEditingModifiedDocumentEntry_js_1.ChatEditingModifiedDocumentEntry, ref, multiDiffEntryDelegate, telemetryInfo, chatKind, initialContent);
            }
        };
        try {
            return await doCreate(chatEditingService_js_1.ChatEditKind.Modified);
        }
        catch (err) {
            if (ifNotExists === 1 /* NotExistBehavior.Abort */) {
                return undefined;
            }
            // this file does not exist yet, create it and try again
            await this._bulkEditService.apply({ edits: [{ newResource: resource }] });
            if (this.configurationService.getValue('accessibility.openChatEditedFiles')) {
                this._editorService.openEditor({ resource, options: { inactive: true, preserveFocus: true, pinned: true } });
            }
            // Record file creation operation
            this._timeline.recordFileOperation({
                type: chatEditingOperations_js_1.FileOperationType.Create,
                uri: resource,
                requestId: telemetryInfo.requestId,
                epoch: this._timeline.incrementEpoch(),
                initialContent: initialContent || '',
                telemetryInfo,
            });
            if (this._notebookService.hasSupportedNotebooks(notebookUri)) {
                return await chatEditingModifiedNotebookEntry_js_1.ChatEditingModifiedNotebookEntry.create(resource, multiDiffEntryDelegate, telemetryInfo, chatEditingService_js_1.ChatEditKind.Created, initialContent, this._instantiationService);
            }
            else {
                return await doCreate(chatEditingService_js_1.ChatEditKind.Created);
            }
        }
    }
    _collapse(resource, transaction) {
        const multiDiffItem = this._editorPane?.findDocumentDiffItem(resource);
        if (multiDiffItem) {
            this._editorPane?.viewModel?.items.get().find((documentDiffItem) => (0, resources_js_1.isEqual)(documentDiffItem.originalUri, multiDiffItem.originalUri) &&
                (0, resources_js_1.isEqual)(documentDiffItem.modifiedUri, multiDiffItem.modifiedUri))
                ?.collapsed.set(true, transaction);
        }
    }
}
exports.ChatEditingSession = ChatEditingSession;
