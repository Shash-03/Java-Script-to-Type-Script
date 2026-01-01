"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestWorkingCopyHistoryService = void 0;
const assert_1 = __importDefault(require("assert"));
const workbenchTestServices_js_1 = require("../../../../test/common/workbenchTestServices.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const fileService_js_1 = require("../../../../../platform/files/common/fileService.js");
const network_js_1 = require("../../../../../base/common/network.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const uriIdentityService_js_1 = require("../../../../../platform/uriIdentity/common/uriIdentityService.js");
const labelService_js_1 = require("../../../label/common/labelService.js");
const workbenchTestServices_js_2 = require("../../../../test/browser/workbenchTestServices.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const workingCopyHistoryService_js_1 = require("../../common/workingCopyHistoryService.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const inMemoryFilesystemProvider_js_1 = require("../../../../../platform/files/common/inMemoryFilesystemProvider.js");
const uuid_js_1 = require("../../../../../base/common/uuid.js");
const path_js_1 = require("../../../../../base/common/path.js");
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
class TestWorkingCopyHistoryService extends workingCopyHistoryService_js_1.NativeWorkingCopyHistoryService {
    constructor(disposables, fileService) {
        const environmentService = workbenchTestServices_js_2.TestEnvironmentService;
        const logService = new log_js_1.NullLogService();
        if (!fileService) {
            fileService = disposables.add(new fileService_js_1.FileService(logService));
            disposables.add(fileService.registerProvider(network_js_1.Schemas.inMemory, disposables.add(new inMemoryFilesystemProvider_js_1.InMemoryFileSystemProvider())));
            disposables.add(fileService.registerProvider(network_js_1.Schemas.vscodeUserData, disposables.add(new inMemoryFilesystemProvider_js_1.InMemoryFileSystemProvider())));
        }
        const remoteAgentService = new workbenchTestServices_js_2.TestRemoteAgentService();
        const uriIdentityService = disposables.add(new uriIdentityService_js_1.UriIdentityService(fileService));
        const lifecycleService = disposables.add(new workbenchTestServices_js_2.TestLifecycleService());
        const labelService = disposables.add(new labelService_js_1.LabelService(environmentService, new workbenchTestServices_js_1.TestContextService(), new workbenchTestServices_js_2.TestPathService(), new workbenchTestServices_js_2.TestRemoteAgentService(), disposables.add(new workbenchTestServices_js_1.TestStorageService()), lifecycleService));
        const configurationService = new testConfigurationService_js_1.TestConfigurationService();
        super(fileService, remoteAgentService, environmentService, uriIdentityService, labelService, lifecycleService, logService, configurationService);
        this._fileService = fileService;
        this._configurationService = configurationService;
        this._lifecycleService = lifecycleService;
    }
}
exports.TestWorkingCopyHistoryService = TestWorkingCopyHistoryService;
suite('WorkingCopyHistoryService', () => {
    const disposables = new lifecycle_js_1.DisposableStore();
    let testDir;
    let historyHome;
    let workHome;
    let service;
    let fileService;
    let testFile1Path;
    let testFile2Path;
    let testFile3Path;
    const testFile1PathContents = 'Hello Foo';
    const testFile2PathContents = [
        'Lorem ipsum ',
        'dolor öäü sit amet ',
        'adipiscing ßß elit',
        'consectetur '
    ].join('');
    const testFile3PathContents = 'Hello Bar';
    setup(async () => {
        testDir = uri_js_1.URI.file((0, path_js_1.join)((0, uuid_js_1.generateUuid)(), 'vsctests', 'workingcopyhistoryservice')).with({ scheme: network_js_1.Schemas.inMemory });
        historyHome = (0, resources_js_1.joinPath)(testDir, 'User', 'History');
        workHome = (0, resources_js_1.joinPath)(testDir, 'work');
        service = disposables.add(new TestWorkingCopyHistoryService(disposables));
        fileService = service._fileService;
        await fileService.createFolder(historyHome);
        await fileService.createFolder(workHome);
        testFile1Path = (0, resources_js_1.joinPath)(workHome, 'foo.txt');
        testFile2Path = (0, resources_js_1.joinPath)(workHome, 'bar.txt');
        testFile3Path = (0, resources_js_1.joinPath)(workHome, 'foo-bar.txt');
        await fileService.writeFile(testFile1Path, buffer_js_1.VSBuffer.fromString(testFile1PathContents));
        await fileService.writeFile(testFile2Path, buffer_js_1.VSBuffer.fromString(testFile2PathContents));
        await fileService.writeFile(testFile3Path, buffer_js_1.VSBuffer.fromString(testFile3PathContents));
    });
    let increasingTimestampCounter = 1;
    async function addEntry(descriptor, token, expectEntryAdded = true) {
        const entry = await service.addEntry({
            ...descriptor,
            timestamp: increasingTimestampCounter++ // very important to get tests to not be flaky with stable sort order
        }, token);
        if (expectEntryAdded) {
            assert_1.default.ok(entry, 'Unexpected undefined local history entry');
            assert_1.default.strictEqual((await fileService.exists(entry.location)), true, 'Unexpected local history not stored');
        }
        return entry;
    }
    teardown(() => {
        disposables.clear();
    });
    test('addEntry', async () => {
        const addEvents = [];
        disposables.add(service.onDidAddEntry(e => addEvents.push(e)));
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const workingCopy2 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile2Path));
        // Add Entry works
        const entry1A = await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        const entry2A = await addEntry({ resource: workingCopy2.resource, source: 'My Source' }, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual((await fileService.readFile(entry1A.location)).value.toString(), testFile1PathContents);
        assert_1.default.strictEqual((await fileService.readFile(entry2A.location)).value.toString(), testFile2PathContents);
        assert_1.default.strictEqual(addEvents.length, 2);
        assert_1.default.strictEqual(addEvents[0].entry.workingCopy.resource.toString(), workingCopy1.resource.toString());
        assert_1.default.strictEqual(addEvents[1].entry.workingCopy.resource.toString(), workingCopy2.resource.toString());
        assert_1.default.strictEqual(addEvents[1].entry.source, 'My Source');
        const entry1B = await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        const entry2B = await addEntry({ resource: workingCopy2.resource }, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual((await fileService.readFile(entry1B.location)).value.toString(), testFile1PathContents);
        assert_1.default.strictEqual((await fileService.readFile(entry2B.location)).value.toString(), testFile2PathContents);
        assert_1.default.strictEqual(addEvents.length, 4);
        assert_1.default.strictEqual(addEvents[2].entry.workingCopy.resource.toString(), workingCopy1.resource.toString());
        assert_1.default.strictEqual(addEvents[3].entry.workingCopy.resource.toString(), workingCopy2.resource.toString());
        // Cancellation works
        const cts = new cancellation_js_1.CancellationTokenSource();
        const entry1CPromise = addEntry({ resource: workingCopy1.resource }, cts.token, false);
        cts.dispose(true);
        const entry1C = await entry1CPromise;
        assert_1.default.ok(!entry1C);
        assert_1.default.strictEqual(addEvents.length, 4);
        // Invalid working copies are ignored
        const workingCopy3 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile2Path.with({ scheme: 'unsupported' })));
        const entry3A = await addEntry({ resource: workingCopy3.resource }, cancellation_js_1.CancellationToken.None, false);
        assert_1.default.ok(!entry3A);
        assert_1.default.strictEqual(addEvents.length, 4);
    });
    test('renameEntry', async () => {
        const changeEvents = [];
        disposables.add(service.onDidChangeEntry(e => changeEvents.push(e)));
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const entry = await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy1.resource, source: 'My Source' }, cancellation_js_1.CancellationToken.None);
        let entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
        await service.updateEntry(entry, { source: 'Hello Rename' }, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(changeEvents.length, 1);
        assert_1.default.strictEqual(changeEvents[0].entry, entry);
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries[0].source, 'Hello Rename');
        // Simulate shutdown
        const event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
        assert_1.default.strictEqual(entries[0].source, 'Hello Rename');
    });
    test('removeEntry', async () => {
        const removeEvents = [];
        disposables.add(service.onDidRemoveEntry(e => removeEvents.push(e)));
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        const entry2 = await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy1.resource, source: 'My Source' }, cancellation_js_1.CancellationToken.None);
        let entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 4);
        let removed = await service.removeEntry(entry2, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(removed, true);
        assert_1.default.strictEqual(removeEvents.length, 1);
        assert_1.default.strictEqual(removeEvents[0].entry, entry2);
        // Cannot remove same entry again
        removed = await service.removeEntry(entry2, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(removed, false);
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
        // Simulate shutdown
        const event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
    });
    test('removeEntry - deletes history entries folder when last entry removed', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        let entry = await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        // Simulate shutdown
        let event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        assert_1.default.strictEqual((await fileService.exists((0, resources_js_1.dirname)(entry.location))), true);
        entry = (await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None)).at(0);
        assert_1.default.ok(entry);
        await service.removeEntry(entry, cancellation_js_1.CancellationToken.None);
        // Simulate shutdown
        event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        assert_1.default.strictEqual((await fileService.exists((0, resources_js_1.dirname)(entry.location))), false);
    });
    test('removeAll', async () => {
        let removed = false;
        disposables.add(service.onDidRemoveEntries(() => removed = true));
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const workingCopy2 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile2Path));
        await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy2.resource }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy2.resource, source: 'My Source' }, cancellation_js_1.CancellationToken.None);
        let entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 2);
        entries = await service.getEntries(workingCopy2.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 2);
        await service.removeAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(removed, true);
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        entries = await service.getEntries(workingCopy2.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        // Simulate shutdown
        const event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        entries = await service.getEntries(workingCopy2.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
    });
    test('getEntries - simple', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const workingCopy2 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile2Path));
        let entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        const entry1 = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 1);
        assertEntryEqual(entries[0], entry1);
        const entry2 = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 2);
        assertEntryEqual(entries[1], entry2);
        entries = await service.getEntries(workingCopy2.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        const entry3 = await addEntry({ resource: workingCopy2.resource, source: 'other-test-source' }, cancellation_js_1.CancellationToken.None);
        entries = await service.getEntries(workingCopy2.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 1);
        assertEntryEqual(entries[0], entry3);
    });
    test('getEntries - metadata preserved when stored', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const workingCopy2 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile2Path));
        const entry1 = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry2 = await addEntry({ resource: workingCopy2.resource }, cancellation_js_1.CancellationToken.None);
        const entry3 = await addEntry({ resource: workingCopy2.resource, source: 'other-source' }, cancellation_js_1.CancellationToken.None);
        // Simulate shutdown
        const event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        let entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 1);
        assertEntryEqual(entries[0], entry1);
        entries = await service.getEntries(workingCopy2.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 2);
        assertEntryEqual(entries[0], entry2);
        assertEntryEqual(entries[1], entry3);
    });
    test('getEntries - corrupt meta.json is no problem', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const entry1 = await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        // Simulate shutdown
        const event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        const metaFile = (0, resources_js_1.joinPath)((0, resources_js_1.dirname)(entry1.location), 'entries.json');
        assert_1.default.ok((await fileService.exists(metaFile)));
        await fileService.del(metaFile);
        const entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 1);
        assertEntryEqual(entries[0], entry1, false /* skip timestamp that is unreliable when entries.json is gone */);
    });
    test('getEntries - missing entries from meta.json is no problem', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const entry1 = await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        const entry2 = await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        // Simulate shutdown
        const event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        await fileService.del(entry1.location);
        const entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 1);
        assertEntryEqual(entries[0], entry2);
    });
    test('getEntries - in-memory and on-disk entries are merged', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const entry1 = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry2 = await addEntry({ resource: workingCopy1.resource, source: 'other-source' }, cancellation_js_1.CancellationToken.None);
        // Simulate shutdown
        const event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        const entry3 = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry4 = await addEntry({ resource: workingCopy1.resource, source: 'other-source' }, cancellation_js_1.CancellationToken.None);
        const entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 4);
        assertEntryEqual(entries[0], entry1);
        assertEntryEqual(entries[1], entry2);
        assertEntryEqual(entries[2], entry3);
        assertEntryEqual(entries[3], entry4);
    });
    test('getEntries - configured max entries respected', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        const entry3 = await addEntry({ resource: workingCopy1.resource, source: 'Test source' }, cancellation_js_1.CancellationToken.None);
        const entry4 = await addEntry({ resource: workingCopy1.resource }, cancellation_js_1.CancellationToken.None);
        service._configurationService.setUserConfiguration('workbench.localHistory.maxFileEntries', 2);
        let entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 2);
        assertEntryEqual(entries[0], entry3);
        assertEntryEqual(entries[1], entry4);
        service._configurationService.setUserConfiguration('workbench.localHistory.maxFileEntries', 4);
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 4);
        service._configurationService.setUserConfiguration('workbench.localHistory.maxFileEntries', 5);
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 4);
    });
    test('getAll', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const workingCopy2 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile2Path));
        let resources = await service.getAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(resources.length, 0);
        await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy2.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy2.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        resources = await service.getAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(resources.length, 2);
        for (const resource of resources) {
            if (resource.toString() !== workingCopy1.resource.toString() && resource.toString() !== workingCopy2.resource.toString()) {
                assert_1.default.fail(`Unexpected history resource: ${resource.toString()}`);
            }
        }
        // Simulate shutdown
        const event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        const workingCopy3 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile3Path));
        await addEntry({ resource: workingCopy3.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        resources = await service.getAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(resources.length, 3);
        for (const resource of resources) {
            if (resource.toString() !== workingCopy1.resource.toString() && resource.toString() !== workingCopy2.resource.toString() && resource.toString() !== workingCopy3.resource.toString()) {
                assert_1.default.fail(`Unexpected history resource: ${resource.toString()}`);
            }
        }
    });
    test('getAll - ignores resource when no entries exist', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const entry = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        let resources = await service.getAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(resources.length, 1);
        await service.removeEntry(entry, cancellation_js_1.CancellationToken.None);
        resources = await service.getAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(resources.length, 0);
        // Simulate shutdown
        const event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        resources = await service.getAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(resources.length, 0);
    });
    function assertEntryEqual(entryA, entryB, assertTimestamp = true) {
        assert_1.default.strictEqual(entryA.id, entryB.id);
        assert_1.default.strictEqual(entryA.location.toString(), entryB.location.toString());
        if (assertTimestamp) {
            assert_1.default.strictEqual(entryA.timestamp, entryB.timestamp);
        }
        assert_1.default.strictEqual(entryA.source, entryB.source);
        assert_1.default.strictEqual(entryA.workingCopy.name, entryB.workingCopy.name);
        assert_1.default.strictEqual(entryA.workingCopy.resource.toString(), entryB.workingCopy.resource.toString());
    }
    test('entries cleaned up on shutdown', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const entry1 = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry2 = await addEntry({ resource: workingCopy1.resource, source: 'other-source' }, cancellation_js_1.CancellationToken.None);
        const entry3 = await addEntry({ resource: workingCopy1.resource, source: 'other-source' }, cancellation_js_1.CancellationToken.None);
        const entry4 = await addEntry({ resource: workingCopy1.resource, source: 'other-source' }, cancellation_js_1.CancellationToken.None);
        service._configurationService.setUserConfiguration('workbench.localHistory.maxFileEntries', 2);
        // Simulate shutdown
        let event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        assert_1.default.ok(!(await fileService.exists(entry1.location)));
        assert_1.default.ok(!(await fileService.exists(entry2.location)));
        assert_1.default.ok((await fileService.exists(entry3.location)));
        assert_1.default.ok((await fileService.exists(entry4.location)));
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        let entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 2);
        assertEntryEqual(entries[0], entry3);
        assertEntryEqual(entries[1], entry4);
        service._configurationService.setUserConfiguration('workbench.localHistory.maxFileEntries', 3);
        const entry5 = await addEntry({ resource: workingCopy1.resource, source: 'other-source' }, cancellation_js_1.CancellationToken.None);
        // Simulate shutdown
        event = new workbenchTestServices_js_2.TestWillShutdownEvent();
        service._lifecycleService.fireWillShutdown(event);
        await Promise.allSettled(event.value);
        assert_1.default.ok((await fileService.exists(entry3.location)));
        assert_1.default.ok((await fileService.exists(entry4.location)));
        assert_1.default.ok((await fileService.exists(entry5.location)));
        // Resolve from file service fresh and verify again
        service.dispose();
        service = disposables.add(new TestWorkingCopyHistoryService(disposables, fileService));
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
        assertEntryEqual(entries[0], entry3);
        assertEntryEqual(entries[1], entry4);
        assertEntryEqual(entries[2], entry5);
    });
    test('entries are merged when source is same', async () => {
        let replaced = undefined;
        disposables.add(service.onDidReplaceEntry(e => replaced = e.entry));
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        service._configurationService.setUserConfiguration('workbench.localHistory.mergeWindow', 1);
        const entry1 = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(replaced, undefined);
        const entry2 = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(replaced, entry1);
        const entry3 = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(replaced, entry2);
        let entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 1);
        assertEntryEqual(entries[0], entry3);
        service._configurationService.setUserConfiguration('workbench.localHistory.mergeWindow', undefined);
        await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
    });
    test('move entries (file rename)', async () => {
        const workingCopy = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const entry1 = await addEntry({ resource: workingCopy.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry2 = await addEntry({ resource: workingCopy.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry3 = await addEntry({ resource: workingCopy.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        let entries = await service.getEntries(workingCopy.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
        const renamedWorkingCopyResource = (0, resources_js_1.joinPath)((0, resources_js_1.dirname)(workingCopy.resource), 'renamed.txt');
        await fileService.move(workingCopy.resource, renamedWorkingCopyResource);
        const result = await service.moveEntries(workingCopy.resource, renamedWorkingCopyResource);
        assert_1.default.strictEqual(result.length, 1);
        assert_1.default.strictEqual(result[0].toString(), renamedWorkingCopyResource.toString());
        entries = await service.getEntries(workingCopy.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        entries = await service.getEntries(renamedWorkingCopyResource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 4);
        assert_1.default.strictEqual(entries[0].id, entry1.id);
        assert_1.default.strictEqual(entries[0].timestamp, entry1.timestamp);
        assert_1.default.strictEqual(entries[0].source, entry1.source);
        assert_1.default.ok(!entries[0].sourceDescription);
        assert_1.default.notStrictEqual(entries[0].location, entry1.location);
        assert_1.default.strictEqual(entries[0].workingCopy.resource.toString(), renamedWorkingCopyResource.toString());
        assert_1.default.strictEqual(entries[1].id, entry2.id);
        assert_1.default.strictEqual(entries[1].timestamp, entry2.timestamp);
        assert_1.default.strictEqual(entries[1].source, entry2.source);
        assert_1.default.ok(!entries[1].sourceDescription);
        assert_1.default.notStrictEqual(entries[1].location, entry2.location);
        assert_1.default.strictEqual(entries[1].workingCopy.resource.toString(), renamedWorkingCopyResource.toString());
        assert_1.default.strictEqual(entries[2].id, entry3.id);
        assert_1.default.strictEqual(entries[2].timestamp, entry3.timestamp);
        assert_1.default.strictEqual(entries[2].source, entry3.source);
        assert_1.default.notStrictEqual(entries[2].location, entry3.location);
        assert_1.default.strictEqual(entries[2].workingCopy.resource.toString(), renamedWorkingCopyResource.toString());
        assert_1.default.ok(!entries[2].sourceDescription);
        assert_1.default.strictEqual(entries[3].source, 'renamed.source' /* for the move */);
        assert_1.default.ok(entries[3].sourceDescription); // contains the source working copy path
        const all = await service.getAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(all.length, 1);
        assert_1.default.strictEqual(all[0].toString(), renamedWorkingCopyResource.toString());
    });
    test('entries moved (folder rename)', async () => {
        const workingCopy1 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const workingCopy2 = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile2Path));
        const entry1A = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry2A = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry3A = await addEntry({ resource: workingCopy1.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry1B = await addEntry({ resource: workingCopy2.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry2B = await addEntry({ resource: workingCopy2.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        const entry3B = await addEntry({ resource: workingCopy2.resource, source: 'test-source' }, cancellation_js_1.CancellationToken.None);
        let entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
        entries = await service.getEntries(workingCopy2.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
        const renamedWorkHome = (0, resources_js_1.joinPath)((0, resources_js_1.dirname)(workHome), 'renamed');
        await fileService.move(workHome, renamedWorkHome);
        const resources = await service.moveEntries(workHome, renamedWorkHome);
        const renamedWorkingCopy1Resource = (0, resources_js_1.joinPath)(renamedWorkHome, (0, resources_js_1.basename)(workingCopy1.resource));
        const renamedWorkingCopy2Resource = (0, resources_js_1.joinPath)(renamedWorkHome, (0, resources_js_1.basename)(workingCopy2.resource));
        assert_1.default.strictEqual(resources.length, 2);
        for (const resource of resources) {
            if (resource.toString() !== renamedWorkingCopy1Resource.toString() && resource.toString() !== renamedWorkingCopy2Resource.toString()) {
                assert_1.default.fail(`Unexpected history resource: ${resource.toString()}`);
            }
        }
        entries = await service.getEntries(workingCopy1.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        entries = await service.getEntries(workingCopy2.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        entries = await service.getEntries(renamedWorkingCopy1Resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 4);
        assert_1.default.strictEqual(entries[0].id, entry1A.id);
        assert_1.default.strictEqual(entries[0].timestamp, entry1A.timestamp);
        assert_1.default.strictEqual(entries[0].source, entry1A.source);
        assert_1.default.notStrictEqual(entries[0].location, entry1A.location);
        assert_1.default.strictEqual(entries[0].workingCopy.resource.toString(), renamedWorkingCopy1Resource.toString());
        assert_1.default.strictEqual(entries[1].id, entry2A.id);
        assert_1.default.strictEqual(entries[1].timestamp, entry2A.timestamp);
        assert_1.default.strictEqual(entries[1].source, entry2A.source);
        assert_1.default.notStrictEqual(entries[1].location, entry2A.location);
        assert_1.default.strictEqual(entries[1].workingCopy.resource.toString(), renamedWorkingCopy1Resource.toString());
        assert_1.default.strictEqual(entries[2].id, entry3A.id);
        assert_1.default.strictEqual(entries[2].timestamp, entry3A.timestamp);
        assert_1.default.strictEqual(entries[2].source, entry3A.source);
        assert_1.default.notStrictEqual(entries[2].location, entry3A.location);
        assert_1.default.strictEqual(entries[2].workingCopy.resource.toString(), renamedWorkingCopy1Resource.toString());
        entries = await service.getEntries(renamedWorkingCopy2Resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 4);
        assert_1.default.strictEqual(entries[0].id, entry1B.id);
        assert_1.default.strictEqual(entries[0].timestamp, entry1B.timestamp);
        assert_1.default.strictEqual(entries[0].source, entry1B.source);
        assert_1.default.notStrictEqual(entries[0].location, entry1B.location);
        assert_1.default.strictEqual(entries[0].workingCopy.resource.toString(), renamedWorkingCopy2Resource.toString());
        assert_1.default.strictEqual(entries[1].id, entry2B.id);
        assert_1.default.strictEqual(entries[1].timestamp, entry2B.timestamp);
        assert_1.default.strictEqual(entries[1].source, entry2B.source);
        assert_1.default.notStrictEqual(entries[1].location, entry2B.location);
        assert_1.default.strictEqual(entries[1].workingCopy.resource.toString(), renamedWorkingCopy2Resource.toString());
        assert_1.default.strictEqual(entries[2].id, entry3B.id);
        assert_1.default.strictEqual(entries[2].timestamp, entry3B.timestamp);
        assert_1.default.strictEqual(entries[2].source, entry3B.source);
        assert_1.default.notStrictEqual(entries[2].location, entry3B.location);
        assert_1.default.strictEqual(entries[2].workingCopy.resource.toString(), renamedWorkingCopy2Resource.toString());
        assert_1.default.strictEqual(entries[3].source, 'moved.source' /* for the move */);
        assert_1.default.ok(entries[3].sourceDescription); // contains the source working copy path
        const all = await service.getAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(all.length, 2);
        for (const resource of all) {
            if (resource.toString() !== renamedWorkingCopy1Resource.toString() && resource.toString() !== renamedWorkingCopy2Resource.toString()) {
                assert_1.default.fail(`Unexpected history resource: ${resource.toString()}`);
            }
        }
    });
    test('move entries (file rename) - preserves previous entries (no new entries)', async () => {
        const workingCopyTarget = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const workingCopySource = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile2Path));
        const entry1 = await addEntry({ resource: workingCopyTarget.resource, source: 'test-source1' }, cancellation_js_1.CancellationToken.None);
        const entry2 = await addEntry({ resource: workingCopyTarget.resource, source: 'test-source2' }, cancellation_js_1.CancellationToken.None);
        const entry3 = await addEntry({ resource: workingCopyTarget.resource, source: 'test-source3' }, cancellation_js_1.CancellationToken.None);
        let entries = await service.getEntries(workingCopyTarget.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
        entries = await service.getEntries(workingCopySource.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        await fileService.move(workingCopySource.resource, workingCopyTarget.resource, true);
        const result = await service.moveEntries(workingCopySource.resource, workingCopyTarget.resource);
        assert_1.default.strictEqual(result.length, 1);
        assert_1.default.strictEqual(result[0].toString(), workingCopyTarget.resource.toString());
        entries = await service.getEntries(workingCopySource.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        entries = await service.getEntries(workingCopyTarget.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 4);
        assert_1.default.strictEqual(entries[0].id, entry1.id);
        assert_1.default.strictEqual(entries[0].timestamp, entry1.timestamp);
        assert_1.default.strictEqual(entries[0].source, entry1.source);
        assert_1.default.notStrictEqual(entries[0].location, entry1.location);
        assert_1.default.strictEqual(entries[0].workingCopy.resource.toString(), workingCopyTarget.resource.toString());
        assert_1.default.strictEqual(entries[1].id, entry2.id);
        assert_1.default.strictEqual(entries[1].timestamp, entry2.timestamp);
        assert_1.default.strictEqual(entries[1].source, entry2.source);
        assert_1.default.notStrictEqual(entries[1].location, entry2.location);
        assert_1.default.strictEqual(entries[1].workingCopy.resource.toString(), workingCopyTarget.resource.toString());
        assert_1.default.strictEqual(entries[2].id, entry3.id);
        assert_1.default.strictEqual(entries[2].timestamp, entry3.timestamp);
        assert_1.default.strictEqual(entries[2].source, entry3.source);
        assert_1.default.notStrictEqual(entries[2].location, entry3.location);
        assert_1.default.strictEqual(entries[2].workingCopy.resource.toString(), workingCopyTarget.resource.toString());
        assert_1.default.strictEqual(entries[3].source, 'renamed.source' /* for the move */);
        assert_1.default.ok(entries[3].sourceDescription); // contains the source working copy path
        const all = await service.getAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(all.length, 1);
        assert_1.default.strictEqual(all[0].toString(), workingCopyTarget.resource.toString());
    });
    test('move entries (file rename) - preserves previous entries (new entries)', async () => {
        const workingCopyTarget = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile1Path));
        const workingCopySource = disposables.add(new workbenchTestServices_js_1.TestWorkingCopy(testFile2Path));
        const targetEntry1 = await addEntry({ resource: workingCopyTarget.resource, source: 'test-target1' }, cancellation_js_1.CancellationToken.None);
        const targetEntry2 = await addEntry({ resource: workingCopyTarget.resource, source: 'test-target2' }, cancellation_js_1.CancellationToken.None);
        const targetEntry3 = await addEntry({ resource: workingCopyTarget.resource, source: 'test-target3' }, cancellation_js_1.CancellationToken.None);
        const sourceEntry1 = await addEntry({ resource: workingCopySource.resource, source: 'test-source1' }, cancellation_js_1.CancellationToken.None);
        const sourceEntry2 = await addEntry({ resource: workingCopySource.resource, source: 'test-source2' }, cancellation_js_1.CancellationToken.None);
        const sourceEntry3 = await addEntry({ resource: workingCopySource.resource, source: 'test-source3' }, cancellation_js_1.CancellationToken.None);
        let entries = await service.getEntries(workingCopyTarget.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
        entries = await service.getEntries(workingCopySource.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 3);
        await fileService.move(workingCopySource.resource, workingCopyTarget.resource, true);
        const result = await service.moveEntries(workingCopySource.resource, workingCopyTarget.resource);
        assert_1.default.strictEqual(result.length, 1);
        assert_1.default.strictEqual(result[0].toString(), workingCopyTarget.resource.toString());
        entries = await service.getEntries(workingCopySource.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 0);
        entries = await service.getEntries(workingCopyTarget.resource, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(entries.length, 7);
        assert_1.default.strictEqual(entries[0].id, targetEntry1.id);
        assert_1.default.strictEqual(entries[0].timestamp, targetEntry1.timestamp);
        assert_1.default.strictEqual(entries[0].source, targetEntry1.source);
        assert_1.default.notStrictEqual(entries[0].location, targetEntry1.location);
        assert_1.default.strictEqual(entries[0].workingCopy.resource.toString(), workingCopyTarget.resource.toString());
        assert_1.default.strictEqual(entries[1].id, targetEntry2.id);
        assert_1.default.strictEqual(entries[1].timestamp, targetEntry2.timestamp);
        assert_1.default.strictEqual(entries[1].source, targetEntry2.source);
        assert_1.default.notStrictEqual(entries[1].location, targetEntry2.location);
        assert_1.default.strictEqual(entries[1].workingCopy.resource.toString(), workingCopyTarget.resource.toString());
        assert_1.default.strictEqual(entries[2].id, targetEntry3.id);
        assert_1.default.strictEqual(entries[2].timestamp, targetEntry3.timestamp);
        assert_1.default.strictEqual(entries[2].source, targetEntry3.source);
        assert_1.default.notStrictEqual(entries[2].location, targetEntry3.location);
        assert_1.default.strictEqual(entries[2].workingCopy.resource.toString(), workingCopyTarget.resource.toString());
        assert_1.default.strictEqual(entries[3].id, sourceEntry1.id);
        assert_1.default.strictEqual(entries[3].timestamp, sourceEntry1.timestamp);
        assert_1.default.strictEqual(entries[3].source, sourceEntry1.source);
        assert_1.default.notStrictEqual(entries[3].location, sourceEntry1.location);
        assert_1.default.strictEqual(entries[3].workingCopy.resource.toString(), workingCopyTarget.resource.toString());
        assert_1.default.strictEqual(entries[4].id, sourceEntry2.id);
        assert_1.default.strictEqual(entries[4].timestamp, sourceEntry2.timestamp);
        assert_1.default.strictEqual(entries[4].source, sourceEntry2.source);
        assert_1.default.notStrictEqual(entries[4].location, sourceEntry2.location);
        assert_1.default.strictEqual(entries[4].workingCopy.resource.toString(), workingCopyTarget.resource.toString());
        assert_1.default.strictEqual(entries[5].id, sourceEntry3.id);
        assert_1.default.strictEqual(entries[5].timestamp, sourceEntry3.timestamp);
        assert_1.default.strictEqual(entries[5].source, sourceEntry3.source);
        assert_1.default.notStrictEqual(entries[5].location, sourceEntry3.location);
        assert_1.default.strictEqual(entries[5].workingCopy.resource.toString(), workingCopyTarget.resource.toString());
        assert_1.default.strictEqual(entries[6].source, 'renamed.source' /* for the move */);
        assert_1.default.ok(entries[6].sourceDescription); // contains the source working copy path
        const all = await service.getAll(cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(all.length, 1);
        assert_1.default.strictEqual(all[0].toString(), workingCopyTarget.resource.toString());
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
