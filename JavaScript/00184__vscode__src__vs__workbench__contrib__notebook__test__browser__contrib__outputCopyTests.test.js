"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mock_js_1 = require("../../../../../../base/test/common/mock.js");
const assert_1 = __importDefault(require("assert"));
const buffer_js_1 = require("../../../../../../base/common/buffer.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const cellOutputTextHelper_js_1 = require("../../../browser/viewModel/cellOutputTextHelper.js");
suite('Cell Output Clipboard Tests', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    class ClipboardService {
        constructor() {
            this._clipboardContent = '';
        }
        get clipboardContent() {
            return this._clipboardContent;
        }
        async writeText(value) {
            this._clipboardContent = value;
        }
    }
    const logService = new class extends (0, mock_js_1.mock)() {
    };
    function createOutputViewModel(outputs, cellViewModel) {
        const outputViewModel = { model: { outputs: outputs } };
        if (cellViewModel) {
            cellViewModel.outputsViewModels.push(outputViewModel);
            cellViewModel.model.outputs.push(outputViewModel.model);
        }
        else {
            cellViewModel = {
                outputsViewModels: [outputViewModel],
                model: { outputs: [outputViewModel.model] }
            };
        }
        outputViewModel.cellViewModel = cellViewModel;
        return outputViewModel;
    }
    test('Copy text/plain output', async () => {
        const mimeType = 'text/plain';
        const clipboard = new ClipboardService();
        const outputDto = { data: buffer_js_1.VSBuffer.fromString('output content'), mime: 'text/plain' };
        const output = createOutputViewModel([outputDto]);
        await (0, cellOutputTextHelper_js_1.copyCellOutput)(mimeType, output, clipboard, logService);
        assert_1.default.strictEqual(clipboard.clipboardContent, 'output content');
    });
    test('Nothing copied for invalid mimetype', async () => {
        const clipboard = new ClipboardService();
        const outputDtos = [
            { data: buffer_js_1.VSBuffer.fromString('output content'), mime: 'bad' },
            { data: buffer_js_1.VSBuffer.fromString('output 2'), mime: 'unknown' }
        ];
        const output = createOutputViewModel(outputDtos);
        await (0, cellOutputTextHelper_js_1.copyCellOutput)('bad', output, clipboard, logService);
        assert_1.default.strictEqual(clipboard.clipboardContent, '');
    });
    test('Text copied if available instead of invalid mime type', async () => {
        const clipboard = new ClipboardService();
        const outputDtos = [
            { data: buffer_js_1.VSBuffer.fromString('output content'), mime: 'bad' },
            { data: buffer_js_1.VSBuffer.fromString('text content'), mime: 'text/plain' }
        ];
        const output = createOutputViewModel(outputDtos);
        await (0, cellOutputTextHelper_js_1.copyCellOutput)('bad', output, clipboard, logService);
        assert_1.default.strictEqual(clipboard.clipboardContent, 'text content');
    });
    test('Selected mimetype is preferred', async () => {
        const clipboard = new ClipboardService();
        const outputDtos = [
            { data: buffer_js_1.VSBuffer.fromString('plain text'), mime: 'text/plain' },
            { data: buffer_js_1.VSBuffer.fromString('html content'), mime: 'text/html' }
        ];
        const output = createOutputViewModel(outputDtos);
        await (0, cellOutputTextHelper_js_1.copyCellOutput)('text/html', output, clipboard, logService);
        assert_1.default.strictEqual(clipboard.clipboardContent, 'html content');
    });
    test('copy subsequent output', async () => {
        const clipboard = new ClipboardService();
        const output = createOutputViewModel([{ data: buffer_js_1.VSBuffer.fromString('first'), mime: 'text/plain' }]);
        const output2 = createOutputViewModel([{ data: buffer_js_1.VSBuffer.fromString('second'), mime: 'text/plain' }], output.cellViewModel);
        const output3 = createOutputViewModel([{ data: buffer_js_1.VSBuffer.fromString('third'), mime: 'text/plain' }], output.cellViewModel);
        await (0, cellOutputTextHelper_js_1.copyCellOutput)('text/plain', output2, clipboard, logService);
        assert_1.default.strictEqual(clipboard.clipboardContent, 'second');
        await (0, cellOutputTextHelper_js_1.copyCellOutput)('text/plain', output3, clipboard, logService);
        assert_1.default.strictEqual(clipboard.clipboardContent, 'third');
    });
    test('adjacent stream outputs are concanented', async () => {
        const clipboard = new ClipboardService();
        const output = createOutputViewModel([{ data: buffer_js_1.VSBuffer.fromString('stdout'), mime: 'application/vnd.code.notebook.stdout' }]);
        createOutputViewModel([{ data: buffer_js_1.VSBuffer.fromString('stderr'), mime: 'application/vnd.code.notebook.stderr' }], output.cellViewModel);
        createOutputViewModel([{ data: buffer_js_1.VSBuffer.fromString('text content'), mime: 'text/plain' }], output.cellViewModel);
        createOutputViewModel([{ data: buffer_js_1.VSBuffer.fromString('non-adjacent'), mime: 'application/vnd.code.notebook.stdout' }], output.cellViewModel);
        await (0, cellOutputTextHelper_js_1.copyCellOutput)('application/vnd.code.notebook.stdout', output, clipboard, logService);
        assert_1.default.strictEqual(clipboard.clipboardContent, 'stdoutstderr');
    });
    test('error output uses the value in the stack', async () => {
        const clipboard = new ClipboardService();
        const data = buffer_js_1.VSBuffer.fromString(`{"name":"Error Name","message":"error message","stack":"error stack"}`);
        const output = createOutputViewModel([{ data, mime: 'application/vnd.code.notebook.error' }]);
        await (0, cellOutputTextHelper_js_1.copyCellOutput)('application/vnd.code.notebook.error', output, clipboard, logService);
        assert_1.default.strictEqual(clipboard.clipboardContent, 'error stack');
    });
    test('error without stack uses the name and message', async () => {
        const clipboard = new ClipboardService();
        const data = buffer_js_1.VSBuffer.fromString(`{"name":"Error Name","message":"error message"}`);
        const output = createOutputViewModel([{ data, mime: 'application/vnd.code.notebook.error' }]);
        await (0, cellOutputTextHelper_js_1.copyCellOutput)('application/vnd.code.notebook.error', output, clipboard, logService);
        assert_1.default.strictEqual(clipboard.clipboardContent, 'Error Name: error message');
    });
});
