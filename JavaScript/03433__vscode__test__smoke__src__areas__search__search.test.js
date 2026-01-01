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
Object.defineProperty(exports, "__esModule", { value: true });
exports.setup = setup;
const cp = __importStar(require("child_process"));
const utils_1 = require("../../utils");
function setup(logger) {
    describe('Search', () => {
        // Shared before/after handling
        (0, utils_1.installAllHandlers)(logger);
        after(function () {
            const app = this.app;
            (0, utils_1.retry)(async () => cp.execSync('git checkout . --quiet', { cwd: app.workspacePathOrFolder }), 0, 5);
            (0, utils_1.retry)(async () => cp.execSync('git reset --hard HEAD --quiet', { cwd: app.workspacePathOrFolder }), 0, 5);
        });
        it('verifies the sidebar moves to the right', async function () {
            const app = this.app;
            await app.workbench.search.openSearchViewlet();
            await app.code.dispatchKeybinding('PageUp', async () => {
                await app.workbench.search.hasActivityBarMoved();
            });
            await app.code.dispatchKeybinding('PageUp', async () => {
                await app.workbench.search.hasActivityBarMoved();
            });
        });
        it('searches for body & checks for correct result number', async function () {
            const app = this.app;
            await app.workbench.search.openSearchViewlet();
            await app.workbench.search.searchFor('body');
            await app.workbench.search.waitForResultText('6 results in 3 files');
        });
        it('searches only for *.js files & checks for correct result number', async function () {
            const app = this.app;
            try {
                await app.workbench.search.setFilesToIncludeText('*.js');
                await app.workbench.search.searchFor('body');
                await app.workbench.search.showQueryDetails();
                await app.workbench.search.waitForResultText('4 results in 1 file');
            }
            finally {
                await app.workbench.search.setFilesToIncludeText('');
                await app.workbench.search.hideQueryDetails();
            }
        });
        it('dismisses result & checks for correct result number', async function () {
            const app = this.app;
            await app.workbench.search.searchFor('body');
            await app.workbench.search.waitForResultText('6 results in 3 files');
            await app.workbench.search.removeFileMatch('app.js', '2 results in 2 files');
        });
        it.skip('replaces first search result with a replace term', async function () {
            const app = this.app;
            await app.workbench.search.searchFor('body');
            await app.workbench.search.waitForResultText('6 results in 3 files');
            await app.workbench.search.expandReplace();
            await app.workbench.search.setReplaceText('ydob');
            await app.workbench.search.replaceFileMatch('app.js', '2 results in 2 files');
            await app.workbench.search.searchFor('ydob');
            await app.workbench.search.waitForResultText('4 results in 1 file');
            await app.workbench.search.setReplaceText('body');
            await app.workbench.search.replaceFileMatch('app.js', '0 results in 0 files');
            await app.workbench.search.waitForResultText('0 results in 0 files');
        });
    });
    describe('Quick Open', () => {
        // Shared before/after handling
        (0, utils_1.installAllHandlers)(logger);
        it('quick open search produces correct result', async function () {
            const app = this.app;
            const expectedNames = [
                '.eslintrc.json',
                'tasks.json',
                'settings.json',
                'app.js',
                'index.js',
                'users.js',
                'package.json',
                'jsconfig.json'
            ];
            await app.workbench.quickaccess.openFileQuickAccessAndWait('.js', 8);
            await app.workbench.quickinput.waitForQuickInputElements(names => expectedNames.every(expectedName => names.some(name => expectedName === name)));
            await app.workbench.quickinput.closeQuickInput();
        });
        it('quick open respects fuzzy matching', async function () {
            const app = this.app;
            const expectedNames = [
                'tasks.json',
                'app.js',
                'package.json'
            ];
            await app.workbench.quickaccess.openFileQuickAccessAndWait('a.s', 3);
            await app.workbench.quickinput.waitForQuickInputElements(names => expectedNames.every(expectedName => names.some(name => expectedName === name)));
            await app.workbench.quickinput.closeQuickInput();
        });
    });
}
