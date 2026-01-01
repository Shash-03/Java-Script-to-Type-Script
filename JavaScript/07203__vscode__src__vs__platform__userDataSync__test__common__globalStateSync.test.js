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
const buffer_js_1 = require("../../../../base/common/buffer.js");
const timeTravelScheduler_js_1 = require("../../../../base/test/common/timeTravelScheduler.js");
const environment_js_1 = require("../../../environment/common/environment.js");
const files_js_1 = require("../../../files/common/files.js");
const storage_js_1 = require("../../../storage/common/storage.js");
const userDataProfile_js_1 = require("../../../userDataProfile/common/userDataProfile.js");
const userDataSync_js_1 = require("../../common/userDataSync.js");
const userDataProfileStorageService_js_1 = require("../../../userDataProfile/common/userDataProfileStorageService.js");
const userDataSyncClient_js_1 = require("./userDataSyncClient.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
suite('GlobalStateSync', () => {
    const server = new userDataSyncClient_js_1.UserDataSyncTestServer();
    let testClient;
    let client2;
    let testObject;
    teardown(async () => {
        await testClient.instantiationService.get(userDataSync_js_1.IUserDataSyncStoreService).clear();
    });
    const disposableStore = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(async () => {
        testClient = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
        await testClient.setUp(true);
        testObject = testClient.getSynchronizer(userDataSync_js_1.SyncResource.GlobalState);
        client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
        await client2.setUp(true);
    });
    test('when global state does not exist', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        assert_1.default.deepStrictEqual(await testObject.getLastSyncUserData(), null);
        let manifest = await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, []);
        const lastSyncUserData = await testObject.getLastSyncUserData();
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.deepStrictEqual(lastSyncUserData.ref, remoteUserData.ref);
        assert_1.default.deepStrictEqual(lastSyncUserData.syncData, remoteUserData.syncData);
        assert_1.default.strictEqual(lastSyncUserData.syncData, null);
        manifest = await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, []);
        manifest = await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, []);
    }));
    test('when global state is created after first sync', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        updateUserStorage('a', 'value1', testClient);
        let lastSyncUserData = await testObject.getLastSyncUserData();
        const manifest = await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, [
            { type: 'POST', url: `${server.url}/v1/resource/${testObject.resource}`, headers: { 'If-Match': lastSyncUserData?.ref } },
        ]);
        lastSyncUserData = await testObject.getLastSyncUserData();
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.deepStrictEqual(lastSyncUserData.ref, remoteUserData.ref);
        assert_1.default.deepStrictEqual(lastSyncUserData.syncData, remoteUserData.syncData);
        assert_1.default.deepStrictEqual(JSON.parse(lastSyncUserData.syncData.content).storage, { 'a': { version: 1, value: 'value1' } });
    }));
    test('first time sync - outgoing to server (no state)', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        updateUserStorage('a', 'value1', testClient);
        updateMachineStorage('b', 'value1', testClient);
        await updateLocale(testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const { content } = await testClient.read(testObject.resource);
        assert_1.default.ok(content !== null);
        const actual = parseGlobalState(content);
        assert_1.default.deepStrictEqual(actual.storage, { 'globalState.argv.locale': { version: 1, value: 'en' }, 'a': { version: 1, value: 'value1' } });
    }));
    test('first time sync - incoming from server (no state)', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        updateUserStorage('a', 'value1', client2);
        await updateLocale(client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        assert_1.default.strictEqual(readStorage('a', testClient), 'value1');
        assert_1.default.strictEqual(await readLocale(testClient), 'en');
    }));
    test('first time sync when storage exists', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        updateUserStorage('a', 'value1', client2);
        await client2.sync();
        updateUserStorage('b', 'value2', testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        assert_1.default.strictEqual(readStorage('a', testClient), 'value1');
        assert_1.default.strictEqual(readStorage('b', testClient), 'value2');
        const { content } = await testClient.read(testObject.resource);
        assert_1.default.ok(content !== null);
        const actual = parseGlobalState(content);
        assert_1.default.deepStrictEqual(actual.storage, { 'a': { version: 1, value: 'value1' }, 'b': { version: 1, value: 'value2' } });
    }));
    test('first time sync when storage exists - has conflicts', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        updateUserStorage('a', 'value1', client2);
        await client2.sync();
        updateUserStorage('a', 'value2', client2);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        assert_1.default.strictEqual(readStorage('a', testClient), 'value1');
        const { content } = await testClient.read(testObject.resource);
        assert_1.default.ok(content !== null);
        const actual = parseGlobalState(content);
        assert_1.default.deepStrictEqual(actual.storage, { 'a': { version: 1, value: 'value1' } });
    }));
    test('sync adding a storage value', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        updateUserStorage('a', 'value1', testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        updateUserStorage('b', 'value2', testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        assert_1.default.strictEqual(readStorage('a', testClient), 'value1');
        assert_1.default.strictEqual(readStorage('b', testClient), 'value2');
        const { content } = await testClient.read(testObject.resource);
        assert_1.default.ok(content !== null);
        const actual = parseGlobalState(content);
        assert_1.default.deepStrictEqual(actual.storage, { 'a': { version: 1, value: 'value1' }, 'b': { version: 1, value: 'value2' } });
    }));
    test('sync updating a storage value', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        updateUserStorage('a', 'value1', testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        updateUserStorage('a', 'value2', testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        assert_1.default.strictEqual(readStorage('a', testClient), 'value2');
        const { content } = await testClient.read(testObject.resource);
        assert_1.default.ok(content !== null);
        const actual = parseGlobalState(content);
        assert_1.default.deepStrictEqual(actual.storage, { 'a': { version: 1, value: 'value2' } });
    }));
    test('sync removing a storage value', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        updateUserStorage('a', 'value1', testClient);
        updateUserStorage('b', 'value2', testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        removeStorage('b', testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.GlobalState));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        assert_1.default.strictEqual(readStorage('a', testClient), 'value1');
        assert_1.default.strictEqual(readStorage('b', testClient), undefined);
        const { content } = await testClient.read(testObject.resource);
        assert_1.default.ok(content !== null);
        const actual = parseGlobalState(content);
        assert_1.default.deepStrictEqual(actual.storage, { 'a': { version: 1, value: 'value1' } });
    }));
    test('sync profile state', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
        await client2.setUp(true);
        const profile = await client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).createNamedProfile('profile1');
        await updateLocale(client2);
        await updateUserStorageForProfile('a', 'value1', profile, testClient);
        await client2.sync();
        await testClient.sync();
        const syncedProfile = testClient.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).profiles.find(p => p.id === profile.id);
        const profileStorage = await testClient.instantiationService.get(userDataProfileStorageService_js_1.IUserDataProfileStorageService).readStorageData(syncedProfile);
        assert_1.default.strictEqual(profileStorage.get('a')?.value, 'value1');
        assert_1.default.strictEqual(await readLocale(testClient), 'en');
        const { content } = await testClient.read(testObject.resource, '1');
        assert_1.default.ok(content !== null);
        const actual = parseGlobalState(content);
        assert_1.default.deepStrictEqual(actual.storage, { 'a': { version: 1, value: 'value1' } });
    }));
    function parseGlobalState(content) {
        const syncData = JSON.parse(content);
        return JSON.parse(syncData.content);
    }
    async function updateLocale(client) {
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const environmentService = client.instantiationService.get(environment_js_1.IEnvironmentService);
        await fileService.writeFile(environmentService.argvResource, buffer_js_1.VSBuffer.fromString(JSON.stringify({ 'locale': 'en' })));
    }
    function updateUserStorage(key, value, client, profile) {
        const storageService = client.instantiationService.get(storage_js_1.IStorageService);
        storageService.store(key, value, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.USER);
    }
    async function updateUserStorageForProfile(key, value, profile, client) {
        const storageService = client.instantiationService.get(userDataProfileStorageService_js_1.IUserDataProfileStorageService);
        const data = new Map();
        data.set(key, value);
        await storageService.updateStorageData(profile, data, storage_js_1.StorageTarget.USER);
    }
    function updateMachineStorage(key, value, client) {
        const storageService = client.instantiationService.get(storage_js_1.IStorageService);
        storageService.store(key, value, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
    }
    function removeStorage(key, client) {
        const storageService = client.instantiationService.get(storage_js_1.IStorageService);
        storageService.remove(key, storage_js_1.StorageScope.PROFILE);
    }
    function readStorage(key, client) {
        const storageService = client.instantiationService.get(storage_js_1.IStorageService);
        return storageService.get(key, storage_js_1.StorageScope.PROFILE);
    }
    async function readLocale(client) {
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const environmentService = client.instantiationService.get(environment_js_1.IEnvironmentService);
        const content = await fileService.readFile(environmentService.argvResource);
        return JSON.parse(content.value.toString()).locale;
    }
});
