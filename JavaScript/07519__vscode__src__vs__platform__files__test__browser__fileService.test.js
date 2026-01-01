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
const async_js_1 = require("../../../../base/common/async.js");
const buffer_js_1 = require("../../../../base/common/buffer.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const event_js_1 = require("../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const stream_js_1 = require("../../../../base/common/stream.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const files_js_1 = require("../../common/files.js");
const fileService_js_1 = require("../../common/fileService.js");
const nullFileSystemProvider_js_1 = require("../common/nullFileSystemProvider.js");
const log_js_1 = require("../../../log/common/log.js");
suite('File Service', () => {
    const disposables = new lifecycle_js_1.DisposableStore();
    teardown(() => {
        disposables.clear();
    });
    test('provider registration', async () => {
        const service = disposables.add(new fileService_js_1.FileService(new log_js_1.NullLogService()));
        const resource = uri_js_1.URI.parse('test://foo/bar');
        const provider = new nullFileSystemProvider_js_1.NullFileSystemProvider();
        assert_1.default.strictEqual(await service.canHandleResource(resource), false);
        assert_1.default.strictEqual(service.hasProvider(resource), false);
        assert_1.default.strictEqual(service.getProvider(resource.scheme), undefined);
        const registrations = [];
        disposables.add(service.onDidChangeFileSystemProviderRegistrations(e => {
            registrations.push(e);
        }));
        const capabilityChanges = [];
        disposables.add(service.onDidChangeFileSystemProviderCapabilities(e => {
            capabilityChanges.push(e);
        }));
        let registrationDisposable;
        let callCount = 0;
        disposables.add(service.onWillActivateFileSystemProvider(e => {
            callCount++;
            if (e.scheme === 'test' && callCount === 1) {
                e.join(new Promise(resolve => {
                    registrationDisposable = service.registerProvider('test', provider);
                    resolve();
                }));
            }
        }));
        assert_1.default.strictEqual(await service.canHandleResource(resource), true);
        assert_1.default.strictEqual(service.hasProvider(resource), true);
        assert_1.default.strictEqual(service.getProvider(resource.scheme), provider);
        assert_1.default.strictEqual(registrations.length, 1);
        assert_1.default.strictEqual(registrations[0].scheme, 'test');
        assert_1.default.strictEqual(registrations[0].added, true);
        assert_1.default.ok(registrationDisposable);
        assert_1.default.strictEqual(capabilityChanges.length, 0);
        provider.setCapabilities(files_js_1.FileSystemProviderCapabilities.FileFolderCopy);
        assert_1.default.strictEqual(capabilityChanges.length, 1);
        provider.setCapabilities(files_js_1.FileSystemProviderCapabilities.Readonly);
        assert_1.default.strictEqual(capabilityChanges.length, 2);
        await service.activateProvider('test');
        assert_1.default.strictEqual(callCount, 2); // activation is called again
        assert_1.default.strictEqual(service.hasCapability(resource, files_js_1.FileSystemProviderCapabilities.Readonly), true);
        assert_1.default.strictEqual(service.hasCapability(resource, files_js_1.FileSystemProviderCapabilities.FileOpenReadWriteClose), false);
        registrationDisposable.dispose();
        assert_1.default.strictEqual(await service.canHandleResource(resource), false);
        assert_1.default.strictEqual(service.hasProvider(resource), false);
        assert_1.default.strictEqual(registrations.length, 2);
        assert_1.default.strictEqual(registrations[1].scheme, 'test');
        assert_1.default.strictEqual(registrations[1].added, false);
    });
    test('watch', async () => {
        const service = disposables.add(new fileService_js_1.FileService(new log_js_1.NullLogService()));
        let disposeCounter = 0;
        disposables.add(service.registerProvider('test', new nullFileSystemProvider_js_1.NullFileSystemProvider(() => {
            return (0, lifecycle_js_1.toDisposable)(() => {
                disposeCounter++;
            });
        })));
        await service.activateProvider('test');
        const resource1 = uri_js_1.URI.parse('test://foo/bar1');
        const watcher1Disposable = service.watch(resource1);
        await (0, async_js_1.timeout)(0); // service.watch() is async
        assert_1.default.strictEqual(disposeCounter, 0);
        watcher1Disposable.dispose();
        assert_1.default.strictEqual(disposeCounter, 1);
        disposeCounter = 0;
        const resource2 = uri_js_1.URI.parse('test://foo/bar2');
        const watcher2Disposable1 = service.watch(resource2);
        const watcher2Disposable2 = service.watch(resource2);
        const watcher2Disposable3 = service.watch(resource2);
        await (0, async_js_1.timeout)(0); // service.watch() is async
        assert_1.default.strictEqual(disposeCounter, 0);
        watcher2Disposable1.dispose();
        assert_1.default.strictEqual(disposeCounter, 0);
        watcher2Disposable2.dispose();
        assert_1.default.strictEqual(disposeCounter, 0);
        watcher2Disposable3.dispose();
        assert_1.default.strictEqual(disposeCounter, 1);
        disposeCounter = 0;
        const resource3 = uri_js_1.URI.parse('test://foo/bar3');
        const watcher3Disposable1 = service.watch(resource3);
        const watcher3Disposable2 = service.watch(resource3, { recursive: true, excludes: [] });
        const watcher3Disposable3 = service.watch(resource3, { recursive: false, excludes: [], includes: [] });
        await (0, async_js_1.timeout)(0); // service.watch() is async
        assert_1.default.strictEqual(disposeCounter, 0);
        watcher3Disposable1.dispose();
        assert_1.default.strictEqual(disposeCounter, 1);
        watcher3Disposable2.dispose();
        assert_1.default.strictEqual(disposeCounter, 2);
        watcher3Disposable3.dispose();
        assert_1.default.strictEqual(disposeCounter, 3);
        service.dispose();
    });
    test('watch - with corelation', async () => {
        const service = disposables.add(new fileService_js_1.FileService(new log_js_1.NullLogService()));
        const provider = new class extends nullFileSystemProvider_js_1.NullFileSystemProvider {
            constructor() {
                super(...arguments);
                this._testOnDidChangeFile = new event_js_1.Emitter();
                this.onDidChangeFile = this._testOnDidChangeFile.event;
            }
            fireFileChange(changes) {
                this._testOnDidChangeFile.fire(changes);
            }
        };
        disposables.add(service.registerProvider('test', provider));
        await service.activateProvider('test');
        const globalEvents = [];
        disposables.add(service.onDidFilesChange(e => {
            globalEvents.push(e);
        }));
        const watcher0 = disposables.add(service.watch(uri_js_1.URI.parse('test://watch/folder1'), { recursive: true, excludes: [], includes: [] }));
        assert_1.default.strictEqual((0, files_js_1.isFileSystemWatcher)(watcher0), false);
        const watcher1 = disposables.add(service.watch(uri_js_1.URI.parse('test://watch/folder2'), { recursive: true, excludes: [], includes: [], correlationId: 100 }));
        assert_1.default.strictEqual((0, files_js_1.isFileSystemWatcher)(watcher1), true);
        const watcher2 = disposables.add(service.watch(uri_js_1.URI.parse('test://watch/folder3'), { recursive: true, excludes: [], includes: [], correlationId: 200 }));
        assert_1.default.strictEqual((0, files_js_1.isFileSystemWatcher)(watcher2), true);
        const watcher1Events = [];
        disposables.add(watcher1.onDidChange(e => {
            watcher1Events.push(e);
        }));
        const watcher2Events = [];
        disposables.add(watcher2.onDidChange(e => {
            watcher2Events.push(e);
        }));
        provider.fireFileChange([{ resource: uri_js_1.URI.parse('test://watch/folder1'), type: files_js_1.FileChangeType.ADDED }]);
        provider.fireFileChange([{ resource: uri_js_1.URI.parse('test://watch/folder2'), type: files_js_1.FileChangeType.ADDED, cId: 100 }]);
        provider.fireFileChange([{ resource: uri_js_1.URI.parse('test://watch/folder2'), type: files_js_1.FileChangeType.ADDED, cId: 100 }]);
        provider.fireFileChange([{ resource: uri_js_1.URI.parse('test://watch/folder3/file'), type: files_js_1.FileChangeType.UPDATED, cId: 200 }]);
        provider.fireFileChange([{ resource: uri_js_1.URI.parse('test://watch/folder3'), type: files_js_1.FileChangeType.UPDATED, cId: 200 }]);
        provider.fireFileChange([{ resource: uri_js_1.URI.parse('test://watch/folder4'), type: files_js_1.FileChangeType.ADDED, cId: 50 }]);
        provider.fireFileChange([{ resource: uri_js_1.URI.parse('test://watch/folder4'), type: files_js_1.FileChangeType.ADDED, cId: 60 }]);
        provider.fireFileChange([{ resource: uri_js_1.URI.parse('test://watch/folder4'), type: files_js_1.FileChangeType.ADDED, cId: 70 }]);
        assert_1.default.strictEqual(globalEvents.length, 1);
        assert_1.default.strictEqual(watcher1Events.length, 2);
        assert_1.default.strictEqual(watcher2Events.length, 2);
    });
    test('error from readFile bubbles through (https://github.com/microsoft/vscode/issues/118060) - async', async () => {
        testReadErrorBubbles(true);
    });
    test('error from readFile bubbles through (https://github.com/microsoft/vscode/issues/118060)', async () => {
        testReadErrorBubbles(false);
    });
    async function testReadErrorBubbles(async) {
        const service = disposables.add(new fileService_js_1.FileService(new log_js_1.NullLogService()));
        const provider = new class extends nullFileSystemProvider_js_1.NullFileSystemProvider {
            async stat(resource) {
                return {
                    mtime: Date.now(),
                    ctime: Date.now(),
                    size: 100,
                    type: files_js_1.FileType.File
                };
            }
            readFile(resource) {
                if (async) {
                    return (0, async_js_1.timeout)(5, cancellation_js_1.CancellationToken.None).then(() => { throw new Error('failed'); });
                }
                throw new Error('failed');
            }
            open(resource, opts) {
                if (async) {
                    return (0, async_js_1.timeout)(5, cancellation_js_1.CancellationToken.None).then(() => { throw new Error('failed'); });
                }
                throw new Error('failed');
            }
            readFileStream(resource, opts, token) {
                if (async) {
                    const stream = (0, stream_js_1.newWriteableStream)(chunk => chunk[0]);
                    (0, async_js_1.timeout)(5, cancellation_js_1.CancellationToken.None).then(() => stream.error(new Error('failed')));
                    return stream;
                }
                throw new Error('failed');
            }
        };
        disposables.add(service.registerProvider('test', provider));
        for (const capabilities of [files_js_1.FileSystemProviderCapabilities.FileReadWrite, files_js_1.FileSystemProviderCapabilities.FileReadStream, files_js_1.FileSystemProviderCapabilities.FileOpenReadWriteClose]) {
            provider.setCapabilities(capabilities);
            let e1;
            try {
                await service.readFile(uri_js_1.URI.parse('test://foo/bar'));
            }
            catch (error) {
                e1 = error;
            }
            assert_1.default.ok(e1);
            let e2;
            try {
                const stream = await service.readFileStream(uri_js_1.URI.parse('test://foo/bar'));
                await (0, stream_js_1.consumeStream)(stream.value, chunk => chunk[0]);
            }
            catch (error) {
                e2 = error;
            }
            assert_1.default.ok(e2);
        }
    }
    test('readFile/readFileStream supports cancellation (https://github.com/microsoft/vscode/issues/138805)', async () => {
        const service = disposables.add(new fileService_js_1.FileService(new log_js_1.NullLogService()));
        let readFileStreamReady = undefined;
        const provider = new class extends nullFileSystemProvider_js_1.NullFileSystemProvider {
            async stat(resource) {
                return {
                    mtime: Date.now(),
                    ctime: Date.now(),
                    size: 100,
                    type: files_js_1.FileType.File
                };
            }
            readFileStream(resource, opts, token) {
                const stream = (0, stream_js_1.newWriteableStream)(chunk => chunk[0]);
                disposables.add(token.onCancellationRequested(() => {
                    stream.error(new Error('Expected cancellation'));
                    stream.end();
                }));
                readFileStreamReady.complete();
                return stream;
            }
        };
        disposables.add(service.registerProvider('test', provider));
        provider.setCapabilities(files_js_1.FileSystemProviderCapabilities.FileReadStream);
        let e1;
        try {
            const cts = new cancellation_js_1.CancellationTokenSource();
            readFileStreamReady = new async_js_1.DeferredPromise();
            const promise = service.readFile(uri_js_1.URI.parse('test://foo/bar'), undefined, cts.token);
            await Promise.all([readFileStreamReady.p.then(() => cts.cancel()), promise]);
        }
        catch (error) {
            e1 = error;
        }
        assert_1.default.ok(e1);
        let e2;
        try {
            const cts = new cancellation_js_1.CancellationTokenSource();
            readFileStreamReady = new async_js_1.DeferredPromise();
            const stream = await service.readFileStream(uri_js_1.URI.parse('test://foo/bar'), undefined, cts.token);
            await Promise.all([readFileStreamReady.p.then(() => cts.cancel()), (0, stream_js_1.consumeStream)(stream.value, chunk => chunk[0])]);
        }
        catch (error) {
            e2 = error;
        }
        assert_1.default.ok(e2);
    });
    test('enforced atomic read/write/delete', async () => {
        const service = disposables.add(new fileService_js_1.FileService(new log_js_1.NullLogService()));
        const atomicResource = uri_js_1.URI.parse('test://foo/bar/atomic');
        const nonAtomicResource = uri_js_1.URI.parse('test://foo/nonatomic');
        let atomicReadCounter = 0;
        let atomicWriteCounter = 0;
        let atomicDeleteCounter = 0;
        const provider = new class extends nullFileSystemProvider_js_1.NullFileSystemProvider {
            async stat(resource) {
                return {
                    type: files_js_1.FileType.File,
                    ctime: Date.now(),
                    mtime: Date.now(),
                    size: 0
                };
            }
            async readFile(resource, opts) {
                if (opts?.atomic) {
                    atomicReadCounter++;
                }
                return new Uint8Array();
            }
            readFileStream(resource, opts, token) {
                return (0, stream_js_1.newWriteableStream)(chunk => chunk[0]);
            }
            enforceAtomicReadFile(resource) {
                return (0, resources_js_1.isEqual)(resource, atomicResource);
            }
            async writeFile(resource, content, opts) {
                if (opts.atomic) {
                    atomicWriteCounter++;
                }
            }
            enforceAtomicWriteFile(resource) {
                return (0, resources_js_1.isEqual)(resource, atomicResource) ? { postfix: '.tmp' } : false;
            }
            async delete(resource, opts) {
                if (opts.atomic) {
                    atomicDeleteCounter++;
                }
            }
            enforceAtomicDelete(resource) {
                return (0, resources_js_1.isEqual)(resource, atomicResource) ? { postfix: '.tmp' } : false;
            }
        };
        provider.setCapabilities(files_js_1.FileSystemProviderCapabilities.FileReadWrite |
            files_js_1.FileSystemProviderCapabilities.FileOpenReadWriteClose |
            files_js_1.FileSystemProviderCapabilities.FileReadStream |
            files_js_1.FileSystemProviderCapabilities.FileAtomicRead |
            files_js_1.FileSystemProviderCapabilities.FileAtomicWrite |
            files_js_1.FileSystemProviderCapabilities.FileAtomicDelete);
        disposables.add(service.registerProvider('test', provider));
        await service.readFile(atomicResource);
        await service.readFile(nonAtomicResource);
        await service.readFileStream(atomicResource);
        await service.readFileStream(nonAtomicResource);
        await service.writeFile(atomicResource, buffer_js_1.VSBuffer.fromString(''));
        await service.writeFile(nonAtomicResource, buffer_js_1.VSBuffer.fromString(''));
        await service.writeFile(atomicResource, (0, buffer_js_1.bufferToStream)(buffer_js_1.VSBuffer.fromString('')));
        await service.writeFile(nonAtomicResource, (0, buffer_js_1.bufferToStream)(buffer_js_1.VSBuffer.fromString('')));
        await service.writeFile(atomicResource, (0, buffer_js_1.bufferToReadable)(buffer_js_1.VSBuffer.fromString('')));
        await service.writeFile(nonAtomicResource, (0, buffer_js_1.bufferToReadable)(buffer_js_1.VSBuffer.fromString('')));
        await service.del(atomicResource);
        await service.del(nonAtomicResource);
        assert_1.default.strictEqual(atomicReadCounter, 2);
        assert_1.default.strictEqual(atomicWriteCounter, 3);
        assert_1.default.strictEqual(atomicDeleteCounter, 1);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
