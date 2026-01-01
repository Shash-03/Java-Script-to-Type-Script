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
exports.spawnCli = spawnCli;
exports.createServer = createServer;
const os = __importStar(require("os"));
const fs = __importStar(require("fs"));
const network_js_1 = require("../../base/common/network.js");
const remoteExtensionHostAgentCli_js_1 = require("./remoteExtensionHostAgentCli.js");
const remoteExtensionHostAgentServer_js_1 = require("./remoteExtensionHostAgentServer.js");
const argv_js_1 = require("../../platform/environment/node/argv.js");
const path_js_1 = require("../../base/common/path.js");
const perf_hooks_1 = require("perf_hooks");
const serverEnvironmentService_js_1 = require("./serverEnvironmentService.js");
const product_js_1 = __importDefault(require("../../platform/product/common/product.js"));
const perf = __importStar(require("../../base/common/performance.js"));
perf.mark('code/server/codeLoaded');
global.vscodeServerCodeLoadedTime = perf_hooks_1.performance.now();
const errorReporter = {
    onMultipleValues: (id, usedValue) => {
        console.error(`Option '${id}' can only be defined once. Using value ${usedValue}.`);
    },
    onEmptyValue: (id) => {
        console.error(`Ignoring option '${id}': Value must not be empty.`);
    },
    onUnknownOption: (id) => {
        console.error(`Ignoring option '${id}': not supported for server.`);
    },
    onDeprecatedOption: (deprecatedOption, message) => {
        console.warn(`Option '${deprecatedOption}' is deprecated: ${message}`);
    }
};
const args = (0, argv_js_1.parseArgs)(process.argv.slice(2), serverEnvironmentService_js_1.serverOptions, errorReporter);
const REMOTE_DATA_FOLDER = args['server-data-dir'] || process.env['VSCODE_AGENT_FOLDER'] || (0, path_js_1.join)(os.homedir(), product_js_1.default.serverDataFolderName || '.vscode-remote');
const USER_DATA_PATH = (0, path_js_1.join)(REMOTE_DATA_FOLDER, 'data');
const APP_SETTINGS_HOME = (0, path_js_1.join)(USER_DATA_PATH, 'User');
const GLOBAL_STORAGE_HOME = (0, path_js_1.join)(APP_SETTINGS_HOME, 'globalStorage');
const LOCAL_HISTORY_HOME = (0, path_js_1.join)(APP_SETTINGS_HOME, 'History');
const MACHINE_SETTINGS_HOME = (0, path_js_1.join)(USER_DATA_PATH, 'Machine');
args['user-data-dir'] = USER_DATA_PATH;
const APP_ROOT = (0, path_js_1.dirname)(network_js_1.FileAccess.asFileUri('').fsPath);
const BUILTIN_EXTENSIONS_FOLDER_PATH = (0, path_js_1.join)(APP_ROOT, 'extensions');
args['builtin-extensions-dir'] = BUILTIN_EXTENSIONS_FOLDER_PATH;
args['extensions-dir'] = args['extensions-dir'] || (0, path_js_1.join)(REMOTE_DATA_FOLDER, 'extensions');
[REMOTE_DATA_FOLDER, args['extensions-dir'], USER_DATA_PATH, APP_SETTINGS_HOME, MACHINE_SETTINGS_HOME, GLOBAL_STORAGE_HOME, LOCAL_HISTORY_HOME].forEach(f => {
    try {
        if (!fs.existsSync(f)) {
            fs.mkdirSync(f, { mode: 0o700, recursive: true });
        }
    }
    catch (err) {
        console.error(err);
    }
});
/**
 * invoked by server-main.js
 */
function spawnCli() {
    (0, remoteExtensionHostAgentCli_js_1.run)(args, REMOTE_DATA_FOLDER, serverEnvironmentService_js_1.serverOptions);
}
/**
 * invoked by server-main.js
 */
function createServer(address) {
    return (0, remoteExtensionHostAgentServer_js_1.createServer)(address, args, REMOTE_DATA_FOLDER);
}
