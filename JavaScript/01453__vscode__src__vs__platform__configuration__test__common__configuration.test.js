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
const configuration_js_1 = require("../../common/configuration.js");
const configurationModels_js_1 = require("../../common/configurationModels.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
suite('Configuration', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('simple merge', () => {
        let base = { 'a': 1, 'b': 2 };
        (0, configuration_js_1.merge)(base, { 'a': 3, 'c': 4 }, true);
        assert_1.default.deepStrictEqual(base, { 'a': 3, 'b': 2, 'c': 4 });
        base = { 'a': 1, 'b': 2 };
        (0, configuration_js_1.merge)(base, { 'a': 3, 'c': 4 }, false);
        assert_1.default.deepStrictEqual(base, { 'a': 1, 'b': 2, 'c': 4 });
    });
    test('object merge', () => {
        const base = { 'a': { 'b': 1, 'c': true, 'd': 2 } };
        (0, configuration_js_1.merge)(base, { 'a': { 'b': undefined, 'c': false, 'e': 'a' } }, true);
        assert_1.default.deepStrictEqual(base, { 'a': { 'b': undefined, 'c': false, 'd': 2, 'e': 'a' } });
    });
    test('array merge', () => {
        const base = { 'a': ['b', 'c'] };
        (0, configuration_js_1.merge)(base, { 'a': ['b', 'd'] }, true);
        assert_1.default.deepStrictEqual(base, { 'a': ['b', 'd'] });
    });
    test('removeFromValueTree: remove a non existing key', () => {
        const target = { 'a': { 'b': 2 } };
        (0, configuration_js_1.removeFromValueTree)(target, 'c');
        assert_1.default.deepStrictEqual(target, { 'a': { 'b': 2 } });
    });
    test('removeFromValueTree: remove a multi segmented key from an object that has only sub sections of the key', () => {
        const target = { 'a': { 'b': 2 } };
        (0, configuration_js_1.removeFromValueTree)(target, 'a.b.c');
        assert_1.default.deepStrictEqual(target, { 'a': { 'b': 2 } });
    });
    test('removeFromValueTree: remove a single segmented key', () => {
        const target = { 'a': 1 };
        (0, configuration_js_1.removeFromValueTree)(target, 'a');
        assert_1.default.deepStrictEqual(target, {});
    });
    test('removeFromValueTree: remove a single segmented key when its value is undefined', () => {
        const target = { 'a': undefined };
        (0, configuration_js_1.removeFromValueTree)(target, 'a');
        assert_1.default.deepStrictEqual(target, {});
    });
    test('removeFromValueTree: remove a multi segmented key when its value is undefined', () => {
        const target = { 'a': { 'b': 1 } };
        (0, configuration_js_1.removeFromValueTree)(target, 'a.b');
        assert_1.default.deepStrictEqual(target, {});
    });
    test('removeFromValueTree: remove a multi segmented key when its value is array', () => {
        const target = { 'a': { 'b': [1] } };
        (0, configuration_js_1.removeFromValueTree)(target, 'a.b');
        assert_1.default.deepStrictEqual(target, {});
    });
    test('removeFromValueTree: remove a multi segmented key first segment value is array', () => {
        const target = { 'a': [1] };
        (0, configuration_js_1.removeFromValueTree)(target, 'a.0');
        assert_1.default.deepStrictEqual(target, { 'a': [1] });
    });
    test('removeFromValueTree: remove when key is the first segmenet', () => {
        const target = { 'a': { 'b': 1 } };
        (0, configuration_js_1.removeFromValueTree)(target, 'a');
        assert_1.default.deepStrictEqual(target, {});
    });
    test('removeFromValueTree: remove a multi segmented key when the first node has more values', () => {
        const target = { 'a': { 'b': { 'c': 1 }, 'd': 1 } };
        (0, configuration_js_1.removeFromValueTree)(target, 'a.b.c');
        assert_1.default.deepStrictEqual(target, { 'a': { 'd': 1 } });
    });
    test('removeFromValueTree: remove a multi segmented key when in between node has more values', () => {
        const target = { 'a': { 'b': { 'c': { 'd': 1 }, 'd': 1 } } };
        (0, configuration_js_1.removeFromValueTree)(target, 'a.b.c.d');
        assert_1.default.deepStrictEqual(target, { 'a': { 'b': { 'd': 1 } } });
    });
    test('removeFromValueTree: remove a multi segmented key when the last but one node has more values', () => {
        const target = { 'a': { 'b': { 'c': 1, 'd': 1 } } };
        (0, configuration_js_1.removeFromValueTree)(target, 'a.b.c');
        assert_1.default.deepStrictEqual(target, { 'a': { 'b': { 'd': 1 } } });
    });
});
suite('Configuration Changes: Merge', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('merge only keys', () => {
        const actual = (0, configurationModels_js_1.mergeChanges)({ keys: ['a', 'b'], overrides: [] }, { keys: ['c', 'd'], overrides: [] });
        assert_1.default.deepStrictEqual(actual, { keys: ['a', 'b', 'c', 'd'], overrides: [] });
    });
    test('merge only keys with duplicates', () => {
        const actual = (0, configurationModels_js_1.mergeChanges)({ keys: ['a', 'b'], overrides: [] }, { keys: ['c', 'd'], overrides: [] }, { keys: ['a', 'd', 'e'], overrides: [] });
        assert_1.default.deepStrictEqual(actual, { keys: ['a', 'b', 'c', 'd', 'e'], overrides: [] });
    });
    test('merge only overrides', () => {
        const actual = (0, configurationModels_js_1.mergeChanges)({ keys: [], overrides: [['a', ['1', '2']]] }, { keys: [], overrides: [['b', ['3', '4']]] });
        assert_1.default.deepStrictEqual(actual, { keys: [], overrides: [['a', ['1', '2']], ['b', ['3', '4']]] });
    });
    test('merge only overrides with duplicates', () => {
        const actual = (0, configurationModels_js_1.mergeChanges)({ keys: [], overrides: [['a', ['1', '2']], ['b', ['5', '4']]] }, { keys: [], overrides: [['b', ['3', '4']]] }, { keys: [], overrides: [['c', ['1', '4']], ['a', ['2', '3']]] });
        assert_1.default.deepStrictEqual(actual, { keys: [], overrides: [['a', ['1', '2', '3']], ['b', ['5', '4', '3']], ['c', ['1', '4']]] });
    });
    test('merge', () => {
        const actual = (0, configurationModels_js_1.mergeChanges)({ keys: ['b', 'b'], overrides: [['a', ['1', '2']], ['b', ['5', '4']]] }, { keys: ['b'], overrides: [['b', ['3', '4']]] }, { keys: ['c', 'a'], overrides: [['c', ['1', '4']], ['a', ['2', '3']]] });
        assert_1.default.deepStrictEqual(actual, { keys: ['b', 'c', 'a'], overrides: [['a', ['1', '2', '3']], ['b', ['5', '4', '3']], ['c', ['1', '4']]] });
    });
    test('merge single change', () => {
        const actual = (0, configurationModels_js_1.mergeChanges)({ keys: ['b', 'b'], overrides: [['a', ['1', '2']], ['b', ['5', '4']]] });
        assert_1.default.deepStrictEqual(actual, { keys: ['b', 'b'], overrides: [['a', ['1', '2']], ['b', ['5', '4']]] });
    });
    test('merge no changes', () => {
        const actual = (0, configurationModels_js_1.mergeChanges)();
        assert_1.default.deepStrictEqual(actual, { keys: [], overrides: [] });
    });
});
