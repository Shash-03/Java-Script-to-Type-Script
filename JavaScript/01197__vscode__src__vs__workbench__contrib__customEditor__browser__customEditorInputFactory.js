"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComplexCustomWorkingCopyEditorHandler = exports.CustomEditorInputSerializer = void 0;
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../base/common/network.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const customEditorInput_js_1 = require("./customEditorInput.js");
const notebookEditorInput_js_1 = require("../../notebook/common/notebookEditorInput.js");
const webview_js_1 = require("../../webview/browser/webview.js");
const webviewEditorInputSerializer_js_1 = require("../../webviewPanel/browser/webviewEditorInputSerializer.js");
class CustomEditorInputSerializer extends webviewEditorInputSerializer_js_1.WebviewEditorInputSerializer {
    constructor(webviewWorkbenchService, _instantiationService, _webviewService) {
        super(webviewWorkbenchService);
        this._instantiationService = _instantiationService;
        this._webviewService = _webviewService;
    }
    serialize(input) {
        const dirty = input.isDirty();
        const data = {
            ...this.toJson(input),
            editorResource: input.resource.toJSON(),
            dirty,
            backupId: dirty ? input.backupId : undefined,
        };
        try {
            return JSON.stringify(data);
        }
        catch {
            return undefined;
        }
    }
    fromJson(data) {
        return {
            ...super.fromJson(data),
            editorResource: uri_js_1.URI.from(data.editorResource),
            dirty: data.dirty,
        };
    }
    deserialize(_instantiationService, serializedEditorInput) {
        const data = this.fromJson(JSON.parse(serializedEditorInput));
        const webview = reviveWebview(this._webviewService, data);
        const customInput = this._instantiationService.createInstance(customEditorInput_js_1.CustomEditorInput, {
            resource: data.editorResource,
            viewType: data.viewType,
            webviewTitle: data.title,
            iconPath: data.iconPath,
        }, webview, { startsDirty: data.dirty, backupId: data.backupId });
        if (typeof data.group === 'number') {
            customInput.updateGroup(data.group);
        }
        return customInput;
    }
}
exports.CustomEditorInputSerializer = CustomEditorInputSerializer;
CustomEditorInputSerializer.ID = customEditorInput_js_1.CustomEditorInput.typeId;
function reviveWebview(webviewService, data) {
    const webview = webviewService.createWebviewOverlay({
        providedViewType: data.viewType,
        origin: data.origin,
        title: data.title,
        options: {
            purpose: webview_js_1.WebviewContentPurpose.CustomEditor,
            enableFindWidget: data.webviewOptions.enableFindWidget,
            retainContextWhenHidden: data.webviewOptions.retainContextWhenHidden,
        },
        contentOptions: data.contentOptions,
        extension: data.extension,
    });
    webview.state = data.state;
    return webview;
}
class ComplexCustomWorkingCopyEditorHandler extends lifecycle_js_1.Disposable {
    constructor(_instantiationService, _workingCopyEditorService, _workingCopyBackupService, _webviewService, _customEditorService // DO NOT REMOVE (needed on startup to register overrides properly)
    ) {
        super();
        this._instantiationService = _instantiationService;
        this._workingCopyBackupService = _workingCopyBackupService;
        this._webviewService = _webviewService;
        this._register(_workingCopyEditorService.registerHandler(this));
    }
    handles(workingCopy) {
        return workingCopy.resource.scheme === network_js_1.Schemas.vscodeCustomEditor;
    }
    isOpen(workingCopy, editor) {
        if (!this.handles(workingCopy)) {
            return false;
        }
        if (workingCopy.resource.authority === 'jupyter-notebook-ipynb' && editor instanceof notebookEditorInput_js_1.NotebookEditorInput) {
            try {
                const data = JSON.parse(workingCopy.resource.query);
                const workingCopyResource = uri_js_1.URI.from(data);
                return (0, resources_js_1.isEqual)(workingCopyResource, editor.resource);
            }
            catch {
                return false;
            }
        }
        if (!(editor instanceof customEditorInput_js_1.CustomEditorInput)) {
            return false;
        }
        if (workingCopy.resource.authority !== editor.viewType.replace(/[^a-z0-9\-_]/gi, '-').toLowerCase()) {
            return false;
        }
        // The working copy stores the uri of the original resource as its query param
        try {
            const data = JSON.parse(workingCopy.resource.query);
            const workingCopyResource = uri_js_1.URI.from(data);
            return (0, resources_js_1.isEqual)(workingCopyResource, editor.resource);
        }
        catch {
            return false;
        }
    }
    async createEditor(workingCopy) {
        const backup = await this._workingCopyBackupService.resolve(workingCopy);
        if (!backup?.meta) {
            throw new Error(`No backup found for custom editor: ${workingCopy.resource}`);
        }
        const backupData = backup.meta;
        const extension = (0, webviewEditorInputSerializer_js_1.reviveWebviewExtensionDescription)(backupData.extension?.id, backupData.extension?.location);
        const webview = reviveWebview(this._webviewService, {
            viewType: backupData.viewType,
            origin: backupData.webview.origin,
            webviewOptions: (0, webviewEditorInputSerializer_js_1.restoreWebviewOptions)(backupData.webview.options),
            contentOptions: (0, webviewEditorInputSerializer_js_1.restoreWebviewContentOptions)(backupData.webview.options),
            state: backupData.webview.state,
            extension,
            title: backupData.customTitle,
        });
        const editor = this._instantiationService.createInstance(customEditorInput_js_1.CustomEditorInput, {
            resource: uri_js_1.URI.revive(backupData.editorResource),
            viewType: backupData.viewType,
            webviewTitle: backupData.customTitle,
            iconPath: (0, webviewEditorInputSerializer_js_1.reviveWebviewIconPath)(backupData.iconPath)
        }, webview, { backupId: backupData.backupId });
        editor.updateGroup(0);
        return editor;
    }
}
exports.ComplexCustomWorkingCopyEditorHandler = ComplexCustomWorkingCopyEditorHandler;
ComplexCustomWorkingCopyEditorHandler.ID = 'workbench.contrib.complexCustomWorkingCopyEditorHandler';
