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
const environmentMainService_js_1 = require("../../electron-main/environmentMainService.js");
const product_js_1 = __importDefault(require("../../../product/common/product.js"));
const platform_js_1 = require("../../../../base/common/platform.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
suite('EnvironmentMainService', () => {
    test('can unset and restore snap env variables', () => {
        const service = new environmentMainService_js_1.EnvironmentMainService({ '_': [] }, { '_serviceBrand': undefined, ...product_js_1.default });
        process.env['TEST_ARG1_VSCODE_SNAP_ORIG'] = 'original';
        process.env['TEST_ARG1'] = 'modified';
        process.env['TEST_ARG2_SNAP'] = 'test_arg2';
        process.env['TEST_ARG3_VSCODE_SNAP_ORIG'] = '';
        process.env['TEST_ARG3'] = 'test_arg3_non_empty';
        // Unset snap env variables
        service.unsetSnapExportedVariables();
        if (platform_js_1.isLinux) {
            assert_1.default.strictEqual(process.env['TEST_ARG1'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2'], undefined);
            assert_1.default.strictEqual(process.env['TEST_ARG1_VSCODE_SNAP_ORIG'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2_SNAP'], 'test_arg2');
            assert_1.default.strictEqual(process.env['TEST_ARG3_VSCODE_SNAP_ORIG'], '');
            assert_1.default.strictEqual(process.env['TEST_ARG3'], undefined);
        }
        else {
            assert_1.default.strictEqual(process.env['TEST_ARG1'], 'modified');
            assert_1.default.strictEqual(process.env['TEST_ARG2'], undefined);
            assert_1.default.strictEqual(process.env['TEST_ARG1_VSCODE_SNAP_ORIG'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2_SNAP'], 'test_arg2');
            assert_1.default.strictEqual(process.env['TEST_ARG3_VSCODE_SNAP_ORIG'], '');
            assert_1.default.strictEqual(process.env['TEST_ARG3'], 'test_arg3_non_empty');
        }
        // Restore snap env variables
        service.restoreSnapExportedVariables();
        if (platform_js_1.isLinux) {
            assert_1.default.strictEqual(process.env['TEST_ARG1'], 'modified');
            assert_1.default.strictEqual(process.env['TEST_ARG1_VSCODE_SNAP_ORIG'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2_SNAP'], 'test_arg2');
            assert_1.default.strictEqual(process.env['TEST_ARG2'], undefined);
            assert_1.default.strictEqual(process.env['TEST_ARG3_VSCODE_SNAP_ORIG'], '');
            assert_1.default.strictEqual(process.env['TEST_ARG3'], 'test_arg3_non_empty');
        }
        else {
            assert_1.default.strictEqual(process.env['TEST_ARG1'], 'modified');
            assert_1.default.strictEqual(process.env['TEST_ARG1_VSCODE_SNAP_ORIG'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2_SNAP'], 'test_arg2');
            assert_1.default.strictEqual(process.env['TEST_ARG2'], undefined);
            assert_1.default.strictEqual(process.env['TEST_ARG3_VSCODE_SNAP_ORIG'], '');
            assert_1.default.strictEqual(process.env['TEST_ARG3'], 'test_arg3_non_empty');
        }
    });
    test('can invoke unsetSnapExportedVariables and restoreSnapExportedVariables multiple times', () => {
        const service = new environmentMainService_js_1.EnvironmentMainService({ '_': [] }, { '_serviceBrand': undefined, ...product_js_1.default });
        // Mock snap environment
        process.env['SNAP'] = '1';
        process.env['SNAP_REVISION'] = 'test_revision';
        process.env['TEST_ARG1_VSCODE_SNAP_ORIG'] = 'original';
        process.env['TEST_ARG1'] = 'modified';
        process.env['TEST_ARG2_SNAP'] = 'test_arg2';
        process.env['TEST_ARG3_VSCODE_SNAP_ORIG'] = '';
        process.env['TEST_ARG3'] = 'test_arg3_non_empty';
        // Unset snap env variables
        service.unsetSnapExportedVariables();
        service.unsetSnapExportedVariables();
        service.unsetSnapExportedVariables();
        if (platform_js_1.isLinux) {
            assert_1.default.strictEqual(process.env['TEST_ARG1'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2'], undefined);
            assert_1.default.strictEqual(process.env['TEST_ARG1_VSCODE_SNAP_ORIG'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2_SNAP'], 'test_arg2');
            assert_1.default.strictEqual(process.env['TEST_ARG3_VSCODE_SNAP_ORIG'], '');
            assert_1.default.strictEqual(process.env['TEST_ARG3'], undefined);
        }
        else {
            assert_1.default.strictEqual(process.env['TEST_ARG1'], 'modified');
            assert_1.default.strictEqual(process.env['TEST_ARG2'], undefined);
            assert_1.default.strictEqual(process.env['TEST_ARG1_VSCODE_SNAP_ORIG'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2_SNAP'], 'test_arg2');
            assert_1.default.strictEqual(process.env['TEST_ARG3_VSCODE_SNAP_ORIG'], '');
            assert_1.default.strictEqual(process.env['TEST_ARG3'], 'test_arg3_non_empty');
        }
        // Restore snap env variables
        service.restoreSnapExportedVariables();
        service.restoreSnapExportedVariables();
        if (platform_js_1.isLinux) {
            assert_1.default.strictEqual(process.env['TEST_ARG1'], 'modified');
            assert_1.default.strictEqual(process.env['TEST_ARG1_VSCODE_SNAP_ORIG'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2_SNAP'], 'test_arg2');
            assert_1.default.strictEqual(process.env['TEST_ARG2'], undefined);
            assert_1.default.strictEqual(process.env['TEST_ARG3_VSCODE_SNAP_ORIG'], '');
            assert_1.default.strictEqual(process.env['TEST_ARG3'], 'test_arg3_non_empty');
        }
        else {
            assert_1.default.strictEqual(process.env['TEST_ARG1'], 'modified');
            assert_1.default.strictEqual(process.env['TEST_ARG1_VSCODE_SNAP_ORIG'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2_SNAP'], 'test_arg2');
            assert_1.default.strictEqual(process.env['TEST_ARG2'], undefined);
            assert_1.default.strictEqual(process.env['TEST_ARG3_VSCODE_SNAP_ORIG'], '');
            assert_1.default.strictEqual(process.env['TEST_ARG3'], 'test_arg3_non_empty');
        }
        // Unset snap env variables
        service.unsetSnapExportedVariables();
        if (platform_js_1.isLinux) {
            assert_1.default.strictEqual(process.env['TEST_ARG1'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2'], undefined);
            assert_1.default.strictEqual(process.env['TEST_ARG1_VSCODE_SNAP_ORIG'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2_SNAP'], 'test_arg2');
            assert_1.default.strictEqual(process.env['TEST_ARG3_VSCODE_SNAP_ORIG'], '');
            assert_1.default.strictEqual(process.env['TEST_ARG3'], undefined);
        }
        else {
            assert_1.default.strictEqual(process.env['TEST_ARG1'], 'modified');
            assert_1.default.strictEqual(process.env['TEST_ARG2'], undefined);
            assert_1.default.strictEqual(process.env['TEST_ARG1_VSCODE_SNAP_ORIG'], 'original');
            assert_1.default.strictEqual(process.env['TEST_ARG2_SNAP'], 'test_arg2');
            assert_1.default.strictEqual(process.env['TEST_ARG3_VSCODE_SNAP_ORIG'], '');
            assert_1.default.strictEqual(process.env['TEST_ARG3'], 'test_arg3_non_empty');
        }
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
