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
const platform_js_1 = require("../../../../../base/common/platform.js");
const path_js_1 = require("../../../../../base/common/path.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const hash_js_1 = require("../../../../../base/common/hash.js");
const workingCopyBackupTracker_js_1 = require("../../electron-browser/workingCopyBackupTracker.js");
const editorService_js_1 = require("../../../editor/common/editorService.js");
const editorGroupsService_js_1 = require("../../../editor/common/editorGroupsService.js");
const editorService_js_2 = require("../../../editor/browser/editorService.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const filesConfigurationService_js_1 = require("../../../filesConfiguration/common/filesConfigurationService.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const lifecycle_js_2 = require("../../../lifecycle/common/lifecycle.js");
const dialogs_js_1 = require("../../../../../platform/dialogs/common/dialogs.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const testWorkspace_js_1 = require("../../../../../platform/workspace/test/common/testWorkspace.js");
const workbenchTestServices_js_2 = require("../../../../test/common/workbenchTestServices.js");
const workingCopy_js_1 = require("../../common/workingCopy.js");
const event_js_1 = require("../../../../../base/common/event.js");
const uuid_js_1 = require("../../../../../base/common/uuid.js");
const network_js_1 = require("../../../../../base/common/network.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const workbenchTestServices_js_3 = require("../../../../test/electron-browser/workbenchTestServices.js");
const uriIdentityService_js_1 = require("../../../../../platform/uriIdentity/common/uriIdentityService.js");
suite('WorkingCopyBackupTracker (native)', function () {
    class TestWorkingCopyBackupTracker extends workingCopyBackupTracker_js_1.NativeWorkingCopyBackupTracker {
        constructor(workingCopyBackupService, filesConfigurationService, workingCopyService, lifecycleService, fileDialogService, dialogService, contextService, nativeHostService, logService, editorService, environmentService, progressService, workingCopyEditorService, editorGroupService) {
            super(workingCopyBackupService, filesConfigurationService, workingCopyService, lifecycleService, fileDialogService, dialogService, contextService, nativeHostService, logService, environmentService, progressService, workingCopyEditorService, editorService, editorGroupService);
            this._onDidResume = this._register(new event_js_1.Emitter());
            this.onDidResume = this._onDidResume.event;
            this._onDidSuspend = this._register(new event_js_1.Emitter());
            this.onDidSuspend = this._onDidSuspend.event;
        }
        getBackupScheduleDelay() {
            return 10; // Reduce timeout for tests
        }
        waitForReady() {
            return this.whenReady;
        }
        get pendingBackupOperationCount() { return this.pendingBackupOperations.size; }
        dispose() {
            super.dispose();
            for (const [_, pending] of this.pendingBackupOperations) {
                pending.cancel();
                pending.disposable.dispose();
            }
        }
        suspendBackupOperations() {
            const { resume } = super.suspendBackupOperations();
            this._onDidSuspend.fire();
            return {
                resume: () => {
                    resume();
                    this._onDidResume.fire();
                }
            };
        }
    }
    let testDir;
    let backupHome;
    let workspaceBackupPath;
    let accessor;
    const disposables = new lifecycle_js_1.DisposableStore();
    setup(async () => {
        testDir = uri_js_1.URI.file((0, path_js_1.join)((0, uuid_js_1.generateUuid)(), 'vsctests', 'workingcopybackuptracker')).with({ scheme: network_js_1.Schemas.inMemory });
        backupHome = (0, resources_js_1.joinPath)(testDir, 'Backups');
        const workspacesJsonPath = (0, resources_js_1.joinPath)(backupHome, 'workspaces.json');
        const workspaceResource = uri_js_1.URI.file(platform_js_1.isWindows ? 'c:\\workspace' : '/workspace').with({ scheme: network_js_1.Schemas.inMemory });
        workspaceBackupPath = (0, resources_js_1.joinPath)(backupHome, (0, hash_js_1.hash)(workspaceResource.toString()).toString(16));
        const instantiationService = (0, workbenchTestServices_js_3.workbenchInstantiationService)(undefined, disposables);
        accessor = instantiationService.createInstance(workbenchTestServices_js_3.TestServiceAccessor);
        disposables.add(accessor.textFileService.files);
        disposables.add((0, workbenchTestServices_js_1.registerTestFileEditor)());
        await accessor.fileService.createFolder(backupHome);
        await accessor.fileService.createFolder(workspaceBackupPath);
        return accessor.fileService.writeFile(workspacesJsonPath, buffer_js_1.VSBuffer.fromString(''));
    });
    teardown(() => {
        disposables.clear();
    });
    async function createTracker(autoSaveEnabled = false) {
        const instantiationService = (0, workbenchTestServices_js_3.workbenchInstantiationService)(undefined, disposables);
        const configurationService = new testConfigurationService_js_1.TestConfigurationService();
        if (autoSaveEnabled) {
            configurationService.setUserConfiguration('files', { autoSave: 'afterDelay', autoSaveDelay: 1 });
        }
        else {
            configurationService.setUserConfiguration('files', { autoSave: 'off', autoSaveDelay: 1 });
        }
        instantiationService.stub(configuration_js_1.IConfigurationService, configurationService);
        instantiationService.stub(filesConfigurationService_js_1.IFilesConfigurationService, disposables.add(new workbenchTestServices_js_1.TestFilesConfigurationService(instantiationService.createInstance(mockKeybindingService_js_1.MockContextKeyService), configurationService, new workbenchTestServices_js_2.TestContextService(testWorkspace_js_1.TestWorkspace), workbenchTestServices_js_1.TestEnvironmentService, disposables.add(new uriIdentityService_js_1.UriIdentityService(disposables.add(new workbenchTestServices_js_1.TestFileService()))), disposables.add(new workbenchTestServices_js_1.TestFileService()), new workbenchTestServices_js_2.TestMarkerService(), new workbenchTestServices_js_1.TestTextResourceConfigurationService(configurationService))));
        const part = await (0, workbenchTestServices_js_1.createEditorPart)(instantiationService, disposables);
        instantiationService.stub(editorGroupsService_js_1.IEditorGroupsService, part);
        const editorService = disposables.add(instantiationService.createInstance(editorService_js_2.EditorService, undefined));
        instantiationService.stub(editorService_js_1.IEditorService, editorService);
        accessor = instantiationService.createInstance(workbenchTestServices_js_3.TestServiceAccessor);
        const tracker = instantiationService.createInstance(TestWorkingCopyBackupTracker);
        const cleanup = async () => {
            await accessor.workingCopyBackupService.waitForAllBackups(); // File changes could also schedule some backup operations so we need to wait for them before finishing the test
            await (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
            part.dispose();
            tracker.dispose();
        };
        return { accessor, part, tracker, instantiationService, cleanup };
    }
    test('Track backups (file, auto save off)', function () {
        return trackBackupsTest(utils_js_1.toResource.call(this, '/path/index.txt'), false);
    });
    test('Track backups (file, auto save on)', function () {
        return trackBackupsTest(utils_js_1.toResource.call(this, '/path/index.txt'), true);
    });
    async function trackBackupsTest(resource, autoSave) {
        const { accessor, cleanup } = await createTracker(autoSave);
        await accessor.editorService.openEditor({ resource, options: { pinned: true } });
        const fileModel = accessor.textFileService.files.get(resource);
        assert_1.default.ok(fileModel);
        fileModel.textEditorModel?.setValue('Super Good');
        await accessor.workingCopyBackupService.joinBackupResource();
        assert_1.default.strictEqual(accessor.workingCopyBackupService.hasBackupSync(fileModel), true);
        fileModel.dispose();
        await accessor.workingCopyBackupService.joinDiscardBackup();
        assert_1.default.strictEqual(accessor.workingCopyBackupService.hasBackupSync(fileModel), false);
        await cleanup();
    }
    test('onWillShutdown - no veto if no dirty files', async function () {
        const { accessor, cleanup } = await createTracker();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await accessor.editorService.openEditor({ resource, options: { pinned: true } });
        const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
        accessor.lifecycleService.fireBeforeShutdown(event);
        const veto = await event.value;
        assert_1.default.ok(!veto);
        await cleanup();
    });
    test('onWillShutdown - veto if user cancels (hot.exit: off)', async function () {
        const { accessor, cleanup } = await createTracker();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await accessor.editorService.openEditor({ resource, options: { pinned: true } });
        const model = accessor.textFileService.files.get(resource);
        accessor.fileDialogService.setConfirmResult(dialogs_js_1.ConfirmResult.CANCEL);
        accessor.filesConfigurationService.testOnFilesConfigurationChange({ files: { hotExit: 'off' } });
        await model?.resolve();
        model?.textEditorModel?.setValue('foo');
        assert_1.default.strictEqual(accessor.workingCopyService.dirtyCount, 1);
        const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
        accessor.lifecycleService.fireBeforeShutdown(event);
        const veto = await event.value;
        assert_1.default.ok(veto);
        await cleanup();
    });
    test('onWillShutdown - no veto if auto save is on', async function () {
        const { accessor, cleanup } = await createTracker(true /* auto save enabled */);
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await accessor.editorService.openEditor({ resource, options: { pinned: true } });
        const model = accessor.textFileService.files.get(resource);
        await model?.resolve();
        model?.textEditorModel?.setValue('foo');
        assert_1.default.strictEqual(accessor.workingCopyService.dirtyCount, 1);
        const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
        accessor.lifecycleService.fireBeforeShutdown(event);
        const veto = await event.value;
        assert_1.default.ok(!veto);
        assert_1.default.strictEqual(accessor.workingCopyService.dirtyCount, 0);
        await cleanup();
    });
    test('onWillShutdown - no veto and backups cleaned up if user does not want to save (hot.exit: off)', async function () {
        const { accessor, cleanup } = await createTracker();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await accessor.editorService.openEditor({ resource, options: { pinned: true } });
        const model = accessor.textFileService.files.get(resource);
        accessor.fileDialogService.setConfirmResult(dialogs_js_1.ConfirmResult.DONT_SAVE);
        accessor.filesConfigurationService.testOnFilesConfigurationChange({ files: { hotExit: 'off' } });
        await model?.resolve();
        model?.textEditorModel?.setValue('foo');
        assert_1.default.strictEqual(accessor.workingCopyService.dirtyCount, 1);
        const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
        accessor.lifecycleService.fireBeforeShutdown(event);
        const veto = await event.value;
        assert_1.default.ok(!veto);
        assert_1.default.ok(accessor.workingCopyBackupService.discardedBackups.length > 0);
        await cleanup();
    });
    test('onWillShutdown - no backups discarded when shutdown without dirty but tracker not ready', async function () {
        const { accessor, cleanup } = await createTracker();
        const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
        accessor.lifecycleService.fireBeforeShutdown(event);
        const veto = await event.value;
        assert_1.default.ok(!veto);
        assert_1.default.ok(!accessor.workingCopyBackupService.discardedAllBackups);
        await cleanup();
    });
    test('onWillShutdown - backups discarded when shutdown without dirty', async function () {
        const { accessor, tracker, cleanup } = await createTracker();
        await tracker.waitForReady();
        const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
        accessor.lifecycleService.fireBeforeShutdown(event);
        const veto = await event.value;
        assert_1.default.ok(!veto);
        assert_1.default.ok(accessor.workingCopyBackupService.discardedAllBackups);
        await cleanup();
    });
    test('onWillShutdown - save (hot.exit: off)', async function () {
        const { accessor, cleanup } = await createTracker();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await accessor.editorService.openEditor({ resource, options: { pinned: true } });
        const model = accessor.textFileService.files.get(resource);
        accessor.fileDialogService.setConfirmResult(dialogs_js_1.ConfirmResult.SAVE);
        accessor.filesConfigurationService.testOnFilesConfigurationChange({ files: { hotExit: 'off' } });
        await model?.resolve();
        model?.textEditorModel?.setValue('foo');
        assert_1.default.strictEqual(accessor.workingCopyService.dirtyCount, 1);
        const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
        accessor.lifecycleService.fireBeforeShutdown(event);
        const veto = await event.value;
        assert_1.default.ok(!veto);
        assert_1.default.ok(!model?.isDirty());
        await cleanup();
    });
    test('onWillShutdown - veto if backup fails', async function () {
        const { accessor, cleanup } = await createTracker();
        class TestBackupWorkingCopy extends workbenchTestServices_js_2.TestWorkingCopy {
            constructor(resource) {
                super(resource);
                this._register(accessor.workingCopyService.registerWorkingCopy(this));
            }
            async backup(token) {
                throw new Error('unable to backup');
            }
        }
        const resource = utils_js_1.toResource.call(this, '/path/custom.txt');
        const customWorkingCopy = disposables.add(new TestBackupWorkingCopy(resource));
        customWorkingCopy.setDirty(true);
        const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
        event.reason = lifecycle_js_2.ShutdownReason.QUIT;
        accessor.lifecycleService.fireBeforeShutdown(event);
        const veto = await event.value;
        assert_1.default.ok(veto);
        const finalVeto = await event.finalValue?.();
        assert_1.default.ok(finalVeto); // assert the tracker uses the internal finalVeto API
        await cleanup();
    });
    test('onWillShutdown - scratchpads - veto if backup fails', async function () {
        const { accessor, cleanup } = await createTracker();
        class TestBackupWorkingCopy extends workbenchTestServices_js_2.TestWorkingCopy {
            constructor(resource) {
                super(resource);
                this.capabilities = workingCopy_js_1.WorkingCopyCapabilities.Untitled | workingCopy_js_1.WorkingCopyCapabilities.Scratchpad;
                this._register(accessor.workingCopyService.registerWorkingCopy(this));
            }
            async backup(token) {
                throw new Error('unable to backup');
            }
            isDirty() {
                return false;
            }
            isModified() {
                return true;
            }
        }
        const resource = utils_js_1.toResource.call(this, '/path/custom.txt');
        disposables.add(new TestBackupWorkingCopy(resource));
        const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
        event.reason = lifecycle_js_2.ShutdownReason.QUIT;
        accessor.lifecycleService.fireBeforeShutdown(event);
        const veto = await event.value;
        assert_1.default.ok(veto);
        const finalVeto = await event.finalValue?.();
        assert_1.default.ok(finalVeto); // assert the tracker uses the internal finalVeto API
        await cleanup();
    });
    test('onWillShutdown - pending backup operations canceled and tracker suspended/resumsed', async function () {
        const { accessor, tracker, cleanup } = await createTracker();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await accessor.editorService.openEditor({ resource, options: { pinned: true } });
        const model = accessor.textFileService.files.get(resource);
        await model?.resolve();
        model?.textEditorModel?.setValue('foo');
        assert_1.default.strictEqual(accessor.workingCopyService.dirtyCount, 1);
        assert_1.default.strictEqual(tracker.pendingBackupOperationCount, 1);
        const onSuspend = event_js_1.Event.toPromise(tracker.onDidSuspend);
        const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
        event.reason = lifecycle_js_2.ShutdownReason.QUIT;
        accessor.lifecycleService.fireBeforeShutdown(event);
        await onSuspend;
        assert_1.default.strictEqual(tracker.pendingBackupOperationCount, 0);
        // Ops are suspended during shutdown!
        model?.textEditorModel?.setValue('bar');
        assert_1.default.strictEqual(accessor.workingCopyService.dirtyCount, 1);
        assert_1.default.strictEqual(tracker.pendingBackupOperationCount, 0);
        const onResume = event_js_1.Event.toPromise(tracker.onDidResume);
        await event.value;
        // Ops are resumed after shutdown!
        model?.textEditorModel?.setValue('foo');
        await onResume;
        assert_1.default.strictEqual(tracker.pendingBackupOperationCount, 1);
        await cleanup();
    });
    suite('Hot Exit', () => {
        suite('"onExit" setting', () => {
            test('should hot exit on non-Mac (reason: CLOSE, windows: single, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.CLOSE, false, true, !!platform_js_1.isMacintosh);
            });
            test('should hot exit on non-Mac (reason: CLOSE, windows: single, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.CLOSE, false, false, !!platform_js_1.isMacintosh);
            });
            test('should NOT hot exit (reason: CLOSE, windows: multiple, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.CLOSE, true, true, true);
            });
            test('should NOT hot exit (reason: CLOSE, windows: multiple, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.CLOSE, true, false, true);
            });
            test('should hot exit (reason: QUIT, windows: single, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.QUIT, false, true, false);
            });
            test('should hot exit (reason: QUIT, windows: single, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.QUIT, false, false, false);
            });
            test('should hot exit (reason: QUIT, windows: multiple, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.QUIT, true, true, false);
            });
            test('should hot exit (reason: QUIT, windows: multiple, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.QUIT, true, false, false);
            });
            test('should hot exit (reason: RELOAD, windows: single, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.RELOAD, false, true, false);
            });
            test('should hot exit (reason: RELOAD, windows: single, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.RELOAD, false, false, false);
            });
            test('should hot exit (reason: RELOAD, windows: multiple, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.RELOAD, true, true, false);
            });
            test('should hot exit (reason: RELOAD, windows: multiple, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.RELOAD, true, false, false);
            });
            test('should NOT hot exit (reason: LOAD, windows: single, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.LOAD, false, true, true);
            });
            test('should NOT hot exit (reason: LOAD, windows: single, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.LOAD, false, false, true);
            });
            test('should NOT hot exit (reason: LOAD, windows: multiple, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.LOAD, true, true, true);
            });
            test('should NOT hot exit (reason: LOAD, windows: multiple, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.LOAD, true, false, true);
            });
        });
        suite('"onExitAndWindowClose" setting', () => {
            test('should hot exit (reason: CLOSE, windows: single, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.CLOSE, false, true, false);
            });
            test('should hot exit (reason: CLOSE, windows: single, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.CLOSE, false, false, !!platform_js_1.isMacintosh);
            });
            test('should hot exit (reason: CLOSE, windows: multiple, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.CLOSE, true, true, false);
            });
            test('should NOT hot exit (reason: CLOSE, windows: multiple, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.CLOSE, true, false, true);
            });
            test('should hot exit (reason: QUIT, windows: single, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.QUIT, false, true, false);
            });
            test('should hot exit (reason: QUIT, windows: single, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.QUIT, false, false, false);
            });
            test('should hot exit (reason: QUIT, windows: multiple, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.QUIT, true, true, false);
            });
            test('should hot exit (reason: QUIT, windows: multiple, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.QUIT, true, false, false);
            });
            test('should hot exit (reason: RELOAD, windows: single, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.RELOAD, false, true, false);
            });
            test('should hot exit (reason: RELOAD, windows: single, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.RELOAD, false, false, false);
            });
            test('should hot exit (reason: RELOAD, windows: multiple, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.RELOAD, true, true, false);
            });
            test('should hot exit (reason: RELOAD, windows: multiple, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.RELOAD, true, false, false);
            });
            test('should hot exit (reason: LOAD, windows: single, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.LOAD, false, true, false);
            });
            test('should NOT hot exit (reason: LOAD, windows: single, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.LOAD, false, false, true);
            });
            test('should hot exit (reason: LOAD, windows: multiple, workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.LOAD, true, true, false);
            });
            test('should NOT hot exit (reason: LOAD, windows: multiple, empty workspace)', function () {
                return hotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.LOAD, true, false, true);
            });
        });
        suite('"onExit" setting - scratchpad', () => {
            test('should hot exit (reason: CLOSE, windows: single, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.CLOSE, false, true, false);
            });
            test('should hot exit (reason: CLOSE, windows: single, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.CLOSE, false, false, !!platform_js_1.isMacintosh);
            });
            test('should hot exit (reason: CLOSE, windows: multiple, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.CLOSE, true, true, false);
            });
            test('should NOT hot exit (reason: CLOSE, windows: multiple, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.CLOSE, true, false, true);
            });
            test('should hot exit (reason: QUIT, windows: single, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.QUIT, false, true, false);
            });
            test('should hot exit (reason: QUIT, windows: single, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.QUIT, false, false, false);
            });
            test('should hot exit (reason: QUIT, windows: multiple, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.QUIT, true, true, false);
            });
            test('should hot exit (reason: QUIT, windows: multiple, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.QUIT, true, false, false);
            });
            test('should hot exit (reason: RELOAD, windows: single, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.RELOAD, false, true, false);
            });
            test('should hot exit (reason: RELOAD, windows: single, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.RELOAD, false, false, false);
            });
            test('should hot exit (reason: RELOAD, windows: multiple, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.RELOAD, true, true, false);
            });
            test('should hot exit (reason: RELOAD, windows: multiple, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.RELOAD, true, false, false);
            });
            test('should hot exit (reason: LOAD, windows: single, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.LOAD, false, true, false);
            });
            test('should NOT hot exit (reason: LOAD, windows: single, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.LOAD, false, false, true);
            });
            test('should hot exit (reason: LOAD, windows: multiple, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.LOAD, true, true, false);
            });
            test('should NOT hot exit (reason: LOAD, windows: multiple, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT, lifecycle_js_2.ShutdownReason.LOAD, true, false, true);
            });
        });
        suite('"onExitAndWindowClose" setting - scratchpad', () => {
            test('should hot exit (reason: CLOSE, windows: single, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.CLOSE, false, true, false);
            });
            test('should hot exit (reason: CLOSE, windows: single, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.CLOSE, false, false, !!platform_js_1.isMacintosh);
            });
            test('should hot exit (reason: CLOSE, windows: multiple, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.CLOSE, true, true, false);
            });
            test('should NOT hot exit (reason: CLOSE, windows: multiple, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.CLOSE, true, false, true);
            });
            test('should hot exit (reason: QUIT, windows: single, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.QUIT, false, true, false);
            });
            test('should hot exit (reason: QUIT, windows: single, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.QUIT, false, false, false);
            });
            test('should hot exit (reason: QUIT, windows: multiple, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.QUIT, true, true, false);
            });
            test('should hot exit (reason: QUIT, windows: multiple, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.QUIT, true, false, false);
            });
            test('should hot exit (reason: RELOAD, windows: single, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.RELOAD, false, true, false);
            });
            test('should hot exit (reason: RELOAD, windows: single, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.RELOAD, false, false, false);
            });
            test('should hot exit (reason: RELOAD, windows: multiple, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.RELOAD, true, true, false);
            });
            test('should hot exit (reason: RELOAD, windows: multiple, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.RELOAD, true, false, false);
            });
            test('should hot exit (reason: LOAD, windows: single, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.LOAD, false, true, false);
            });
            test('should NOT hot exit (reason: LOAD, windows: single, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.LOAD, false, false, true);
            });
            test('should hot exit (reason: LOAD, windows: multiple, workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.LOAD, true, true, false);
            });
            test('should NOT hot exit (reason: LOAD, windows: multiple, empty workspace)', function () {
                return scratchpadHotExitTest.call(this, files_js_1.HotExitConfiguration.ON_EXIT_AND_WINDOW_CLOSE, lifecycle_js_2.ShutdownReason.LOAD, true, false, true);
            });
        });
        async function hotExitTest(setting, shutdownReason, multipleWindows, workspace, shouldVeto) {
            const { accessor, cleanup } = await createTracker();
            const resource = utils_js_1.toResource.call(this, '/path/index.txt');
            await accessor.editorService.openEditor({ resource, options: { pinned: true } });
            const model = accessor.textFileService.files.get(resource);
            // Set hot exit config
            accessor.filesConfigurationService.testOnFilesConfigurationChange({ files: { hotExit: setting } });
            // Set empty workspace if required
            if (!workspace) {
                accessor.contextService.setWorkspace(new testWorkspace_js_1.Workspace('empty:1508317022751'));
            }
            // Set multiple windows if required
            if (multipleWindows) {
                accessor.nativeHostService.windowCount = Promise.resolve(2);
            }
            // Set cancel to force a veto if hot exit does not trigger
            accessor.fileDialogService.setConfirmResult(dialogs_js_1.ConfirmResult.CANCEL);
            await model?.resolve();
            model?.textEditorModel?.setValue('foo');
            assert_1.default.strictEqual(accessor.workingCopyService.dirtyCount, 1);
            const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
            event.reason = shutdownReason;
            accessor.lifecycleService.fireBeforeShutdown(event);
            const veto = await event.value;
            assert_1.default.ok(typeof event.finalValue === 'function'); // assert the tracker uses the internal finalVeto API
            assert_1.default.strictEqual(accessor.workingCopyBackupService.discardedBackups.length, 0); // When hot exit is set, backups should never be cleaned since the confirm result is cancel
            assert_1.default.strictEqual(veto, shouldVeto);
            await cleanup();
        }
        async function scratchpadHotExitTest(setting, shutdownReason, multipleWindows, workspace, shouldVeto) {
            const { accessor, cleanup } = await createTracker();
            class TestBackupWorkingCopy extends workbenchTestServices_js_2.TestWorkingCopy {
                constructor(resource) {
                    super(resource);
                    this.capabilities = workingCopy_js_1.WorkingCopyCapabilities.Untitled | workingCopy_js_1.WorkingCopyCapabilities.Scratchpad;
                    this._register(accessor.workingCopyService.registerWorkingCopy(this));
                }
                isDirty() {
                    return false;
                }
                isModified() {
                    return true;
                }
            }
            // Set hot exit config
            accessor.filesConfigurationService.testOnFilesConfigurationChange({ files: { hotExit: setting } });
            // Set empty workspace if required
            if (!workspace) {
                accessor.contextService.setWorkspace(new testWorkspace_js_1.Workspace('empty:1508317022751'));
            }
            // Set multiple windows if required
            if (multipleWindows) {
                accessor.nativeHostService.windowCount = Promise.resolve(2);
            }
            // Set cancel to force a veto if hot exit does not trigger
            accessor.fileDialogService.setConfirmResult(dialogs_js_1.ConfirmResult.CANCEL);
            const resource = utils_js_1.toResource.call(this, '/path/custom.txt');
            disposables.add(new TestBackupWorkingCopy(resource));
            const event = new workbenchTestServices_js_1.TestBeforeShutdownEvent();
            event.reason = shutdownReason;
            accessor.lifecycleService.fireBeforeShutdown(event);
            const veto = await event.value;
            assert_1.default.ok(typeof event.finalValue === 'function'); // assert the tracker uses the internal finalVeto API
            assert_1.default.strictEqual(accessor.workingCopyBackupService.discardedBackups.length, 0); // When hot exit is set, backups should never be cleaned since the confirm result is cancel
            assert_1.default.strictEqual(veto, shouldVeto);
            await cleanup();
        }
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
