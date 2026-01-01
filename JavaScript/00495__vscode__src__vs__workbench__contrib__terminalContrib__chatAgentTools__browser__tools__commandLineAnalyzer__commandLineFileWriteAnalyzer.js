"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommandLineFileWriteAnalyzer = void 0;
const lifecycle_js_1 = require("../../../../../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../../../../../base/common/uri.js");
const path_js_1 = require("../../../../../../../base/common/path.js");
const nls_js_1 = require("../../../../../../../nls.js");
const terminalChatAgentToolsConfiguration_js_1 = require("../../../common/terminalChatAgentToolsConfiguration.js");
const treeSitterCommandParser_js_1 = require("../../treeSitterCommandParser.js");
const platform_js_1 = require("../../../../../../../base/common/platform.js");
const types_js_1 = require("../../../../../../../base/common/types.js");
const nullDevice = Symbol('null device');
class CommandLineFileWriteAnalyzer extends lifecycle_js_1.Disposable {
    constructor(_treeSitterCommandParser, _log, _configurationService, _labelService, _workspaceContextService) {
        super();
        this._treeSitterCommandParser = _treeSitterCommandParser;
        this._log = _log;
        this._configurationService = _configurationService;
        this._labelService = _labelService;
        this._workspaceContextService = _workspaceContextService;
    }
    async analyze(options) {
        let fileWrites;
        try {
            fileWrites = await this._getFileWrites(options);
        }
        catch (e) {
            console.error(e);
            this._log('Failed to get file writes via grammar', options.treeSitterLanguage);
            return {
                isAutoApproveAllowed: false
            };
        }
        return this._getResult(options, fileWrites);
    }
    async _getFileWrites(options) {
        let fileWrites = [];
        const capturedFileWrites = (await this._treeSitterCommandParser.getFileWrites(options.treeSitterLanguage, options.commandLine))
            .map(this._mapNullDevice.bind(this, options));
        if (capturedFileWrites.length) {
            const cwd = options.cwd;
            if (cwd) {
                this._log('Detected cwd', cwd.toString());
                fileWrites = capturedFileWrites.map(e => {
                    if (e === nullDevice) {
                        return e;
                    }
                    const isAbsolute = options.os === platform_js_1.OperatingSystem.Windows ? path_js_1.win32.isAbsolute(e) : path_js_1.posix.isAbsolute(e);
                    if (isAbsolute) {
                        return uri_js_1.URI.file(e);
                    }
                    else {
                        return uri_js_1.URI.joinPath(cwd, e);
                    }
                });
            }
            else {
                this._log('Cwd could not be detected');
                fileWrites = capturedFileWrites;
            }
        }
        this._log('File writes detected', fileWrites.map(e => e.toString()));
        return fileWrites;
    }
    _mapNullDevice(options, rawFileWrite) {
        if (options.treeSitterLanguage === treeSitterCommandParser_js_1.TreeSitterCommandParserLanguage.PowerShell) {
            return rawFileWrite === '$null'
                ? nullDevice
                : rawFileWrite;
        }
        return rawFileWrite === '/dev/null'
            ? nullDevice
            : rawFileWrite;
    }
    _getResult(options, fileWrites) {
        let isAutoApproveAllowed = true;
        if (fileWrites.length > 0) {
            const blockDetectedFileWrites = this._configurationService.getValue(terminalChatAgentToolsConfiguration_js_1.TerminalChatAgentToolsSettingId.BlockDetectedFileWrites);
            switch (blockDetectedFileWrites) {
                case 'all': {
                    isAutoApproveAllowed = false;
                    this._log('File writes blocked due to "all" setting');
                    break;
                }
                case 'outsideWorkspace': {
                    const workspaceFolders = this._workspaceContextService.getWorkspace().folders;
                    if (workspaceFolders.length > 0) {
                        for (const fileWrite of fileWrites) {
                            if (fileWrite === nullDevice) {
                                this._log('File write to null device allowed', uri_js_1.URI.isUri(fileWrite) ? fileWrite.toString() : fileWrite);
                                continue;
                            }
                            if ((0, types_js_1.isString)(fileWrite)) {
                                const isAbsolute = options.os === platform_js_1.OperatingSystem.Windows ? path_js_1.win32.isAbsolute(fileWrite) : path_js_1.posix.isAbsolute(fileWrite);
                                if (!isAbsolute) {
                                    isAutoApproveAllowed = false;
                                    this._log('File write blocked due to unknown terminal cwd', fileWrite);
                                    break;
                                }
                            }
                            const fileUri = uri_js_1.URI.isUri(fileWrite) ? fileWrite : uri_js_1.URI.file(fileWrite);
                            // TODO: Handle command substitutions/complex destinations properly https://github.com/microsoft/vscode/issues/274167
                            // TODO: Handle environment variables properly https://github.com/microsoft/vscode/issues/274166
                            if (fileUri.fsPath.match(/[$\(\){}]/)) {
                                isAutoApproveAllowed = false;
                                this._log('File write blocked due to likely containing a variable', fileUri.toString());
                                break;
                            }
                            const isInsideWorkspace = workspaceFolders.some(folder => folder.uri.scheme === fileUri.scheme &&
                                (fileUri.path.startsWith(folder.uri.path + '/') || fileUri.path === folder.uri.path));
                            if (!isInsideWorkspace) {
                                isAutoApproveAllowed = false;
                                this._log('File write blocked outside workspace', fileUri.toString());
                                break;
                            }
                        }
                    }
                    else {
                        // No workspace folders, allow safe null device paths even without workspace
                        const hasOnlyNullDevices = fileWrites.every(fw => fw === nullDevice);
                        if (!hasOnlyNullDevices) {
                            isAutoApproveAllowed = false;
                            this._log('File writes blocked - no workspace folders');
                        }
                    }
                    break;
                }
                case 'never':
                default: {
                    break;
                }
            }
        }
        const disclaimers = [];
        if (fileWrites.length > 0) {
            const fileWritesList = fileWrites.map(fw => `\`${uri_js_1.URI.isUri(fw) ? this._labelService.getUriLabel(fw) : fw === nullDevice ? '/dev/null' : fw.toString()}\``).join(', ');
            if (!isAutoApproveAllowed) {
                disclaimers.push((0, nls_js_1.localize)('runInTerminal.fileWriteBlockedDisclaimer', 'File write operations detected that cannot be auto approved: {0}', fileWritesList));
            }
            else {
                disclaimers.push((0, nls_js_1.localize)('runInTerminal.fileWriteDisclaimer', 'File write operations detected: {0}', fileWritesList));
            }
        }
        return {
            isAutoApproveAllowed,
            disclaimers,
        };
    }
}
exports.CommandLineFileWriteAnalyzer = CommandLineFileWriteAnalyzer;
