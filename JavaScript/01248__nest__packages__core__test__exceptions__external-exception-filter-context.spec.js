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
const chai_1 = require("chai");
const sinon = __importStar(require("sinon"));
const catch_decorator_1 = require("../../../common/decorators/core/catch.decorator");
const exception_filters_decorator_1 = require("../../../common/decorators/core/exception-filters.decorator");
const application_config_1 = require("../../application-config");
const external_exception_filter_context_1 = require("../../exceptions/external-exception-filter-context");
const container_1 = require("../../injector/container");
const instance_wrapper_1 = require("../../injector/instance-wrapper");
describe('ExternalExceptionFilterContext', () => {
    let applicationConfig;
    let exceptionFilter;
    class CustomException {
    }
    let ExceptionFilter = (() => {
        let _classDecorators = [(0, catch_decorator_1.Catch)(CustomException)];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        var ExceptionFilter = _classThis = class {
            catch(exc, res) { }
        };
        __setFunctionName(_classThis, "ExceptionFilter");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ExceptionFilter = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return ExceptionFilter = _classThis;
    })();
    class ClassWithNoMetadata {
        catch(exc, res) { }
    }
    beforeEach(() => {
        applicationConfig = new application_config_1.ApplicationConfig();
        exceptionFilter = new external_exception_filter_context_1.ExternalExceptionFilterContext(new container_1.NestContainer(), applicationConfig);
    });
    describe('create', () => {
        describe('when filters metadata is empty', () => {
            class EmptyMetadata {
            }
            beforeEach(() => {
                sinon.stub(exceptionFilter, 'createContext').returns([]);
            });
            it('should return plain ExceptionHandler object', () => {
                const filter = exceptionFilter.create(new EmptyMetadata(), () => ({}), undefined);
                (0, chai_1.expect)(filter.filters).to.be.empty;
            });
        });
        describe('when filters metadata is not empty', () => {
            let WithMetadata = (() => {
                let _classDecorators = [(0, exception_filters_decorator_1.UseFilters)(new ExceptionFilter())];
                let _classDescriptor;
                let _classExtraInitializers = [];
                let _classThis;
                var WithMetadata = _classThis = class {
                };
                __setFunctionName(_classThis, "WithMetadata");
                (() => {
                    const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                    __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                    WithMetadata = _classThis = _classDescriptor.value;
                    if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                    __runInitializers(_classThis, _classExtraInitializers);
                })();
                return WithMetadata = _classThis;
            })();
            it('should return ExceptionHandler object with exception filters', () => {
                const filter = exceptionFilter.create(new WithMetadata(), () => ({}), undefined);
                (0, chai_1.expect)(filter.filters).to.not.be.empty;
            });
        });
    });
    describe('reflectCatchExceptions', () => {
        it('should return FILTER_CATCH_EXCEPTIONS metadata', () => {
            (0, chai_1.expect)(exceptionFilter.reflectCatchExceptions(new ExceptionFilter())).to.be.eql([CustomException]);
        });
        it('should return an empty array when metadata was found', () => {
            (0, chai_1.expect)(exceptionFilter.reflectCatchExceptions(new ClassWithNoMetadata())).to.be.eql([]);
        });
    });
    describe('createConcreteContext', () => {
        class InvalidFilter {
        }
        const filters = [new ExceptionFilter(), new InvalidFilter(), 'test'];
        it('should return expected exception filters metadata', () => {
            const resolved = exceptionFilter.createConcreteContext(filters);
            (0, chai_1.expect)(resolved).to.have.length(1);
            (0, chai_1.expect)(resolved[0].exceptionMetatypes).to.be.deep.equal([
                CustomException,
            ]);
            (0, chai_1.expect)(resolved[0].func).to.be.a('function');
        });
    });
    describe('getGlobalMetadata', () => {
        describe('when contextId is static and inquirerId is nil', () => {
            it('should return global filters', () => {
                const expectedResult = applicationConfig.getGlobalFilters();
                (0, chai_1.expect)(exceptionFilter.getGlobalMetadata()).to.be.equal(expectedResult);
            });
        });
        describe('otherwise', () => {
            it('should merge static global with request/transient scoped filters', () => {
                const globalFilters = ['test'];
                const instanceWrapper = new instance_wrapper_1.InstanceWrapper();
                const instance = 'request-scoped';
                const scopedFilterWrappers = [instanceWrapper];
                sinon
                    .stub(applicationConfig, 'getGlobalFilters')
                    .callsFake(() => globalFilters);
                sinon
                    .stub(applicationConfig, 'getGlobalRequestFilters')
                    .callsFake(() => scopedFilterWrappers);
                sinon
                    .stub(instanceWrapper, 'getInstanceByContextId')
                    .callsFake(() => ({ instance }));
                (0, chai_1.expect)(exceptionFilter.getGlobalMetadata({ id: 3 })).to.contains(instance, ...globalFilters);
            });
        });
    });
});
