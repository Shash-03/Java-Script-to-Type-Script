"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestUntitledFileWorkingCopyModelFactory = exports.TestUntitledFileWorkingCopyModel = void 0;
const assert_1 = __importDefault(require("assert"));
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../../base/common/network.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const stream_js_1 = require("../../../../../base/common/stream.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const untitledFileWorkingCopy_js_1 = require("../../common/untitledFileWorkingCopy.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
class TestUntitledFileWorkingCopyModel extends lifecycle_js_1.Disposable {
    constructor(resource, contents) {
        super();
        this.resource = resource;
        this.contents = contents;
        this._onDidChangeContent = this._register(new event_js_1.Emitter());
        this.onDidChangeContent = this._onDidChangeContent.event;
        this._onWillDispose = this._register(new event_js_1.Emitter());
        this.onWillDispose = this._onWillDispose.event;
        this.throwOnSnapshot = false;
        this.versionId = 0;
        this.pushedStackElement = false;
    }
    fireContentChangeEvent(event) {
        this._onDidChangeContent.fire(event);
    }
    updateContents(newContents) {
        this.doUpdate(newContents);
    }
    setThrowOnSnapshot() {
        this.throwOnSnapshot = true;
    }
    async snapshot(context, token) {
        if (this.throwOnSnapshot) {
            throw new Error('Fail');
        }
        const stream = (0, buffer_js_1.newWriteableBufferStream)();
        stream.end(buffer_js_1.VSBuffer.fromString(this.contents));
        return stream;
    }
    async update(contents, token) {
        this.doUpdate((await (0, buffer_js_1.streamToBuffer)(contents)).toString());
    }
    doUpdate(newContents) {
        this.contents = newContents;
        this.versionId++;
        this._onDidChangeContent.fire({ isInitial: newContents.length === 0 });
    }
    pushStackElement() {
        this.pushedStackElement = true;
    }
    dispose() {
        this._onWillDispose.fire();
        super.dispose();
    }
}
exports.TestUntitledFileWorkingCopyModel = TestUntitledFileWorkingCopyModel;
class TestUntitledFileWorkingCopyModelFactory {
    async createModel(resource, contents, token) {
        return new TestUntitledFileWorkingCopyModel(resource, (await (0, buffer_js_1.streamToBuffer)(contents)).toString());
    }
}
exports.TestUntitledFileWorkingCopyModelFactory = TestUntitledFileWorkingCopyModelFactory;
suite('UntitledFileWorkingCopy', () => {
    const factory = new TestUntitledFileWorkingCopyModelFactory();
    const disposables = new lifecycle_js_1.DisposableStore();
    const resource = uri_js_1.URI.from({ scheme: network_js_1.Schemas.untitled, path: 'Untitled-1' });
    let instantiationService;
    let accessor;
    let workingCopy;
    function createWorkingCopy(uri = resource, hasAssociatedFilePath = false, initialValue = '') {
        return disposables.add(new untitledFileWorkingCopy_js_1.UntitledFileWorkingCopy('testUntitledWorkingCopyType', uri, (0, resources_js_1.basename)(uri), hasAssociatedFilePath, false, initialValue.length > 0 ? { value: (0, buffer_js_1.bufferToStream)(buffer_js_1.VSBuffer.fromString(initialValue)) } : undefined, factory, async (workingCopy) => { await workingCopy.revert(); return true; }, accessor.workingCopyService, accessor.workingCopyBackupService, accessor.logService));
    }
    setup(() => {
        instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        accessor = instantiationService.createInstance(workbenchTestServices_js_1.TestServiceAccessor);
        workingCopy = disposables.add(createWorkingCopy());
    });
    teardown(() => {
        disposables.clear();
    });
    test('registers with working copy service', async () => {
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 1);
        workingCopy.dispose();
        assert_1.default.strictEqual(accessor.workingCopyService.workingCopies.length, 0);
    });
    test('dirty', async () => {
        assert_1.default.strictEqual(workingCopy.isDirty(), false);
        let changeDirtyCounter = 0;
        disposables.add(workingCopy.onDidChangeDirty(() => {
            changeDirtyCounter++;
        }));
        let contentChangeCounter = 0;
        disposables.add(workingCopy.onDidChangeContent(() => {
            contentChangeCounter++;
        }));
        await workingCopy.resolve();
        assert_1.default.strictEqual(workingCopy.isResolved(), true);
        // Dirty from: Model content change
        workingCopy.model?.updateContents('hello dirty');
        assert_1.default.strictEqual(contentChangeCounter, 1);
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        assert_1.default.strictEqual(changeDirtyCounter, 1);
        await workingCopy.save();
        assert_1.default.strictEqual(workingCopy.isDirty(), false);
        assert_1.default.strictEqual(changeDirtyCounter, 2);
    });
    test('dirty - cleared when content event signals isEmpty', async () => {
        assert_1.default.strictEqual(workingCopy.isDirty(), false);
        await workingCopy.resolve();
        workingCopy.model?.updateContents('hello dirty');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        workingCopy.model?.fireContentChangeEvent({ isInitial: true });
        assert_1.default.strictEqual(workingCopy.isDirty(), false);
    });
    test('dirty - not cleared when content event signals isEmpty when associated resource', async () => {
        workingCopy.dispose();
        workingCopy = createWorkingCopy(resource, true);
        await workingCopy.resolve();
        workingCopy.model?.updateContents('hello dirty');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        workingCopy.model?.fireContentChangeEvent({ isInitial: true });
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
    });
    test('revert', async () => {
        let revertCounter = 0;
        disposables.add(workingCopy.onDidRevert(() => {
            revertCounter++;
        }));
        let disposeCounter = 0;
        disposables.add(workingCopy.onWillDispose(() => {
            disposeCounter++;
        }));
        await workingCopy.resolve();
        workingCopy.model?.updateContents('hello dirty');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        await workingCopy.revert();
        assert_1.default.strictEqual(revertCounter, 1);
        assert_1.default.strictEqual(disposeCounter, 1);
        assert_1.default.strictEqual(workingCopy.isDirty(), false);
    });
    test('dispose', async () => {
        let disposeCounter = 0;
        disposables.add(workingCopy.onWillDispose(() => {
            disposeCounter++;
        }));
        await workingCopy.resolve();
        workingCopy.dispose();
        assert_1.default.strictEqual(disposeCounter, 1);
    });
    test('backup', async () => {
        assert_1.default.strictEqual((await workingCopy.backup(cancellation_js_1.CancellationToken.None)).content, undefined);
        await workingCopy.resolve();
        workingCopy.model?.updateContents('Hello Backup');
        const backup = await workingCopy.backup(cancellation_js_1.CancellationToken.None);
        let backupContents = undefined;
        if ((0, stream_js_1.isReadableStream)(backup.content)) {
            backupContents = (await (0, stream_js_1.consumeStream)(backup.content, chunks => buffer_js_1.VSBuffer.concat(chunks))).toString();
        }
        else if (backup.content) {
            backupContents = (0, stream_js_1.consumeReadable)(backup.content, chunks => buffer_js_1.VSBuffer.concat(chunks)).toString();
        }
        assert_1.default.strictEqual(backupContents, 'Hello Backup');
    });
    test('resolve - without contents', async () => {
        assert_1.default.strictEqual(workingCopy.isResolved(), false);
        assert_1.default.strictEqual(workingCopy.hasAssociatedFilePath, false);
        assert_1.default.strictEqual(workingCopy.model, undefined);
        await workingCopy.resolve();
        assert_1.default.strictEqual(workingCopy.isResolved(), true);
        assert_1.default.ok(workingCopy.model);
    });
    test('resolve - with initial contents', async () => {
        workingCopy.dispose();
        workingCopy = createWorkingCopy(resource, false, 'Hello Initial');
        let contentChangeCounter = 0;
        disposables.add(workingCopy.onDidChangeContent(() => {
            contentChangeCounter++;
        }));
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        await workingCopy.resolve();
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        assert_1.default.strictEqual(workingCopy.model?.contents, 'Hello Initial');
        assert_1.default.strictEqual(contentChangeCounter, 1);
        workingCopy.model.updateContents('Changed contents');
        await workingCopy.resolve(); // second resolve should be ignored
        assert_1.default.strictEqual(workingCopy.model?.contents, 'Changed contents');
    });
    test('backup - with initial contents uses those even if unresolved', async () => {
        workingCopy.dispose();
        workingCopy = createWorkingCopy(resource, false, 'Hello Initial');
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        const backup = (await workingCopy.backup(cancellation_js_1.CancellationToken.None)).content;
        if ((0, stream_js_1.isReadableStream)(backup)) {
            const value = await (0, buffer_js_1.streamToBuffer)(backup);
            assert_1.default.strictEqual(value.toString(), 'Hello Initial');
        }
        else if ((0, stream_js_1.isReadable)(backup)) {
            const value = (0, buffer_js_1.readableToBuffer)(backup);
            assert_1.default.strictEqual(value.toString(), 'Hello Initial');
        }
        else {
            assert_1.default.fail('Missing untitled backup');
        }
    });
    test('resolve - with associated resource', async () => {
        workingCopy.dispose();
        workingCopy = createWorkingCopy(resource, true);
        await workingCopy.resolve();
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        assert_1.default.strictEqual(workingCopy.hasAssociatedFilePath, true);
    });
    test('resolve - with backup', async () => {
        await workingCopy.resolve();
        workingCopy.model?.updateContents('Hello Backup');
        const backup = await workingCopy.backup(cancellation_js_1.CancellationToken.None);
        await accessor.workingCopyBackupService.backup(workingCopy, backup.content, undefined, backup.meta);
        assert_1.default.strictEqual(accessor.workingCopyBackupService.hasBackupSync(workingCopy), true);
        workingCopy.dispose();
        workingCopy = createWorkingCopy();
        let contentChangeCounter = 0;
        disposables.add(workingCopy.onDidChangeContent(() => {
            contentChangeCounter++;
        }));
        await workingCopy.resolve();
        assert_1.default.strictEqual(workingCopy.isDirty(), true);
        assert_1.default.strictEqual(workingCopy.model?.contents, 'Hello Backup');
        assert_1.default.strictEqual(contentChangeCounter, 1);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
