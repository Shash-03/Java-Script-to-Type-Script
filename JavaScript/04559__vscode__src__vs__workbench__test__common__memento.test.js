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
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../base/test/common/utils.js");
const storage_js_1 = require("../../../platform/storage/common/storage.js");
const memento_js_1 = require("../../common/memento.js");
const workbenchTestServices_js_1 = require("./workbenchTestServices.js");
suite('Memento', () => {
    const disposables = new lifecycle_js_1.DisposableStore();
    let storage;
    setup(() => {
        storage = disposables.add(new workbenchTestServices_js_1.TestStorageService());
        memento_js_1.Memento.clear(storage_js_1.StorageScope.APPLICATION);
        memento_js_1.Memento.clear(storage_js_1.StorageScope.PROFILE);
        memento_js_1.Memento.clear(storage_js_1.StorageScope.WORKSPACE);
    });
    teardown(() => {
        disposables.clear();
    });
    test('Loading and Saving Memento with Scopes', () => {
        const myMemento = new memento_js_1.Memento('memento.test', storage);
        // Application
        let memento = myMemento.getMemento(storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        memento.foo = [1, 2, 3];
        let applicationMemento = myMemento.getMemento(storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(applicationMemento, memento);
        // Profile
        memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        memento.foo = [4, 5, 6];
        let profileMemento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(profileMemento, memento);
        // Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        (0, assert_1.default)(memento);
        memento.foo = 'Hello World';
        myMemento.saveMemento();
        // Application
        memento = myMemento.getMemento(storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: [1, 2, 3] });
        applicationMemento = myMemento.getMemento(storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(applicationMemento, memento);
        // Profile
        memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: [4, 5, 6] });
        profileMemento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(profileMemento, memento);
        // Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: 'Hello World' });
        // Assert the Mementos are stored properly in storage
        assert_1.default.deepStrictEqual(JSON.parse(storage.get('memento/memento.test', storage_js_1.StorageScope.APPLICATION)), { foo: [1, 2, 3] });
        assert_1.default.deepStrictEqual(JSON.parse(storage.get('memento/memento.test', storage_js_1.StorageScope.PROFILE)), { foo: [4, 5, 6] });
        assert_1.default.deepStrictEqual(JSON.parse(storage.get('memento/memento.test', storage_js_1.StorageScope.WORKSPACE)), { foo: 'Hello World' });
        // Delete Application
        memento = myMemento.getMemento(storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        delete memento.foo;
        // Delete Profile
        memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        delete memento.foo;
        // Delete Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        delete memento.foo;
        myMemento.saveMemento();
        // Application
        memento = myMemento.getMemento(storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, {});
        // Profile
        memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, {});
        // Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, {});
        // Assert the Mementos are also removed from storage
        assert_1.default.strictEqual(storage.get('memento/memento.test', storage_js_1.StorageScope.APPLICATION, null), null);
        assert_1.default.strictEqual(storage.get('memento/memento.test', storage_js_1.StorageScope.PROFILE, null), null);
        assert_1.default.strictEqual(storage.get('memento/memento.test', storage_js_1.StorageScope.WORKSPACE, null), null);
    });
    test('Save and Load', () => {
        const myMemento = new memento_js_1.Memento('memento.test', storage);
        // Profile
        let memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        memento.foo = [1, 2, 3];
        // Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        (0, assert_1.default)(memento);
        memento.foo = 'Hello World';
        myMemento.saveMemento();
        // Profile
        memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: [1, 2, 3] });
        let profileMemento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(profileMemento, memento);
        // Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: 'Hello World' });
        // Profile
        memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        memento.foo = [4, 5, 6];
        // Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        (0, assert_1.default)(memento);
        memento.foo = 'World Hello';
        myMemento.saveMemento();
        // Profile
        memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: [4, 5, 6] });
        profileMemento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(profileMemento, memento);
        // Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: 'World Hello' });
        // Delete Profile
        memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        delete memento.foo;
        // Delete Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        delete memento.foo;
        myMemento.saveMemento();
        // Profile
        memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, {});
        // Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, {});
    });
    test('Save and Load - 2 Components with same id', () => {
        const myMemento = new memento_js_1.Memento('memento.test', storage);
        const myMemento2 = new memento_js_1.Memento('memento.test', storage);
        // Profile
        let memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        memento.foo = [1, 2, 3];
        memento = myMemento2.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        memento.bar = [1, 2, 3];
        // Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        (0, assert_1.default)(memento);
        memento.foo = 'Hello World';
        memento = myMemento2.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        (0, assert_1.default)(memento);
        memento.bar = 'Hello World';
        myMemento.saveMemento();
        myMemento2.saveMemento();
        // Profile
        memento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: [1, 2, 3], bar: [1, 2, 3] });
        let profileMemento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(profileMemento, memento);
        memento = myMemento2.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: [1, 2, 3], bar: [1, 2, 3] });
        profileMemento = myMemento2.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(profileMemento, memento);
        // Workspace
        memento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: 'Hello World', bar: 'Hello World' });
        memento = myMemento2.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(memento, { foo: 'Hello World', bar: 'Hello World' });
    });
    test('Clear Memento', () => {
        let myMemento = new memento_js_1.Memento('memento.test', storage);
        // Profile
        let profileMemento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        profileMemento.foo = 'Hello World';
        // Workspace
        let workspaceMemento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        workspaceMemento.bar = 'Hello World';
        myMemento.saveMemento();
        // Clear
        storage = disposables.add(new workbenchTestServices_js_1.TestStorageService());
        memento_js_1.Memento.clear(storage_js_1.StorageScope.PROFILE);
        memento_js_1.Memento.clear(storage_js_1.StorageScope.WORKSPACE);
        myMemento = new memento_js_1.Memento('memento.test', storage);
        profileMemento = myMemento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        workspaceMemento = myMemento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        assert_1.default.deepStrictEqual(profileMemento, {});
        assert_1.default.deepStrictEqual(workspaceMemento, {});
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
