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
const uri_js_1 = require("../../../../base/common/uri.js");
const mainThreadDocumentContentProviders_js_1 = require("../../browser/mainThreadDocumentContentProviders.js");
const testTextModel_js_1 = require("../../../../editor/test/common/testTextModel.js");
const mock_js_1 = require("../../../../base/test/common/mock.js");
const testRPCProtocol_js_1 = require("../common/testRPCProtocol.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
suite('MainThreadDocumentContentProviders', function () {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('events are processed properly', function () {
        const uri = uri_js_1.URI.parse('test:uri');
        const model = (0, testTextModel_js_1.createTextModel)('1', undefined, undefined, uri);
        const providers = new mainThreadDocumentContentProviders_js_1.MainThreadDocumentContentProviders(new testRPCProtocol_js_1.TestRPCProtocol(), null, null, new class extends (0, mock_js_1.mock)() {
            getModel(_uri) {
                assert_1.default.strictEqual(uri.toString(), _uri.toString());
                return model;
            }
        }, new class extends (0, mock_js_1.mock)() {
            computeMoreMinimalEdits(_uri, data) {
                assert_1.default.strictEqual(model.getValue(), '1');
                return Promise.resolve(data);
            }
        });
        store.add(model);
        store.add(providers);
        return new Promise((resolve, reject) => {
            let expectedEvents = 1;
            store.add(model.onDidChangeContent(e => {
                expectedEvents -= 1;
                try {
                    assert_1.default.ok(expectedEvents >= 0);
                }
                catch (err) {
                    reject(err);
                }
                if (model.getValue() === '1\n2\n3') {
                    model.dispose();
                    resolve();
                }
            }));
            providers.$onVirtualDocumentChange(uri, '1\n2');
            providers.$onVirtualDocumentChange(uri, '1\n2\n3');
        });
    });
    test('model disposed during async operation', async function () {
        const uri = uri_js_1.URI.parse('test:disposed');
        const model = (0, testTextModel_js_1.createTextModel)('initial', undefined, undefined, uri);
        let disposeModelDuringEdit = false;
        const providers = new mainThreadDocumentContentProviders_js_1.MainThreadDocumentContentProviders(new testRPCProtocol_js_1.TestRPCProtocol(), null, null, new class extends (0, mock_js_1.mock)() {
            getModel(_uri) {
                assert_1.default.strictEqual(uri.toString(), _uri.toString());
                return model;
            }
        }, new class extends (0, mock_js_1.mock)() {
            async computeMoreMinimalEdits(_uri, data) {
                // Simulate async operation
                await new Promise(resolve => setTimeout(resolve, 10));
                // Dispose model during the async operation if flag is set
                if (disposeModelDuringEdit) {
                    model.dispose();
                }
                return data;
            }
        });
        store.add(model);
        store.add(providers);
        // First call should work normally
        await providers.$onVirtualDocumentChange(uri, 'updated');
        assert_1.default.strictEqual(model.getValue(), 'updated');
        // Second call should not throw even though model gets disposed during async operation
        disposeModelDuringEdit = true;
        await providers.$onVirtualDocumentChange(uri, 'should not apply');
        // Model should be disposed and value unchanged
        assert_1.default.ok(model.isDisposed());
    });
});
