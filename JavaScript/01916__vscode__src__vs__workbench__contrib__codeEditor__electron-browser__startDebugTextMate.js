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
const nls = __importStar(require("../../../../nls.js"));
const range_js_1 = require("../../../../editor/common/core/range.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
const textMateTokenizationFeature_js_1 = require("../../../services/textMate/browser/textMateTokenizationFeature.js");
const model_js_1 = require("../../../../editor/common/services/model.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const uuid_js_1 = require("../../../../base/common/uuid.js");
const codeEditorService_js_1 = require("../../../../editor/browser/services/codeEditorService.js");
const uint_js_1 = require("../../../../base/common/uint.js");
const host_js_1 = require("../../../services/host/browser/host.js");
const environmentService_js_1 = require("../../../services/environment/electron-browser/environmentService.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const files_js_1 = require("../../../../platform/files/common/files.js");
class StartDebugTextMate extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'editor.action.startDebugTextMate',
            title: nls.localize2('startDebugTextMate', "Start TextMate Syntax Grammar Logging"),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true
        });
    }
    _getOrCreateModel(modelService) {
        const model = modelService.getModel(StartDebugTextMate.resource);
        if (model) {
            return model;
        }
        return modelService.createModel('', null, StartDebugTextMate.resource);
    }
    _append(model, str) {
        const lineCount = model.getLineCount();
        model.applyEdits([{
                range: new range_js_1.Range(lineCount, uint_js_1.Constants.MAX_SAFE_SMALL_INTEGER, lineCount, uint_js_1.Constants.MAX_SAFE_SMALL_INTEGER),
                text: str
            }]);
    }
    async run(accessor) {
        const textMateService = accessor.get(textMateTokenizationFeature_js_1.ITextMateTokenizationService);
        const modelService = accessor.get(model_js_1.IModelService);
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const codeEditorService = accessor.get(codeEditorService_js_1.ICodeEditorService);
        const hostService = accessor.get(host_js_1.IHostService);
        const environmentService = accessor.get(environmentService_js_1.INativeWorkbenchEnvironmentService);
        const loggerService = accessor.get(log_js_1.ILoggerService);
        const fileService = accessor.get(files_js_1.IFileService);
        const pathInTemp = (0, resources_js_1.joinPath)(environmentService.tmpDir, `vcode-tm-log-${(0, uuid_js_1.generateUuid)()}.txt`);
        await fileService.createFile(pathInTemp);
        const logger = loggerService.createLogger(pathInTemp, { name: 'debug textmate' });
        const model = this._getOrCreateModel(modelService);
        const append = (str) => {
            this._append(model, str + '\n');
            scrollEditor();
            logger.info(str);
            logger.flush();
        };
        await hostService.openWindow([{ fileUri: pathInTemp }], { forceNewWindow: true });
        const textEditorPane = await editorService.openEditor({
            resource: model.uri,
            options: { pinned: true }
        });
        if (!textEditorPane) {
            return;
        }
        const scrollEditor = () => {
            const editors = codeEditorService.listCodeEditors();
            for (const editor of editors) {
                if (editor.hasModel()) {
                    if (editor.getModel().uri.toString() === StartDebugTextMate.resource.toString()) {
                        editor.revealLine(editor.getModel().getLineCount());
                    }
                }
            }
        };
        append(`// Open the file you want to test to the side and watch here`);
        append(`// Output mirrored at ${pathInTemp}`);
        textMateService.startDebugMode((str) => {
            this._append(model, str + '\n');
            scrollEditor();
            logger.info(str);
            logger.flush();
        }, () => {
        });
    }
}
StartDebugTextMate.resource = uri_js_1.URI.parse(`inmemory:///tm-log.txt`);
(0, actions_js_1.registerAction2)(StartDebugTextMate);
