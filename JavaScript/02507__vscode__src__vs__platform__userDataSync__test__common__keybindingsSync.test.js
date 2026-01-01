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
const utils_js_1 = require("../../../../base/test/common/utils.js");
const files_js_1 = require("../../../files/common/files.js");
const log_js_1 = require("../../../log/common/log.js");
const userDataProfile_js_1 = require("../../../userDataProfile/common/userDataProfile.js");
const keybindingsSync_js_1 = require("../../common/keybindingsSync.js");
const userDataSync_js_1 = require("../../common/userDataSync.js");
const userDataSyncClient_js_1 = require("./userDataSyncClient.js");
suite('KeybindingsSync', () => {
    const server = new userDataSyncClient_js_1.UserDataSyncTestServer();
    let client;
    let testObject;
    teardown(async () => {
        await client.instantiationService.get(userDataSync_js_1.IUserDataSyncStoreService).clear();
    });
    const disposableStore = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(async () => {
        client = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
        await client.setUp(true);
        testObject = client.getSynchronizer(userDataSync_js_1.SyncResource.Keybindings);
    });
    test('when keybindings file does not exist', async () => {
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const keybindingsResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource;
        assert_1.default.deepStrictEqual(await testObject.getLastSyncUserData(), null);
        let manifest = await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, []);
        assert_1.default.ok(!await fileService.exists(keybindingsResource));
        const lastSyncUserData = await testObject.getLastSyncUserData();
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.deepStrictEqual(lastSyncUserData.ref, remoteUserData.ref);
        assert_1.default.deepStrictEqual(lastSyncUserData.syncData, remoteUserData.syncData);
        assert_1.default.strictEqual(lastSyncUserData.syncData, null);
        manifest = await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, []);
        manifest = await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, []);
    });
    test('when keybindings file is empty and remote has no changes', async () => {
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const keybindingsResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource;
        await fileService.writeFile(keybindingsResource, buffer_js_1.VSBuffer.fromString(''));
        await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings));
        const lastSyncUserData = await testObject.getLastSyncUserData();
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(lastSyncUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), '[]');
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(remoteUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), '[]');
        assert_1.default.strictEqual((await fileService.readFile(keybindingsResource)).value.toString(), '');
    });
    test('when keybindings file is empty and remote has changes', async () => {
        const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
        await client2.setUp(true);
        const content = JSON.stringify([
            {
                'key': 'shift+cmd+w',
                'command': 'workbench.action.closeAllEditors',
            }
        ]);
        await client2.instantiationService.get(files_js_1.IFileService).writeFile(client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource, buffer_js_1.VSBuffer.fromString(content));
        await client2.sync();
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const keybindingsResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource;
        await fileService.writeFile(keybindingsResource, buffer_js_1.VSBuffer.fromString(''));
        await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings));
        const lastSyncUserData = await testObject.getLastSyncUserData();
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(lastSyncUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), content);
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(remoteUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), content);
        assert_1.default.strictEqual((await fileService.readFile(keybindingsResource)).value.toString(), content);
    });
    test('when keybindings file is empty with comment and remote has no changes', async () => {
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const keybindingsResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource;
        const expectedContent = '// Empty Keybindings';
        await fileService.writeFile(keybindingsResource, buffer_js_1.VSBuffer.fromString(expectedContent));
        await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings));
        const lastSyncUserData = await testObject.getLastSyncUserData();
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(lastSyncUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), expectedContent);
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(remoteUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), expectedContent);
        assert_1.default.strictEqual((await fileService.readFile(keybindingsResource)).value.toString(), expectedContent);
    });
    test('when keybindings file is empty and remote has keybindings', async () => {
        const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
        await client2.setUp(true);
        const content = JSON.stringify([
            {
                'key': 'shift+cmd+w',
                'command': 'workbench.action.closeAllEditors',
            }
        ]);
        await client2.instantiationService.get(files_js_1.IFileService).writeFile(client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource, buffer_js_1.VSBuffer.fromString(content));
        await client2.sync();
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const keybindingsResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource;
        await fileService.writeFile(keybindingsResource, buffer_js_1.VSBuffer.fromString('// Empty Keybindings'));
        await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings));
        const lastSyncUserData = await testObject.getLastSyncUserData();
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(lastSyncUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), content);
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(remoteUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), content);
        assert_1.default.strictEqual((await fileService.readFile(keybindingsResource)).value.toString(), content);
    });
    test('when keybindings file is empty and remote has empty array', async () => {
        const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
        await client2.setUp(true);
        const content = `// Place your key bindings in this file to override the defaults
[
]`;
        await client2.instantiationService.get(files_js_1.IFileService).writeFile(client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource, buffer_js_1.VSBuffer.fromString(content));
        await client2.sync();
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const keybindingsResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource;
        const expectedLocalContent = '// Empty Keybindings';
        await fileService.writeFile(keybindingsResource, buffer_js_1.VSBuffer.fromString(expectedLocalContent));
        await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings));
        const lastSyncUserData = await testObject.getLastSyncUserData();
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(lastSyncUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), content);
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(remoteUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), content);
        assert_1.default.strictEqual((await fileService.readFile(keybindingsResource)).value.toString(), expectedLocalContent);
    });
    test('when keybindings file is created after first sync', async () => {
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const keybindingsResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource;
        await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings));
        await fileService.createFile(keybindingsResource, buffer_js_1.VSBuffer.fromString('[]'));
        let lastSyncUserData = await testObject.getLastSyncUserData();
        const manifest = await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, [
            { type: 'POST', url: `${server.url}/v1/resource/${testObject.resource}`, headers: { 'If-Match': lastSyncUserData?.ref } },
        ]);
        lastSyncUserData = await testObject.getLastSyncUserData();
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.deepStrictEqual(lastSyncUserData.ref, remoteUserData.ref);
        assert_1.default.deepStrictEqual(lastSyncUserData.syncData, remoteUserData.syncData);
        assert_1.default.strictEqual((0, keybindingsSync_js_1.getKeybindingsContentFromSyncContent)(lastSyncUserData.syncData.content, true, client.instantiationService.get(log_js_1.ILogService)), '[]');
    });
    test('test apply remote when keybindings file does not exist', async () => {
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const keybindingsResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource;
        if (await fileService.exists(keybindingsResource)) {
            await fileService.del(keybindingsResource);
        }
        const preview = await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings), true);
        server.reset();
        const content = await testObject.resolveContent(preview.resourcePreviews[0].remoteResource);
        await testObject.accept(preview.resourcePreviews[0].remoteResource, content);
        await testObject.apply(false);
        assert_1.default.deepStrictEqual(server.requests, []);
    });
    test('sync throws invalid content error - content is an object', async () => {
        await client.instantiationService.get(files_js_1.IFileService).writeFile(client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.keybindingsResource, buffer_js_1.VSBuffer.fromString('{}'));
        try {
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Keybindings));
            assert_1.default.fail('should fail with invalid content error');
        }
        catch (e) {
            assert_1.default.ok(e instanceof userDataSync_js_1.UserDataSyncError);
            assert_1.default.deepStrictEqual(e.code, userDataSync_js_1.UserDataSyncErrorCode.LocalInvalidContent);
        }
    });
    test('sync profile keybindings', async () => {
        const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
        await client2.setUp(true);
        const profile = await client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).createNamedProfile('profile1');
        await client2.instantiationService.get(files_js_1.IFileService).writeFile(profile.keybindingsResource, buffer_js_1.VSBuffer.fromString(JSON.stringify([
            {
                'key': 'shift+cmd+w',
                'command': 'workbench.action.closeAllEditors',
            }
        ])));
        await client2.sync();
        await client.sync();
        const syncedProfile = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).profiles.find(p => p.id === profile.id);
        const content = (await client.instantiationService.get(files_js_1.IFileService).readFile(syncedProfile.keybindingsResource)).value.toString();
        assert_1.default.deepStrictEqual(JSON.parse(content), [
            {
                'key': 'shift+cmd+w',
                'command': 'workbench.action.closeAllEditors',
            }
        ]);
    });
});
