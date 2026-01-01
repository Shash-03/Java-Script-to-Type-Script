"use strict";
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
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importDefault(require("assert"));
const extHostTypes = __importStar(require("../../common/extHostTypes.js"));
const extHost_protocol_js_1 = require("../../common/extHost.protocol.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const mock_js_1 = require("../../../../base/test/common/mock.js");
const extHostDocumentsAndEditors_js_1 = require("../../common/extHostDocumentsAndEditors.js");
const testRPCProtocol_js_1 = require("../common/testRPCProtocol.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const extHostBulkEdits_js_1 = require("../../common/extHostBulkEdits.js");
const extensions_js_1 = require("../../../services/extensions/common/extensions.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
suite('ExtHostBulkEdits.applyWorkspaceEdit', () => {
    const resource = uri_js_1.URI.parse('foo:bar');
    let bulkEdits;
    let workspaceResourceEdits;
    setup(() => {
        workspaceResourceEdits = null;
        const rpcProtocol = new testRPCProtocol_js_1.TestRPCProtocol();
        rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadBulkEdits, new class extends (0, mock_js_1.mock)() {
            $tryApplyWorkspaceEdit(_workspaceResourceEdits) {
                workspaceResourceEdits = _workspaceResourceEdits.value;
                return Promise.resolve(true);
            }
        });
        const documentsAndEditors = new extHostDocumentsAndEditors_js_1.ExtHostDocumentsAndEditors((0, testRPCProtocol_js_1.SingleProxyRPCProtocol)(null), new log_js_1.NullLogService());
        documentsAndEditors.$acceptDocumentsAndEditorsDelta({
            addedDocuments: [{
                    isDirty: false,
                    languageId: 'foo',
                    uri: resource,
                    versionId: 1337,
                    lines: ['foo'],
                    EOL: '\n',
                    encoding: 'utf8'
                }]
        });
        bulkEdits = new extHostBulkEdits_js_1.ExtHostBulkEdits(rpcProtocol, documentsAndEditors);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('uses version id if document available', async () => {
        const edit = new extHostTypes.WorkspaceEdit();
        edit.replace(resource, new extHostTypes.Range(0, 0, 0, 0), 'hello');
        await bulkEdits.applyWorkspaceEdit(edit, extensions_js_1.nullExtensionDescription, undefined);
        assert_1.default.strictEqual(workspaceResourceEdits.edits.length, 1);
        const [first] = workspaceResourceEdits.edits;
        assert_1.default.strictEqual(first.versionId, 1337);
    });
    test('does not use version id if document is not available', async () => {
        const edit = new extHostTypes.WorkspaceEdit();
        edit.replace(uri_js_1.URI.parse('foo:bar2'), new extHostTypes.Range(0, 0, 0, 0), 'hello');
        await bulkEdits.applyWorkspaceEdit(edit, extensions_js_1.nullExtensionDescription, undefined);
        assert_1.default.strictEqual(workspaceResourceEdits.edits.length, 1);
        const [first] = workspaceResourceEdits.edits;
        assert_1.default.ok(typeof first.versionId === 'undefined');
    });
});
