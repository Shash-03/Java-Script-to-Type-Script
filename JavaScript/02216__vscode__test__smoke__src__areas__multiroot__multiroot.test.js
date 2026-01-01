"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.setup = setup;
const fs_1 = require("fs");
const path_1 = require("path");
const utils_1 = require("../../utils");
function toUri(path) {
    if (process.platform === 'win32') {
        return `${path.replace(/\\/g, '/')}`;
    }
    return `${path}`;
}
function createWorkspaceFile(workspacePath) {
    const workspaceFilePath = (0, path_1.join)((0, path_1.dirname)(workspacePath), 'smoketest.code-workspace');
    const workspace = {
        folders: [
            { path: toUri((0, path_1.join)(workspacePath, 'public')) },
            { path: toUri((0, path_1.join)(workspacePath, 'routes')) },
            { path: toUri((0, path_1.join)(workspacePath, 'views')) }
        ],
        settings: {
            'workbench.startupEditor': 'none',
            'workbench.enableExperiments': false,
            'typescript.disableAutomaticTypeAcquisition': true,
            'json.schemaDownload.enable': false,
            'npm.fetchOnlinePackageInfo': false,
            'npm.autoDetect': 'off',
            'workbench.editor.languageDetection': false,
            'workbench.localHistory.enabled': false
        }
    };
    (0, fs_1.writeFileSync)(workspaceFilePath, JSON.stringify(workspace, null, '\t'));
    return workspaceFilePath;
}
function setup(logger) {
    describe('Multiroot', () => {
        // Shared before/after handling
        (0, utils_1.installAllHandlers)(logger, opts => {
            const workspacePath = createWorkspaceFile(opts.workspacePath);
            return { ...opts, workspacePath };
        });
        it('shows results from all folders', async function () {
            const app = this.app;
            const expectedNames = [
                'index.js',
                'users.js',
                'style.css',
                'error.pug',
                'index.pug',
                'layout.pug'
            ];
            await app.workbench.quickaccess.openFileQuickAccessAndWait('*.*', 6);
            await app.workbench.quickinput.waitForQuickInputElements(names => expectedNames.every(expectedName => names.some(name => expectedName === name)));
            await app.workbench.quickinput.closeQuickInput();
        });
        it('shows workspace name in title', async function () {
            const app = this.app;
            await app.code.waitForTitle(title => /smoketest \(Workspace\)/i.test(title));
        });
    });
}
