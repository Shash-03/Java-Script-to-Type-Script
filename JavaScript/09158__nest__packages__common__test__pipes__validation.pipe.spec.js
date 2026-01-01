"use strict";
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
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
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
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
const chai = __importStar(require("chai"));
const chai_1 = require("chai");
const chaiAsPromised = __importStar(require("chai-as-promised"));
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const enums_1 = require("../../enums");
const exceptions_1 = require("../../exceptions");
const validation_pipe_1 = require("../../pipes/validation.pipe");
chai.use(chaiAsPromised);
let TestModelInternal = (() => {
    let _classDecorators = [(0, class_transformer_1.Exclude)()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _prop1_decorators;
    let _prop1_initializers = [];
    let _prop1_extraInitializers = [];
    let _prop2_decorators;
    let _prop2_initializers = [];
    let _prop2_extraInitializers = [];
    let _propInternal_decorators;
    let _propInternal_initializers = [];
    let _propInternal_extraInitializers = [];
    var TestModelInternal = _classThis = class {
        constructor() {
            this.prop1 = __runInitializers(this, _prop1_initializers, void 0);
            this.prop2 = (__runInitializers(this, _prop1_extraInitializers), __runInitializers(this, _prop2_initializers, void 0));
            this.propInternal = (__runInitializers(this, _prop2_extraInitializers), __runInitializers(this, _propInternal_initializers, void 0));
            __runInitializers(this, _propInternal_extraInitializers);
        }
    };
    __setFunctionName(_classThis, "TestModelInternal");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _prop1_decorators = [(0, class_transformer_1.Expose)(), (0, class_validator_1.IsString)()];
        _prop2_decorators = [(0, class_transformer_1.Expose)(), (0, class_validator_1.IsString)()];
        _propInternal_decorators = [(0, class_transformer_1.Expose)({ groups: ['internal'] }), (0, class_validator_1.IsString)(), (0, class_validator_1.IsOptional)()];
        __esDecorate(null, null, _prop1_decorators, { kind: "field", name: "prop1", static: false, private: false, access: { has: obj => "prop1" in obj, get: obj => obj.prop1, set: (obj, value) => { obj.prop1 = value; } }, metadata: _metadata }, _prop1_initializers, _prop1_extraInitializers);
        __esDecorate(null, null, _prop2_decorators, { kind: "field", name: "prop2", static: false, private: false, access: { has: obj => "prop2" in obj, get: obj => obj.prop2, set: (obj, value) => { obj.prop2 = value; } }, metadata: _metadata }, _prop2_initializers, _prop2_extraInitializers);
        __esDecorate(null, null, _propInternal_decorators, { kind: "field", name: "propInternal", static: false, private: false, access: { has: obj => "propInternal" in obj, get: obj => obj.propInternal, set: (obj, value) => { obj.propInternal = value; } }, metadata: _metadata }, _propInternal_initializers, _propInternal_extraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        TestModelInternal = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return TestModelInternal = _classThis;
})();
let TestModel = (() => {
    var _a;
    let _prop1_decorators;
    let _prop1_initializers = [];
    let _prop1_extraInitializers = [];
    let _prop2_decorators;
    let _prop2_initializers = [];
    let _prop2_extraInitializers = [];
    let _optionalProp_decorators;
    let _optionalProp_initializers = [];
    let _optionalProp_extraInitializers = [];
    return _a = class TestModel {
            constructor() {
                this.prop1 = __runInitializers(this, _prop1_initializers, void 0);
                this.prop2 = (__runInitializers(this, _prop1_extraInitializers), __runInitializers(this, _prop2_initializers, void 0));
                this.optionalProp = (__runInitializers(this, _prop2_extraInitializers), __runInitializers(this, _optionalProp_initializers, void 0));
                __runInitializers(this, _optionalProp_extraInitializers);
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _prop1_decorators = [(0, class_validator_1.IsString)()];
            _prop2_decorators = [(0, class_validator_1.IsString)()];
            _optionalProp_decorators = [(0, class_validator_1.IsOptional)(), (0, class_validator_1.IsString)()];
            __esDecorate(null, null, _prop1_decorators, { kind: "field", name: "prop1", static: false, private: false, access: { has: obj => "prop1" in obj, get: obj => obj.prop1, set: (obj, value) => { obj.prop1 = value; } }, metadata: _metadata }, _prop1_initializers, _prop1_extraInitializers);
            __esDecorate(null, null, _prop2_decorators, { kind: "field", name: "prop2", static: false, private: false, access: { has: obj => "prop2" in obj, get: obj => obj.prop2, set: (obj, value) => { obj.prop2 = value; } }, metadata: _metadata }, _prop2_initializers, _prop2_extraInitializers);
            __esDecorate(null, null, _optionalProp_decorators, { kind: "field", name: "optionalProp", static: false, private: false, access: { has: obj => "optionalProp" in obj, get: obj => obj.optionalProp, set: (obj, value) => { obj.optionalProp = value; } }, metadata: _metadata }, _optionalProp_initializers, _optionalProp_extraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
class TestModelNoValidation {
    constructor() { }
}
describe('ValidationPipe', () => {
    let target;
    const metadata = {
        type: 'body',
        metatype: TestModel,
        data: '',
    };
    const transformMetadata = {
        type: 'body',
        metatype: TestModelInternal,
        data: '',
    };
    describe('transform', () => {
        describe('when validation passes', () => {
            beforeEach(() => {
                target = new validation_pipe_1.ValidationPipe();
            });
            it('should return the value unchanged if optional value is not defined', async () => {
                const testObj = { prop1: 'value1', prop2: 'value2' };
                (0, chai_1.expect)(await target.transform(testObj, {})).to.equal(testObj);
                (0, chai_1.expect)(await target.transform(testObj, metadata)).to.not.be.instanceOf(TestModel);
            });
            it('should return the value unchanged if optional value is set undefined', async () => {
                const testObj = {
                    prop1: 'value1',
                    prop2: 'value2',
                    optionalProp: undefined,
                };
                (0, chai_1.expect)(await target.transform(testObj, {})).to.equal(testObj);
                (0, chai_1.expect)(await target.transform(testObj, metadata)).to.not.be.instanceOf(TestModel);
            });
            it('should return the value unchanged if optional value is null', async () => {
                const testObj = {
                    prop1: 'value1',
                    prop2: 'value2',
                    optionalProp: null,
                };
                (0, chai_1.expect)(await target.transform(testObj, {})).to.equal(testObj);
                (0, chai_1.expect)(await target.transform(testObj, metadata)).to.not.be.instanceOf(TestModel);
            });
            it('should return the value unchanged if optional value is set', async () => {
                const testObj = {
                    prop1: 'value1',
                    prop2: 'value2',
                    optionalProp: 'optional value',
                };
                (0, chai_1.expect)(await target.transform(testObj, {})).to.equal(testObj);
                (0, chai_1.expect)(await target.transform(testObj, metadata)).to.not.be.instanceOf(TestModel);
            });
        });
        describe('when validation fails', () => {
            beforeEach(() => {
                target = new validation_pipe_1.ValidationPipe();
            });
            it('should throw an error', async () => {
                const testObj = { prop1: 'value1' };
                return (0, chai_1.expect)(target.transform(testObj, metadata)).to.be.rejected;
            });
            let TestModel2 = (() => {
                var _a;
                let _prop1_decorators;
                let _prop1_initializers = [];
                let _prop1_extraInitializers = [];
                let _prop2_decorators;
                let _prop2_initializers = [];
                let _prop2_extraInitializers = [];
                let _optionalProp_decorators;
                let _optionalProp_initializers = [];
                let _optionalProp_extraInitializers = [];
                return _a = class TestModel2 {
                        constructor() {
                            this.prop1 = __runInitializers(this, _prop1_initializers, void 0);
                            this.prop2 = (__runInitializers(this, _prop1_extraInitializers), __runInitializers(this, _prop2_initializers, void 0));
                            this.optionalProp = (__runInitializers(this, _prop2_extraInitializers), __runInitializers(this, _optionalProp_initializers, void 0));
                            __runInitializers(this, _optionalProp_extraInitializers);
                        }
                    },
                    (() => {
                        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                        _prop1_decorators = [(0, class_validator_1.IsString)()];
                        _prop2_decorators = [(0, class_validator_1.IsBoolean)()];
                        _optionalProp_decorators = [(0, class_validator_1.IsOptional)(), (0, class_validator_1.IsString)()];
                        __esDecorate(null, null, _prop1_decorators, { kind: "field", name: "prop1", static: false, private: false, access: { has: obj => "prop1" in obj, get: obj => obj.prop1, set: (obj, value) => { obj.prop1 = value; } }, metadata: _metadata }, _prop1_initializers, _prop1_extraInitializers);
                        __esDecorate(null, null, _prop2_decorators, { kind: "field", name: "prop2", static: false, private: false, access: { has: obj => "prop2" in obj, get: obj => obj.prop2, set: (obj, value) => { obj.prop2 = value; } }, metadata: _metadata }, _prop2_initializers, _prop2_extraInitializers);
                        __esDecorate(null, null, _optionalProp_decorators, { kind: "field", name: "optionalProp", static: false, private: false, access: { has: obj => "optionalProp" in obj, get: obj => obj.optionalProp, set: (obj, value) => { obj.optionalProp = value; } }, metadata: _metadata }, _optionalProp_initializers, _optionalProp_extraInitializers);
                        if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                    })(),
                    _a;
            })();
            let TestModelWithNested = (() => {
                var _a;
                let _prop_decorators;
                let _prop_initializers = [];
                let _prop_extraInitializers = [];
                let _test_decorators;
                let _test_initializers = [];
                let _test_extraInitializers = [];
                return _a = class TestModelWithNested {
                        constructor() {
                            this.prop = __runInitializers(this, _prop_initializers, void 0);
                            this.test = (__runInitializers(this, _prop_extraInitializers), __runInitializers(this, _test_initializers, void 0));
                            __runInitializers(this, _test_extraInitializers);
                        }
                    },
                    (() => {
                        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                        _prop_decorators = [(0, class_validator_1.IsString)()];
                        _test_decorators = [(0, class_validator_1.IsDefined)(), (0, class_transformer_1.Type)(() => TestModel2), (0, class_validator_1.ValidateNested)()];
                        __esDecorate(null, null, _prop_decorators, { kind: "field", name: "prop", static: false, private: false, access: { has: obj => "prop" in obj, get: obj => obj.prop, set: (obj, value) => { obj.prop = value; } }, metadata: _metadata }, _prop_initializers, _prop_extraInitializers);
                        __esDecorate(null, null, _test_decorators, { kind: "field", name: "test", static: false, private: false, access: { has: obj => "test" in obj, get: obj => obj.test, set: (obj, value) => { obj.test = value; } }, metadata: _metadata }, _test_initializers, _test_extraInitializers);
                        if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                    })(),
                    _a;
            })();
            it('should flatten nested errors', async () => {
                try {
                    const model = new TestModelWithNested();
                    model.test = new TestModel2();
                    await target.transform(model, {
                        type: 'body',
                        metatype: TestModelWithNested,
                    });
                }
                catch (err) {
                    (0, chai_1.expect)(err.getResponse().message).to.be.eql([
                        'prop must be a string',
                        'test.prop1 must be a string',
                        'test.prop2 must be a boolean value',
                    ]);
                }
            });
            let TestModelForNestedArrayValidation = (() => {
                var _a;
                let _prop_decorators;
                let _prop_initializers = [];
                let _prop_extraInitializers = [];
                let _test_decorators;
                let _test_initializers = [];
                let _test_extraInitializers = [];
                return _a = class TestModelForNestedArrayValidation {
                        constructor() {
                            this.prop = __runInitializers(this, _prop_initializers, void 0);
                            this.test = (__runInitializers(this, _prop_extraInitializers), __runInitializers(this, _test_initializers, void 0));
                            __runInitializers(this, _test_extraInitializers);
                        }
                    },
                    (() => {
                        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                        _prop_decorators = [(0, class_validator_1.IsString)()];
                        _test_decorators = [(0, class_validator_1.IsArray)(), (0, class_validator_1.ValidateNested)(), (0, class_transformer_1.Type)(() => TestModel2)];
                        __esDecorate(null, null, _prop_decorators, { kind: "field", name: "prop", static: false, private: false, access: { has: obj => "prop" in obj, get: obj => obj.prop, set: (obj, value) => { obj.prop = value; } }, metadata: _metadata }, _prop_initializers, _prop_extraInitializers);
                        __esDecorate(null, null, _test_decorators, { kind: "field", name: "test", static: false, private: false, access: { has: obj => "test" in obj, get: obj => obj.test, set: (obj, value) => { obj.test = value; } }, metadata: _metadata }, _test_initializers, _test_extraInitializers);
                        if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                    })(),
                    _a;
            })();
            it('should provide complete path for nested errors', async () => {
                try {
                    const model = new TestModelForNestedArrayValidation();
                    model.test = [new TestModel2()];
                    await target.transform(model, {
                        type: 'body',
                        metatype: TestModelForNestedArrayValidation,
                    });
                }
                catch (err) {
                    (0, chai_1.expect)(err.getResponse().message).to.be.eql([
                        'prop must be a string',
                        'test.0.prop1 must be a string',
                        'test.0.prop2 must be a boolean value',
                    ]);
                }
            });
        });
        describe('when validation transforms', () => {
            it('should return a TestModel instance', async () => {
                target = new validation_pipe_1.ValidationPipe({ transform: true });
                const testObj = { prop1: 'value1', prop2: 'value2', prop3: 'value3' };
                (0, chai_1.expect)(await target.transform(testObj, metadata)).to.be.instanceOf(TestModel);
            });
            describe('when input is a query parameter (number)', () => {
                it('should parse to number', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = '3.14';
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Number,
                        data: 'test',
                        type: 'query',
                    })).to.be.equal(+value);
                });
                it('should parse undefined to undefined', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = undefined;
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Number,
                        data: 'test',
                        type: 'query',
                    })).to.be.undefined;
                });
            });
            describe('when input is a path parameter (number)', () => {
                it('should parse to number', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = '3.14';
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Number,
                        data: 'test',
                        type: 'param',
                    })).to.be.equal(+value);
                });
                it('should parse undefined to undefined', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = undefined;
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Number,
                        data: 'test',
                        type: 'param',
                    })).to.be.undefined;
                });
            });
            describe('when input is a query parameter (boolean)', () => {
                it('should parse the string "true" to the boolean true', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = 'true';
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Boolean,
                        data: 'test',
                        type: 'query',
                    })).to.be.true;
                });
                it('should parse the string "false" to the boolean false', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = 'false';
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Boolean,
                        data: 'test',
                        type: 'query',
                    })).to.be.false;
                });
                it('should parse an empty string to false', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = '';
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Boolean,
                        data: 'test',
                        type: 'query',
                    })).to.be.false;
                });
                it('should parse undefined to undefined', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = undefined;
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Boolean,
                        data: 'test',
                        type: 'query',
                    })).to.be.undefined;
                });
            });
            describe('when input is a path parameter (boolean)', () => {
                it('should parse the string "true" to boolean true', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = 'true';
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Boolean,
                        data: 'test',
                        type: 'param',
                    })).to.be.true;
                });
                it('should parse the string "false" to boolean false', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = 'false';
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Boolean,
                        data: 'test',
                        type: 'param',
                    })).to.be.false;
                });
                it('should parse an empty string to false', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = '';
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Boolean,
                        data: 'test',
                        type: 'param',
                    })).to.be.false;
                });
                it('should parse undefined to undefined', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: true });
                    const value = undefined;
                    (0, chai_1.expect)(await target.transform(value, {
                        metatype: Boolean,
                        data: 'test',
                        type: 'param',
                    })).to.be.undefined;
                });
            });
            describe('when validation strips', () => {
                it('should return a TestModel without extra properties', async () => {
                    target = new validation_pipe_1.ValidationPipe({ whitelist: true });
                    const testObj = { prop1: 'value1', prop2: 'value2', prop3: 'value3' };
                    (0, chai_1.expect)(await target.transform(testObj, metadata)).to.not.be.instanceOf(TestModel);
                    (0, chai_1.expect)(await target.transform(testObj, metadata)).to.not.have.property('prop3');
                });
            });
            describe('when validation rejects', () => {
                it('should throw an error', () => {
                    target = new validation_pipe_1.ValidationPipe({
                        forbidNonWhitelisted: true,
                        whitelist: true,
                    });
                    const testObj = { prop1: 'value1', prop2: 'value2', prop3: 'value3' };
                    (0, chai_1.expect)(target.transform(testObj, metadata)).to.eventually.be.rejected;
                });
            });
            describe('when transformation is internal', () => {
                it('should return a TestModel with internal property', async () => {
                    target = new validation_pipe_1.ValidationPipe({
                        transform: true,
                        transformOptions: { groups: ['internal'] },
                    });
                    const testObj = {
                        prop1: 'value1',
                        prop2: 'value2',
                        propInternal: 'value3',
                    };
                    (0, chai_1.expect)(await target.transform(testObj, transformMetadata)).to.have.property('propInternal');
                });
            });
            describe('when transformation is external', () => {
                it('should return a TestModel without internal property', async () => {
                    target = new validation_pipe_1.ValidationPipe({
                        transform: true,
                        transformOptions: { groups: ['external'] },
                    });
                    const testObj = {
                        prop1: 'value1',
                        prop2: 'value2',
                        propInternal: 'value3',
                    };
                    (0, chai_1.expect)(await target.transform(testObj, transformMetadata)).to.not.have.property('propInternal');
                });
            });
        });
        describe('when validation does not transform', () => {
            describe('when validation strips', () => {
                it('should return a plain object without extra properties', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: false, whitelist: true });
                    const testObj = { prop1: 'value1', prop2: 'value2', prop3: 'value3' };
                    const result = await target.transform(testObj, metadata);
                    (0, chai_1.expect)(result).to.not.be.instanceOf(TestModel);
                    (0, chai_1.expect)(result).to.not.have.property('prop3');
                    (0, chai_1.expect)(result).to.not.have.property('optionalProp');
                });
                it('should return a plain object without extra properties if optional prop is defined', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: false, whitelist: true });
                    const testObj = {
                        prop1: 'value1',
                        prop2: 'value2',
                        prop3: 'value3',
                        optionalProp: 'optional value',
                    };
                    const result = await target.transform(testObj, metadata);
                    (0, chai_1.expect)(result).to.not.be.instanceOf(TestModel);
                    (0, chai_1.expect)(result).to.not.have.property('prop3');
                    (0, chai_1.expect)(result).to.have.property('optionalProp');
                });
                it('should return a plain object without extra properties if optional prop is undefined', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: false, whitelist: true });
                    const testObj = {
                        prop1: 'value1',
                        prop2: 'value2',
                        prop3: 'value3',
                        optionalProp: undefined,
                    };
                    const result = await target.transform(testObj, metadata);
                    (0, chai_1.expect)(result).to.not.be.instanceOf(TestModel);
                    (0, chai_1.expect)(result).to.not.have.property('prop3');
                    (0, chai_1.expect)(result).to.have.property('optionalProp');
                });
                it('should return a plain object without extra properties if optional prop is null', async () => {
                    target = new validation_pipe_1.ValidationPipe({ transform: false, whitelist: true });
                    const testObj = {
                        prop1: 'value1',
                        prop2: 'value2',
                        prop3: 'value3',
                        optionalProp: null,
                    };
                    const result = await target.transform(testObj, metadata);
                    (0, chai_1.expect)(result).to.not.be.instanceOf(TestModel);
                    (0, chai_1.expect)(result).to.not.have.property('prop3');
                    (0, chai_1.expect)(result).to.have.property('optionalProp');
                });
            });
            describe('when validation rejects', () => {
                it('should throw an error', () => {
                    target = new validation_pipe_1.ValidationPipe({
                        transform: false,
                        forbidNonWhitelisted: true,
                        whitelist: true,
                    });
                    const testObj = { prop1: 'value1', prop2: 'value2', prop3: 'value3' };
                    (0, chai_1.expect)(target.transform(testObj, metadata)).to.eventually.be.rejected;
                });
            });
        });
        describe("when type doesn't match", () => {
            describe('when validation rules are applied', () => {
                it('should throw an error', async () => {
                    target = new validation_pipe_1.ValidationPipe();
                    const testObj = [
                        { prop1: 'value1', prop2: 'value2', prop3: 'value3' },
                    ];
                    (0, chai_1.expect)(target.transform(testObj, metadata)).to.eventually.be.rejected;
                    (0, chai_1.expect)(target.transform('string', metadata)).to.eventually.be
                        .rejected;
                    (0, chai_1.expect)(target.transform(true, metadata)).to.eventually.be.rejected;
                    (0, chai_1.expect)(target.transform(3, metadata)).to.eventually.be.rejected;
                });
            });
            describe('otherwise', () => {
                it('should not reject', async () => {
                    target = new validation_pipe_1.ValidationPipe();
                    const testObj = [
                        { prop1: 'value1', prop2: 'value2', prop3: 'value3' },
                    ];
                    const objMetadata = { ...metadata, metatype: TestModelNoValidation };
                    const result = await target.transform(testObj, objMetadata);
                    (0, chai_1.expect)(result).to.not.be.instanceOf(TestModel);
                    (0, chai_1.expect)(result).to.be.eql(testObj);
                    // primitives
                    (0, chai_1.expect)(await target.transform('string', objMetadata)).to.be.eql('string');
                    (0, chai_1.expect)(await target.transform(3, objMetadata)).to.be.eql(3);
                    (0, chai_1.expect)(await target.transform(true, objMetadata)).to.be.eql(true);
                });
            });
        });
    });
    describe('option: "validateCustomDecorators" when metadata.type is not `body`', () => {
        describe('when is set to `true`', () => {
            it('should transform and validate', async () => {
                const target = new validation_pipe_1.ValidationPipe({
                    validateCustomDecorators: true,
                });
                const metadata = {
                    type: 'custom',
                    metatype: TestModel,
                    data: '',
                };
                const testObj = { prop1: 'value1', prop2: 'value2' };
                (0, chai_1.expect)(await target.transform(testObj, metadata)).to.not.be.undefined;
            });
        });
        describe('when is set to `false`', () => {
            it('should throw an error', async () => {
                const target = new validation_pipe_1.ValidationPipe({
                    validateCustomDecorators: false,
                });
                const metadata = {
                    type: 'custom',
                    metatype: TestModel,
                    data: '',
                };
                const objNotFollowingTestModel = { prop1: undefined, prop2: 'value2' };
                (0, chai_1.expect)(await target.transform(objNotFollowingTestModel, metadata)).to
                    .not.be.undefined;
            });
        });
        describe('when is not supplied', () => {
            it('should transform and validate', async () => {
                const target = new validation_pipe_1.ValidationPipe({});
                const metadata = {
                    type: 'custom',
                    metatype: TestModel,
                    data: '',
                };
                const testObj = { prop1: 'value1', prop2: 'value2' };
                (0, chai_1.expect)(await target.transform(testObj, metadata)).to.not.be.undefined;
            });
        });
    });
    describe('option: "errorHttpStatusCode"', () => {
        describe('when validation fails', () => {
            beforeEach(() => {
                target = new validation_pipe_1.ValidationPipe({
                    errorHttpStatusCode: enums_1.HttpStatus.UNPROCESSABLE_ENTITY,
                });
            });
            it('should throw an error', async () => {
                const testObj = { prop1: 'value1' };
                try {
                    await target.transform(testObj, metadata);
                }
                catch (err) {
                    (0, chai_1.expect)(err).to.be.instanceOf(exceptions_1.UnprocessableEntityException);
                }
            });
        });
    });
    describe('option: "expectedType"', () => {
        let TestModel2 = (() => {
            var _a;
            let _prop1_decorators;
            let _prop1_initializers = [];
            let _prop1_extraInitializers = [];
            let _prop2_decorators;
            let _prop2_initializers = [];
            let _prop2_extraInitializers = [];
            let _optionalProp_decorators;
            let _optionalProp_initializers = [];
            let _optionalProp_extraInitializers = [];
            return _a = class TestModel2 {
                    constructor() {
                        this.prop1 = __runInitializers(this, _prop1_initializers, void 0);
                        this.prop2 = (__runInitializers(this, _prop1_extraInitializers), __runInitializers(this, _prop2_initializers, void 0));
                        this.optionalProp = (__runInitializers(this, _prop2_extraInitializers), __runInitializers(this, _optionalProp_initializers, void 0));
                        __runInitializers(this, _optionalProp_extraInitializers);
                    }
                },
                (() => {
                    const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                    _prop1_decorators = [(0, class_validator_1.IsString)()];
                    _prop2_decorators = [(0, class_validator_1.IsBoolean)()];
                    _optionalProp_decorators = [(0, class_validator_1.IsOptional)(), (0, class_validator_1.IsString)()];
                    __esDecorate(null, null, _prop1_decorators, { kind: "field", name: "prop1", static: false, private: false, access: { has: obj => "prop1" in obj, get: obj => obj.prop1, set: (obj, value) => { obj.prop1 = value; } }, metadata: _metadata }, _prop1_initializers, _prop1_extraInitializers);
                    __esDecorate(null, null, _prop2_decorators, { kind: "field", name: "prop2", static: false, private: false, access: { has: obj => "prop2" in obj, get: obj => obj.prop2, set: (obj, value) => { obj.prop2 = value; } }, metadata: _metadata }, _prop2_initializers, _prop2_extraInitializers);
                    __esDecorate(null, null, _optionalProp_decorators, { kind: "field", name: "optionalProp", static: false, private: false, access: { has: obj => "optionalProp" in obj, get: obj => obj.optionalProp, set: (obj, value) => { obj.optionalProp = value; } }, metadata: _metadata }, _optionalProp_initializers, _optionalProp_extraInitializers);
                    if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                })(),
                _a;
        })();
        it('should validate against the expected type if presented', async () => {
            const m = {
                type: 'body',
                metatype: TestModel2,
                data: '',
            };
            target = new validation_pipe_1.ValidationPipe({ expectedType: TestModel });
            const testObj = { prop1: 'value1', prop2: 'value2' };
            (0, chai_1.expect)(await target.transform(testObj, m)).to.deep.equal(testObj);
        });
        it('should validate against the expected type if presented and metatype is primitive type', async () => {
            const m = {
                type: 'body',
                metatype: String,
                data: '',
            };
            target = new validation_pipe_1.ValidationPipe({ expectedType: TestModel });
            const testObj = { prop1: 'value1', prop2: 'value2' };
            (0, chai_1.expect)(await target.transform(testObj, m)).to.deep.equal(testObj);
        });
    });
});
