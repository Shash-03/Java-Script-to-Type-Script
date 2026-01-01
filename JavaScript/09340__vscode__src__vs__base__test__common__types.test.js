"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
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
const assert_1 = __importDefault(require("assert"));
const types = __importStar(require("../../common/types.js"));
const utils_js_1 = require("./utils.js");
const types_js_1 = require("../../common/types.js");
suite('Types', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('isFunction', () => {
        (0, assert_1.default)(!types.isFunction(undefined));
        (0, assert_1.default)(!types.isFunction(null));
        (0, assert_1.default)(!types.isFunction('foo'));
        (0, assert_1.default)(!types.isFunction(5));
        (0, assert_1.default)(!types.isFunction(true));
        (0, assert_1.default)(!types.isFunction([]));
        (0, assert_1.default)(!types.isFunction([1, 2, '3']));
        (0, assert_1.default)(!types.isFunction({}));
        (0, assert_1.default)(!types.isFunction({ foo: 'bar' }));
        (0, assert_1.default)(!types.isFunction(/test/));
        (0, assert_1.default)(!types.isFunction(new RegExp('')));
        (0, assert_1.default)(!types.isFunction(new Date()));
        (0, assert_1.default)(types.isFunction(assert_1.default));
        (0, assert_1.default)(types.isFunction(function foo() { }));
    });
    test('areFunctions', () => {
        (0, assert_1.default)(!types.areFunctions());
        (0, assert_1.default)(!types.areFunctions(null));
        (0, assert_1.default)(!types.areFunctions('foo'));
        (0, assert_1.default)(!types.areFunctions(5));
        (0, assert_1.default)(!types.areFunctions(true));
        (0, assert_1.default)(!types.areFunctions([]));
        (0, assert_1.default)(!types.areFunctions([1, 2, '3']));
        (0, assert_1.default)(!types.areFunctions({}));
        (0, assert_1.default)(!types.areFunctions({ foo: 'bar' }));
        (0, assert_1.default)(!types.areFunctions(/test/));
        (0, assert_1.default)(!types.areFunctions(new RegExp('')));
        (0, assert_1.default)(!types.areFunctions(new Date()));
        (0, assert_1.default)(!types.areFunctions(assert_1.default, ''));
        (0, assert_1.default)(types.areFunctions(assert_1.default));
        (0, assert_1.default)(types.areFunctions(assert_1.default, assert_1.default));
        (0, assert_1.default)(types.areFunctions(function foo() { }));
    });
    test('isObject', () => {
        (0, assert_1.default)(!types.isObject(undefined));
        (0, assert_1.default)(!types.isObject(null));
        (0, assert_1.default)(!types.isObject('foo'));
        (0, assert_1.default)(!types.isObject(5));
        (0, assert_1.default)(!types.isObject(true));
        (0, assert_1.default)(!types.isObject([]));
        (0, assert_1.default)(!types.isObject([1, 2, '3']));
        (0, assert_1.default)(!types.isObject(/test/));
        (0, assert_1.default)(!types.isObject(new RegExp('')));
        (0, assert_1.default)(!types.isFunction(new Date()));
        assert_1.default.strictEqual(types.isObject(assert_1.default), false);
        (0, assert_1.default)(!types.isObject(function foo() { }));
        (0, assert_1.default)(types.isObject({}));
        (0, assert_1.default)(types.isObject({ foo: 'bar' }));
    });
    test('isEmptyObject', () => {
        (0, assert_1.default)(!types.isEmptyObject(undefined));
        (0, assert_1.default)(!types.isEmptyObject(null));
        (0, assert_1.default)(!types.isEmptyObject('foo'));
        (0, assert_1.default)(!types.isEmptyObject(5));
        (0, assert_1.default)(!types.isEmptyObject(true));
        (0, assert_1.default)(!types.isEmptyObject([]));
        (0, assert_1.default)(!types.isEmptyObject([1, 2, '3']));
        (0, assert_1.default)(!types.isEmptyObject(/test/));
        (0, assert_1.default)(!types.isEmptyObject(new RegExp('')));
        (0, assert_1.default)(!types.isEmptyObject(new Date()));
        assert_1.default.strictEqual(types.isEmptyObject(assert_1.default), false);
        (0, assert_1.default)(!types.isEmptyObject(function foo() { }));
        (0, assert_1.default)(!types.isEmptyObject({ foo: 'bar' }));
        (0, assert_1.default)(types.isEmptyObject({}));
    });
    test('isString', () => {
        (0, assert_1.default)(!types.isString(undefined));
        (0, assert_1.default)(!types.isString(null));
        (0, assert_1.default)(!types.isString(5));
        (0, assert_1.default)(!types.isString([]));
        (0, assert_1.default)(!types.isString([1, 2, '3']));
        (0, assert_1.default)(!types.isString(true));
        (0, assert_1.default)(!types.isString({}));
        (0, assert_1.default)(!types.isString(/test/));
        (0, assert_1.default)(!types.isString(new RegExp('')));
        (0, assert_1.default)(!types.isString(new Date()));
        (0, assert_1.default)(!types.isString(assert_1.default));
        (0, assert_1.default)(!types.isString(function foo() { }));
        (0, assert_1.default)(!types.isString({ foo: 'bar' }));
        (0, assert_1.default)(types.isString('foo'));
    });
    test('isStringArray', () => {
        (0, assert_1.default)(!types.isStringArray(undefined));
        (0, assert_1.default)(!types.isStringArray(null));
        (0, assert_1.default)(!types.isStringArray(5));
        (0, assert_1.default)(!types.isStringArray('foo'));
        (0, assert_1.default)(!types.isStringArray(true));
        (0, assert_1.default)(!types.isStringArray({}));
        (0, assert_1.default)(!types.isStringArray(/test/));
        (0, assert_1.default)(!types.isStringArray(new RegExp('')));
        (0, assert_1.default)(!types.isStringArray(new Date()));
        (0, assert_1.default)(!types.isStringArray(assert_1.default));
        (0, assert_1.default)(!types.isStringArray(function foo() { }));
        (0, assert_1.default)(!types.isStringArray({ foo: 'bar' }));
        (0, assert_1.default)(!types.isStringArray([1, 2, 3]));
        (0, assert_1.default)(!types.isStringArray([1, 2, '3']));
        (0, assert_1.default)(!types.isStringArray(['foo', 'bar', 5]));
        (0, assert_1.default)(!types.isStringArray(['foo', null, 'bar']));
        (0, assert_1.default)(!types.isStringArray(['foo', undefined, 'bar']));
        (0, assert_1.default)(types.isStringArray([]));
        (0, assert_1.default)(types.isStringArray(['foo']));
        (0, assert_1.default)(types.isStringArray(['foo', 'bar']));
        (0, assert_1.default)(types.isStringArray(['foo', 'bar', 'baz']));
    });
    test('isArrayOf', () => {
        // Basic non-array values
        (0, assert_1.default)(!types.isArrayOf(undefined, types.isString));
        (0, assert_1.default)(!types.isArrayOf(null, types.isString));
        (0, assert_1.default)(!types.isArrayOf(5, types.isString));
        (0, assert_1.default)(!types.isArrayOf('foo', types.isString));
        (0, assert_1.default)(!types.isArrayOf(true, types.isString));
        (0, assert_1.default)(!types.isArrayOf({}, types.isString));
        (0, assert_1.default)(!types.isArrayOf(/test/, types.isString));
        (0, assert_1.default)(!types.isArrayOf(new RegExp(''), types.isString));
        (0, assert_1.default)(!types.isArrayOf(new Date(), types.isString));
        (0, assert_1.default)(!types.isArrayOf(assert_1.default, types.isString));
        (0, assert_1.default)(!types.isArrayOf(function foo() { }, types.isString));
        (0, assert_1.default)(!types.isArrayOf({ foo: 'bar' }, types.isString));
        // Arrays with wrong types
        (0, assert_1.default)(!types.isArrayOf([1, 2, 3], types.isString));
        (0, assert_1.default)(!types.isArrayOf([1, 2, '3'], types.isString));
        (0, assert_1.default)(!types.isArrayOf(['foo', 'bar', 5], types.isString));
        (0, assert_1.default)(!types.isArrayOf(['foo', null, 'bar'], types.isString));
        (0, assert_1.default)(!types.isArrayOf(['foo', undefined, 'bar'], types.isString));
        // Valid string arrays
        (0, assert_1.default)(types.isArrayOf([], types.isString));
        (0, assert_1.default)(types.isArrayOf(['foo'], types.isString));
        (0, assert_1.default)(types.isArrayOf(['foo', 'bar'], types.isString));
        (0, assert_1.default)(types.isArrayOf(['foo', 'bar', 'baz'], types.isString));
        // Valid number arrays
        (0, assert_1.default)(types.isArrayOf([], types.isNumber));
        (0, assert_1.default)(types.isArrayOf([1], types.isNumber));
        (0, assert_1.default)(types.isArrayOf([1, 2, 3], types.isNumber));
        (0, assert_1.default)(!types.isArrayOf([1, 2, '3'], types.isNumber));
        // Valid boolean arrays
        (0, assert_1.default)(types.isArrayOf([], types.isBoolean));
        (0, assert_1.default)(types.isArrayOf([true], types.isBoolean));
        (0, assert_1.default)(types.isArrayOf([true, false, true], types.isBoolean));
        (0, assert_1.default)(!types.isArrayOf([true, 1, false], types.isBoolean));
        // Valid function arrays
        (0, assert_1.default)(types.isArrayOf([], types.isFunction));
        (0, assert_1.default)(types.isArrayOf([assert_1.default], types.isFunction));
        (0, assert_1.default)(types.isArrayOf([assert_1.default, function foo() { }], types.isFunction));
        (0, assert_1.default)(!types.isArrayOf([assert_1.default, 'foo'], types.isFunction));
        // Custom type guard
        const isEven = (n) => types.isNumber(n) && n % 2 === 0;
        (0, assert_1.default)(types.isArrayOf([], isEven));
        (0, assert_1.default)(types.isArrayOf([2, 4, 6], isEven));
        (0, assert_1.default)(!types.isArrayOf([2, 3, 4], isEven));
        (0, assert_1.default)(!types.isArrayOf([1, 3, 5], isEven));
    });
    test('isNumber', () => {
        (0, assert_1.default)(!types.isNumber(undefined));
        (0, assert_1.default)(!types.isNumber(null));
        (0, assert_1.default)(!types.isNumber('foo'));
        (0, assert_1.default)(!types.isNumber([]));
        (0, assert_1.default)(!types.isNumber([1, 2, '3']));
        (0, assert_1.default)(!types.isNumber(true));
        (0, assert_1.default)(!types.isNumber({}));
        (0, assert_1.default)(!types.isNumber(/test/));
        (0, assert_1.default)(!types.isNumber(new RegExp('')));
        (0, assert_1.default)(!types.isNumber(new Date()));
        (0, assert_1.default)(!types.isNumber(assert_1.default));
        (0, assert_1.default)(!types.isNumber(function foo() { }));
        (0, assert_1.default)(!types.isNumber({ foo: 'bar' }));
        (0, assert_1.default)(!types.isNumber(parseInt('A', 10)));
        (0, assert_1.default)(types.isNumber(5));
    });
    test('isUndefined', () => {
        (0, assert_1.default)(!types.isUndefined(null));
        (0, assert_1.default)(!types.isUndefined('foo'));
        (0, assert_1.default)(!types.isUndefined([]));
        (0, assert_1.default)(!types.isUndefined([1, 2, '3']));
        (0, assert_1.default)(!types.isUndefined(true));
        (0, assert_1.default)(!types.isUndefined({}));
        (0, assert_1.default)(!types.isUndefined(/test/));
        (0, assert_1.default)(!types.isUndefined(new RegExp('')));
        (0, assert_1.default)(!types.isUndefined(new Date()));
        (0, assert_1.default)(!types.isUndefined(assert_1.default));
        (0, assert_1.default)(!types.isUndefined(function foo() { }));
        (0, assert_1.default)(!types.isUndefined({ foo: 'bar' }));
        (0, assert_1.default)(types.isUndefined(undefined));
    });
    test('isUndefinedOrNull', () => {
        (0, assert_1.default)(!types.isUndefinedOrNull('foo'));
        (0, assert_1.default)(!types.isUndefinedOrNull([]));
        (0, assert_1.default)(!types.isUndefinedOrNull([1, 2, '3']));
        (0, assert_1.default)(!types.isUndefinedOrNull(true));
        (0, assert_1.default)(!types.isUndefinedOrNull({}));
        (0, assert_1.default)(!types.isUndefinedOrNull(/test/));
        (0, assert_1.default)(!types.isUndefinedOrNull(new RegExp('')));
        (0, assert_1.default)(!types.isUndefinedOrNull(new Date()));
        (0, assert_1.default)(!types.isUndefinedOrNull(assert_1.default));
        (0, assert_1.default)(!types.isUndefinedOrNull(function foo() { }));
        (0, assert_1.default)(!types.isUndefinedOrNull({ foo: 'bar' }));
        (0, assert_1.default)(types.isUndefinedOrNull(undefined));
        (0, assert_1.default)(types.isUndefinedOrNull(null));
    });
    test('assertIsDefined / assertAreDefined', () => {
        assert_1.default.throws(() => types.assertReturnsDefined(undefined));
        assert_1.default.throws(() => types.assertReturnsDefined(null));
        assert_1.default.throws(() => types.assertReturnsAllDefined(null, undefined));
        assert_1.default.throws(() => types.assertReturnsAllDefined(true, undefined));
        assert_1.default.throws(() => types.assertReturnsAllDefined(undefined, false));
        assert_1.default.strictEqual(types.assertReturnsDefined(true), true);
        assert_1.default.strictEqual(types.assertReturnsDefined(false), false);
        assert_1.default.strictEqual(types.assertReturnsDefined('Hello'), 'Hello');
        assert_1.default.strictEqual(types.assertReturnsDefined(''), '');
        const res = types.assertReturnsAllDefined(1, true, 'Hello');
        assert_1.default.strictEqual(res[0], 1);
        assert_1.default.strictEqual(res[1], true);
        assert_1.default.strictEqual(res[2], 'Hello');
    });
    suite('assertDefined', () => {
        test('should not throw if `value` is defined (bool)', async () => {
            assert_1.default.doesNotThrow(function () {
                (0, types_js_1.assertDefined)(true, 'Oops something happened.');
            });
        });
        test('should not throw if `value` is defined (number)', async () => {
            assert_1.default.doesNotThrow(function () {
                (0, types_js_1.assertDefined)(5, 'Oops something happened.');
            });
        });
        test('should not throw if `value` is defined (zero)', async () => {
            assert_1.default.doesNotThrow(function () {
                (0, types_js_1.assertDefined)(0, 'Oops something happened.');
            });
        });
        test('should not throw if `value` is defined (string)', async () => {
            assert_1.default.doesNotThrow(function () {
                (0, types_js_1.assertDefined)('some string', 'Oops something happened.');
            });
        });
        test('should not throw if `value` is defined (empty string)', async () => {
            assert_1.default.doesNotThrow(function () {
                (0, types_js_1.assertDefined)('', 'Oops something happened.');
            });
        });
        /**
         * Note! API of `assert.throws()` is different in the browser
         * and in Node.js, and it is not possible to use the same code
         * here. Therefore we had to resort to the manual try/catch.
         */
        const assertThrows = (testFunction, errorMessage) => {
            let thrownError;
            try {
                testFunction();
            }
            catch (e) {
                thrownError = e;
            }
            (0, types_js_1.assertDefined)(thrownError, 'Must throw an error.');
            (0, assert_1.default)(thrownError instanceof Error, 'Error must be an instance of `Error`.');
            assert_1.default.strictEqual(thrownError.message, errorMessage, 'Error must have correct message.');
        };
        test('should throw if `value` is `null`', async () => {
            const errorMessage = 'Uggh ohh!';
            assertThrows(() => {
                (0, types_js_1.assertDefined)(null, errorMessage);
            }, errorMessage);
        });
        test('should throw if `value` is `undefined`', async () => {
            const errorMessage = 'Oh no!';
            assertThrows(() => {
                (0, types_js_1.assertDefined)(undefined, new Error(errorMessage));
            }, errorMessage);
        });
        test('should throw assertion error by default', async () => {
            const errorMessage = 'Uggh ohh!';
            let thrownError;
            try {
                (0, types_js_1.assertDefined)(null, errorMessage);
            }
            catch (e) {
                thrownError = e;
            }
            (0, types_js_1.assertDefined)(thrownError, 'Must throw an error.');
            (0, assert_1.default)(thrownError instanceof Error, 'Error must be an instance of `Error`.');
            assert_1.default.strictEqual(thrownError.message, errorMessage, 'Error must have correct message.');
        });
        test('should throw provided error instance', async () => {
            class TestError extends Error {
                constructor(...args) {
                    super(...args);
                    this.name = 'TestError';
                }
            }
            const errorMessage = 'Oops something hapenned.';
            const error = new TestError(errorMessage);
            let thrownError;
            try {
                (0, types_js_1.assertDefined)(null, error);
            }
            catch (e) {
                thrownError = e;
            }
            (0, assert_1.default)(thrownError instanceof TestError, 'Error must be an instance of `TestError`.');
            assert_1.default.strictEqual(thrownError.message, errorMessage, 'Error must have correct message.');
        });
    });
    suite('isOneOf', () => {
        suite('success', () => {
            suite('string', () => {
                test('type', () => {
                    assert_1.default.doesNotThrow(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)('foo', ['foo', 'bar']), 'Foo must be one of: foo, bar');
                    });
                });
                test('subtype', () => {
                    assert_1.default.doesNotThrow(() => {
                        const item = 'hi';
                        const list = ['hi', 'ciao'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'Hi must be one of: hi, ciao');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
            });
            suite('number', () => {
                test('type', () => {
                    assert_1.default.doesNotThrow(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(10, [10, 100]), '10 must be one of: 10, 100');
                    });
                });
                test('subtype', () => {
                    assert_1.default.doesNotThrow(() => {
                        const item = 20;
                        const list = [20, 2000];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '20 must be one of: 20, 2000');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
            });
            suite('boolean', () => {
                test('type', () => {
                    assert_1.default.doesNotThrow(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(true, [true, false]), 'true must be one of: true, false');
                    });
                    assert_1.default.doesNotThrow(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(false, [true, false]), 'false must be one of: true, false');
                    });
                });
                test('subtype (true)', () => {
                    assert_1.default.doesNotThrow(() => {
                        const item = true;
                        const list = [true, true];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'true must be one of: true, true');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
                test('subtype (false)', () => {
                    assert_1.default.doesNotThrow(() => {
                        const item = false;
                        const list = [false, true];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'false must be one of: false, true');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
            });
            suite('undefined', () => {
                test('type', () => {
                    assert_1.default.doesNotThrow(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(undefined, [undefined]), 'undefined must be one of: undefined');
                    });
                    assert_1.default.doesNotThrow(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(undefined, [void 0]), 'undefined must be one of: void 0');
                    });
                });
                test('subtype', () => {
                    assert_1.default.doesNotThrow(() => {
                        let item;
                        const list = [undefined];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'undefined | null must be one of: undefined');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
            });
            suite('null', () => {
                test('type', () => {
                    assert_1.default.doesNotThrow(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(null, [null]), 'null must be one of: null');
                    });
                });
                test('subtype', () => {
                    assert_1.default.doesNotThrow(() => {
                        const item = null;
                        const list = [null];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'null must be one of: null');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
            });
            suite('any', () => {
                test('item', () => {
                    assert_1.default.doesNotThrow(() => {
                        const item = '1';
                        const list = ['2', '1'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '1 must be one of: 2, 1');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
                test('list', () => {
                    assert_1.default.doesNotThrow(() => {
                        const item = '5';
                        const list = ['3', '5', '2.5'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '5 must be one of: 3, 5, 2.5');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
                test('both', () => {
                    assert_1.default.doesNotThrow(() => {
                        const item = '12';
                        const list = ['14.25', '7', '12'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '12 must be one of: 14.25, 7, 12');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
            });
            suite('unknown', () => {
                test('item', () => {
                    assert_1.default.doesNotThrow(() => {
                        const item = '1';
                        const list = ['2', '1'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '1 must be one of: 2, 1');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
                test('both', () => {
                    assert_1.default.doesNotThrow(() => {
                        const item = '12';
                        const list = ['14.25', '7', '12'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '12 must be one of: 14.25, 7, 12');
                        (0, types_js_1.typeCheck)(item);
                    });
                });
            });
        });
        suite('failure', () => {
            suite('string', () => {
                test('type', () => {
                    assert_1.default.throws(() => {
                        const item = 'baz';
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, ['foo', 'bar']), 'Baz must not be one of: foo, bar');
                    });
                });
                test('subtype', () => {
                    assert_1.default.throws(() => {
                        const item = 'vitannia';
                        const list = ['hi', 'ciao'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'vitannia must be one of: hi, ciao');
                    });
                });
                test('empty', () => {
                    assert_1.default.throws(() => {
                        const item = 'vitannia';
                        const list = [];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'vitannia must be one of: empty');
                    });
                });
            });
            suite('number', () => {
                test('type', () => {
                    assert_1.default.throws(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(19, [10, 100]), '19 must not be one of: 10, 100');
                    });
                });
                test('subtype', () => {
                    assert_1.default.throws(() => {
                        const item = 24;
                        const list = [20, 2000];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '24 must not be one of: 20, 2000');
                    });
                });
                test('empty', () => {
                    assert_1.default.throws(() => {
                        const item = 20;
                        const list = [];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '20 must not be one of: empty');
                    });
                });
            });
            suite('boolean', () => {
                test('type', () => {
                    assert_1.default.throws(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(true, [false]), 'true must not be one of: false');
                    });
                    assert_1.default.throws(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(false, [true]), 'false must not be one of: true');
                    });
                });
                test('subtype (true)', () => {
                    assert_1.default.throws(() => {
                        const item = true;
                        const list = [false];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'true must not be one of: false');
                    });
                });
                test('subtype (false)', () => {
                    assert_1.default.throws(() => {
                        const item = false;
                        const list = [true, true, true];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'false must be one of: true, true, true');
                    });
                });
                test('empty', () => {
                    assert_1.default.throws(() => {
                        const item = true;
                        const list = [];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'true must be one of: empty');
                    });
                });
            });
            suite('undefined', () => {
                test('type', () => {
                    assert_1.default.throws(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(undefined, []), 'undefined must not be one of: empty');
                    });
                    assert_1.default.throws(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(void 0, []), 'void 0 must not be one of: empty');
                    });
                });
                test('subtype', () => {
                    assert_1.default.throws(() => {
                        let item;
                        const list = [null];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'undefined must be one of: null');
                    });
                });
                test('empty', () => {
                    assert_1.default.throws(() => {
                        let item;
                        const list = [];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'undefined must be one of: empty');
                    });
                });
            });
            suite('null', () => {
                test('type', () => {
                    assert_1.default.throws(() => {
                        (0, assert_1.default)((0, types_js_1.isOneOf)(null, []), 'null must be one of: empty');
                    });
                });
                test('subtype', () => {
                    assert_1.default.throws(() => {
                        const item = null;
                        const list = [];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), 'null must be one of: empty');
                    });
                });
            });
            suite('any', () => {
                test('item', () => {
                    assert_1.default.throws(() => {
                        const item = '1';
                        const list = ['3', '4'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '1 must not be one of: 3, 4');
                    });
                });
                test('list', () => {
                    assert_1.default.throws(() => {
                        const item = '5';
                        const list = ['3', '6', '2.5'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '5 must not be one of: 3, 6, 2.5');
                    });
                });
                test('both', () => {
                    assert_1.default.throws(() => {
                        const item = '12';
                        const list = ['14.25', '7', '15'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '12 must not be one of: 14.25, 7, 15');
                    });
                });
                test('empty', () => {
                    assert_1.default.throws(() => {
                        const item = '25';
                        const list = [];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '25 must not be one of: empty');
                    });
                });
            });
            suite('unknown', () => {
                test('item', () => {
                    assert_1.default.throws(() => {
                        const item = '100';
                        const list = ['12', '11'];
                        (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '100 must not be one of: 12, 11');
                    });
                    test('both', () => {
                        assert_1.default.throws(() => {
                            const item = '21';
                            const list = ['14.25', '7', '12'];
                            (0, assert_1.default)((0, types_js_1.isOneOf)(item, list), '21 must not be one of: 14.25, 7, 12');
                        });
                    });
                });
            });
        });
    });
    test('validateConstraints', () => {
        types.validateConstraints([1, 'test', true], [Number, String, Boolean]);
        types.validateConstraints([1, 'test', true], ['number', 'string', 'boolean']);
        types.validateConstraints([console.log], [Function]);
        types.validateConstraints([undefined], [types.isUndefined]);
        types.validateConstraints([1], [types.isNumber]);
        class Foo {
        }
        types.validateConstraints([new Foo()], [Foo]);
        function isFoo(f) { }
        assert_1.default.throws(() => types.validateConstraints([new Foo()], [isFoo]));
        function isFoo2(f) { return true; }
        types.validateConstraints([new Foo()], [isFoo2]);
        assert_1.default.throws(() => types.validateConstraints([1, true], [types.isNumber, types.isString]));
        assert_1.default.throws(() => types.validateConstraints(['2'], [types.isNumber]));
        assert_1.default.throws(() => types.validateConstraints([1, 'test', true], [Number, String, Number]));
    });
    suite('hasKey', () => {
        test('should return true when object has specified key', () => {
            const obj = { a: 'test' };
            (0, assert_1.default)(types.hasKey(obj, { a: true }));
            // After this check, TypeScript knows obj is type A
            assert_1.default.strictEqual(obj.a, 'test');
        });
        test('should return false when object does not have specified key', () => {
            const obj = { b: 42 };
            // @ts-expect-error
            (0, assert_1.default)(!types.hasKey(obj, { a: true }));
        });
        test('should work with multiple keys', () => {
            const obj = { a: 'test', b: 42 };
            (0, assert_1.default)(types.hasKey(obj, { a: true, b: true }));
            // After this check, TypeScript knows obj is type A
            assert_1.default.strictEqual(obj.a, 'test');
            assert_1.default.strictEqual(obj.b, 42);
        });
        test('should return false if any key is missing', () => {
            const obj = { a: 'test' };
            (0, assert_1.default)(!types.hasKey(obj, { a: true, b: true }));
        });
        test('should work with empty key object', () => {
            const obj = { a: 'test' };
            // Empty key object should return true (all zero keys exist)
            (0, assert_1.default)(types.hasKey(obj, {}));
        });
        test('should work with complex union types', () => {
            const objA = { kind: 'a', value: 'hello' };
            const objB = { kind: 'b', count: 5 };
            (0, assert_1.default)(types.hasKey(objA, { value: true }));
            // @ts-expect-error
            (0, assert_1.default)(!types.hasKey(objA, { count: true }));
            // @ts-expect-error
            (0, assert_1.default)(!types.hasKey(objA, { items: true }));
            // @ts-expect-error
            (0, assert_1.default)(!types.hasKey(objB, { value: true }));
            // @ts-expect-error
            (0, assert_1.default)(types.hasKey(objB, { count: true }));
            // @ts-expect-error
            (0, assert_1.default)(!types.hasKey(objB, { items: true }));
        });
        test('should handle objects with optional properties', () => {
            const obj1 = { a: 'test', b: 42 };
            const obj2 = { a: 'test' };
            (0, assert_1.default)(types.hasKey(obj1, { a: true }));
            (0, assert_1.default)(types.hasKey(obj1, { b: true }));
            (0, assert_1.default)(types.hasKey(obj2, { a: true }));
            (0, assert_1.default)(!types.hasKey(obj2, { b: true }));
        });
        test('should work with nested objects', () => {
            const obj = { data: { nested: 'test' } };
            (0, assert_1.default)(types.hasKey(obj, { data: true }));
            // @ts-expect-error
            (0, assert_1.default)(!types.hasKey(obj, { value: true }));
        });
    });
});
