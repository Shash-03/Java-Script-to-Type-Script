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
const mock_js_1 = require("./mock.js");
const types_js_1 = require("../../../../../../../base/common/types.js");
const testUtils_js_1 = require("../../../../../../../base/test/common/testUtils.js");
const utils_js_1 = require("../../../../../../../base/test/common/utils.js");
suite('mockService', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suite('mockObject', () => {
        test('overrides properties and functions', () => {
            const mock = (0, mock_js_1.mockObject)({
                bar: 'oh hi!',
                baz: 42,
                anotherMethod(arg) {
                    return isNaN(arg);
                },
            });
            (0, types_js_1.typeCheck)(mock);
            assert_1.default.strictEqual(mock.bar, 'oh hi!', 'bar should be overriden');
            assert_1.default.strictEqual(mock.baz, 42, 'baz should be overriden');
            (0, assert_1.default)(!(mock.anotherMethod(490274)), 'Must execute overriden method correctly 1.');
            (0, assert_1.default)(mock.anotherMethod(NaN), 'Must execute overriden method correctly 2.');
            assert_1.default.throws(() => {
                // property is not overriden so must throw
                // eslint-disable-next-line local/code-no-unused-expressions
                mock.foo;
            });
            assert_1.default.throws(() => {
                // function is not overriden so must throw
                mock.someMethod((0, testUtils_js_1.randomBoolean)());
            });
        });
        test('immutability of the overrides object', () => {
            const overrides = {
                baz: 4,
            };
            const mock = (0, mock_js_1.mockObject)(overrides);
            (0, types_js_1.typeCheck)(mock);
            assert_1.default.strictEqual(mock.baz, 4, 'baz should be overridden');
            // overrides object must be immutable
            assert_1.default.throws(() => {
                overrides.foo = 'test';
            });
            assert_1.default.throws(() => {
                overrides.someMethod = (arg) => {
                    return `${arg}__${arg}`;
                };
            });
        });
    });
    suite('mockService', () => {
        test('overrides properties and functions', () => {
            const mock = (0, mock_js_1.mockService)({
                id: 'ciao!',
                counter: 74,
                testMethod2(arg) {
                    return !isNaN(arg);
                },
            });
            (0, types_js_1.typeCheck)(mock);
            assert_1.default.strictEqual(mock.id, 'ciao!', 'id should be overridden');
            assert_1.default.strictEqual(mock.counter, 74, 'counter should be overridden');
            (0, assert_1.default)(mock.testMethod2(74368), 'Must execute overridden method correctly 1.');
            (0, assert_1.default)(!(mock.testMethod2(NaN)), 'Must execute overridden method correctly 2.');
            assert_1.default.throws(() => {
                // property is not overridden so must throw
                // eslint-disable-next-line local/code-no-unused-expressions
                mock.prop1;
            });
            assert_1.default.throws(() => {
                // function is not overridden so must throw
                mock.method1((0, testUtils_js_1.randomBoolean)());
            });
        });
        test('immutability of the overrides object', () => {
            const overrides = {
                baz: false,
            };
            const mock = (0, mock_js_1.mockService)(overrides);
            (0, types_js_1.typeCheck)(mock);
            assert_1.default.strictEqual(mock.baz, false, 'baz should be overridden');
            // overrides object must be immutable
            assert_1.default.throws(() => {
                overrides.foo = 'test';
            });
            assert_1.default.throws(() => {
                overrides.someMethod = (arg) => {
                    return `${arg}__${arg}`;
                };
            });
        });
    });
});
