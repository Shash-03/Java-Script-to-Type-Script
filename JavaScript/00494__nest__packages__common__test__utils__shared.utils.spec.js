"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const shared_utils_1 = require("../../utils/shared.utils");
function Foo(a) {
    this.a = 1;
}
describe('Shared utils', () => {
    describe('isUndefined', () => {
        it('should return true when obj is undefined', () => {
            (0, chai_1.expect)((0, shared_utils_1.isUndefined)(undefined)).to.be.true;
        });
        it('should return false when object is not undefined', () => {
            (0, chai_1.expect)((0, shared_utils_1.isUndefined)({})).to.be.false;
        });
    });
    describe('isFunction', () => {
        it('should return true when obj is function', () => {
            (0, chai_1.expect)((0, shared_utils_1.isFunction)(() => ({}))).to.be.true;
        });
        it('should return false when object is not function', () => {
            (0, chai_1.expect)((0, shared_utils_1.isFunction)(null)).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isFunction)(undefined)).to.be.false;
        });
    });
    describe('isObject', () => {
        it('should return true when obj is object', () => {
            (0, chai_1.expect)((0, shared_utils_1.isObject)({})).to.be.true;
        });
        it('should return false when object is not object', () => {
            (0, chai_1.expect)((0, shared_utils_1.isObject)(3)).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isObject)(null)).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isObject)(undefined)).to.be.false;
        });
    });
    describe('isPlainObject', () => {
        it('should return true when obj is plain object', () => {
            (0, chai_1.expect)((0, shared_utils_1.isPlainObject)({})).to.be.true;
            (0, chai_1.expect)((0, shared_utils_1.isPlainObject)({ prop: true })).to.be.true;
            (0, chai_1.expect)((0, shared_utils_1.isPlainObject)({
                constructor: Foo,
            })).to.be.true;
            (0, chai_1.expect)((0, shared_utils_1.isPlainObject)(Object.create(null))).to.be.true;
        });
        it('should return false when object is not object', () => {
            (0, chai_1.expect)((0, shared_utils_1.isPlainObject)(3)).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isPlainObject)(null)).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isPlainObject)(undefined)).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isPlainObject)([1, 2, 3])).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isPlainObject)(new Date())).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isPlainObject)(new Foo(1))).to.be.false;
        });
    });
    describe('isString', () => {
        it('should return true when val is a string', () => {
            (0, chai_1.expect)((0, shared_utils_1.isString)('true')).to.be.true;
        });
        it('should return false when val is not a string', () => {
            (0, chai_1.expect)((0, shared_utils_1.isString)(new String('fine'))).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isString)(false)).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isString)(null)).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isString)(undefined)).to.be.false;
        });
    });
    describe('isSymbol', () => {
        it('should return true when val is a Symbol', () => {
            (0, chai_1.expect)((0, shared_utils_1.isSymbol)(Symbol())).to.be.true;
        });
        it('should return false when val is not a symbol', () => {
            (0, chai_1.expect)((0, shared_utils_1.isSymbol)('Symbol()')).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isSymbol)(false)).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isSymbol)(null)).to.be.false;
            (0, chai_1.expect)((0, shared_utils_1.isSymbol)(undefined)).to.be.false;
        });
    });
    describe('isNumber', () => {
        it('should return true when val is a number or NaN', () => {
            (0, chai_1.expect)((0, shared_utils_1.isNumber)(1)).to.be.true;
            (0, chai_1.expect)((0, shared_utils_1.isNumber)(1.23)).to.be.true; // with decimals
            (0, chai_1.expect)((0, shared_utils_1.isNumber)(123e-5)).to.be.true; // scientific (exponent) notation
            (0, chai_1.expect)((0, shared_utils_1.isNumber)(0o1)).to.be.true; // octal notation
            (0, chai_1.expect)((0, shared_utils_1.isNumber)(0b1)).to.be.true; // binary notation
            (0, chai_1.expect)((0, shared_utils_1.isNumber)(0x1)).to.be.true; // hexadecimal notation
            (0, chai_1.expect)((0, shared_utils_1.isNumber)(NaN)).to.be.true;
        });
        it('should return false when val is not a number', () => {
            // expect(isNumber(1n)).to.be.false; // big int (available on ES2020)
            (0, chai_1.expect)((0, shared_utils_1.isNumber)('1')).to.be.false; // string
            (0, chai_1.expect)((0, shared_utils_1.isNumber)(undefined)).to.be.false; // nullish
            (0, chai_1.expect)((0, shared_utils_1.isNumber)(null)).to.be.false; // nullish
        });
    });
    describe('isConstructor', () => {
        it('should return true when string is equal to constructor', () => {
            (0, chai_1.expect)((0, shared_utils_1.isConstructor)('constructor')).to.be.true;
        });
        it('should return false when string is not equal to constructor', () => {
            (0, chai_1.expect)((0, shared_utils_1.isConstructor)('nope')).to.be.false;
        });
    });
    describe('addLeadingSlash', () => {
        it('should return the validated path ("add / if not exists")', () => {
            (0, chai_1.expect)((0, shared_utils_1.addLeadingSlash)('nope')).to.be.eql('/nope');
            (0, chai_1.expect)((0, shared_utils_1.addLeadingSlash)('{:nope}')).to.be.eql('/{:nope}');
        });
        it('should return the same path', () => {
            (0, chai_1.expect)((0, shared_utils_1.addLeadingSlash)('/nope')).to.be.eql('/nope');
            (0, chai_1.expect)((0, shared_utils_1.addLeadingSlash)('{/:nope}')).to.be.eql('{/:nope}');
        });
        it('should return empty path', () => {
            (0, chai_1.expect)((0, shared_utils_1.addLeadingSlash)('')).to.be.eql('');
            (0, chai_1.expect)((0, shared_utils_1.addLeadingSlash)(null)).to.be.eql('');
            (0, chai_1.expect)((0, shared_utils_1.addLeadingSlash)(undefined)).to.be.eql('');
        });
    });
    describe('normalizePath', () => {
        it('should remove all trailing slashes at the end of the path', () => {
            (0, chai_1.expect)((0, shared_utils_1.normalizePath)('path/')).to.be.eql('/path');
            (0, chai_1.expect)((0, shared_utils_1.normalizePath)('path///')).to.be.eql('/path');
            (0, chai_1.expect)((0, shared_utils_1.normalizePath)('/path/path///')).to.be.eql('/path/path');
        });
        it('should replace all slashes with only one slash', () => {
            (0, chai_1.expect)((0, shared_utils_1.normalizePath)('////path/')).to.be.eql('/path');
            (0, chai_1.expect)((0, shared_utils_1.normalizePath)('///')).to.be.eql('/');
            (0, chai_1.expect)((0, shared_utils_1.normalizePath)('/path////path///')).to.be.eql('/path/path');
        });
        it('should return / for empty path', () => {
            (0, chai_1.expect)((0, shared_utils_1.normalizePath)('')).to.be.eql('/');
            (0, chai_1.expect)((0, shared_utils_1.normalizePath)(null)).to.be.eql('/');
            (0, chai_1.expect)((0, shared_utils_1.normalizePath)(undefined)).to.be.eql('/');
        });
    });
    describe('isNil', () => {
        it('should return true when obj is undefined or null', () => {
            (0, chai_1.expect)((0, shared_utils_1.isNil)(undefined)).to.be.true;
            (0, chai_1.expect)((0, shared_utils_1.isNil)(null)).to.be.true;
        });
        it('should return false when object is not undefined and null', () => {
            (0, chai_1.expect)((0, shared_utils_1.isNil)('3')).to.be.false;
        });
    });
    describe('isEmpty', () => {
        it('should return true when array is empty or not exists', () => {
            (0, chai_1.expect)((0, shared_utils_1.isEmpty)([])).to.be.true;
            (0, chai_1.expect)((0, shared_utils_1.isEmpty)(null)).to.be.true;
            (0, chai_1.expect)((0, shared_utils_1.isEmpty)(undefined)).to.be.true;
        });
        it('should return false when array is not empty', () => {
            (0, chai_1.expect)((0, shared_utils_1.isEmpty)([1, 2])).to.be.false;
        });
    });
    describe('stripEndSlash', () => {
        it('should strip end slash if present', () => {
            (0, chai_1.expect)((0, shared_utils_1.stripEndSlash)('/cats/')).to.equal('/cats');
            (0, chai_1.expect)((0, shared_utils_1.stripEndSlash)('/cats')).to.equal('/cats');
        });
    });
});
