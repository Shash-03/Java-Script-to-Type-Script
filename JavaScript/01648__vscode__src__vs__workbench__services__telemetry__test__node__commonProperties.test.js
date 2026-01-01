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
const os_1 = require("os");
const workbenchCommonProperties_js_1 = require("../../common/workbenchCommonProperties.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const async_js_1 = require("../../../../../base/common/async.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const types_js_1 = require("../../../../../base/common/types.js");
suite('Telemetry - common properties', function () {
    const commit = (undefined);
    const version = (undefined);
    const date = undefined;
    let testStorageService;
    teardown(() => {
        testStorageService.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        testStorageService = new storage_js_1.InMemoryStorageService();
    });
    test('default', function () {
        const props = (0, workbenchCommonProperties_js_1.resolveWorkbenchCommonProperties)(testStorageService, (0, os_1.release)(), (0, os_1.hostname)(), commit, version, 'someMachineId', 'someSqmId', 'somedevDeviceId', false, process, date);
        assert_1.default.ok((0, types_js_1.hasKey)(props, {
            commitHash: true,
            sessionID: true,
            timestamp: true,
            'common.platform': true,
            'common.nodePlatform': true,
            'common.nodeArch': true,
            'common.timesincesessionstart': true,
            'common.sequence': true,
            // 'common.version.shell': true, // only when running on electron
            // 'common.version.renderer': true,
            'common.platformVersion': true,
            version: true,
            'common.releaseDate': true,
            'common.firstSessionDate': true,
            'common.lastSessionDate': true,
            'common.isNewSession': true,
            'common.machineId': true
        }));
    });
    test('lastSessionDate when available', function () {
        testStorageService.store('telemetry.lastSessionDate', new Date().toUTCString(), storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        const props = (0, workbenchCommonProperties_js_1.resolveWorkbenchCommonProperties)(testStorageService, (0, os_1.release)(), (0, os_1.hostname)(), commit, version, 'someMachineId', 'someSqmId', 'somedevDeviceId', false, process, date);
        assert_1.default.ok(props['common.lastSessionDate']); // conditional, see below
        assert_1.default.ok(props['common.isNewSession']);
        assert_1.default.strictEqual(props['common.isNewSession'], '0');
    });
    test('values chance on ask', async function () {
        const props = (0, workbenchCommonProperties_js_1.resolveWorkbenchCommonProperties)(testStorageService, (0, os_1.release)(), (0, os_1.hostname)(), commit, version, 'someMachineId', 'someSqmId', 'somedevDeviceId', false, process, date);
        let value1 = props['common.sequence'];
        let value2 = props['common.sequence'];
        assert_1.default.ok(value1 !== value2, 'seq');
        value1 = props['timestamp'];
        value2 = props['timestamp'];
        assert_1.default.ok(value1 !== value2, 'timestamp');
        value1 = props['common.timesincesessionstart'];
        await (0, async_js_1.timeout)(10);
        value2 = props['common.timesincesessionstart'];
        assert_1.default.ok(value1 !== value2, 'timesincesessionstart');
    });
});
