"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importDefault(require("assert"));
const workbenchCommonProperties_js_1 = require("../../browser/workbenchCommonProperties.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const types_js_1 = require("../../../../../base/common/types.js");
suite('Browser Telemetry - common properties', function () {
    const commit = (undefined);
    const version = (undefined);
    let testStorageService;
    teardown(() => {
        testStorageService.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        testStorageService = new storage_js_1.InMemoryStorageService();
    });
    test('mixes in additional properties', async function () {
        const resolveCommonTelemetryProperties = () => {
            return {
                'userId': '1'
            };
        };
        const props = (0, workbenchCommonProperties_js_1.resolveWorkbenchCommonProperties)(testStorageService, commit, version, false, undefined, undefined, false, resolveCommonTelemetryProperties);
        assert_1.default.ok((0, types_js_1.hasKey)(props, {
            commitHash: true,
            sessionID: true,
            timestamp: true,
            'common.platform': true,
            'common.timesincesessionstart': true,
            'common.sequence': true,
            version: true,
            'common.firstSessionDate': true,
            'common.lastSessionDate': true,
            'common.isNewSession': true,
            'common.machineId': true
        }));
        assert_1.default.strictEqual(props['userId'], '1');
    });
    test('mixes in additional dyanmic properties', async function () {
        let i = 1;
        const resolveCommonTelemetryProperties = () => {
            return Object.defineProperties({}, {
                'userId': {
                    get: () => {
                        return i++;
                    },
                    enumerable: true
                }
            });
        };
        const props = (0, workbenchCommonProperties_js_1.resolveWorkbenchCommonProperties)(testStorageService, commit, version, false, undefined, undefined, false, resolveCommonTelemetryProperties);
        assert_1.default.strictEqual(props['userId'], 1);
        const props2 = (0, workbenchCommonProperties_js_1.resolveWorkbenchCommonProperties)(testStorageService, commit, version, false, undefined, undefined, false, resolveCommonTelemetryProperties);
        assert_1.default.strictEqual(props2['userId'], 2);
    });
});
