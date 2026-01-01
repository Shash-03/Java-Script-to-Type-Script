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
exports.CSSDevelopmentService = exports.ICSSDevelopmentService = void 0;
const child_process_1 = require("child_process");
const path_js_1 = require("../../../base/common/path.js");
const network_js_1 = require("../../../base/common/network.js");
const stopwatch_js_1 = require("../../../base/common/stopwatch.js");
const instantiation_js_1 = require("../../instantiation/common/instantiation.js");
exports.ICSSDevelopmentService = (0, instantiation_js_1.createDecorator)('ICSSDevelopmentService');
class CSSDevelopmentService {
    constructor(envService, logService) {
        this.envService = envService;
        this.logService = logService;
    }
    get isEnabled() {
        return !this.envService.isBuilt;
    }
    getCssModules() {
        this._cssModules ?? (this._cssModules = this.computeCssModules());
        return this._cssModules;
    }
    async computeCssModules() {
        if (!this.isEnabled) {
            return [];
        }
        const rg = await Promise.resolve().then(() => __importStar(require('@vscode/ripgrep')));
        return await new Promise((resolve) => {
            const sw = stopwatch_js_1.StopWatch.create();
            const chunks = [];
            const basePath = network_js_1.FileAccess.asFileUri('').fsPath;
            const process = (0, child_process_1.spawn)(rg.rgPath, ['-g', '**/*.css', '--files', '--no-ignore', basePath], {});
            process.stdout.on('data', data => {
                chunks.push(data);
            });
            process.on('error', err => {
                this.logService.error('[CSS_DEV] FAILED to compute CSS data', err);
                resolve([]);
            });
            process.on('close', () => {
                const data = Buffer.concat(chunks).toString('utf8');
                const result = data.split('\n').filter(Boolean).map(path => (0, path_js_1.relative)(basePath, path).replace(/\\/g, '/')).filter(Boolean).sort();
                if (result.some(path => path.indexOf('vs/') !== 0)) {
                    this.logService.error(`[CSS_DEV] Detected invalid paths in css modules, raw output: ${data}`);
                }
                resolve(result);
                this.logService.info(`[CSS_DEV] DONE, ${result.length} css modules (${Math.round(sw.elapsed())}ms)`);
            });
        });
    }
}
exports.CSSDevelopmentService = CSSDevelopmentService;
