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
const utils_js_1 = require("../../../../base/test/common/utils.js");
const TestMainThreadNotebookKernels_js_1 = require("./TestMainThreadNotebookKernels.js");
const workbenchTestServices_js_1 = require("../../../test/common/workbenchTestServices.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const testRPCProtocol_js_1 = require("../common/testRPCProtocol.js");
suite('MainThreadNotebookKernelVariableProvider', function () {
    let mainThreadKernels;
    let variables;
    teardown(function () {
    });
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(async function () {
        const proxy = new class extends (0, workbenchTestServices_js_1.mock)() {
            async $provideVariables(handle, requestId, notebookUri, parentId, kind, start, token) {
                for (const variable of variables) {
                    if (token.isCancellationRequested) {
                        return;
                    }
                    const result = typeof variable === 'function'
                        ? await variable()
                        : variable;
                    mainThreadKernels.instance.$receiveVariable(requestId, result);
                }
            }
        };
        const extHostContext = (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)(proxy);
        variables = [];
        mainThreadKernels = store.add(new TestMainThreadNotebookKernels_js_1.TestMainThreadNotebookKernels(extHostContext));
    });
    test('get variables from kernel', async function () {
        await mainThreadKernels.addKernel('test-kernel');
        const kernel = mainThreadKernels.getKernel('test-kernel');
        assert_1.default.ok(kernel, 'Kernel should be registered');
        variables.push(createVariable(1));
        variables.push(createVariable(2));
        const vars = kernel.provideVariables(uri_js_1.URI.file('nb.ipynb'), undefined, 'named', 0, cancellation_js_1.CancellationToken.None);
        await verifyVariables(vars, [1, 2]);
    });
    test('get variables twice', async function () {
        await mainThreadKernels.addKernel('test-kernel');
        const kernel = mainThreadKernels.getKernel('test-kernel');
        assert_1.default.ok(kernel, 'Kernel should be registered');
        variables.push(createVariable(1));
        variables.push(createVariable(2));
        const vars = kernel.provideVariables(uri_js_1.URI.file('nb.ipynb'), undefined, 'named', 0, cancellation_js_1.CancellationToken.None);
        const vars2 = kernel.provideVariables(uri_js_1.URI.file('nb.ipynb'), undefined, 'named', 0, cancellation_js_1.CancellationToken.None);
        await verifyVariables(vars, [1, 2]);
        await verifyVariables(vars2, [1, 2]);
    });
    test('gets all variables async', async function () {
        await mainThreadKernels.addKernel('test-kernel');
        const kernel = mainThreadKernels.getKernel('test-kernel');
        assert_1.default.ok(kernel, 'Kernel should be registered');
        variables.push(createVariable(1));
        const result = createVariable(2);
        variables.push(async () => {
            await new Promise(resolve => setTimeout(resolve, 5));
            return result;
        });
        variables.push(createVariable(3));
        const vars = kernel.provideVariables(uri_js_1.URI.file('nb.ipynb'), undefined, 'named', 0, cancellation_js_1.CancellationToken.None);
        await verifyVariables(vars, [1, 2, 3]);
    });
    test('cancel while getting variables', async function () {
        await mainThreadKernels.addKernel('test-kernel');
        const kernel = mainThreadKernels.getKernel('test-kernel');
        assert_1.default.ok(kernel, 'Kernel should be registered');
        variables.push(createVariable(1));
        const result = createVariable(2);
        variables.push(async () => {
            await new Promise(resolve => setTimeout(resolve, 50));
            return result;
        });
        variables.push(createVariable(3));
        const cancellation = new cancellation_js_1.CancellationTokenSource();
        const vars = kernel.provideVariables(uri_js_1.URI.file('nb.ipynb'), undefined, 'named', 0, cancellation.token);
        cancellation.cancel();
        await verifyVariables(vars, [1, 2]);
    });
});
async function verifyVariables(variables, expectedIds) {
    let varIx = 0;
    for await (const variable of variables) {
        assert_1.default.ok(expectedIds[varIx], 'more variables than expected');
        assert_1.default.strictEqual(variable.id, expectedIds[varIx++]);
    }
}
function createVariable(id) {
    return {
        id,
        name: `var${id}`,
        value: `${id}`,
        type: 'number',
        expression: `var${id}`,
        hasNamedChildren: false,
        indexedChildrenCount: 0,
        extensionId: 'extension-id1',
    };
}
