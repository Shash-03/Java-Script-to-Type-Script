"use strict";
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
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const chai_1 = require("chai");
const injectable_decorator_1 = require("../../../common/decorators/core/injectable.decorator");
const container_1 = require("../../injector/container");
const injector_1 = require("../../injector/injector");
const instance_wrapper_1 = require("../../injector/instance-wrapper");
const module_1 = require("../../injector/module");
describe('Nested Transient Isolation', () => {
    let injector;
    let module;
    beforeEach(() => {
        injector = new injector_1.Injector();
        module = new module_1.Module(class TestModule {
        }, new container_1.NestContainer());
    });
    describe('when TRANSIENT provider depends on another TRANSIENT provider', () => {
        let NestedTransientService = (() => {
            let _classDecorators = [(0, injectable_decorator_1.Injectable)({ scope: common_1.Scope.TRANSIENT })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var NestedTransientService = _classThis = class {
                constructor() {
                    NestedTransientService.instanceCount++;
                    this.instanceId = NestedTransientService.instanceCount;
                }
            };
            __setFunctionName(_classThis, "NestedTransientService");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                NestedTransientService = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            })();
            _classThis.instanceCount = 0;
            (() => {
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return NestedTransientService = _classThis;
        })();
        let TransientService = (() => {
            let _classDecorators = [(0, injectable_decorator_1.Injectable)({ scope: common_1.Scope.TRANSIENT })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var TransientService = _classThis = class {
                constructor(nested) {
                    this.nested = nested;
                    TransientService.instanceCount++;
                    this.instanceId = TransientService.instanceCount;
                }
            };
            __setFunctionName(_classThis, "TransientService");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                TransientService = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            })();
            _classThis.instanceCount = 0;
            (() => {
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return TransientService = _classThis;
        })();
        let RequestScopedParent1 = (() => {
            let _classDecorators = [(0, injectable_decorator_1.Injectable)({ scope: common_1.Scope.REQUEST })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var RequestScopedParent1 = _classThis = class {
                constructor(transient) {
                    this.transient = transient;
                }
            };
            __setFunctionName(_classThis, "RequestScopedParent1");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                RequestScopedParent1 = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return RequestScopedParent1 = _classThis;
        })();
        let RequestScopedParent2 = (() => {
            let _classDecorators = [(0, injectable_decorator_1.Injectable)({ scope: common_1.Scope.REQUEST })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var RequestScopedParent2 = _classThis = class {
                constructor(transient) {
                    this.transient = transient;
                }
            };
            __setFunctionName(_classThis, "RequestScopedParent2");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                RequestScopedParent2 = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return RequestScopedParent2 = _classThis;
        })();
        let nestedTransientWrapper;
        let transientWrapper;
        let parent1Wrapper;
        let parent2Wrapper;
        beforeEach(() => {
            NestedTransientService.instanceCount = 0;
            TransientService.instanceCount = 0;
            nestedTransientWrapper = new instance_wrapper_1.InstanceWrapper({
                name: NestedTransientService.name,
                token: NestedTransientService,
                metatype: NestedTransientService,
                scope: common_1.Scope.TRANSIENT,
                host: module,
            });
            transientWrapper = new instance_wrapper_1.InstanceWrapper({
                name: TransientService.name,
                token: TransientService,
                metatype: TransientService,
                scope: common_1.Scope.TRANSIENT,
                host: module,
            });
            parent1Wrapper = new instance_wrapper_1.InstanceWrapper({
                name: RequestScopedParent1.name,
                token: RequestScopedParent1,
                metatype: RequestScopedParent1,
                scope: common_1.Scope.REQUEST,
                host: module,
            });
            parent2Wrapper = new instance_wrapper_1.InstanceWrapper({
                name: RequestScopedParent2.name,
                token: RequestScopedParent2,
                metatype: RequestScopedParent2,
                scope: common_1.Scope.REQUEST,
                host: module,
            });
            module.providers.set(NestedTransientService, nestedTransientWrapper);
            module.providers.set(TransientService, transientWrapper);
            module.providers.set(RequestScopedParent1, parent1Wrapper);
            module.providers.set(RequestScopedParent2, parent2Wrapper);
        });
        it('should create separate TRANSIENT instances for each parent', async () => {
            const contextId = { id: 1 };
            await injector.loadInstance(parent1Wrapper, module.providers, module, contextId);
            await injector.loadInstance(parent2Wrapper, module.providers, module, contextId);
            const parent1Instance = parent1Wrapper.getInstanceByContextId(contextId).instance;
            const parent2Instance = parent2Wrapper.getInstanceByContextId(contextId).instance;
            // 각 parent는 서로 다른 TransientService instance를 가져야 함
            (0, chai_1.expect)(parent1Instance.transient.instanceId).to.not.equal(parent2Instance.transient.instanceId);
        });
        it('should create separate nested TRANSIENT instances for each parent TRANSIENT', async () => {
            const contextId = { id: 1 };
            await injector.loadInstance(parent1Wrapper, module.providers, module, contextId);
            await injector.loadInstance(parent2Wrapper, module.providers, module, contextId);
            const parent1Instance = parent1Wrapper.getInstanceByContextId(contextId).instance;
            const parent2Instance = parent2Wrapper.getInstanceByContextId(contextId).instance;
            // 각 TransientService는 서로 다른 NestedTransientService instance를 가져야 함
            (0, chai_1.expect)(parent1Instance.transient.nested.instanceId).to.not.equal(parent2Instance.transient.nested.instanceId);
        });
        it('should maintain isolation across multiple request contexts', async () => {
            const contextId1 = { id: 1 };
            const contextId2 = { id: 2 };
            await injector.loadInstance(parent1Wrapper, module.providers, module, contextId1);
            await injector.loadInstance(parent2Wrapper, module.providers, module, contextId1);
            await injector.loadInstance(parent1Wrapper, module.providers, module, contextId2);
            const ctx1Parent1 = parent1Wrapper.getInstanceByContextId(contextId1).instance;
            const ctx1Parent2 = parent2Wrapper.getInstanceByContextId(contextId1).instance;
            const ctx2Parent1 = parent1Wrapper.getInstanceByContextId(contextId2).instance;
            // 같은 context 내에서 다른 parent
            (0, chai_1.expect)(ctx1Parent1.transient.nested.instanceId).to.not.equal(ctx1Parent2.transient.nested.instanceId);
            // 다른 context의 같은 parent
            (0, chai_1.expect)(ctx1Parent1.transient.nested.instanceId).to.not.equal(ctx2Parent1.transient.nested.instanceId);
        });
    });
    describe('when DEFAULT scoped provider depends on nested TRANSIENT chain', () => {
        let NestedTransientService = (() => {
            let _classDecorators = [(0, injectable_decorator_1.Injectable)({ scope: common_1.Scope.TRANSIENT })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var NestedTransientService = _classThis = class {
                constructor() {
                    this.value = 'nested-initialized';
                    NestedTransientService.constructorCalled = true;
                }
            };
            __setFunctionName(_classThis, "NestedTransientService");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                NestedTransientService = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            })();
            _classThis.constructorCalled = false;
            (() => {
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return NestedTransientService = _classThis;
        })();
        let TransientService = (() => {
            let _classDecorators = [(0, injectable_decorator_1.Injectable)({ scope: common_1.Scope.TRANSIENT })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var TransientService = _classThis = class {
                constructor(nested) {
                    this.nested = nested;
                    TransientService.constructorCalled = true;
                }
            };
            __setFunctionName(_classThis, "TransientService");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                TransientService = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            })();
            _classThis.constructorCalled = false;
            (() => {
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return TransientService = _classThis;
        })();
        let DefaultScopedParent = (() => {
            let _classDecorators = [(0, injectable_decorator_1.Injectable)()];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var DefaultScopedParent = _classThis = class {
                constructor(transient) {
                    this.transient = transient;
                }
            };
            __setFunctionName(_classThis, "DefaultScopedParent");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                DefaultScopedParent = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return DefaultScopedParent = _classThis;
        })();
        let nestedTransientWrapper;
        let transientWrapper;
        let parentWrapper;
        beforeEach(() => {
            NestedTransientService.constructorCalled = false;
            TransientService.constructorCalled = false;
            nestedTransientWrapper = new instance_wrapper_1.InstanceWrapper({
                name: NestedTransientService.name,
                token: NestedTransientService,
                metatype: NestedTransientService,
                scope: common_1.Scope.TRANSIENT,
                host: module,
            });
            transientWrapper = new instance_wrapper_1.InstanceWrapper({
                name: TransientService.name,
                token: TransientService,
                metatype: TransientService,
                scope: common_1.Scope.TRANSIENT,
                host: module,
            });
            parentWrapper = new instance_wrapper_1.InstanceWrapper({
                name: DefaultScopedParent.name,
                token: DefaultScopedParent,
                metatype: DefaultScopedParent,
                scope: common_1.Scope.DEFAULT,
                host: module,
            });
            module.providers.set(NestedTransientService, nestedTransientWrapper);
            module.providers.set(TransientService, transientWrapper);
            module.providers.set(DefaultScopedParent, parentWrapper);
        });
        it('should instantiate nested TRANSIENT providers from DEFAULT scope', async () => {
            await injector.loadInstance(parentWrapper, module.providers, module);
            const parentInstance = parentWrapper.instance;
            (0, chai_1.expect)(TransientService.constructorCalled).to.be.true;
            (0, chai_1.expect)(NestedTransientService.constructorCalled).to.be.true;
            (0, chai_1.expect)(parentInstance.transient).to.be.instanceOf(TransientService);
            (0, chai_1.expect)(parentInstance.transient.nested).to.be.instanceOf(NestedTransientService);
            (0, chai_1.expect)(parentInstance.transient.nested.value).to.equal('nested-initialized');
        });
    });
});
