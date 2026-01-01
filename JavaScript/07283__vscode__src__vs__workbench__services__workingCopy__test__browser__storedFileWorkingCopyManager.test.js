"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const uri_js_1 = require("../../../../../base/common/uri.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const storedFileWorkingCopyManager_js_1 = require("../../common/storedFileWorkingCopyManager.js");
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const async_js_1 = require("../../../../../base/common/async.js");
const storedFileWorkingCopy_test_js_1 = require("./storedFileWorkingCopy.test.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const inMemoryFilesystemProvider_js_1 = require("../../../../../platform/files/common/inMemoryFilesystemProvider.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
suite('StoredFileWorkingCopyManager', () => {
    const disposables = new lifecycle_js_1.DisposableStore();
    let instantiationService;
    let accessor;
    let manager;
    setup(() => {
        instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        accessor = instantiationService.createInstance(workbenchTestServices_js_1.TestServiceAccessor);
        manager = disposables.add(new storedFileWorkingCopyManager_js_1.StoredFileWorkingCopyManager('testStoredFileWorkingCopyType', new storedFileWorkingCopy_test_js_1.TestStoredFileWorkingCopyModelFactory(), accessor.fileService, accessor.lifecycleService, accessor.labelService, accessor.logService, accessor.workingCopyFileService, accessor.workingCopyBackupService, accessor.uriIdentityService, accessor.filesConfigurationService, accessor.workingCopyService, accessor.notificationService, accessor.workingCopyEditorService, accessor.editorService, accessor.elevatedFileService, accessor.progressService));
    });
    teardown(() => {
        for (const workingCopy of manager.workingCopies) {
            workingCopy.dispose();
        }
        disposables.clear();
    });
    test('resolve', async () => {
        const resource = uri_js_1.URI.file('/test.html');
        const events = [];
        const listener = manager.onDidCreate(workingCopy => {
            events.push(workingCopy);
        });
        const resolvePromise = manager.resolve(resource);
        assert_1.default.ok(manager.get(resource)); // working copy known even before resolved()
        assert_1.default.strictEqual(manager.workingCopies.length, 1);
        const workingCopy1 = await resolvePromise;
        assert_1.default.ok(workingCopy1);
        assert_1.default.ok(workingCopy1.model);
        assert_1.default.strictEqual(workingCopy1.typeId, 'testStoredFileWorkingCopyType');
        assert_1.default.strictEqual(workingCopy1.resource.toString(), resource.toString());
        assert_1.default.strictEqual(manager.get(resource), workingCopy1);
        const workingCopy2 = await manager.resolve(resource);
        assert_1.default.strictEqual(workingCopy2, workingCopy1);
        assert_1.default.strictEqual(manager.workingCopies.length, 1);
        workingCopy1.dispose();
        const workingCopy3 = await manager.resolve(resource);
        assert_1.default.notStrictEqual(workingCopy3, workingCopy2);
        assert_1.default.strictEqual(manager.workingCopies.length, 1);
        assert_1.default.strictEqual(manager.get(resource), workingCopy3);
        workingCopy3.dispose();
        assert_1.default.strictEqual(manager.workingCopies.length, 0);
        assert_1.default.strictEqual(events.length, 2);
        assert_1.default.strictEqual(events[0].resource.toString(), workingCopy1.resource.toString());
        assert_1.default.strictEqual(events[1].resource.toString(), workingCopy2.resource.toString());
        listener.dispose();
        workingCopy1.dispose();
        workingCopy2.dispose();
        workingCopy3.dispose();
    });
    test('resolve (async)', async () => {
        const resource = uri_js_1.URI.file('/path/index.txt');
        disposables.add(await manager.resolve(resource));
        let didResolve = false;
        let onDidResolve = new Promise(resolve => {
            disposables.add(manager.onDidResolve(({ model }) => {
                if (model?.resource.toString() === resource.toString()) {
                    didResolve = true;
                    resolve();
                }
            }));
        });
        const resolve = manager.resolve(resource, { reload: { async: true } });
        await onDidResolve;
        assert_1.default.strictEqual(didResolve, true);
        didResolve = false;
        onDidResolve = new Promise(resolve => {
            disposables.add(manager.onDidResolve(({ model }) => {
                if (model?.resource.toString() === resource.toString()) {
                    didResolve = true;
                    resolve();
                }
            }));
        });
        manager.resolve(resource, { reload: { async: true, force: true } });
        await onDidResolve;
        assert_1.default.strictEqual(didResolve, true);
        disposables.add(await resolve);
    });
    test('resolve (sync)', async () => {
        const resource = uri_js_1.URI.file('/path/index.txt');
        await manager.resolve(resource);
        let didResolve = false;
        disposables.add(manager.onDidResolve(({ model }) => {
            if (model?.resource.toString() === resource.toString()) {
                didResolve = true;
            }
        }));
        disposables.add(await manager.resolve(resource, { reload: { async: false } }));
        assert_1.default.strictEqual(didResolve, true);
        didResolve = false;
        disposables.add(await manager.resolve(resource, { reload: { async: false, force: true } }));
        assert_1.default.strictEqual(didResolve, true);
    });
    test('resolve (sync) - model disposed when error and first call to resolve', async () => {
        const resource = uri_js_1.URI.file('/path/index.txt');
        accessor.fileService.readShouldThrowError = new files_js_1.FileOperationError('fail', files_js_1.FileOperationResult.FILE_OTHER_ERROR);
        try {
            let error = undefined;
            try {
                await manager.resolve(resource);
            }
            catch (e) {
                error = e;
            }
            assert_1.default.ok(error);
            assert_1.default.strictEqual(manager.workingCopies.length, 0);
        }
        finally {
            accessor.fileService.readShouldThrowError = undefined;
        }
    });
    test('resolve (sync) - model not disposed when error and model existed before', async () => {
        const resource = uri_js_1.URI.file('/path/index.txt');
        disposables.add(await manager.resolve(resource));
        accessor.fileService.readShouldThrowError = new files_js_1.FileOperationError('fail', files_js_1.FileOperationResult.FILE_OTHER_ERROR);
        try {
            let error = undefined;
            try {
                await manager.resolve(resource, { reload: { async: false } });
            }
            catch (e) {
                error = e;
            }
            assert_1.default.ok(error);
            assert_1.default.strictEqual(manager.workingCopies.length, 1);
        }
        finally {
            accessor.fileService.readShouldThrowError = undefined;
        }
    });
    test('resolve with initial contents', async () => {
        const resource = uri_js_1.URI.file('/test.html');
        const workingCopy = await manager.resolve(resource, { contents: (0, buffer_js_1.bufferToStream)(buffer_js_1.VSBuffer.fromString('Hello World')) });
        assert_1.default.strictEqual(workingCopy.model?.contents, 'Hello World');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        await manager.resolve(resource, { contents: (0, buffer_js_1.bufferToStream)(buffer_js_1.VSBuffer.fromString('More Changes')) });
        assert_1.default.strictEqual(workingCopy.model?.contents, 'More Changes');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        workingCopy.dispose();
    });
    test('multiple resolves execute in sequence (same resources)', async () => {
        const resource = uri_js_1.URI.file('/test.html');
        const firstPromise = manager.resolve(resource);
        const secondPromise = manager.resolve(resource, { contents: (0, buffer_js_1.bufferToStream)(buffer_js_1.VSBuffer.fromString('Hello World')) });
        const thirdPromise = manager.resolve(resource, { contents: (0, buffer_js_1.bufferToStream)(buffer_js_1.VSBuffer.fromString('More Changes')) });
        await firstPromise;
        await secondPromise;
        const workingCopy = await thirdPromise;
        assert_1.default.strictEqual(workingCopy.model?.contents, 'More Changes');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        workingCopy.dispose();
    });
    test('multiple resolves execute in parallel (different resources)', async () => {
        const resource1 = uri_js_1.URI.file('/test1.html');
        const resource2 = uri_js_1.URI.file('/test2.html');
        const resource3 = uri_js_1.URI.file('/test3.html');
        const firstPromise = manager.resolve(resource1);
        const secondPromise = manager.resolve(resource2);
        const thirdPromise = manager.resolve(resource3);
        const [workingCopy1, workingCopy2, workingCopy3] = await Promise.all([firstPromise, secondPromise, thirdPromise]);
        assert_1.default.strictEqual(manager.workingCopies.length, 3);
        assert_1.default.strictEqual(workingCopy1.resource.toString(), resource1.toString());
        assert_1.default.strictEqual(workingCopy2.resource.toString(), resource2.toString());
        assert_1.default.strictEqual(workingCopy3.resource.toString(), resource3.toString());
        workingCopy1.dispose();
        workingCopy2.dispose();
        workingCopy3.dispose();
    });
    test('removed from cache when working copy or model gets disposed', async () => {
        const resource = uri_js_1.URI.file('/test.html');
        let workingCopy = await manager.resolve(resource, { contents: (0, buffer_js_1.bufferToStream)(buffer_js_1.VSBuffer.fromString('Hello World')) });
        assert_1.default.strictEqual(manager.get(uri_js_1.URI.file('/test.html')), workingCopy);
        workingCopy.dispose();
        (0, assert_1.default)(!manager.get(uri_js_1.URI.file('/test.html')));
        workingCopy = await manager.resolve(resource, { contents: (0, buffer_js_1.bufferToStream)(buffer_js_1.VSBuffer.fromString('Hello World')) });
        assert_1.default.strictEqual(manager.get(uri_js_1.URI.file('/test.html')), workingCopy);
        workingCopy.model?.dispose();
        (0, assert_1.default)(!manager.get(uri_js_1.URI.file('/test.html')));
    });
    test('events', async () => {
        const resource1 = uri_js_1.URI.file('/path/index.txt');
        const resource2 = uri_js_1.URI.file('/path/other.txt');
        let createdCounter = 0;
        let resolvedCounter = 0;
        let removedCounter = 0;
        let gotDirtyCounter = 0;
        let gotNonDirtyCounter = 0;
        let revertedCounter = 0;
        let savedCounter = 0;
        let saveErrorCounter = 0;
        disposables.add(manager.onDidCreate(() => {
            createdCounter++;
        }));
        disposables.add(manager.onDidRemove(resource => {
            if (resource.toString() === resource1.toString() || resource.toString() === resource2.toString()) {
                removedCounter++;
            }
        }));
        disposables.add(manager.onDidResolve(workingCopy => {
            if (workingCopy.resource.toString() === resource1.toString()) {
                resolvedCounter++;
            }
        }));
        disposables.add(manager.onDidChangeDirty(workingCopy => {
            if (workingCopy.resource.toString() === resource1.toString()) {
                if (workingCopy.isDirty()) {
                    gotDirtyCounter++;
                }
                else {
                    gotNonDirtyCounter++;
                }
            }
        }));
        disposables.add(manager.onDidRevert(workingCopy => {
            if (workingCopy.resource.toString() === resource1.toString()) {
                revertedCounter++;
            }
        }));
        let lastSaveEvent = undefined;
        disposables.add(manager.onDidSave((e) => {
            if (e.workingCopy.resource.toString() === resource1.toString()) {
                lastSaveEvent = e;
                savedCounter++;
            }
        }));
        disposables.add(manager.onDidSaveError(workingCopy => {
            if (workingCopy.resource.toString() === resource1.toString()) {
                saveErrorCounter++;
            }
        }));
        const workingCopy1 = disposables.add(await manager.resolve(resource1));
        assert_1.default.strictEqual(resolvedCounter, 1);
        assert_1.default.strictEqual(createdCounter, 1);
        accessor.fileService.fireFileChanges(new files_js_1.FileChangesEvent([{ resource: resource1, type: files_js_1.FileChangeType.DELETED }], false));
        accessor.fileService.fireFileChanges(new files_js_1.FileChangesEvent([{ resource: resource1, type: files_js_1.FileChangeType.ADDED }], false));
        const workingCopy2 = disposables.add(await manager.resolve(resource2));
        assert_1.default.strictEqual(resolvedCounter, 2);
        assert_1.default.strictEqual(createdCounter, 2);
        workingCopy1.model?.updateContents('changed');
        await workingCopy1.revert();
        workingCopy1.model?.updateContents('changed again');
        await workingCopy1.save();
        try {
            accessor.fileService.writeShouldThrowError = new files_js_1.FileOperationError('write error', files_js_1.FileOperationResult.FILE_PERMISSION_DENIED);
            await workingCopy1.save({ force: true });
        }
        finally {
            accessor.fileService.writeShouldThrowError = undefined;
        }
        workingCopy1.dispose();
        workingCopy2.dispose();
        await workingCopy1.revert();
        assert_1.default.strictEqual(removedCounter, 2);
        assert_1.default.strictEqual(gotDirtyCounter, 3);
        assert_1.default.strictEqual(gotNonDirtyCounter, 2);
        assert_1.default.strictEqual(revertedCounter, 1);
        assert_1.default.strictEqual(savedCounter, 1);
        assert_1.default.strictEqual(lastSaveEvent.workingCopy, workingCopy1);
        assert_1.default.ok(lastSaveEvent.stat);
        assert_1.default.strictEqual(saveErrorCounter, 1);
        assert_1.default.strictEqual(createdCounter, 2);
        workingCopy1.dispose();
        workingCopy2.dispose();
    });
    test('resolve registers as working copy and dispose clears', async () => {
        const resource1 = uri_js_1.URI.file('/test1.html');
        const resource2 = uri_js_1.URI.file('/test2.html');
        const resource3 = uri_js_1.URI.file('/test3.html');
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 0);
        const firstPromise = manager.resolve(resource1);
        const secondPromise = manager.resolve(resource2);
        const thirdPromise = manager.resolve(resource3);
        await Promise.all([firstPromise, secondPromise, thirdPromise]);
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 3);
        assert_1.default.strictEqual(manager.workingCopies.length, 3);
        manager.dispose();
        assert_1.default.strictEqual(manager.workingCopies.length, 0);
        // dispose does not remove from working copy service, only `destroy` should
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 3);
        disposables.add(await firstPromise);
        disposables.add(await secondPromise);
        disposables.add(await thirdPromise);
    });
    test('destroy', async () => {
        const resource1 = uri_js_1.URI.file('/test1.html');
        const resource2 = uri_js_1.URI.file('/test2.html');
        const resource3 = uri_js_1.URI.file('/test3.html');
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 0);
        const firstPromise = manager.resolve(resource1);
        const secondPromise = manager.resolve(resource2);
        const thirdPromise = manager.resolve(resource3);
        await Promise.all([firstPromise, secondPromise, thirdPromise]);
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 3);
        assert_1.default.strictEqual(manager.workingCopies.length, 3);
        await manager.destroy();
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 0);
        assert_1.default.strictEqual(manager.workingCopies.length, 0);
    });
    test('destroy saves dirty working copies', async () => {
        const resource = uri_js_1.URI.file('/path/source.txt');
        const workingCopy = await manager.resolve(resource);
        let saved = false;
        disposables.add(workingCopy.onDidSave(() => {
            saved = true;
        }));
        workingCopy.model?.updateContents('hello create');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 1);
        assert_1.default.strictEqual(manager.workingCopies.length, 1);
        await manager.destroy();
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 0);
        assert_1.default.strictEqual(manager.workingCopies.length, 0);
        assert_1.default.strictEqual(saved, true);
    });
    test('destroy falls back to using backup when save fails', async () => {
        const resource = uri_js_1.URI.file('/path/source.txt');
        const workingCopy = await manager.resolve(resource);
        workingCopy.model?.setThrowOnSnapshot();
        let unexpectedSave = false;
        disposables.add(workingCopy.onDidSave(() => {
            unexpectedSave = true;
        }));
        workingCopy.model?.updateContents('hello create');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 1);
        assert_1.default.strictEqual(manager.workingCopies.length, 1);
        assert_1.default.strictEqual(accessor.workingCopyBackupService.resolved.has(workingCopy), true);
        await manager.destroy();
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 0);
        assert_1.default.strictEqual(manager.workingCopies.length, 0);
        assert_1.default.strictEqual(unexpectedSave, false);
    });
    test('file change event triggers working copy resolve', async () => {
        const resource = uri_js_1.URI.file('/path/index.txt');
        await manager.resolve(resource);
        let didResolve = false;
        const onDidResolve = new Promise(resolve => {
            disposables.add(manager.onDidResolve(({ model }) => {
                if (model?.resource.toString() === resource.toString()) {
                    didResolve = true;
                    resolve();
                }
            }));
        });
        accessor.fileService.fireFileChanges(new files_js_1.FileChangesEvent([{ resource, type: files_js_1.FileChangeType.UPDATED }], false));
        await onDidResolve;
        assert_1.default.strictEqual(didResolve, true);
    });
    test('file change event triggers working copy resolve (when working copy is pending to resolve)', async () => {
        const resource = uri_js_1.URI.file('/path/index.txt');
        manager.resolve(resource);
        let didResolve = false;
        let resolvedCounter = 0;
        const onDidResolve = new Promise(resolve => {
            disposables.add(manager.onDidResolve(({ model }) => {
                if (model?.resource.toString() === resource.toString()) {
                    resolvedCounter++;
                    if (resolvedCounter === 2) {
                        didResolve = true;
                        resolve();
                    }
                }
            }));
        });
        accessor.fileService.fireFileChanges(new files_js_1.FileChangesEvent([{ resource, type: files_js_1.FileChangeType.UPDATED }], false));
        await onDidResolve;
        assert_1.default.strictEqual(didResolve, true);
    });
    test('file system provider change triggers working copy resolve', async () => {
        const resource = uri_js_1.URI.file('/path/index.txt');
        disposables.add(await manager.resolve(resource));
        let didResolve = false;
        const onDidResolve = new Promise(resolve => {
            disposables.add(manager.onDidResolve(({ model }) => {
                if (model?.resource.toString() === resource.toString()) {
                    didResolve = true;
                    resolve();
                }
            }));
        });
        accessor.fileService.fireFileSystemProviderCapabilitiesChangeEvent({ provider: disposables.add(new inMemoryFilesystemProvider_js_1.InMemoryFileSystemProvider()), scheme: resource.scheme });
        await onDidResolve;
        assert_1.default.strictEqual(didResolve, true);
    });
    test('working copy file event handling: create', async () => {
        const resource = uri_js_1.URI.file('/path/source.txt');
        const workingCopy = await manager.resolve(resource);
        workingCopy.model?.updateContents('hello create');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        await accessor.workingCopyFileService.create([{ resource }], cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(workingCopy.isDirty(), false);
    });
    test('working copy file event handling: move', () => {
        return testMoveCopyFileWorkingCopy(true);
    });
    test('working copy file event handling: copy', () => {
        return testMoveCopyFileWorkingCopy(false);
    });
    async function testMoveCopyFileWorkingCopy(move) {
        const source = uri_js_1.URI.file('/path/source.txt');
        const target = uri_js_1.URI.file('/path/other.txt');
        const sourceWorkingCopy = await manager.resolve(source);
        sourceWorkingCopy.model?.updateContents('hello move or copy');
        assert_1.default.strictEqual(sourceWorkingCopy.isDirty(), true);
        if (move) {
            await accessor.workingCopyFileService.move([{ file: { source, target } }], cancellation_js_1.CancellationToken.None);
        }
        else {
            await accessor.workingCopyFileService.copy([{ file: { source, target } }], cancellation_js_1.CancellationToken.None);
        }
        const targetWorkingCopy = await manager.resolve(target);
        assert_1.default.strictEqual(targetWorkingCopy.isDirty(), true);
        assert_1.default.strictEqual(targetWorkingCopy.model?.contents, 'hello move or copy');
    }
    test('working copy file event handling: delete', async () => {
        const resource = uri_js_1.URI.file('/path/source.txt');
        const workingCopy = await manager.resolve(resource);
        workingCopy.model?.updateContents('hello delete');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        await accessor.workingCopyFileService.delete([{ resource }], cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(workingCopy.isDirty(), false);
    });
    test('working copy file event handling: move to same resource', async () => {
        const source = uri_js_1.URI.file('/path/source.txt');
        const sourceWorkingCopy = await manager.resolve(source);
        sourceWorkingCopy.model?.updateContents('hello move');
        assert_1.default.strictEqual(sourceWorkingCopy.isDirty(), true);
        await accessor.workingCopyFileService.move([{ file: { source, target: source } }], cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(sourceWorkingCopy.isDirty(), true);
        assert_1.default.strictEqual(sourceWorkingCopy.model?.contents, 'hello move');
    });
    test('canDispose with dirty working copy', async () => {
        const resource = uri_js_1.URI.file('/path/index_something.txt');
        const workingCopy = await manager.resolve(resource);
        workingCopy.model?.updateContents('make dirty');
        const canDisposePromise = manager.canDispose(workingCopy);
        assert_1.default.ok(canDisposePromise instanceof Promise);
        let canDispose = false;
        (async () => {
            canDispose = await canDisposePromise;
        })();
        assert_1.default.strictEqual(canDispose, false);
        workingCopy.revert({ soft: true });
        await (0, async_js_1.timeout)(0);
        assert_1.default.strictEqual(canDispose, true);
        const canDispose2 = manager.canDispose(workingCopy);
        assert_1.default.strictEqual(canDispose2, true);
    });
    (platform_js_1.isWeb ? test.skip : test)('pending saves join on shutdown', async () => {
        const resource1 = uri_js_1.URI.file('/path/index_something1.txt');
        const resource2 = uri_js_1.URI.file('/path/index_something2.txt');
        const workingCopy1 = disposables.add(await manager.resolve(resource1));
        workingCopy1.model?.updateContents('make dirty');
        const workingCopy2 = disposables.add(await manager.resolve(resource2));
        workingCopy2.model?.updateContents('make dirty');
        let saved1 = false;
        workingCopy1.save().then(() => {
            saved1 = true;
        });
        let saved2 = false;
        workingCopy2.save().then(() => {
            saved2 = true;
        });
        const event = new workbenchTestServices_js_1.TestWillShutdownEvent();
        accessor.lifecycleService.fireWillShutdown(event);
        assert_1.default.ok(event.value.length > 0);
        await Promise.all(event.value);
        assert_1.default.strictEqual(saved1, true);
        assert_1.default.strictEqual(saved2, true);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
