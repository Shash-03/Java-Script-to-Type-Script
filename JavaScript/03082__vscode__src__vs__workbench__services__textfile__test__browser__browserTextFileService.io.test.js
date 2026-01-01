"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const fileService_js_1 = require("../../../../../platform/files/common/fileService.js");
const network_js_1 = require("../../../../../base/common/network.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const serviceCollection_js_1 = require("../../../../../platform/instantiation/common/serviceCollection.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const path_js_1 = require("../../../../../base/common/path.js");
const encoding_js_1 = require("../../common/encoding.js");
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const files_js_2 = __importDefault(require("../common/fixtures/files.js"));
const textFileService_io_test_js_1 = __importDefault(require("../common/textFileService.io.test.js"));
const platform_js_1 = require("../../../../../base/common/platform.js");
const workingCopyFileService_js_1 = require("../../../workingCopy/common/workingCopyFileService.js");
const workingCopyService_js_1 = require("../../../workingCopy/common/workingCopyService.js");
const uriIdentityService_js_1 = require("../../../../../platform/uriIdentity/common/uriIdentityService.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
// optimization: we don't need to run this suite in native environment,
// because we have nativeTextFileService.io.test.ts for it,
// so our tests run faster
if (platform_js_1.isWeb) {
    suite('Files - BrowserTextFileService i/o', function () {
        const disposables = new lifecycle_js_1.DisposableStore();
        let service;
        let fileProvider;
        const testDir = 'test';
        (0, textFileService_io_test_js_1.default)({
            setup: async () => {
                const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
                const logService = new log_js_1.NullLogService();
                const fileService = disposables.add(new fileService_js_1.FileService(logService));
                fileProvider = disposables.add(new workbenchTestServices_js_1.TestInMemoryFileSystemProvider());
                disposables.add(fileService.registerProvider(network_js_1.Schemas.file, fileProvider));
                const collection = new serviceCollection_js_1.ServiceCollection();
                collection.set(files_js_1.IFileService, fileService);
                collection.set(workingCopyFileService_js_1.IWorkingCopyFileService, disposables.add(new workingCopyFileService_js_1.WorkingCopyFileService(fileService, disposables.add(new workingCopyService_js_1.WorkingCopyService()), instantiationService, disposables.add(new uriIdentityService_js_1.UriIdentityService(fileService)))));
                service = disposables.add(instantiationService.createChild(collection).createInstance(workbenchTestServices_js_1.TestBrowserTextFileServiceWithEncodingOverrides));
                disposables.add(service.files);
                await fileProvider.mkdir(uri_js_1.URI.file(testDir));
                for (const fileName in files_js_2.default) {
                    await fileProvider.writeFile(uri_js_1.URI.file((0, path_js_1.join)(testDir, fileName)), files_js_2.default[fileName], { create: true, overwrite: false, unlock: false, atomic: false });
                }
                return { service, testDir };
            },
            teardown: async () => {
                disposables.clear();
            },
            exists,
            stat,
            readFile,
            detectEncodingByBOM
        });
        async function exists(fsPath) {
            try {
                await fileProvider.readFile(uri_js_1.URI.file(fsPath));
                return true;
            }
            catch (e) {
                return false;
            }
        }
        async function readFile(fsPath, encoding) {
            const file = await fileProvider.readFile(uri_js_1.URI.file(fsPath));
            if (!encoding) {
                return buffer_js_1.VSBuffer.wrap(file);
            }
            return new TextDecoder((0, encoding_js_1.toCanonicalName)(encoding)).decode(file);
        }
        async function stat(fsPath) {
            return fileProvider.stat(uri_js_1.URI.file(fsPath));
        }
        async function detectEncodingByBOM(fsPath) {
            try {
                const buffer = await readFile(fsPath);
                return (0, encoding_js_1.detectEncodingByBOMFromBuffer)(buffer.slice(0, 3), 3);
            }
            catch (error) {
                return null; // ignore errors (like file not found)
            }
        }
        (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    });
}
