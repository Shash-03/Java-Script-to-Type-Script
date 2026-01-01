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
const module_decorator_1 = require("../../../common/decorators/modules/module.decorator");
const index_1 = require("../../../common/index");
const circular_dependency_exception_1 = require("../../errors/exceptions/circular-dependency.exception");
const unknown_module_exception_1 = require("../../errors/exceptions/unknown-module.exception");
const container_1 = require("../../injector/container");
const noop_adapter_spec_1 = require("../utils/noop-adapter.spec");
describe('NestContainer', () => {
    let container;
    let untypedContainer;
    let TestModule = (() => {
        let _classDecorators = [(0, module_decorator_1.Module)({})];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        var TestModule = _classThis = class {
        };
        __setFunctionName(_classThis, "TestModule");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            TestModule = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return TestModule = _classThis;
    })();
    let GlobalTestModule = (() => {
        let _classDecorators = [(0, index_1.Global)(), (0, module_decorator_1.Module)({})];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        var GlobalTestModule = _classThis = class {
        };
        __setFunctionName(_classThis, "GlobalTestModule");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            GlobalTestModule = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return GlobalTestModule = _classThis;
    })();
    beforeEach(() => {
        container = new container_1.NestContainer();
        untypedContainer = container;
    });
    it('should "addProvider" throw "UnknownModuleException" when module is not stored in collection', () => {
        (0, chai_1.expect)(() => container.addProvider({}, 'TestModule')).throw(unknown_module_exception_1.UnknownModuleException);
    });
    it('should "addProvider" throw "CircularDependencyException" when provider is nil', () => {
        (0, chai_1.expect)(() => container.addProvider(null, 'TestModule')).throw(circular_dependency_exception_1.CircularDependencyException);
    });
    it('should "addController" throw "UnknownModuleException" when module is not stored in collection', () => {
        (0, chai_1.expect)(() => container.addController(null, 'TestModule')).throw(unknown_module_exception_1.UnknownModuleException);
    });
    it('should "addExportedProviderOrModule" throw "UnknownModuleException" when module is not stored in collection', () => {
        (0, chai_1.expect)(() => container.addExportedProviderOrModule(null, 'TestModule')).throw(unknown_module_exception_1.UnknownModuleException);
    });
    it('should "addInjectable" throw "UnknownModuleException" when module is not stored in collection', () => {
        (0, chai_1.expect)(() => container.addInjectable(null, 'TestModule', null)).throw(unknown_module_exception_1.UnknownModuleException);
    });
    describe('clear', () => {
        it('should call `clear` on modules collection', () => {
            const clearSpy = sinon.spy(untypedContainer.modules, 'clear');
            container.clear();
            (0, chai_1.expect)(clearSpy.called).to.be.true;
        });
    });
    describe('addModule', () => {
        it('should not add module if already exists in collection', async () => {
            const modules = new Map();
            const setSpy = sinon.spy(modules, 'set');
            untypedContainer.modules = modules;
            await container.addModule(TestModule, []);
            await container.addModule(TestModule, []);
            (0, chai_1.expect)(setSpy.calledOnce).to.be.true;
        });
        it('should throw an exception when metatype is not defined', () => {
            (0, chai_1.expect)(container.addModule(undefined, [])).to.eventually.throws();
        });
        it('should add global module when module is global', async () => {
            const addGlobalModuleSpy = sinon.spy(container, 'addGlobalModule');
            await container.addModule(GlobalTestModule, []);
            (0, chai_1.expect)(addGlobalModuleSpy.calledOnce).to.be.true;
        });
    });
    describe('replaceModule', () => {
        it('should replace module if already exists in collection', async () => {
            let ReplaceTestModule = (() => {
                let _classDecorators = [(0, module_decorator_1.Module)({})];
                let _classDescriptor;
                let _classExtraInitializers = [];
                let _classThis;
                var ReplaceTestModule = _classThis = class {
                };
                __setFunctionName(_classThis, "ReplaceTestModule");
                (() => {
                    const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                    __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                    ReplaceTestModule = _classThis = _classDescriptor.value;
                    if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                    __runInitializers(_classThis, _classExtraInitializers);
                })();
                return ReplaceTestModule = _classThis;
            })();
            const modules = new Map();
            const setSpy = sinon.spy(modules, 'set');
            untypedContainer.modules = modules;
            await container.addModule(TestModule, []);
            await container.replaceModule(TestModule, ReplaceTestModule, []);
            (0, chai_1.expect)(setSpy.calledTwice).to.be.true;
        });
        it('should throw an exception when metatype is not defined', () => {
            (0, chai_1.expect)(container.addModule(undefined, [])).to.eventually.throws();
        });
        it('should add global module when module is global', async () => {
            const addGlobalModuleSpy = sinon.spy(container, 'addGlobalModule');
            await container.addModule(GlobalTestModule, []);
            (0, chai_1.expect)(addGlobalModuleSpy.calledOnce).to.be.true;
        });
    });
    describe('isGlobalModule', () => {
        describe('when module is not globally scoped', () => {
            it('should return false', () => {
                (0, chai_1.expect)(container.isGlobalModule(TestModule)).to.be.false;
            });
        });
        describe('when module is globally scoped', () => {
            it('should return true', () => {
                (0, chai_1.expect)(container.isGlobalModule(GlobalTestModule)).to.be.true;
            });
        });
        describe('when dynamic module is globally scoped', () => {
            it('should return true', () => {
                (0, chai_1.expect)(container.isGlobalModule(TestModule, { global: true })).to.be
                    .true;
            });
        });
    });
    describe('bindGlobalsToImports', () => {
        it('should call "bindGlobalModuleToModule" for every global module', () => {
            const global1 = { test: 1 };
            const global2 = { test: 2 };
            container.addGlobalModule(global1);
            container.addGlobalModule(global2);
            const bindGlobalModuleToModuleSpy = sinon.spy(container, 'bindGlobalModuleToModule');
            container.bindGlobalsToImports({
                addImport: sinon.spy(),
            });
            (0, chai_1.expect)(bindGlobalModuleToModuleSpy.calledTwice).to.be.true;
        });
    });
    describe('bindGlobalModuleToModule', () => {
        describe('when "module" is not "globalModule"', () => {
            it('should call "addImport"', () => {
                const module = { addImport: sinon.spy() };
                container.bindGlobalModuleToModule(module, null);
                (0, chai_1.expect)(module.addImport.calledOnce).to.be.true;
            });
        });
        describe('when "module" is "globalModule"', () => {
            it('should not call "addImport"', () => {
                const module = { addImport: sinon.spy() };
                container.bindGlobalModuleToModule(module, module);
                (0, chai_1.expect)(module.addImport.calledOnce).to.be.false;
            });
        });
    });
    describe('addDynamicMetadata', () => {
        let token;
        let collection;
        beforeEach(() => {
            token = 'token';
            collection = new Map();
            untypedContainer.dynamicModulesMetadata = collection;
        });
        describe('when dynamic metadata exists', () => {
            it('should add to the dynamic metadata collection', async () => {
                const addSpy = sinon.spy(collection, 'set');
                const dynamicMetadata = { module: null };
                await container.addDynamicMetadata(token, dynamicMetadata, []);
                (0, chai_1.expect)(addSpy.calledWith(token, dynamicMetadata)).to.be.true;
            });
        });
        describe('when dynamic metadata does not exists', () => {
            it('should not add to the dynamic metadata collection', async () => {
                const addSpy = sinon.spy(collection, 'set');
                await container.addDynamicMetadata(token, null, []);
                (0, chai_1.expect)(addSpy.called).to.be.false;
            });
        });
    });
    class Test {
    }
    describe('addDynamicModules', () => {
        describe('when array is empty/undefined', () => {
            it('should not call "addModule"', async () => {
                const addModuleSpy = sinon.spy(container, 'addModule');
                await container.addDynamicModules(undefined, []);
                (0, chai_1.expect)(addModuleSpy.called).to.be.false;
            });
        });
        describe('when array is not empty/undefined', () => {
            it('should call "addModule"', async () => {
                const addModuleSpy = sinon.spy(container, 'addModule');
                await container.addDynamicModules([Test], []);
                (0, chai_1.expect)(addModuleSpy.called).to.be.true;
            });
        });
    });
    describe('get applicationConfig', () => {
        it('should return ApplicationConfig instance', () => {
            (0, chai_1.expect)(container.applicationConfig).to.be.eql(untypedContainer._applicationConfig);
        });
    });
    describe('setHttpAdapter', () => {
        it('should set http adapter', () => {
            const httpAdapter = new noop_adapter_spec_1.NoopHttpAdapter({});
            container.setHttpAdapter(httpAdapter);
            const internalStorage = untypedContainer.internalProvidersStorage;
            (0, chai_1.expect)(internalStorage.httpAdapter).to.be.eql(httpAdapter);
        });
    });
    describe('getModuleByKey', () => {
        it('should return module by passed key', () => {
            const key = 'test';
            const value = {};
            container.getModules().set(key, value);
            (0, chai_1.expect)(container.getModuleByKey(key)).to.be.eql(value);
        });
    });
    describe('registerCoreModuleRef', () => {
        it('should register core module ref', () => {
            const ref = {};
            container.registerCoreModuleRef(ref);
            (0, chai_1.expect)(untypedContainer.internalCoreModule).to.be.eql(ref);
        });
    });
});
