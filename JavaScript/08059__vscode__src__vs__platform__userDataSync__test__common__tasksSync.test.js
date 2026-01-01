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
const utils_js_1 = require("../../../../base/test/common/utils.js");
const files_js_1 = require("../../../files/common/files.js");
const log_js_1 = require("../../../log/common/log.js");
const userDataProfile_js_1 = require("../../../userDataProfile/common/userDataProfile.js");
const tasksSync_js_1 = require("../../common/tasksSync.js");
const userDataSync_js_1 = require("../../common/userDataSync.js");
const userDataSyncClient_js_1 = require("./userDataSyncClient.js");
suite('TasksSync', () => {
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
        testObject = client.getSynchronizer(userDataSync_js_1.SyncResource.Tasks);
    });
    test('when tasks file does not exist', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            assert_1.default.deepStrictEqual(await testObject.getLastSyncUserData(), null);
            let manifest = await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks);
            server.reset();
            await testObject.sync(manifest);
            assert_1.default.deepStrictEqual(server.requests, []);
            assert_1.default.ok(!await fileService.exists(tasksResource));
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.deepStrictEqual(lastSyncUserData.ref, remoteUserData.ref);
            assert_1.default.deepStrictEqual(lastSyncUserData.syncData, remoteUserData.syncData);
            assert_1.default.strictEqual(lastSyncUserData.syncData, null);
            manifest = await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks);
            server.reset();
            await testObject.sync(manifest);
            assert_1.default.deepStrictEqual(server.requests, []);
            manifest = await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks);
            server.reset();
            await testObject.sync(manifest);
            assert_1.default.deepStrictEqual(server.requests, []);
        });
    });
    test('when tasks file does not exist and remote has changes', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
            await client2.setUp(true);
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            });
            const tasksResource2 = client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await client2.instantiationService.get(files_js_1.IFileService).writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(content));
            await client2.sync();
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((await fileService.readFile(tasksResource)).value.toString(), content);
        });
    });
    test('when tasks file exists locally and remote has no tasks', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            });
            fileService.writeFile(tasksResource, buffer_js_1.VSBuffer.fromString(content));
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
        });
    });
    test('first time sync: when tasks file exists locally with same content as remote', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
            await client2.setUp(true);
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            });
            const tasksResource2 = client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await client2.instantiationService.get(files_js_1.IFileService).writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(content));
            await client2.sync();
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await fileService.writeFile(tasksResource, buffer_js_1.VSBuffer.fromString(content));
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((await fileService.readFile(tasksResource)).value.toString(), content);
        });
    });
    test('when tasks file locally has moved forward', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            fileService.writeFile(tasksResource, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': []
            })));
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            });
            fileService.writeFile(tasksResource, buffer_js_1.VSBuffer.fromString(content));
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
        });
    });
    test('when tasks file remotely has moved forward', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
            await client2.setUp(true);
            const tasksResource2 = client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            const fileService2 = client2.instantiationService.get(files_js_1.IFileService);
            await fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': []
            })));
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await client2.sync();
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            });
            fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(content));
            await client2.sync();
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((await fileService.readFile(tasksResource)).value.toString(), content);
        });
    });
    test('when tasks file has moved forward locally and remotely with same changes', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
            await client2.setUp(true);
            const tasksResource2 = client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            const fileService2 = client2.instantiationService.get(files_js_1.IFileService);
            await fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': []
            })));
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await client2.sync();
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            });
            fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(content));
            await client2.sync();
            fileService.writeFile(tasksResource, buffer_js_1.VSBuffer.fromString(content));
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((await fileService.readFile(tasksResource)).value.toString(), content);
        });
    });
    test('when tasks file has moved forward locally and remotely - accept preview', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
            await client2.setUp(true);
            const tasksResource2 = client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            const fileService2 = client2.instantiationService.get(files_js_1.IFileService);
            await fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': []
            })));
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await client2.sync();
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                    }]
            })));
            await client2.sync();
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            });
            fileService.writeFile(tasksResource, buffer_js_1.VSBuffer.fromString(content));
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            const previewContent = (await fileService.readFile(testObject.conflicts.conflicts[0].previewResource)).value.toString();
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
            assert_1.default.deepStrictEqual(testObject.conflicts.conflicts.length, 1);
            assert_1.default.deepStrictEqual(testObject.conflicts.conflicts[0].mergeState, userDataSync_js_1.MergeState.Conflict);
            assert_1.default.deepStrictEqual(testObject.conflicts.conflicts[0].localChange, userDataSync_js_1.Change.Modified);
            assert_1.default.deepStrictEqual(testObject.conflicts.conflicts[0].remoteChange, userDataSync_js_1.Change.Modified);
            await testObject.accept(testObject.conflicts.conflicts[0].previewResource);
            await testObject.apply(false);
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), previewContent);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), previewContent);
            assert_1.default.strictEqual((await fileService.readFile(tasksResource)).value.toString(), previewContent);
        });
    });
    test('when tasks file has moved forward locally and remotely - accept modified preview', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
            await client2.setUp(true);
            const tasksResource2 = client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            const fileService2 = client2.instantiationService.get(files_js_1.IFileService);
            await fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': []
            })));
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await client2.sync();
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                    }]
            })));
            await client2.sync();
            fileService.writeFile(tasksResource, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            })));
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch 2'
                    }]
            });
            await testObject.accept(testObject.conflicts.conflicts[0].previewResource, content);
            await testObject.apply(false);
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((await fileService.readFile(tasksResource)).value.toString(), content);
        });
    });
    test('when tasks file has moved forward locally and remotely - accept remote', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
            await client2.setUp(true);
            const tasksResource2 = client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            const fileService2 = client2.instantiationService.get(files_js_1.IFileService);
            await fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': []
            })));
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await client2.sync();
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                    }]
            });
            fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(content));
            await client2.sync();
            fileService.writeFile(tasksResource, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            })));
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
            await testObject.accept(testObject.conflicts.conflicts[0].remoteResource);
            await testObject.apply(false);
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((await fileService.readFile(tasksResource)).value.toString(), content);
        });
    });
    test('when tasks file has moved forward locally and remotely - accept local', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
            await client2.setUp(true);
            const tasksResource2 = client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            const fileService2 = client2.instantiationService.get(files_js_1.IFileService);
            await fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': []
            })));
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await client2.sync();
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            fileService2.writeFile(tasksResource2, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                    }]
            })));
            await client2.sync();
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            });
            fileService.writeFile(tasksResource, buffer_js_1.VSBuffer.fromString(content));
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
            await testObject.accept(testObject.conflicts.conflicts[0].localResource);
            await testObject.apply(false);
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
            assert_1.default.strictEqual((await fileService.readFile(tasksResource)).value.toString(), content);
        });
    });
    test('when tasks file was removed in one client', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await fileService.writeFile(tasksResource, buffer_js_1.VSBuffer.fromString(JSON.stringify({
                'version': '2.0.0',
                'tasks': []
            })));
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
            await client2.setUp(true);
            await client2.sync();
            const tasksResource2 = client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            const fileService2 = client2.instantiationService.get(files_js_1.IFileService);
            fileService2.del(tasksResource2);
            await client2.sync();
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            assert_1.default.deepStrictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
            const lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), null);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(remoteUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), null);
            assert_1.default.strictEqual(await fileService.exists(tasksResource), false);
        });
    });
    test('when tasks file is created after first sync', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks));
            const content = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            });
            await fileService.createFile(tasksResource, buffer_js_1.VSBuffer.fromString(content));
            let lastSyncUserData = await testObject.getLastSyncUserData();
            const manifest = await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks);
            server.reset();
            await testObject.sync(manifest);
            assert_1.default.deepStrictEqual(server.requests, [
                { type: 'POST', url: `${server.url}/v1/resource/${testObject.resource}`, headers: { 'If-Match': lastSyncUserData?.ref } },
            ]);
            lastSyncUserData = await testObject.getLastSyncUserData();
            const remoteUserData = await testObject.getRemoteUserData(null);
            assert_1.default.deepStrictEqual(lastSyncUserData.ref, remoteUserData.ref);
            assert_1.default.deepStrictEqual(lastSyncUserData.syncData, remoteUserData.syncData);
            assert_1.default.strictEqual((0, tasksSync_js_1.getTasksContentFromSyncContent)(lastSyncUserData.syncData.content, client.instantiationService.get(log_js_1.ILogService)), content);
        });
    });
    test('apply remote when tasks file does not exist', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const fileService = client.instantiationService.get(files_js_1.IFileService);
            const tasksResource = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.tasksResource;
            if (await fileService.exists(tasksResource)) {
                await fileService.del(tasksResource);
            }
            const preview = (await testObject.sync(await client.getLatestRef(userDataSync_js_1.SyncResource.Tasks), true));
            server.reset();
            const content = await testObject.resolveContent(preview.resourcePreviews[0].remoteResource);
            await testObject.accept(preview.resourcePreviews[0].remoteResource, content);
            await testObject.apply(false);
            assert_1.default.deepStrictEqual(server.requests, []);
        });
    });
    test('sync profile tasks', async () => {
        await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
            await client2.setUp(true);
            const profile = await client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).createNamedProfile('profile1');
            const expected = JSON.stringify({
                'version': '2.0.0',
                'tasks': [{
                        'type': 'npm',
                        'script': 'watch',
                        'label': 'Watch'
                    }]
            });
            await client2.instantiationService.get(files_js_1.IFileService).createFile(profile.tasksResource, buffer_js_1.VSBuffer.fromString(expected));
            await client2.sync();
            await client.sync();
            const syncedProfile = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).profiles.find(p => p.id === profile.id);
            const actual = (await client.instantiationService.get(files_js_1.IFileService).readFile(syncedProfile.tasksResource)).value.toString();
            assert_1.default.strictEqual(actual, expected);
        });
    });
});
