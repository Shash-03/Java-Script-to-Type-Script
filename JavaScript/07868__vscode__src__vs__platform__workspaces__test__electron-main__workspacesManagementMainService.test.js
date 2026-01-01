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
const assert_1 = __importDefault(require("assert"));
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const extpath_js_1 = require("../../../../base/common/extpath.js");
const labels_js_1 = require("../../../../base/common/labels.js");
const path = __importStar(require("../../../../base/common/path.js"));
const platform_js_1 = require("../../../../base/common/platform.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const pfs = __importStar(require("../../../../base/node/pfs.js"));
const utils_js_1 = require("../../../../base/test/common/utils.js");
const testUtils_js_1 = require("../../../../base/test/node/testUtils.js");
const environmentMainService_js_1 = require("../../../environment/electron-main/environmentMainService.js");
const argv_js_1 = require("../../../environment/node/argv.js");
const fileService_js_1 = require("../../../files/common/fileService.js");
const log_js_1 = require("../../../log/common/log.js");
const product_js_1 = __importDefault(require("../../../product/common/product.js"));
const stateService_js_1 = require("../../../state/node/stateService.js");
const uriIdentityService_js_1 = require("../../../uriIdentity/common/uriIdentityService.js");
const userDataProfile_js_1 = require("../../../userDataProfile/electron-main/userDataProfile.js");
const workspace_js_1 = require("../../../workspace/common/workspace.js");
const workspaces_js_1 = require("../../common/workspaces.js");
const workspacesManagementMainService_js_1 = require("../../electron-main/workspacesManagementMainService.js");
(0, testUtils_js_1.flakySuite)('WorkspacesManagementMainService', () => {
    class TestDialogMainService {
        pickFileFolder(options, window) { throw new Error('Method not implemented.'); }
        pickFolder(options, window) { throw new Error('Method not implemented.'); }
        pickFile(options, window) { throw new Error('Method not implemented.'); }
        pickWorkspace(options, window) { throw new Error('Method not implemented.'); }
        showMessageBox(options, window) { throw new Error('Method not implemented.'); }
        showSaveDialog(options, window) { throw new Error('Method not implemented.'); }
        showOpenDialog(options, window) { throw new Error('Method not implemented.'); }
    }
    class TestBackupMainService {
        isHotExitEnabled() { throw new Error('Method not implemented.'); }
        getEmptyWindowBackups() { throw new Error('Method not implemented.'); }
        registerWorkspaceBackup(workspaceInfo, migrateFrom) { throw new Error('Method not implemented.'); }
        registerFolderBackup(folder) { throw new Error('Method not implemented.'); }
        registerEmptyWindowBackup(empty) { throw new Error('Method not implemented.'); }
        async getDirtyWorkspaces() { return []; }
    }
    function createUntitledWorkspace(folders, names) {
        return service.createUntitledWorkspace(folders.map((folder, index) => ({ uri: uri_js_1.URI.file(folder), name: names ? names[index] : undefined })));
    }
    function createWorkspace(workspaceConfigPath, folders, names) {
        const ws = {
            folders: []
        };
        for (let i = 0; i < folders.length; i++) {
            const f = folders[i];
            const s = f instanceof uri_js_1.URI ? { uri: f.toString() } : { path: f };
            if (names) {
                s.name = names[i];
            }
            ws.folders.push(s);
        }
        fs.writeFileSync(workspaceConfigPath, JSON.stringify(ws));
    }
    let testDir;
    let untitledWorkspacesHomePath;
    let environmentMainService;
    let service;
    const cwd = process.cwd();
    const tmpDir = os.tmpdir();
    setup(async () => {
        testDir = (0, testUtils_js_1.getRandomTestPath)(tmpDir, 'vsctests', 'workspacesmanagementmainservice');
        untitledWorkspacesHomePath = path.join(testDir, 'Workspaces');
        const productService = { _serviceBrand: undefined, ...product_js_1.default };
        environmentMainService = new class TestEnvironmentService extends environmentMainService_js_1.EnvironmentMainService {
            constructor() {
                super((0, argv_js_1.parseArgs)(process.argv, argv_js_1.OPTIONS), productService);
            }
            get untitledWorkspacesHome() {
                return uri_js_1.URI.file(untitledWorkspacesHomePath);
            }
        };
        const logService = new log_js_1.NullLogService();
        const fileService = new fileService_js_1.FileService(logService);
        service = new workspacesManagementMainService_js_1.WorkspacesManagementMainService(environmentMainService, logService, new userDataProfile_js_1.UserDataProfilesMainService(new stateService_js_1.StateService(stateService_js_1.SaveStrategy.DELAYED, environmentMainService, logService, fileService), new uriIdentityService_js_1.UriIdentityService(fileService), environmentMainService, fileService, logService), new TestBackupMainService(), new TestDialogMainService());
        return fs.promises.mkdir(untitledWorkspacesHomePath, { recursive: true });
    });
    teardown(() => {
        service.dispose();
        return pfs.Promises.rm(testDir);
    });
    function assertPathEquals(pathInWorkspaceFile, pathOnDisk) {
        if (platform_js_1.isWindows) {
            pathInWorkspaceFile = (0, labels_js_1.normalizeDriveLetter)(pathInWorkspaceFile);
            pathOnDisk = (0, labels_js_1.normalizeDriveLetter)(pathOnDisk);
            if (!(0, extpath_js_1.isUNC)(pathOnDisk)) {
                pathOnDisk = (0, extpath_js_1.toSlashes)(pathOnDisk); // workspace file is using slashes for all paths except where mandatory
            }
        }
        assert_1.default.strictEqual(pathInWorkspaceFile, pathOnDisk);
    }
    function assertEqualURI(u1, u2) {
        assert_1.default.strictEqual(u1.toString(), u2.toString());
    }
    test('createWorkspace (folders)', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir]);
        assert_1.default.ok(workspace);
        assert_1.default.ok(fs.existsSync(workspace.configPath.fsPath));
        assert_1.default.ok(service.isUntitledWorkspace(workspace));
        const ws = JSON.parse(fs.readFileSync(workspace.configPath.fsPath).toString());
        assert_1.default.strictEqual(ws.folders.length, 2);
        assertPathEquals(ws.folders[0].path, cwd);
        assertPathEquals(ws.folders[1].path, tmpDir);
        assert_1.default.ok(!ws.folders[0].name);
        assert_1.default.ok(!ws.folders[1].name);
    });
    test('createWorkspace (folders with name)', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir], ['currentworkingdirectory', 'tempdir']);
        assert_1.default.ok(workspace);
        assert_1.default.ok(fs.existsSync(workspace.configPath.fsPath));
        assert_1.default.ok(service.isUntitledWorkspace(workspace));
        const ws = JSON.parse(fs.readFileSync(workspace.configPath.fsPath).toString());
        assert_1.default.strictEqual(ws.folders.length, 2);
        assertPathEquals(ws.folders[0].path, cwd);
        assertPathEquals(ws.folders[1].path, tmpDir);
        assert_1.default.strictEqual(ws.folders[0].name, 'currentworkingdirectory');
        assert_1.default.strictEqual(ws.folders[1].name, 'tempdir');
    });
    test('createUntitledWorkspace (folders as other resource URIs)', async () => {
        const folder1URI = uri_js_1.URI.parse('myscheme://server/work/p/f1');
        const folder2URI = uri_js_1.URI.parse('myscheme://server/work/o/f3');
        const workspace = await service.createUntitledWorkspace([{ uri: folder1URI }, { uri: folder2URI }], 'server');
        assert_1.default.ok(workspace);
        assert_1.default.ok(fs.existsSync(workspace.configPath.fsPath));
        assert_1.default.ok(service.isUntitledWorkspace(workspace));
        const ws = JSON.parse(fs.readFileSync(workspace.configPath.fsPath).toString());
        assert_1.default.strictEqual(ws.folders.length, 2);
        assert_1.default.strictEqual(ws.folders[0].uri, folder1URI.toString(true));
        assert_1.default.strictEqual(ws.folders[1].uri, folder2URI.toString(true));
        assert_1.default.ok(!ws.folders[0].name);
        assert_1.default.ok(!ws.folders[1].name);
        assert_1.default.strictEqual(ws.remoteAuthority, 'server');
    });
    test('resolveWorkspace', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir]);
        assert_1.default.ok(await service.resolveLocalWorkspace(workspace.configPath));
        // make it a valid workspace path
        const newPath = path.join(path.dirname(workspace.configPath.fsPath), `workspace.${workspace_js_1.WORKSPACE_EXTENSION}`);
        fs.renameSync(workspace.configPath.fsPath, newPath);
        workspace.configPath = uri_js_1.URI.file(newPath);
        const resolved = await service.resolveLocalWorkspace(workspace.configPath);
        assert_1.default.strictEqual(2, resolved.folders.length);
        assertEqualURI(resolved.configPath, workspace.configPath);
        assert_1.default.ok(resolved.id);
        fs.writeFileSync(workspace.configPath.fsPath, JSON.stringify({ something: 'something' })); // invalid workspace
        const resolvedInvalid = await service.resolveLocalWorkspace(workspace.configPath);
        assert_1.default.ok(!resolvedInvalid);
        fs.writeFileSync(workspace.configPath.fsPath, JSON.stringify({ transient: true, folders: [] })); // transient worksapce
        const resolvedTransient = await service.resolveLocalWorkspace(workspace.configPath);
        assert_1.default.ok(resolvedTransient?.transient);
    });
    test('resolveWorkspace (support relative paths)', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir]);
        fs.writeFileSync(workspace.configPath.fsPath, JSON.stringify({ folders: [{ path: './ticino-playground/lib' }] }));
        const resolved = await service.resolveLocalWorkspace(workspace.configPath);
        assertEqualURI(resolved.folders[0].uri, uri_js_1.URI.file(path.join(path.dirname(workspace.configPath.fsPath), 'ticino-playground', 'lib')));
    });
    test('resolveWorkspace (support relative paths #2)', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir]);
        fs.writeFileSync(workspace.configPath.fsPath, JSON.stringify({ folders: [{ path: './ticino-playground/lib/../other' }] }));
        const resolved = await service.resolveLocalWorkspace(workspace.configPath);
        assertEqualURI(resolved.folders[0].uri, uri_js_1.URI.file(path.join(path.dirname(workspace.configPath.fsPath), 'ticino-playground', 'other')));
    });
    test('resolveWorkspace (support relative paths #3)', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir]);
        fs.writeFileSync(workspace.configPath.fsPath, JSON.stringify({ folders: [{ path: 'ticino-playground/lib' }] }));
        const resolved = await service.resolveLocalWorkspace(workspace.configPath);
        assertEqualURI(resolved.folders[0].uri, uri_js_1.URI.file(path.join(path.dirname(workspace.configPath.fsPath), 'ticino-playground', 'lib')));
    });
    test('resolveWorkspace (support invalid JSON via fault tolerant parsing)', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir]);
        fs.writeFileSync(workspace.configPath.fsPath, '{ "folders": [ { "path": "./ticino-playground/lib" } , ] }'); // trailing comma
        const resolved = await service.resolveLocalWorkspace(workspace.configPath);
        assertEqualURI(resolved.folders[0].uri, uri_js_1.URI.file(path.join(path.dirname(workspace.configPath.fsPath), 'ticino-playground', 'lib')));
    });
    test('rewriteWorkspaceFileForNewLocation', async () => {
        const folder1 = cwd; // absolute path because outside of tmpDir
        const tmpInsideDir = path.join(tmpDir, 'inside');
        const firstConfigPath = path.join(tmpDir, 'myworkspace0.code-workspace');
        createWorkspace(firstConfigPath, [folder1, 'inside', path.join('inside', 'somefolder')]);
        const origContent = fs.readFileSync(firstConfigPath).toString();
        let origConfigPath = uri_js_1.URI.file(firstConfigPath);
        let workspaceConfigPath = uri_js_1.URI.file(path.join(tmpDir, 'inside', 'myworkspace1.code-workspace'));
        let newContent = (0, workspaces_js_1.rewriteWorkspaceFileForNewLocation)(origContent, origConfigPath, false, workspaceConfigPath, resources_js_1.extUriBiasedIgnorePathCase);
        let ws = JSON.parse(newContent);
        assert_1.default.strictEqual(ws.folders.length, 3);
        assertPathEquals(ws.folders[0].path, folder1); // absolute path because outside of tmpdir
        assertPathEquals(ws.folders[1].path, '.');
        assertPathEquals(ws.folders[2].path, 'somefolder');
        origConfigPath = workspaceConfigPath;
        workspaceConfigPath = uri_js_1.URI.file(path.join(tmpDir, 'myworkspace2.code-workspace'));
        newContent = (0, workspaces_js_1.rewriteWorkspaceFileForNewLocation)(newContent, origConfigPath, false, workspaceConfigPath, resources_js_1.extUriBiasedIgnorePathCase);
        ws = JSON.parse(newContent);
        assert_1.default.strictEqual(ws.folders.length, 3);
        assertPathEquals(ws.folders[0].path, folder1);
        assertPathEquals(ws.folders[1].path, 'inside');
        assertPathEquals(ws.folders[2].path, 'inside/somefolder');
        origConfigPath = workspaceConfigPath;
        workspaceConfigPath = uri_js_1.URI.file(path.join(tmpDir, 'other', 'myworkspace2.code-workspace'));
        newContent = (0, workspaces_js_1.rewriteWorkspaceFileForNewLocation)(newContent, origConfigPath, false, workspaceConfigPath, resources_js_1.extUriBiasedIgnorePathCase);
        ws = JSON.parse(newContent);
        assert_1.default.strictEqual(ws.folders.length, 3);
        assertPathEquals(ws.folders[0].path, folder1);
        assertPathEquals(ws.folders[1].path, '../inside');
        assertPathEquals(ws.folders[2].path, '../inside/somefolder');
        origConfigPath = workspaceConfigPath;
        workspaceConfigPath = uri_js_1.URI.parse('foo://foo/bar/myworkspace2.code-workspace');
        newContent = (0, workspaces_js_1.rewriteWorkspaceFileForNewLocation)(newContent, origConfigPath, false, workspaceConfigPath, resources_js_1.extUriBiasedIgnorePathCase);
        ws = JSON.parse(newContent);
        assert_1.default.strictEqual(ws.folders.length, 3);
        assert_1.default.strictEqual(ws.folders[0].uri, uri_js_1.URI.file(folder1).toString(true));
        assert_1.default.strictEqual(ws.folders[1].uri, uri_js_1.URI.file(tmpInsideDir).toString(true));
        assert_1.default.strictEqual(ws.folders[2].uri, uri_js_1.URI.file(path.join(tmpInsideDir, 'somefolder')).toString(true));
        fs.unlinkSync(firstConfigPath);
    });
    test('rewriteWorkspaceFileForNewLocation (preserves comments)', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir, path.join(tmpDir, 'somefolder')]);
        const workspaceConfigPath = uri_js_1.URI.file(path.join(tmpDir, `myworkspace.${Date.now()}.${workspace_js_1.WORKSPACE_EXTENSION}`));
        let origContent = fs.readFileSync(workspace.configPath.fsPath).toString();
        origContent = `// this is a comment\n${origContent}`;
        const newContent = (0, workspaces_js_1.rewriteWorkspaceFileForNewLocation)(origContent, workspace.configPath, false, workspaceConfigPath, resources_js_1.extUriBiasedIgnorePathCase);
        assert_1.default.strictEqual(0, newContent.indexOf('// this is a comment'));
        await service.deleteUntitledWorkspace(workspace);
    });
    test('rewriteWorkspaceFileForNewLocation (preserves forward slashes)', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir, path.join(tmpDir, 'somefolder')]);
        const workspaceConfigPath = uri_js_1.URI.file(path.join(tmpDir, `myworkspace.${Date.now()}.${workspace_js_1.WORKSPACE_EXTENSION}`));
        let origContent = fs.readFileSync(workspace.configPath.fsPath).toString();
        origContent = origContent.replace(/[\\]/g, '/'); // convert backslash to slash
        const newContent = (0, workspaces_js_1.rewriteWorkspaceFileForNewLocation)(origContent, workspace.configPath, false, workspaceConfigPath, resources_js_1.extUriBiasedIgnorePathCase);
        const ws = JSON.parse(newContent);
        assert_1.default.ok(ws.folders.every(f => f.path.indexOf('\\') < 0));
        await service.deleteUntitledWorkspace(workspace);
    });
    (!platform_js_1.isWindows ? test.skip : test)('rewriteWorkspaceFileForNewLocation (unc paths)', async () => {
        const workspaceLocation = path.join(tmpDir, 'wsloc');
        const folder1Location = 'x:\\foo';
        const folder2Location = '\\\\server\\share2\\some\\path';
        const folder3Location = path.join(workspaceLocation, 'inner', 'more');
        const workspace = await createUntitledWorkspace([folder1Location, folder2Location, folder3Location]);
        const workspaceConfigPath = uri_js_1.URI.file(path.join(workspaceLocation, `myworkspace.${Date.now()}.${workspace_js_1.WORKSPACE_EXTENSION}`));
        const origContent = fs.readFileSync(workspace.configPath.fsPath).toString();
        const newContent = (0, workspaces_js_1.rewriteWorkspaceFileForNewLocation)(origContent, workspace.configPath, true, workspaceConfigPath, resources_js_1.extUriBiasedIgnorePathCase);
        const ws = JSON.parse(newContent);
        assertPathEquals(ws.folders[0].path, folder1Location);
        assertPathEquals(ws.folders[1].path, folder2Location);
        assertPathEquals(ws.folders[2].path, 'inner/more');
        await service.deleteUntitledWorkspace(workspace);
    });
    test('deleteUntitledWorkspace (untitled)', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir]);
        assert_1.default.ok(fs.existsSync(workspace.configPath.fsPath));
        await service.deleteUntitledWorkspace(workspace);
        assert_1.default.ok(!fs.existsSync(workspace.configPath.fsPath));
    });
    test('deleteUntitledWorkspace (saved)', async () => {
        const workspace = await createUntitledWorkspace([cwd, tmpDir]);
        await service.deleteUntitledWorkspace(workspace);
    });
    test('getUntitledWorkspace', async function () {
        await service.initialize();
        let untitled = service.getUntitledWorkspaces();
        assert_1.default.strictEqual(untitled.length, 0);
        const untitledOne = await createUntitledWorkspace([cwd, tmpDir]);
        assert_1.default.ok(fs.existsSync(untitledOne.configPath.fsPath));
        await service.initialize();
        untitled = service.getUntitledWorkspaces();
        assert_1.default.strictEqual(1, untitled.length);
        assert_1.default.strictEqual(untitledOne.id, untitled[0].workspace.id);
        await service.deleteUntitledWorkspace(untitledOne);
        await service.initialize();
        untitled = service.getUntitledWorkspaces();
        assert_1.default.strictEqual(0, untitled.length);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
