"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TerminalNativeContribution = void 0;
const globals_js_1 = require("../../../../base/parts/sandbox/electron-browser/globals.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const terminalRemote_js_1 = require("./terminalRemote.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
class TerminalNativeContribution extends lifecycle_js_1.Disposable {
    constructor(_fileService, _terminalService, remoteAgentService, nativeHostService) {
        super();
        this._fileService = _fileService;
        this._terminalService = _terminalService;
        globals_js_1.ipcRenderer.on('vscode:openFiles', (_, ...args) => { this._onOpenFileRequest(args[0]); });
        this._register(nativeHostService.onDidResumeOS(() => this._onOsResume()));
        this._terminalService.setNativeDelegate({
            getWindowCount: () => nativeHostService.getWindowCount()
        });
        const connection = remoteAgentService.getConnection();
        if (connection && connection.remoteAuthority) {
            (0, terminalRemote_js_1.registerRemoteContributions)();
        }
    }
    _onOsResume() {
        for (const instance of this._terminalService.instances) {
            instance.xterm?.forceRedraw();
        }
    }
    async _onOpenFileRequest(request) {
        // if the request to open files is coming in from the integrated terminal (identified though
        // the termProgram variable) and we are instructed to wait for editors close, wait for the
        // marker file to get deleted and then focus back to the integrated terminal.
        if (request.termProgram === 'vscode' && request.filesToWait) {
            const waitMarkerFileUri = uri_js_1.URI.revive(request.filesToWait.waitMarkerFileUri);
            await this._whenFileDeleted(waitMarkerFileUri);
            // Focus active terminal
            this._terminalService.activeInstance?.focus();
        }
    }
    _whenFileDeleted(path) {
        // Complete when wait marker file is deleted
        return new Promise(resolve => {
            let running = false;
            const interval = (0, dom_js_1.disposableWindowInterval)((0, dom_js_1.getActiveWindow)(), async () => {
                if (!running) {
                    running = true;
                    const exists = await this._fileService.exists(path);
                    running = false;
                    if (!exists) {
                        interval.dispose();
                        resolve(undefined);
                    }
                }
            }, 1000);
        });
    }
}
exports.TerminalNativeContribution = TerminalNativeContribution;
