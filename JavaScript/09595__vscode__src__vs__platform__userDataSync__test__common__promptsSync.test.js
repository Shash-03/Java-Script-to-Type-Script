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
const files_js_1 = require("../../../files/common/files.js");
const types_js_1 = require("../../../../base/common/types.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const environment_js_1 = require("../../../environment/common/environment.js");
const userDataSyncClient_js_1 = require("./userDataSyncClient.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const userDataProfile_js_1 = require("../../../userDataProfile/common/userDataProfile.js");
const userDataSync_js_1 = require("../../common/userDataSync.js");
const PROMPT1_TEXT = 'Write a poem about a programmer who falls in love with their code.';
const PROMPT2_TEXT = 'Explain quantum physics using only emojis and cat memes.';
const PROMPT3_TEXT = 'Create a dialogue between a toaster and a refrigerator about their daily routines.';
const PROMPT4_TEXT = 'Describe a day in the life of a rubber duck debugging session.';
const PROMPT5_TEXT = 'Write a short story where a bug in the code becomes a superhero.';
const PROMPT6_TEXT = 'Imagine a world where all software bugs are sentient.\nWhat do they talk about?';
suite('PromptsSync', () => {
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
        const maybeSynchronizer = testClient.getSynchronizer(userDataSync_js_1.SyncResource.Prompts);
        (0, types_js_1.assertDefined)(maybeSynchronizer, 'Prompts synchronizer object must be defined.');
        testObject = maybeSynchronizer;
        client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
        await client2.setUp(true);
    });
    test('when prompts does not exist', async () => {
        const fileService = testClient.instantiationService.get(files_js_1.IFileService);
        const promptsResource = testClient.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile.promptsHome;
        assert_1.default.deepStrictEqual(await testObject.getLastSyncUserData(), null);
        let manifest = await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, []);
        assert_1.default.ok(!(await fileService.exists(promptsResource)));
        const lastSyncUserData = await testObject.getLastSyncUserData();
        (0, types_js_1.assertDefined)(lastSyncUserData, 'Last sync user data must be defined.');
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.deepStrictEqual(lastSyncUserData.ref, remoteUserData.ref);
        assert_1.default.deepStrictEqual(lastSyncUserData.syncData, remoteUserData.syncData);
        assert_1.default.strictEqual(lastSyncUserData.syncData, null);
        manifest = await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, []);
        manifest = await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, []);
    });
    test('when prompt is created after first sync', async () => {
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, testClient);
        let lastSyncUserData = await testObject.getLastSyncUserData();
        const manifest = await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts);
        server.reset();
        await testObject.sync(manifest);
        assert_1.default.deepStrictEqual(server.requests, [
            { type: 'POST', url: `${server.url}/v1/resource/${testObject.resource}`, headers: { 'If-Match': lastSyncUserData?.ref } },
        ]);
        lastSyncUserData = await testObject.getLastSyncUserData();
        (0, types_js_1.assertDefined)(lastSyncUserData, 'Last sync user data must be defined.');
        const remoteUserData = await testObject.getRemoteUserData(null);
        assert_1.default.deepStrictEqual(lastSyncUserData.ref, remoteUserData.ref);
        assert_1.default.deepStrictEqual(lastSyncUserData.syncData, remoteUserData.syncData);
        (0, types_js_1.assertDefined)(lastSyncUserData.syncData, 'Last sync user sync data must be defined.');
        assert_1.default.deepStrictEqual(lastSyncUserData.syncData.content, JSON.stringify({ 'prompt3.prompt.md': PROMPT3_TEXT }));
    });
    test('first time sync - outgoing to server (no prompts)', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, testClient);
        await updatePrompt('prompt1.prompt.md', PROMPT1_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const { content } = await testClient.read(testObject.resource);
        (0, types_js_1.assertDefined)(content, 'Test object content must be defined.');
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, {
            'prompt3.prompt.md': PROMPT3_TEXT,
            'prompt1.prompt.md': PROMPT1_TEXT,
        });
    });
    test('first time sync - incoming from server (no prompts)', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('prompt1.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('prompt3.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT3_TEXT);
        const actual2 = await readPrompt('prompt1.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, PROMPT1_TEXT);
    });
    test('first time sync when prompts exists', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, client2);
        await client2.sync();
        await updatePrompt('prompt1.prompt.md', PROMPT1_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('prompt3.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT3_TEXT);
        const actual2 = await readPrompt('prompt1.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, PROMPT1_TEXT);
        const { content } = await testClient.read(testObject.resource);
        (0, types_js_1.assertDefined)(content, 'Test object content must be defined.');
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, {
            'prompt3.prompt.md': PROMPT3_TEXT,
            'prompt1.prompt.md': PROMPT1_TEXT,
        });
    });
    test('first time sync when prompts exists - has conflicts', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, client2);
        await client2.sync();
        await updatePrompt('prompt3.prompt.md', PROMPT4_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        const local = (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'prompt3.prompt.md');
        assertPreviews(testObject.conflicts.conflicts, [local]);
    });
    test('first time sync when prompts exists - has conflicts and accept conflicts', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, client2);
        await client2.sync();
        await updatePrompt('prompt3.prompt.md', PROMPT4_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        const conflicts = testObject.conflicts.conflicts;
        await testObject.accept(conflicts[0].previewResource, PROMPT3_TEXT);
        await testObject.apply(false);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('prompt3.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT3_TEXT);
        const { content } = await testClient.read(testObject.resource);
        (0, types_js_1.assertDefined)(content, 'Test object content must be defined.');
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, { 'prompt3.prompt.md': PROMPT3_TEXT });
    });
    test('first time sync when prompts exists - has multiple conflicts', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('prompt1.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await updatePrompt('prompt3.prompt.md', PROMPT4_TEXT, testClient);
        await updatePrompt('prompt1.prompt.md', PROMPT2_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        const local1 = (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'prompt3.prompt.md');
        const local2 = (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'prompt1.prompt.md');
        assertPreviews(testObject.conflicts.conflicts, [local1, local2]);
    });
    test('first time sync when prompts exists - has multiple conflicts and accept one conflict', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('prompt1.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await updatePrompt('prompt3.prompt.md', PROMPT4_TEXT, testClient);
        await updatePrompt('prompt1.prompt.md', PROMPT2_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        let conflicts = testObject.conflicts.conflicts;
        await testObject.accept(conflicts[0].previewResource, PROMPT4_TEXT);
        conflicts = testObject.conflicts.conflicts;
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        const local = (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'prompt1.prompt.md');
        assertPreviews(testObject.conflicts.conflicts, [local]);
    });
    test('first time sync when prompts exists - has multiple conflicts and accept all conflicts', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('prompt1.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await updatePrompt('prompt3.prompt.md', PROMPT4_TEXT, testClient);
        await updatePrompt('prompt1.prompt.md', PROMPT2_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        const conflicts = testObject.conflicts.conflicts;
        await testObject.accept(conflicts[0].previewResource, PROMPT4_TEXT);
        await testObject.accept(conflicts[1].previewResource, PROMPT1_TEXT);
        await testObject.apply(false);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('prompt3.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT4_TEXT);
        const actual2 = await readPrompt('prompt1.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, PROMPT1_TEXT);
        const { content } = await testClient.read(testObject.resource);
        (0, types_js_1.assertDefined)(content, 'Test object content must be defined.');
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, { 'prompt3.prompt.md': PROMPT4_TEXT, 'prompt1.prompt.md': PROMPT1_TEXT });
    });
    test('sync adding a prompt', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await updatePrompt('prompt1.prompt.md', PROMPT1_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('prompt3.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT3_TEXT);
        const actual2 = await readPrompt('prompt1.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, PROMPT1_TEXT);
        const { content } = await testClient.read(testObject.resource);
        assert_1.default.ok(content !== null);
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, { 'prompt3.prompt.md': PROMPT3_TEXT, 'prompt1.prompt.md': PROMPT1_TEXT });
    });
    test('sync adding a prompt - accept', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await updatePrompt('prompt1.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('prompt3.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT3_TEXT);
        const actual2 = await readPrompt('prompt1.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, PROMPT1_TEXT);
    });
    test('sync updating a prompt', async () => {
        await updatePrompt('default.prompt.md', PROMPT3_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await updatePrompt('default.prompt.md', PROMPT4_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('default.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT4_TEXT);
        const { content } = await testClient.read(testObject.resource);
        assert_1.default.ok(content !== null);
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, { 'default.prompt.md': PROMPT4_TEXT });
    });
    test('sync updating a prompt - accept', async () => {
        await updatePrompt('my.prompt.md', PROMPT3_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await updatePrompt('my.prompt.md', PROMPT4_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('my.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT4_TEXT);
    });
    test('sync updating a prompt - conflict', async () => {
        await updatePrompt('some.prompt.md', PROMPT3_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await updatePrompt('some.prompt.md', PROMPT4_TEXT, client2);
        await client2.sync();
        await updatePrompt('some.prompt.md', PROMPT5_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        const local = (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'some.prompt.md');
        assertPreviews(testObject.conflicts.conflicts, [local]);
    });
    test('sync updating a prompt - resolve conflict', async () => {
        await updatePrompt('advanced.prompt.md', PROMPT3_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await updatePrompt('advanced.prompt.md', PROMPT4_TEXT, client2);
        await client2.sync();
        await updatePrompt('advanced.prompt.md', PROMPT5_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await testObject.accept(testObject.conflicts.conflicts[0].previewResource, PROMPT4_TEXT);
        await testObject.apply(false);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('advanced.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT4_TEXT);
        const { content } = await testClient.read(testObject.resource);
        assert_1.default.ok(content !== null);
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, { 'advanced.prompt.md': PROMPT4_TEXT });
    });
    test('sync removing a prompt', async () => {
        await updatePrompt('another.prompt.md', PROMPT3_TEXT, testClient);
        await updatePrompt('chat.prompt.md', PROMPT1_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await removePrompt('another.prompt.md', testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('chat.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT1_TEXT);
        const actual2 = await readPrompt('another.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, null);
        const { content } = await testClient.read(testObject.resource);
        (0, types_js_1.assertDefined)(content, 'Test object content must be defined.');
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, { 'chat.prompt.md': PROMPT1_TEXT });
    });
    test('sync removing a prompt - accept', async () => {
        await updatePrompt('my-query.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('summarize.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await removePrompt('my-query.prompt.md', client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('summarize.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT1_TEXT);
        const actual2 = await readPrompt('my-query.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, null);
    });
    test('sync removing a prompt locally and updating it remotely', async () => {
        await updatePrompt('some.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('important.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await updatePrompt('some.prompt.md', PROMPT4_TEXT, client2);
        await client2.sync();
        await removePrompt('some.prompt.md', testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('important.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT1_TEXT);
        const actual2 = await readPrompt('some.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, PROMPT4_TEXT);
    });
    test('sync removing a prompt - conflict', async () => {
        await updatePrompt('common.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('rare.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await removePrompt('common.prompt.md', client2);
        await client2.sync();
        await updatePrompt('common.prompt.md', PROMPT4_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        const local = (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'common.prompt.md');
        assertPreviews(testObject.conflicts.conflicts, [local]);
    });
    test('sync removing a prompt - resolve conflict', async () => {
        await updatePrompt('uncommon.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('hot.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await removePrompt('uncommon.prompt.md', client2);
        await client2.sync();
        await updatePrompt('uncommon.prompt.md', PROMPT4_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await testObject.accept(testObject.conflicts.conflicts[0].previewResource, PROMPT5_TEXT);
        await testObject.apply(false);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('hot.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT1_TEXT);
        const actual2 = await readPrompt('uncommon.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, PROMPT5_TEXT);
        const { content } = await testClient.read(testObject.resource);
        (0, types_js_1.assertDefined)(content, 'Test object content must be defined.');
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, { 'hot.prompt.md': PROMPT1_TEXT, 'uncommon.prompt.md': PROMPT5_TEXT });
    });
    test('sync removing a prompt - resolve conflict by removing', async () => {
        await updatePrompt('prompt3.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('refactor.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await removePrompt('prompt3.prompt.md', client2);
        await client2.sync();
        await updatePrompt('prompt3.prompt.md', PROMPT4_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        await testObject.accept(testObject.conflicts.conflicts[0].previewResource, null);
        await testObject.apply(false);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('refactor.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT1_TEXT);
        const actual2 = await readPrompt('prompt3.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, null);
        const { content } = await testClient.read(testObject.resource);
        (0, types_js_1.assertDefined)(content, 'Test object content must be defined.');
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, { 'refactor.prompt.md': PROMPT1_TEXT });
    });
    test('sync prompts', async () => {
        await updatePrompt('first.prompt.md', PROMPT6_TEXT, client2);
        await updatePrompt('roaming.prompt.md', PROMPT3_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('roaming.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT3_TEXT);
        const actual2 = await readPrompt('first.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, PROMPT6_TEXT);
        const { content } = await testClient.read(testObject.resource);
        (0, types_js_1.assertDefined)(content, 'Test object content must be defined.');
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, { 'roaming.prompt.md': PROMPT3_TEXT, 'first.prompt.md': PROMPT6_TEXT });
    });
    test('sync should ignore non prompts', async () => {
        await updatePrompt('my.prompt.md', PROMPT6_TEXT, client2);
        await updatePrompt('html.html', PROMPT3_TEXT, client2);
        await updatePrompt('shared.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
        const actual1 = await readPrompt('shared.prompt.md', testClient);
        assert_1.default.strictEqual(actual1, PROMPT1_TEXT);
        const actual2 = await readPrompt('my.prompt.md', testClient);
        assert_1.default.strictEqual(actual2, PROMPT6_TEXT);
        const actual3 = await readPrompt('html.html', testClient);
        assert_1.default.strictEqual(actual3, null);
        const { content } = await testClient.read(testObject.resource);
        assert_1.default.ok(content !== null);
        const actual = parsePrompts(content);
        assert_1.default.deepStrictEqual(actual, { 'shared.prompt.md': PROMPT1_TEXT, 'my.prompt.md': PROMPT6_TEXT });
    });
    test('previews are reset after all conflicts resolved', async () => {
        await updatePrompt('html.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('css.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await updatePrompt('html.prompt.md', PROMPT4_TEXT, testClient);
        await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts));
        const conflicts = testObject.conflicts.conflicts;
        await testObject.accept(conflicts[0].previewResource, PROMPT4_TEXT);
        await testObject.apply(false);
        const fileService = testClient.instantiationService.get(files_js_1.IFileService);
        assert_1.default.ok(!await fileService.exists((0, resources_js_1.dirname)(conflicts[0].previewResource)));
    });
    test('merge when there are multiple prompts and all prompts are merged', async () => {
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        await updatePrompt('sublime.prompt.md', PROMPT4_TEXT, testClient);
        await updatePrompt('tests.prompt.md', PROMPT2_TEXT, testClient);
        const preview = await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts), true);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Syncing);
        assertPreviews(preview.resourcePreviews, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'sublime.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'tests.prompt.md'),
        ]);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
    });
    test('merge when there are multiple prompts and all prompts are merged and applied', async () => {
        await updatePrompt('short.prompt.md', PROMPT4_TEXT, testClient);
        await updatePrompt('long.prompt.md', PROMPT2_TEXT, testClient);
        let preview = await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts), true);
        preview = await testObject.apply(false);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.strictEqual(preview, null);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
    });
    test('merge when there are multiple prompts and one prompt has no changes and one prompt is merged', async () => {
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        await updatePrompt('coding.prompt.md', PROMPT3_TEXT, client2);
        await client2.sync();
        await updatePrompt('coding.prompt.md', PROMPT3_TEXT, testClient);
        await updatePrompt('exploring.prompt.md', PROMPT2_TEXT, testClient);
        const preview = await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts), true);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Syncing);
        assertPreviews(preview.resourcePreviews, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'exploring.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'coding.prompt.md'),
        ]);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
    });
    test('merge when there are multiple prompts and one prompt has no changes and prompts is merged and applied', async () => {
        await updatePrompt('quick.prompt.md', PROMPT3_TEXT, client2);
        await client2.sync();
        await updatePrompt('quick.prompt.md', PROMPT3_TEXT, testClient);
        await updatePrompt('databases.prompt.md', PROMPT2_TEXT, testClient);
        let preview = await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts), true);
        preview = await testObject.apply(false);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.strictEqual(preview, null);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
    });
    test('merge when there are multiple prompts with conflicts and all prompts are merged', async () => {
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        await updatePrompt('reverse.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('recycle.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await updatePrompt('reverse.prompt.md', PROMPT4_TEXT, testClient);
        await updatePrompt('recycle.prompt.md', PROMPT2_TEXT, testClient);
        const preview = await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts), true);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
        assertPreviews(preview.resourcePreviews, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'reverse.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'recycle.prompt.md'),
        ]);
        assertPreviews(testObject.conflicts.conflicts, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'reverse.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'recycle.prompt.md'),
        ]);
    });
    test('accept when there are multiple prompts with conflicts and only one prompt is accepted', async () => {
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        await updatePrompt('current.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('future.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await updatePrompt('current.prompt.md', PROMPT4_TEXT, testClient);
        await updatePrompt('future.prompt.md', PROMPT2_TEXT, testClient);
        let preview = await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts), true);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
        assertPreviews(preview.resourcePreviews, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'current.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'future.prompt.md'),
        ]);
        assertPreviews(testObject.conflicts.conflicts, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'current.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'future.prompt.md'),
        ]);
        preview = await testObject.accept(preview.resourcePreviews[0].previewResource, PROMPT4_TEXT);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
        assertPreviews(preview.resourcePreviews, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'current.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'future.prompt.md'),
        ]);
        assertPreviews(testObject.conflicts.conflicts, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'future.prompt.md'),
        ]);
    });
    test('accept when there are multiple prompts with conflicts and all prompts are accepted', async () => {
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        await updatePrompt('dynamic.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('static.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await updatePrompt('dynamic.prompt.md', PROMPT4_TEXT, testClient);
        await updatePrompt('static.prompt.md', PROMPT2_TEXT, testClient);
        let preview = await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts), true);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
        assertPreviews(preview.resourcePreviews, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'dynamic.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'static.prompt.md'),
        ]);
        assertPreviews(testObject.conflicts.conflicts, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'dynamic.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'static.prompt.md'),
        ]);
        preview = await testObject.accept(preview.resourcePreviews[0].previewResource, PROMPT4_TEXT);
        preview = await testObject.accept(preview.resourcePreviews[1].previewResource, PROMPT2_TEXT);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Syncing);
        assertPreviews(preview.resourcePreviews, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'dynamic.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'static.prompt.md'),
        ]);
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
    });
    test('accept when there are multiple prompts with conflicts and all prompts are accepted and applied', async () => {
        const environmentService = testClient.instantiationService.get(environment_js_1.IEnvironmentService);
        await updatePrompt('edicational.prompt.md', PROMPT3_TEXT, client2);
        await updatePrompt('unknown.prompt.md', PROMPT1_TEXT, client2);
        await client2.sync();
        await updatePrompt('edicational.prompt.md', PROMPT4_TEXT, testClient);
        await updatePrompt('unknown.prompt.md', PROMPT2_TEXT, testClient);
        let preview = await testObject.sync(await testClient.getLatestRef(userDataSync_js_1.SyncResource.Prompts), true);
        (0, types_js_1.assertDefined)(preview, 'Preview must be defined.');
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.HasConflicts);
        assertPreviews(preview.resourcePreviews, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'edicational.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'unknown.prompt.md'),
        ]);
        assertPreviews(testObject.conflicts.conflicts, [
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'edicational.prompt.md'),
            (0, resources_js_1.joinPath)(environmentService.userDataSyncHome, testObject.resource, userDataSync_js_1.PREVIEW_DIR_NAME, 'unknown.prompt.md'),
        ]);
        preview = await testObject.accept(preview.resourcePreviews[0].previewResource, PROMPT4_TEXT);
        (0, types_js_1.assertDefined)(preview, 'Preview must be defined after accept.');
        preview = await testObject.accept(preview.resourcePreviews[1].previewResource, PROMPT2_TEXT);
        preview = await testObject.apply(false);
        assert_1.default.strictEqual(testObject.status, userDataSync_js_1.SyncStatus.Idle);
        assert_1.default.strictEqual(preview, null, 'Preview after the last apply must be `null`.');
        assert_1.default.deepStrictEqual(testObject.conflicts.conflicts, []);
    });
    test('sync profile prompts', async () => {
        const client2 = disposableStore.add(new userDataSyncClient_js_1.UserDataSyncClient(server));
        await client2.setUp(true);
        const profile = await client2.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).createNamedProfile('profile1');
        await updatePrompt('my.prompt.md', PROMPT3_TEXT, client2, profile);
        await client2.sync();
        await testClient.sync();
        const syncedProfile = testClient.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).profiles.find(p => p.id === profile.id);
        const content = await readPrompt('my.prompt.md', testClient, syncedProfile);
        assert_1.default.strictEqual(content, PROMPT3_TEXT);
    });
    function parsePrompts(content) {
        const syncData = JSON.parse(content);
        return JSON.parse(syncData.content);
    }
    async function updatePrompt(name, content, client, profile) {
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const userDataProfilesService = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService);
        const promptsResource = (0, resources_js_1.joinPath)((profile ?? userDataProfilesService.defaultProfile).promptsHome, name);
        await fileService.writeFile(promptsResource, buffer_js_1.VSBuffer.fromString(content));
    }
    async function removePrompt(name, client) {
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const userDataProfilesService = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService);
        const promptsResource = (0, resources_js_1.joinPath)(userDataProfilesService.defaultProfile.promptsHome, name);
        await fileService.del(promptsResource);
    }
    async function readPrompt(name, client, profile) {
        const fileService = client.instantiationService.get(files_js_1.IFileService);
        const userDataProfilesService = client.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService);
        const promptsResource = (0, resources_js_1.joinPath)((profile ?? userDataProfilesService.defaultProfile).promptsHome, name);
        if (await fileService.exists(promptsResource)) {
            const content = await fileService.readFile(promptsResource);
            return content.value.toString();
        }
        return null;
    }
    function assertPreviews(actual, expected) {
        assert_1.default.deepStrictEqual(actual.map(({ previewResource }) => previewResource.toString()), expected.map(uri => uri.toString()));
    }
});
