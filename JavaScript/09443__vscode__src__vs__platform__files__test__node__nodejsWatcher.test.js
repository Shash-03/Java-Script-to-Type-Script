"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("fs"));
const assert_1 = __importDefault(require("assert"));
const os_1 = require("os");
const path_js_1 = require("../../../../base/common/path.js");
const pfs_js_1 = require("../../../../base/node/pfs.js");
const testUtils_js_1 = require("../../../../base/test/node/testUtils.js");
const files_js_1 = require("../../common/files.js");
const nodejsWatcherLib_js_1 = require("../../node/watcher/nodejs/nodejsWatcherLib.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const extpath_js_1 = require("../../../../base/common/extpath.js");
const strings_js_1 = require("../../../../base/common/strings.js");
const async_js_1 = require("../../../../base/common/async.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const nodejsWatcher_js_1 = require("../../node/watcher/nodejs/nodejsWatcher.js");
const network_js_1 = require("../../../../base/common/network.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const unc_js_1 = require("../../../../base/node/unc.js");
const event_js_1 = require("../../../../base/common/event.js");
const parcelWatcher_test_js_1 = require("./parcelWatcher.test.js");
// this suite has shown flaky runs in Azure pipelines where
// tasks would just hang and timeout after a while (not in
// mocha but generally). as such they will run only on demand
// whenever we update the watcher library.
suite.skip('File Watcher (node.js)', function () {
    this.timeout(10000);
    class TestNodeJSWatcher extends nodejsWatcher_js_1.NodeJSWatcher {
        constructor() {
            super(...arguments);
            this.suspendedWatchRequestPollingInterval = 100;
            this._onDidWatch = this._register(new event_js_1.Emitter());
            this.onDidWatch = this._onDidWatch.event;
            this.onWatchFail = this._onDidWatchFail.event;
        }
        getUpdateWatchersDelay() {
            return 0;
        }
        async doWatch(requests) {
            await super.doWatch(requests);
            for (const watcher of this.watchers) {
                await watcher.instance.ready;
            }
            this._onDidWatch.fire();
        }
    }
    let testDir;
    let watcher;
    let loggingEnabled = false;
    function enableLogging(enable) {
        loggingEnabled = enable;
        watcher?.setVerboseLogging(enable);
    }
    enableLogging(loggingEnabled);
    setup(async () => {
        await createWatcher(undefined);
        // Rule out strange testing conditions by using the realpath
        // here. for example, on macOS the tmp dir is potentially a
        // symlink in some of the root folders, which is a rather
        // unrealisic case for the file watcher.
        testDir = uri_js_1.URI.file((0, testUtils_js_1.getRandomTestPath)(fs.realpathSync((0, os_1.tmpdir)()), 'vsctests', 'filewatcher')).fsPath;
        const sourceDir = network_js_1.FileAccess.asFileUri('vs/platform/files/test/node/fixtures/service').fsPath;
        await pfs_js_1.Promises.copy(sourceDir, testDir, { preserveSymlinks: false });
    });
    async function createWatcher(accessor) {
        await watcher?.stop();
        watcher?.dispose();
        watcher = new TestNodeJSWatcher(accessor);
        watcher?.setVerboseLogging(loggingEnabled);
        watcher.onDidLogMessage(e => {
            if (loggingEnabled) {
                console.log(`[non-recursive watcher test message] ${e.message}`);
            }
        });
        watcher.onDidError(e => {
            if (loggingEnabled) {
                console.log(`[non-recursive watcher test error] ${e}`);
            }
        });
    }
    teardown(async () => {
        await watcher.stop();
        watcher.dispose();
        // Possible that the file watcher is still holding
        // onto the folders on Windows specifically and the
        // unlink would fail. In that case, do not fail the
        // test suite.
        return pfs_js_1.Promises.rm(testDir).catch(error => console.error(error));
    });
    function toMsg(type) {
        switch (type) {
            case files_js_1.FileChangeType.ADDED: return 'added';
            case files_js_1.FileChangeType.DELETED: return 'deleted';
            default: return 'changed';
        }
    }
    async function awaitEvent(service, path, type, correlationId, expectedCount) {
        if (loggingEnabled) {
            console.log(`Awaiting change type '${toMsg(type)}' on file '${path}'`);
        }
        // Await the event
        await new Promise(resolve => {
            let counter = 0;
            const disposable = service.onDidChangeFile(events => {
                for (const event of events) {
                    if (resources_js_1.extUriBiasedIgnorePathCase.isEqual(event.resource, uri_js_1.URI.file(path)) && event.type === type && (correlationId === null || event.cId === correlationId)) {
                        counter++;
                        if (typeof expectedCount === 'number' && counter < expectedCount) {
                            continue; // not yet
                        }
                        disposable.dispose();
                        resolve();
                        break;
                    }
                }
            });
        });
    }
    test('basics (folder watch)', async function () {
        const request = { path: testDir, excludes: [], recursive: false };
        await watcher.watch([request]);
        assert_1.default.strictEqual(watcher.isSuspended(request), false);
        const instance = Array.from(watcher.watchers)[0].instance;
        assert_1.default.strictEqual(instance.isReusingRecursiveWatcher, false);
        assert_1.default.strictEqual(instance.failed, false);
        // New file
        const newFilePath = (0, path_js_1.join)(testDir, 'newFile.txt');
        let changeFuture = awaitEvent(watcher, newFilePath, files_js_1.FileChangeType.ADDED);
        await pfs_js_1.Promises.writeFile(newFilePath, 'Hello World');
        await changeFuture;
        // New folder
        const newFolderPath = (0, path_js_1.join)(testDir, 'New Folder');
        changeFuture = awaitEvent(watcher, newFolderPath, files_js_1.FileChangeType.ADDED);
        await fs.promises.mkdir(newFolderPath);
        await changeFuture;
        // Rename file
        let renamedFilePath = (0, path_js_1.join)(testDir, 'renamedFile.txt');
        changeFuture = Promise.all([
            awaitEvent(watcher, newFilePath, files_js_1.FileChangeType.DELETED),
            awaitEvent(watcher, renamedFilePath, files_js_1.FileChangeType.ADDED)
        ]);
        await pfs_js_1.Promises.rename(newFilePath, renamedFilePath);
        await changeFuture;
        // Rename folder
        let renamedFolderPath = (0, path_js_1.join)(testDir, 'Renamed Folder');
        changeFuture = Promise.all([
            awaitEvent(watcher, newFolderPath, files_js_1.FileChangeType.DELETED),
            awaitEvent(watcher, renamedFolderPath, files_js_1.FileChangeType.ADDED)
        ]);
        await pfs_js_1.Promises.rename(newFolderPath, renamedFolderPath);
        await changeFuture;
        // Rename file (same name, different case)
        const caseRenamedFilePath = (0, path_js_1.join)(testDir, 'RenamedFile.txt');
        changeFuture = Promise.all([
            awaitEvent(watcher, renamedFilePath, files_js_1.FileChangeType.DELETED),
            awaitEvent(watcher, caseRenamedFilePath, files_js_1.FileChangeType.ADDED)
        ]);
        await pfs_js_1.Promises.rename(renamedFilePath, caseRenamedFilePath);
        await changeFuture;
        renamedFilePath = caseRenamedFilePath;
        // Rename folder (same name, different case)
        const caseRenamedFolderPath = (0, path_js_1.join)(testDir, 'REnamed Folder');
        changeFuture = Promise.all([
            awaitEvent(watcher, renamedFolderPath, files_js_1.FileChangeType.DELETED),
            awaitEvent(watcher, caseRenamedFolderPath, files_js_1.FileChangeType.ADDED)
        ]);
        await pfs_js_1.Promises.rename(renamedFolderPath, caseRenamedFolderPath);
        await changeFuture;
        renamedFolderPath = caseRenamedFolderPath;
        // Move file
        const movedFilepath = (0, path_js_1.join)(testDir, 'movedFile.txt');
        changeFuture = Promise.all([
            awaitEvent(watcher, renamedFilePath, files_js_1.FileChangeType.DELETED),
            awaitEvent(watcher, movedFilepath, files_js_1.FileChangeType.ADDED)
        ]);
        await pfs_js_1.Promises.rename(renamedFilePath, movedFilepath);
        await changeFuture;
        // Move folder
        const movedFolderpath = (0, path_js_1.join)(testDir, 'Moved Folder');
        changeFuture = Promise.all([
            awaitEvent(watcher, renamedFolderPath, files_js_1.FileChangeType.DELETED),
            awaitEvent(watcher, movedFolderpath, files_js_1.FileChangeType.ADDED)
        ]);
        await pfs_js_1.Promises.rename(renamedFolderPath, movedFolderpath);
        await changeFuture;
        // Copy file
        const copiedFilepath = (0, path_js_1.join)(testDir, 'copiedFile.txt');
        changeFuture = awaitEvent(watcher, copiedFilepath, files_js_1.FileChangeType.ADDED);
        await fs.promises.copyFile(movedFilepath, copiedFilepath);
        await changeFuture;
        // Copy folder
        const copiedFolderpath = (0, path_js_1.join)(testDir, 'Copied Folder');
        changeFuture = awaitEvent(watcher, copiedFolderpath, files_js_1.FileChangeType.ADDED);
        await pfs_js_1.Promises.copy(movedFolderpath, copiedFolderpath, { preserveSymlinks: false });
        await changeFuture;
        // Change file
        changeFuture = awaitEvent(watcher, copiedFilepath, files_js_1.FileChangeType.UPDATED);
        await pfs_js_1.Promises.writeFile(copiedFilepath, 'Hello Change');
        await changeFuture;
        // Create new file
        const anotherNewFilePath = (0, path_js_1.join)(testDir, 'anotherNewFile.txt');
        changeFuture = awaitEvent(watcher, anotherNewFilePath, files_js_1.FileChangeType.ADDED);
        await pfs_js_1.Promises.writeFile(anotherNewFilePath, 'Hello Another World');
        await changeFuture;
        // Delete file
        changeFuture = awaitEvent(watcher, copiedFilepath, files_js_1.FileChangeType.DELETED);
        await fs.promises.unlink(copiedFilepath);
        await changeFuture;
        // Delete folder
        changeFuture = awaitEvent(watcher, copiedFolderpath, files_js_1.FileChangeType.DELETED);
        await fs.promises.rmdir(copiedFolderpath);
        await changeFuture;
        watcher.dispose();
    });
    test('basics (file watch)', async function () {
        const filePath = (0, path_js_1.join)(testDir, 'lorem.txt');
        const request = { path: filePath, excludes: [], recursive: false };
        await watcher.watch([request]);
        assert_1.default.strictEqual(watcher.isSuspended(request), false);
        const instance = Array.from(watcher.watchers)[0].instance;
        assert_1.default.strictEqual(instance.isReusingRecursiveWatcher, false);
        assert_1.default.strictEqual(instance.failed, false);
        // Change file
        let changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.UPDATED);
        await pfs_js_1.Promises.writeFile(filePath, 'Hello Change');
        await changeFuture;
        // Delete file
        changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.DELETED);
        await fs.promises.unlink(filePath);
        await changeFuture;
        // Recreate watcher
        await pfs_js_1.Promises.writeFile(filePath, 'Hello Change');
        await watcher.watch([]);
        await watcher.watch([{ path: filePath, excludes: [], recursive: false }]);
        // Move file
        changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.DELETED);
        await pfs_js_1.Promises.rename(filePath, `${filePath}-moved`);
        await changeFuture;
    });
    test('atomic writes (folder watch)', async function () {
        await watcher.watch([{ path: testDir, excludes: [], recursive: false }]);
        // Delete + Recreate file
        const newFilePath = (0, path_js_1.join)(testDir, 'lorem.txt');
        const changeFuture = awaitEvent(watcher, newFilePath, files_js_1.FileChangeType.UPDATED);
        await fs.promises.unlink(newFilePath);
        pfs_js_1.Promises.writeFile(newFilePath, 'Hello Atomic World');
        await changeFuture;
    });
    test('atomic writes (file watch)', async function () {
        const filePath = (0, path_js_1.join)(testDir, 'lorem.txt');
        await watcher.watch([{ path: filePath, excludes: [], recursive: false }]);
        // Delete + Recreate file
        const newFilePath = (0, path_js_1.join)(filePath);
        const changeFuture = awaitEvent(watcher, newFilePath, files_js_1.FileChangeType.UPDATED);
        await fs.promises.unlink(newFilePath);
        pfs_js_1.Promises.writeFile(newFilePath, 'Hello Atomic World');
        await changeFuture;
    });
    test('multiple events (folder watch)', async function () {
        await watcher.watch([{ path: testDir, excludes: [], recursive: false }]);
        // multiple add
        const newFilePath1 = (0, path_js_1.join)(testDir, 'newFile-1.txt');
        const newFilePath2 = (0, path_js_1.join)(testDir, 'newFile-2.txt');
        const newFilePath3 = (0, path_js_1.join)(testDir, 'newFile-3.txt');
        const addedFuture1 = awaitEvent(watcher, newFilePath1, files_js_1.FileChangeType.ADDED);
        const addedFuture2 = awaitEvent(watcher, newFilePath2, files_js_1.FileChangeType.ADDED);
        const addedFuture3 = awaitEvent(watcher, newFilePath3, files_js_1.FileChangeType.ADDED);
        await Promise.all([
            await pfs_js_1.Promises.writeFile(newFilePath1, 'Hello World 1'),
            await pfs_js_1.Promises.writeFile(newFilePath2, 'Hello World 2'),
            await pfs_js_1.Promises.writeFile(newFilePath3, 'Hello World 3'),
        ]);
        await Promise.all([addedFuture1, addedFuture2, addedFuture3]);
        // multiple change
        const changeFuture1 = awaitEvent(watcher, newFilePath1, files_js_1.FileChangeType.UPDATED);
        const changeFuture2 = awaitEvent(watcher, newFilePath2, files_js_1.FileChangeType.UPDATED);
        const changeFuture3 = awaitEvent(watcher, newFilePath3, files_js_1.FileChangeType.UPDATED);
        await Promise.all([
            await pfs_js_1.Promises.writeFile(newFilePath1, 'Hello Update 1'),
            await pfs_js_1.Promises.writeFile(newFilePath2, 'Hello Update 2'),
            await pfs_js_1.Promises.writeFile(newFilePath3, 'Hello Update 3'),
        ]);
        await Promise.all([changeFuture1, changeFuture2, changeFuture3]);
        // copy with multiple files
        const copyFuture1 = awaitEvent(watcher, (0, path_js_1.join)(testDir, 'newFile-1-copy.txt'), files_js_1.FileChangeType.ADDED);
        const copyFuture2 = awaitEvent(watcher, (0, path_js_1.join)(testDir, 'newFile-2-copy.txt'), files_js_1.FileChangeType.ADDED);
        const copyFuture3 = awaitEvent(watcher, (0, path_js_1.join)(testDir, 'newFile-3-copy.txt'), files_js_1.FileChangeType.ADDED);
        await Promise.all([
            pfs_js_1.Promises.copy((0, path_js_1.join)(testDir, 'newFile-1.txt'), (0, path_js_1.join)(testDir, 'newFile-1-copy.txt'), { preserveSymlinks: false }),
            pfs_js_1.Promises.copy((0, path_js_1.join)(testDir, 'newFile-2.txt'), (0, path_js_1.join)(testDir, 'newFile-2-copy.txt'), { preserveSymlinks: false }),
            pfs_js_1.Promises.copy((0, path_js_1.join)(testDir, 'newFile-3.txt'), (0, path_js_1.join)(testDir, 'newFile-3-copy.txt'), { preserveSymlinks: false })
        ]);
        await Promise.all([copyFuture1, copyFuture2, copyFuture3]);
        // multiple delete
        const deleteFuture1 = awaitEvent(watcher, newFilePath1, files_js_1.FileChangeType.DELETED);
        const deleteFuture2 = awaitEvent(watcher, newFilePath2, files_js_1.FileChangeType.DELETED);
        const deleteFuture3 = awaitEvent(watcher, newFilePath3, files_js_1.FileChangeType.DELETED);
        await Promise.all([
            await fs.promises.unlink(newFilePath1),
            await fs.promises.unlink(newFilePath2),
            await fs.promises.unlink(newFilePath3)
        ]);
        await Promise.all([deleteFuture1, deleteFuture2, deleteFuture3]);
    });
    test('multiple events (file watch)', async function () {
        const filePath = (0, path_js_1.join)(testDir, 'lorem.txt');
        await watcher.watch([{ path: filePath, excludes: [], recursive: false }]);
        // multiple change
        const changeFuture1 = awaitEvent(watcher, filePath, files_js_1.FileChangeType.UPDATED);
        await Promise.all([
            await pfs_js_1.Promises.writeFile(filePath, 'Hello Update 1'),
            await pfs_js_1.Promises.writeFile(filePath, 'Hello Update 2'),
            await pfs_js_1.Promises.writeFile(filePath, 'Hello Update 3'),
        ]);
        await Promise.all([changeFuture1]);
    });
    test('excludes can be updated (folder watch)', async function () {
        await watcher.watch([{ path: testDir, excludes: ['**'], recursive: false }]);
        await watcher.watch([{ path: testDir, excludes: [], recursive: false }]);
        return basicCrudTest((0, path_js_1.join)(testDir, 'files-excludes.txt'));
    });
    test('excludes are ignored (file watch)', async function () {
        const filePath = (0, path_js_1.join)(testDir, 'lorem.txt');
        await watcher.watch([{ path: filePath, excludes: ['**'], recursive: false }]);
        return basicCrudTest(filePath, true);
    });
    test('includes can be updated (folder watch)', async function () {
        await watcher.watch([{ path: testDir, excludes: [], includes: ['nothing'], recursive: false }]);
        await watcher.watch([{ path: testDir, excludes: [], recursive: false }]);
        return basicCrudTest((0, path_js_1.join)(testDir, 'files-includes.txt'));
    });
    test('non-includes are ignored (file watch)', async function () {
        const filePath = (0, path_js_1.join)(testDir, 'lorem.txt');
        await watcher.watch([{ path: filePath, excludes: [], includes: ['nothing'], recursive: false }]);
        return basicCrudTest(filePath, true);
    });
    test('includes are supported (folder watch)', async function () {
        await watcher.watch([{ path: testDir, excludes: [], includes: ['**/files-includes.txt'], recursive: false }]);
        return basicCrudTest((0, path_js_1.join)(testDir, 'files-includes.txt'));
    });
    test('includes are supported (folder watch, relative pattern explicit)', async function () {
        await watcher.watch([{ path: testDir, excludes: [], includes: [{ base: testDir, pattern: 'files-includes.txt' }], recursive: false }]);
        return basicCrudTest((0, path_js_1.join)(testDir, 'files-includes.txt'));
    });
    test('includes are supported (folder watch, relative pattern implicit)', async function () {
        await watcher.watch([{ path: testDir, excludes: [], includes: ['files-includes.txt'], recursive: false }]);
        return basicCrudTest((0, path_js_1.join)(testDir, 'files-includes.txt'));
    });
    test('correlationId is supported', async function () {
        const correlationId = Math.random();
        await watcher.watch([{ correlationId, path: testDir, excludes: [], recursive: false }]);
        return basicCrudTest((0, path_js_1.join)(testDir, 'newFile.txt'), undefined, correlationId);
    });
    (platform_js_1.isWindows /* windows: cannot create file symbolic link without elevated context */ ? test.skip : test)('symlink support (folder watch)', async function () {
        const link = (0, path_js_1.join)(testDir, 'deep-linked');
        const linkTarget = (0, path_js_1.join)(testDir, 'deep');
        await fs.promises.symlink(linkTarget, link);
        await watcher.watch([{ path: link, excludes: [], recursive: false }]);
        return basicCrudTest((0, path_js_1.join)(link, 'newFile.txt'));
    });
    async function basicCrudTest(filePath, skipAdd, correlationId, expectedCount, awaitWatchAfterAdd) {
        let changeFuture;
        // New file
        if (!skipAdd) {
            changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.ADDED, correlationId, expectedCount);
            await pfs_js_1.Promises.writeFile(filePath, 'Hello World');
            await changeFuture;
            if (awaitWatchAfterAdd) {
                await event_js_1.Event.toPromise(watcher.onDidWatch);
            }
        }
        // Change file
        changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.UPDATED, correlationId, expectedCount);
        await pfs_js_1.Promises.writeFile(filePath, 'Hello Change');
        await changeFuture;
        // Delete file
        changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.DELETED, correlationId, expectedCount);
        await fs.promises.unlink(await pfs_js_1.Promises.realpath(filePath)); // support symlinks
        await changeFuture;
    }
    (platform_js_1.isWindows /* windows: cannot create file symbolic link without elevated context */ ? test.skip : test)('symlink support (file watch)', async function () {
        const link = (0, path_js_1.join)(testDir, 'lorem.txt-linked');
        const linkTarget = (0, path_js_1.join)(testDir, 'lorem.txt');
        await fs.promises.symlink(linkTarget, link);
        await watcher.watch([{ path: link, excludes: [], recursive: false }]);
        return basicCrudTest(link, true);
    });
    (!platform_js_1.isWindows /* UNC is windows only */ ? test.skip : test)('unc support (folder watch)', async function () {
        (0, unc_js_1.addUNCHostToAllowlist)('localhost');
        // Local UNC paths are in the form of: \\localhost\c$\my_dir
        const uncPath = `\\\\localhost\\${(0, extpath_js_1.getDriveLetter)(testDir)?.toLowerCase()}$\\${(0, strings_js_1.ltrim)(testDir.substr(testDir.indexOf(':') + 1), '\\')}`;
        await watcher.watch([{ path: uncPath, excludes: [], recursive: false }]);
        return basicCrudTest((0, path_js_1.join)(uncPath, 'newFile.txt'));
    });
    (!platform_js_1.isWindows /* UNC is windows only */ ? test.skip : test)('unc support (file watch)', async function () {
        (0, unc_js_1.addUNCHostToAllowlist)('localhost');
        // Local UNC paths are in the form of: \\localhost\c$\my_dir
        const uncPath = `\\\\localhost\\${(0, extpath_js_1.getDriveLetter)(testDir)?.toLowerCase()}$\\${(0, strings_js_1.ltrim)(testDir.substr(testDir.indexOf(':') + 1), '\\')}\\lorem.txt`;
        await watcher.watch([{ path: uncPath, excludes: [], recursive: false }]);
        return basicCrudTest(uncPath, true);
    });
    (platform_js_1.isLinux /* linux: is case sensitive */ ? test.skip : test)('wrong casing (folder watch)', async function () {
        const wrongCase = (0, path_js_1.join)((0, path_js_1.dirname)(testDir), (0, path_js_1.basename)(testDir).toUpperCase());
        await watcher.watch([{ path: wrongCase, excludes: [], recursive: false }]);
        return basicCrudTest((0, path_js_1.join)(wrongCase, 'newFile.txt'));
    });
    (platform_js_1.isLinux /* linux: is case sensitive */ ? test.skip : test)('wrong casing (file watch)', async function () {
        const filePath = (0, path_js_1.join)(testDir, 'LOREM.txt');
        await watcher.watch([{ path: filePath, excludes: [], recursive: false }]);
        return basicCrudTest(filePath, true);
    });
    test('invalid path does not explode', async function () {
        const invalidPath = (0, path_js_1.join)(testDir, 'invalid');
        await watcher.watch([{ path: invalidPath, excludes: [], recursive: false }]);
    });
    test('watchFileContents', async function () {
        const watchedPath = (0, path_js_1.join)(testDir, 'lorem.txt');
        const cts = new cancellation_js_1.CancellationTokenSource();
        const readyPromise = new async_js_1.DeferredPromise();
        const chunkPromise = new async_js_1.DeferredPromise();
        const watchPromise = (0, nodejsWatcherLib_js_1.watchFileContents)(watchedPath, () => chunkPromise.complete(), () => readyPromise.complete(), cts.token);
        await readyPromise.p;
        pfs_js_1.Promises.writeFile(watchedPath, 'Hello World');
        await chunkPromise.p;
        cts.cancel(); // this will resolve `watchPromise`
        return watchPromise;
    });
    test('watching same or overlapping paths supported when correlation is applied', async function () {
        await watcher.watch([
            { path: testDir, excludes: [], recursive: false, correlationId: 1 }
        ]);
        await basicCrudTest((0, path_js_1.join)(testDir, 'newFile_1.txt'), undefined, null, 1);
        await watcher.watch([
            { path: testDir, excludes: [], recursive: false, correlationId: 1 },
            { path: testDir, excludes: [], recursive: false, correlationId: 2, },
            { path: testDir, excludes: [], recursive: false, correlationId: undefined }
        ]);
        await basicCrudTest((0, path_js_1.join)(testDir, 'newFile_2.txt'), undefined, null, 3);
        await basicCrudTest((0, path_js_1.join)(testDir, 'otherNewFile.txt'), undefined, null, 3);
    });
    test('watching missing path emits watcher fail event', async function () {
        const onDidWatchFail = event_js_1.Event.toPromise(watcher.onWatchFail);
        const folderPath = (0, path_js_1.join)(testDir, 'missing');
        watcher.watch([{ path: folderPath, excludes: [], recursive: true }]);
        await onDidWatchFail;
    });
    test('deleting watched path emits watcher fail and delete event when correlated (file watch)', async function () {
        const filePath = (0, path_js_1.join)(testDir, 'lorem.txt');
        await watcher.watch([{ path: filePath, excludes: [], recursive: false, correlationId: 1 }]);
        const instance = Array.from(watcher.watchers)[0].instance;
        const onDidWatchFail = event_js_1.Event.toPromise(watcher.onWatchFail);
        const changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.DELETED, 1);
        fs.promises.unlink(filePath);
        await onDidWatchFail;
        await changeFuture;
        assert_1.default.strictEqual(instance.failed, true);
    });
    (platform_js_1.isMacintosh || platform_js_1.isWindows /* macOS: does not seem to report deletes on folders | Windows: reports on('error') event only */ ? test.skip : test)('deleting watched path emits watcher fail and delete event when correlated (folder watch)', async function () {
        const folderPath = (0, path_js_1.join)(testDir, 'deep');
        await watcher.watch([{ path: folderPath, excludes: [], recursive: false, correlationId: 1 }]);
        const onDidWatchFail = event_js_1.Event.toPromise(watcher.onWatchFail);
        const changeFuture = awaitEvent(watcher, folderPath, files_js_1.FileChangeType.DELETED, 1);
        pfs_js_1.Promises.rm(folderPath, pfs_js_1.RimRafMode.UNLINK);
        await onDidWatchFail;
        await changeFuture;
    });
    test('watch requests support suspend/resume (file, does not exist in beginning)', async function () {
        const filePath = (0, path_js_1.join)(testDir, 'not-found.txt');
        const onDidWatchFail = event_js_1.Event.toPromise(watcher.onWatchFail);
        const request = { path: filePath, excludes: [], recursive: false };
        await watcher.watch([request]);
        await onDidWatchFail;
        assert_1.default.strictEqual(watcher.isSuspended(request), 'polling');
        await basicCrudTest(filePath, undefined, null, undefined, true);
        await basicCrudTest(filePath, undefined, null, undefined, true);
    });
    test('watch requests support suspend/resume (file, exists in beginning)', async function () {
        const filePath = (0, path_js_1.join)(testDir, 'lorem.txt');
        const request = { path: filePath, excludes: [], recursive: false };
        await watcher.watch([request]);
        const onDidWatchFail = event_js_1.Event.toPromise(watcher.onWatchFail);
        await basicCrudTest(filePath, true);
        await onDidWatchFail;
        assert_1.default.strictEqual(watcher.isSuspended(request), 'polling');
        await basicCrudTest(filePath, undefined, null, undefined, true);
    });
    (platform_js_1.isWindows /* Windows: does not seem to report this */ ? test.skip : test)('watch requests support suspend/resume (folder, does not exist in beginning)', async function () {
        let onDidWatchFail = event_js_1.Event.toPromise(watcher.onWatchFail);
        const folderPath = (0, path_js_1.join)(testDir, 'not-found');
        const request = { path: folderPath, excludes: [], recursive: false };
        await watcher.watch([request]);
        await onDidWatchFail;
        assert_1.default.strictEqual(watcher.isSuspended(request), 'polling');
        let changeFuture = awaitEvent(watcher, folderPath, files_js_1.FileChangeType.ADDED);
        let onDidWatch = event_js_1.Event.toPromise(watcher.onDidWatch);
        await fs.promises.mkdir(folderPath);
        await changeFuture;
        await onDidWatch;
        assert_1.default.strictEqual(watcher.isSuspended(request), false);
        if (platform_js_1.isWindows) { // somehow failing on macOS/Linux
            const filePath = (0, path_js_1.join)(folderPath, 'newFile.txt');
            await basicCrudTest(filePath);
            onDidWatchFail = event_js_1.Event.toPromise(watcher.onWatchFail);
            await fs.promises.rmdir(folderPath);
            await onDidWatchFail;
            changeFuture = awaitEvent(watcher, folderPath, files_js_1.FileChangeType.ADDED);
            onDidWatch = event_js_1.Event.toPromise(watcher.onDidWatch);
            await fs.promises.mkdir(folderPath);
            await changeFuture;
            await onDidWatch;
            await (0, async_js_1.timeout)(500); // somehow needed on Linux
            await basicCrudTest(filePath);
        }
    });
    (platform_js_1.isMacintosh /* macOS: does not seem to report this */ ? test.skip : test)('watch requests support suspend/resume (folder, exists in beginning)', async function () {
        const folderPath = (0, path_js_1.join)(testDir, 'deep');
        await watcher.watch([{ path: folderPath, excludes: [], recursive: false }]);
        const filePath = (0, path_js_1.join)(folderPath, 'newFile.txt');
        await basicCrudTest(filePath);
        const onDidWatchFail = event_js_1.Event.toPromise(watcher.onWatchFail);
        await pfs_js_1.Promises.rm(folderPath);
        await onDidWatchFail;
        const changeFuture = awaitEvent(watcher, folderPath, files_js_1.FileChangeType.ADDED);
        const onDidWatch = event_js_1.Event.toPromise(watcher.onDidWatch);
        await fs.promises.mkdir(folderPath);
        await changeFuture;
        await onDidWatch;
        await (0, async_js_1.timeout)(500); // somehow needed on Linux
        await basicCrudTest(filePath);
    });
    test('parcel watcher reused when present for non-recursive file watching (uncorrelated)', function () {
        return testParcelWatcherReused(undefined);
    });
    test('parcel watcher reused when present for non-recursive file watching (correlated)', function () {
        return testParcelWatcherReused(2);
    });
    function createParcelWatcher() {
        const recursiveWatcher = new parcelWatcher_test_js_1.TestParcelWatcher();
        recursiveWatcher.setVerboseLogging(loggingEnabled);
        recursiveWatcher.onDidLogMessage(e => {
            if (loggingEnabled) {
                console.log(`[recursive watcher test message] ${e.message}`);
            }
        });
        recursiveWatcher.onDidError(e => {
            if (loggingEnabled) {
                console.log(`[recursive watcher test error] ${e.error}`);
            }
        });
        return recursiveWatcher;
    }
    async function testParcelWatcherReused(correlationId) {
        const recursiveWatcher = createParcelWatcher();
        await recursiveWatcher.watch([{ path: testDir, excludes: [], recursive: true, correlationId: 1 }]);
        const recursiveInstance = Array.from(recursiveWatcher.watchers)[0];
        assert_1.default.strictEqual(recursiveInstance.subscriptionsCount, 0);
        await createWatcher(recursiveWatcher);
        const filePath = (0, path_js_1.join)(testDir, 'deep', 'conway.js');
        await watcher.watch([{ path: filePath, excludes: [], recursive: false, correlationId }]);
        const { instance } = Array.from(watcher.watchers)[0];
        assert_1.default.strictEqual(instance.isReusingRecursiveWatcher, true);
        assert_1.default.strictEqual(recursiveInstance.subscriptionsCount, 1);
        let changeFuture = awaitEvent(watcher, filePath, platform_js_1.isMacintosh /* somehow fsevents seems to report still on the initial create from test setup */ ? files_js_1.FileChangeType.ADDED : files_js_1.FileChangeType.UPDATED, correlationId);
        await pfs_js_1.Promises.writeFile(filePath, 'Hello World');
        await changeFuture;
        await recursiveWatcher.stop();
        recursiveWatcher.dispose();
        await (0, async_js_1.timeout)(500); // give the watcher some time to restart
        changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.UPDATED, correlationId);
        await pfs_js_1.Promises.writeFile(filePath, 'Hello World');
        await changeFuture;
        assert_1.default.strictEqual(instance.isReusingRecursiveWatcher, false);
    }
    test('watch requests support suspend/resume (file, does not exist in beginning, parcel watcher reused)', async function () {
        const recursiveWatcher = createParcelWatcher();
        await recursiveWatcher.watch([{ path: testDir, excludes: [], recursive: true }]);
        await createWatcher(recursiveWatcher);
        const filePath = (0, path_js_1.join)(testDir, 'not-found-2.txt');
        const onDidWatchFail = event_js_1.Event.toPromise(watcher.onWatchFail);
        const request = { path: filePath, excludes: [], recursive: false };
        await watcher.watch([request]);
        await onDidWatchFail;
        assert_1.default.strictEqual(watcher.isSuspended(request), true);
        const changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.ADDED);
        await pfs_js_1.Promises.writeFile(filePath, 'Hello World');
        await changeFuture;
        assert_1.default.strictEqual(watcher.isSuspended(request), false);
    });
    test('event type filter (file watch)', async function () {
        const filePath = (0, path_js_1.join)(testDir, 'lorem.txt');
        const request = { path: filePath, excludes: [], recursive: false, filter: files_js_1.FileChangeFilter.UPDATED | files_js_1.FileChangeFilter.DELETED, correlationId: 1 };
        await watcher.watch([request]);
        // Change file
        let changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.UPDATED, 1);
        await pfs_js_1.Promises.writeFile(filePath, 'Hello Change');
        await changeFuture;
        // Delete file
        changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.DELETED, 1);
        await fs.promises.unlink(filePath);
        await changeFuture;
    });
    test('event type filter (folder watch)', async function () {
        const request = { path: testDir, excludes: [], recursive: false, filter: files_js_1.FileChangeFilter.UPDATED | files_js_1.FileChangeFilter.DELETED, correlationId: 1 };
        await watcher.watch([request]);
        // Change file
        const filePath = (0, path_js_1.join)(testDir, 'lorem.txt');
        let changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.UPDATED, 1);
        await pfs_js_1.Promises.writeFile(filePath, 'Hello Change');
        await changeFuture;
        // Delete file
        changeFuture = awaitEvent(watcher, filePath, files_js_1.FileChangeType.DELETED, 1);
        await fs.promises.unlink(filePath);
        await changeFuture;
    });
    (platform_js_1.isLinux ? test.skip : test)('includes are case insensitive on Windows/Mac', async function () {
        await watcher.watch([{ path: testDir, excludes: [], includes: ['*.TXT'], recursive: false }]);
        return basicCrudTest((0, path_js_1.join)(testDir, 'newFile.txt'));
    });
    (platform_js_1.isLinux ? test.skip : test)('excludes are case insensitive on Windows/Mac', async function () {
        await watcher.watch([{ path: testDir, excludes: ['*.TXT'], recursive: false }]);
        // New file (should be excluded)
        const newFilePath = (0, path_js_1.join)(testDir, 'newFile.txt');
        const changeFuture = awaitEvent(watcher, newFilePath, files_js_1.FileChangeType.ADDED);
        await pfs_js_1.Promises.writeFile(newFilePath, 'Hello World');
        const res = await Promise.any([
            (0, async_js_1.timeout)(500).then(() => true),
            changeFuture.then(() => false)
        ]);
        if (!res) {
            assert_1.default.fail('Unexpected change event');
        }
    });
    (platform_js_1.isLinux ? test.skip : test)('excludes are case insensitive on Windows/Mac', async function () {
        await watcher.watch([{ path: testDir, excludes: ['*.TXT'], recursive: false }]);
        // New file (should be excluded)
        const newFilePath = (0, path_js_1.join)(testDir, 'newFile.txt');
        const changeFuture = awaitEvent(watcher, newFilePath, files_js_1.FileChangeType.ADDED);
        await pfs_js_1.Promises.writeFile(newFilePath, 'Hello World');
        const res = await Promise.any([
            (0, async_js_1.timeout)(500).then(() => true),
            changeFuture.then(() => false)
        ]);
        if (!res) {
            assert_1.default.fail('Unexpected change event');
        }
    });
});
