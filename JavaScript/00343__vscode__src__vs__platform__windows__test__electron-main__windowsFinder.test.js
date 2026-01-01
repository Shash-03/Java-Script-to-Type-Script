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
const event_js_1 = require("../../../../base/common/event.js");
const path_js_1 = require("../../../../base/common/path.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const windowsFinder_js_1 = require("../../electron-main/windowsFinder.js");
const workspaces_js_1 = require("../../../workspaces/common/workspaces.js");
const network_js_1 = require("../../../../base/common/network.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
suite('WindowsFinder', () => {
    const fixturesFolder = network_js_1.FileAccess.asFileUri('vs/platform/windows/test/electron-main/fixtures').fsPath;
    const testWorkspace = {
        id: Date.now().toString(),
        configPath: uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'workspaces.json'))
    };
    const testWorkspaceFolders = (0, workspaces_js_1.toWorkspaceFolders)([{ path: (0, path_js_1.join)(fixturesFolder, 'vscode_workspace_1_folder') }, { path: (0, path_js_1.join)(fixturesFolder, 'vscode_workspace_2_folder') }], testWorkspace.configPath, resources_js_1.extUriBiasedIgnorePathCase);
    const localWorkspaceResolver = async (workspace) => { return workspace === testWorkspace ? { id: testWorkspace.id, configPath: workspace.configPath, folders: testWorkspaceFolders } : undefined; };
    function createTestCodeWindow(options) {
        return new class {
            constructor() {
                this.onWillLoad = event_js_1.Event.None;
                this.onDidMaximize = event_js_1.Event.None;
                this.onDidUnmaximize = event_js_1.Event.None;
                this.onDidTriggerSystemContextMenu = event_js_1.Event.None;
                this.onDidSignalReady = event_js_1.Event.None;
                this.onDidClose = event_js_1.Event.None;
                this.onDidDestroy = event_js_1.Event.None;
                this.onDidEnterFullScreen = event_js_1.Event.None;
                this.onDidLeaveFullScreen = event_js_1.Event.None;
                this.whenClosedOrLoaded = Promise.resolve();
                this.id = -1;
                this.win = null;
                this.openedWorkspace = options.openedFolderUri ? { id: '', uri: options.openedFolderUri } : options.openedWorkspace;
                this.isExtensionDevelopmentHost = false;
                this.isExtensionTestHost = false;
                this.lastFocusTime = options.lastFocusTime;
                this.isFullScreen = false;
                this.isReady = true;
            }
            ready() { throw new Error('Method not implemented.'); }
            setReady() { throw new Error('Method not implemented.'); }
            addTabbedWindow(window) { throw new Error('Method not implemented.'); }
            load(config, options) { throw new Error('Method not implemented.'); }
            reload(cli) { throw new Error('Method not implemented.'); }
            focus(options) { throw new Error('Method not implemented.'); }
            close() { throw new Error('Method not implemented.'); }
            getBounds() { throw new Error('Method not implemented.'); }
            send(channel, ...args) { throw new Error('Method not implemented.'); }
            sendWhenReady(channel, token, ...args) { throw new Error('Method not implemented.'); }
            toggleFullScreen() { throw new Error('Method not implemented.'); }
            setRepresentedFilename(name) { throw new Error('Method not implemented.'); }
            getRepresentedFilename() { throw new Error('Method not implemented.'); }
            setDocumentEdited(edited) { throw new Error('Method not implemented.'); }
            isDocumentEdited() { throw new Error('Method not implemented.'); }
            updateTouchBar(items) { throw new Error('Method not implemented.'); }
            serializeWindowState() { throw new Error('Method not implemented'); }
            updateWindowControls(options) { throw new Error('Method not implemented.'); }
            notifyZoomLevel(level) { throw new Error('Method not implemented.'); }
            matches(webContents) { throw new Error('Method not implemented.'); }
            dispose() { }
        };
    }
    const vscodeFolderWindow = createTestCodeWindow({ lastFocusTime: 1, openedFolderUri: uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'vscode_folder')) });
    const lastActiveWindow = createTestCodeWindow({ lastFocusTime: 3, openedFolderUri: undefined });
    const noVscodeFolderWindow = createTestCodeWindow({ lastFocusTime: 2, openedFolderUri: uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'no_vscode_folder')) });
    const windows = [
        vscodeFolderWindow,
        lastActiveWindow,
        noVscodeFolderWindow,
    ];
    test('New window without folder when no windows exist', async () => {
        assert_1.default.strictEqual(await (0, windowsFinder_js_1.findWindowOnFile)([], uri_js_1.URI.file('nonexisting'), localWorkspaceResolver), undefined);
        assert_1.default.strictEqual(await (0, windowsFinder_js_1.findWindowOnFile)([], uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'no_vscode_folder', 'file.txt')), localWorkspaceResolver), undefined);
    });
    test('Existing window with folder', async () => {
        assert_1.default.strictEqual(await (0, windowsFinder_js_1.findWindowOnFile)(windows, uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'no_vscode_folder', 'file.txt')), localWorkspaceResolver), noVscodeFolderWindow);
        assert_1.default.strictEqual(await (0, windowsFinder_js_1.findWindowOnFile)(windows, uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'vscode_folder', 'file.txt')), localWorkspaceResolver), vscodeFolderWindow);
        const window = createTestCodeWindow({ lastFocusTime: 1, openedFolderUri: uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'vscode_folder', 'nested_folder')) });
        assert_1.default.strictEqual(await (0, windowsFinder_js_1.findWindowOnFile)([window], uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'vscode_folder', 'nested_folder', 'subfolder', 'file.txt')), localWorkspaceResolver), window);
    });
    test('More specific existing window wins', async () => {
        const window = createTestCodeWindow({ lastFocusTime: 2, openedFolderUri: uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'no_vscode_folder')) });
        const nestedFolderWindow = createTestCodeWindow({ lastFocusTime: 1, openedFolderUri: uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'no_vscode_folder', 'nested_folder')) });
        assert_1.default.strictEqual(await (0, windowsFinder_js_1.findWindowOnFile)([window, nestedFolderWindow], uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'no_vscode_folder', 'nested_folder', 'subfolder', 'file.txt')), localWorkspaceResolver), nestedFolderWindow);
    });
    test('Workspace folder wins', async () => {
        const window = createTestCodeWindow({ lastFocusTime: 1, openedWorkspace: testWorkspace });
        assert_1.default.strictEqual(await (0, windowsFinder_js_1.findWindowOnFile)([window], uri_js_1.URI.file((0, path_js_1.join)(fixturesFolder, 'vscode_workspace_2_folder', 'nested_vscode_folder', 'subfolder', 'file.txt')), localWorkspaceResolver), window);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
