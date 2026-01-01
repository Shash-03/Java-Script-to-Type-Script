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
const common_1 = require("@nestjs/common");
const chai_1 = require("chai");
const sinon = __importStar(require("sinon"));
const constants_1 = require("../../common/constants");
const controller_decorator_1 = require("../../common/decorators/core/controller.decorator");
const use_guards_decorator_1 = require("../../common/decorators/core/use-guards.decorator");
const module_decorator_1 = require("../../common/decorators/modules/module.decorator");
const interfaces_1 = require("../../common/interfaces");
const application_config_1 = require("../application-config");
const constants_2 = require("../constants");
const invalid_class_module_exception_1 = require("../errors/exceptions/invalid-class-module.exception");
const invalid_module_exception_1 = require("../errors/exceptions/invalid-module.exception");
const undefined_module_exception_1 = require("../errors/exceptions/undefined-module.exception");
const container_1 = require("../injector/container");
const instance_wrapper_1 = require("../injector/instance-wrapper");
const graph_inspector_1 = require("../inspector/graph-inspector");
const metadata_scanner_1 = require("../metadata-scanner");
const scanner_1 = require("../scanner");
describe('DependenciesScanner', () => {
    class Guard {
    }
    let TestComponent = (() => {
        let _classDecorators = [(0, common_1.Injectable)()];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        var TestComponent = _classThis = class {
        };
        __setFunctionName(_classThis, "TestComponent");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            TestComponent = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return TestComponent = _classThis;
    })();
    let TestExceptionFilterWithoutInjectable = (() => {
        let _classDecorators = [(0, common_1.Catch)()];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        var TestExceptionFilterWithoutInjectable = _classThis = class {
        };
        __setFunctionName(_classThis, "TestExceptionFilterWithoutInjectable");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            TestExceptionFilterWithoutInjectable = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return TestExceptionFilterWithoutInjectable = _classThis;
    })();
    let TestController = (() => {
        let _classDecorators = [(0, controller_decorator_1.Controller)('')];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        var TestController = _classThis = class {
        };
        __setFunctionName(_classThis, "TestController");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            TestController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return TestController = _classThis;
    })();
    let BasicModule = (() => {
        let _classDecorators = [(0, module_decorator_1.Module)({
                providers: [TestComponent],
                controllers: [TestController],
                exports: [TestComponent],
            })];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        var BasicModule = _classThis = class {
        };
        __setFunctionName(_classThis, "BasicModule");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            BasicModule = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return BasicModule = _classThis;
    })();
    let TestModule = (() => {
        let _classDecorators = [(0, module_decorator_1.Module)({
                imports: [BasicModule],
                providers: [TestComponent],
                controllers: [TestController],
            })];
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
    let UndefinedModule = (() => {
        let _classDecorators = [(0, module_decorator_1.Module)({
                imports: [undefined],
            })];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        var UndefinedModule = _classThis = class {
        };
        __setFunctionName(_classThis, "UndefinedModule");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            UndefinedModule = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return UndefinedModule = _classThis;
    })();
    let InvalidModule = (() => {
        let _classDecorators = [(0, module_decorator_1.Module)({
                imports: [null],
            })];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        var InvalidModule = _classThis = class {
        };
        __setFunctionName(_classThis, "InvalidModule");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            InvalidModule = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return InvalidModule = _classThis;
    })();
    let scanner;
    let untypedScanner;
    let mockContainer;
    let container;
    let graphInspector;
    beforeEach(() => {
        container = new container_1.NestContainer();
        mockContainer = sinon.mock(container);
        graphInspector = new graph_inspector_1.GraphInspector(container);
        scanner = new scanner_1.DependenciesScanner(container, new metadata_scanner_1.MetadataScanner(), graphInspector, new application_config_1.ApplicationConfig());
        untypedScanner = scanner;
        sinon.stub(scanner, 'registerCoreModule').callsFake(async () => { });
    });
    afterEach(() => {
        mockContainer.restore();
    });
    it('should "insertOrOverrideModule" call twice (2 modules) container method "addModule"', async () => {
        const expectationCountAddModule = mockContainer
            .expects('addModule')
            .twice();
        const expectationCountReplaceModule = mockContainer
            .expects('replaceModule')
            .never();
        await scanner.scan(TestModule);
        expectationCountAddModule.verify();
        expectationCountReplaceModule.verify();
    });
    it('should "insertProvider" call twice (2 components) container method "addProvider"', async () => {
        const expectation = mockContainer.expects('addProvider').twice();
        const stub = sinon.stub(scanner, 'insertExportedProviderOrModule');
        await scanner.scan(TestModule);
        expectation.verify();
        stub.restore();
    });
    it('should "insertController" call twice (2 components) container method "addController"', async () => {
        const expectation = mockContainer.expects('addController').twice();
        await scanner.scan(TestModule);
        expectation.verify();
    });
    it('should "insertExportedProviderOrModule" call once (1 component) container method "addExportedProviderOrModule"', async () => {
        const expectation = mockContainer
            .expects('addExportedProviderOrModule')
            .once();
        await scanner.scan(TestModule);
        expectation.verify();
    });
    describe('when there is modules overrides', () => {
        let OverwrittenTestComponent = (() => {
            let _classDecorators = [(0, common_1.Injectable)()];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverwrittenTestComponent = _classThis = class {
            };
            __setFunctionName(_classThis, "OverwrittenTestComponent");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverwrittenTestComponent = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverwrittenTestComponent = _classThis;
        })();
        let OverwrittenControllerOne = (() => {
            let _classDecorators = [(0, controller_decorator_1.Controller)('')];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverwrittenControllerOne = _classThis = class {
            };
            __setFunctionName(_classThis, "OverwrittenControllerOne");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverwrittenControllerOne = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverwrittenControllerOne = _classThis;
        })();
        let OverwrittenControllerTwo = (() => {
            let _classDecorators = [(0, controller_decorator_1.Controller)('')];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverwrittenControllerTwo = _classThis = class {
            };
            __setFunctionName(_classThis, "OverwrittenControllerTwo");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverwrittenControllerTwo = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverwrittenControllerTwo = _classThis;
        })();
        let OverwrittenModuleOne = (() => {
            let _classDecorators = [(0, module_decorator_1.Module)({
                    controllers: [OverwrittenControllerOne],
                    providers: [OverwrittenTestComponent],
                })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverwrittenModuleOne = _classThis = class {
            };
            __setFunctionName(_classThis, "OverwrittenModuleOne");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverwrittenModuleOne = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverwrittenModuleOne = _classThis;
        })();
        let OverwrittenModuleTwo = (() => {
            let _classDecorators = [(0, module_decorator_1.Module)({
                    controllers: [OverwrittenControllerTwo],
                })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverwrittenModuleTwo = _classThis = class {
            };
            __setFunctionName(_classThis, "OverwrittenModuleTwo");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverwrittenModuleTwo = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverwrittenModuleTwo = _classThis;
        })();
        let OverrideTestModule = (() => {
            let _classDecorators = [(0, module_decorator_1.Module)({
                    imports: [OverwrittenModuleOne, OverwrittenModuleTwo],
                })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverrideTestModule = _classThis = class {
            };
            __setFunctionName(_classThis, "OverrideTestModule");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverrideTestModule = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverrideTestModule = _classThis;
        })();
        let OverrideTestComponent = (() => {
            let _classDecorators = [(0, common_1.Injectable)()];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverrideTestComponent = _classThis = class {
            };
            __setFunctionName(_classThis, "OverrideTestComponent");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverrideTestComponent = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverrideTestComponent = _classThis;
        })();
        let OverrideControllerOne = (() => {
            let _classDecorators = [(0, controller_decorator_1.Controller)('')];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverrideControllerOne = _classThis = class {
            };
            __setFunctionName(_classThis, "OverrideControllerOne");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverrideControllerOne = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverrideControllerOne = _classThis;
        })();
        let OverrideControllerTwo = (() => {
            let _classDecorators = [(0, controller_decorator_1.Controller)('')];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverrideControllerTwo = _classThis = class {
            };
            __setFunctionName(_classThis, "OverrideControllerTwo");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverrideControllerTwo = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverrideControllerTwo = _classThis;
        })();
        let OverrideModuleOne = (() => {
            let _classDecorators = [(0, module_decorator_1.Module)({
                    controllers: [OverwrittenControllerOne],
                    providers: [OverrideTestComponent],
                })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverrideModuleOne = _classThis = class {
            };
            __setFunctionName(_classThis, "OverrideModuleOne");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverrideModuleOne = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverrideModuleOne = _classThis;
        })();
        let OverrideModuleTwo = (() => {
            let _classDecorators = [(0, module_decorator_1.Module)({
                    controllers: [OverrideControllerTwo],
                })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var OverrideModuleTwo = _classThis = class {
            };
            __setFunctionName(_classThis, "OverrideModuleTwo");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                OverrideModuleTwo = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return OverrideModuleTwo = _classThis;
        })();
        const modulesToOverride = [
            { moduleToReplace: OverwrittenModuleOne, newModule: OverrideModuleOne },
            { moduleToReplace: OverwrittenModuleTwo, newModule: OverrideModuleTwo },
        ];
        it('should "putModule" call twice (2 modules) container method "replaceModule"', async () => {
            const expectationReplaceModuleFirst = mockContainer
                .expects('replaceModule')
                .once()
                .withArgs(OverwrittenModuleOne, OverrideModuleOne, sinon.match.array);
            const expectationReplaceModuleSecond = mockContainer
                .expects('replaceModule')
                .once()
                .withArgs(OverwrittenModuleTwo, OverrideModuleTwo, sinon.match.array);
            const expectationCountAddModule = mockContainer
                .expects('addModule')
                .once();
            await scanner.scan(OverrideTestModule, {
                overrides: modulesToOverride,
            });
            expectationReplaceModuleFirst.verify();
            expectationReplaceModuleSecond.verify();
            expectationCountAddModule.verify();
        });
        it('should "insertProvider" call once container method "addProvider"', async () => {
            const expectation = mockContainer.expects('addProvider').once();
            await scanner.scan(OverrideTestModule);
            expectation.verify();
        });
        it('should "insertController" call twice (2 components) container method "addController"', async () => {
            const expectation = mockContainer.expects('addController').twice();
            await scanner.scan(OverrideTestModule);
            expectation.verify();
        });
        it('should "putModule" call container method "replaceModule" with forwardRef() when forwardRef property exists', async () => {
            const overwrittenForwardRefSpy = sinon.spy();
            let OverwrittenForwardRef = (() => {
                let _classDecorators = [(0, module_decorator_1.Module)({})];
                let _classDescriptor;
                let _classExtraInitializers = [];
                let _classThis;
                var OverwrittenForwardRef = _classThis = class {
                };
                __setFunctionName(_classThis, "OverwrittenForwardRef");
                (() => {
                    const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                    __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                    OverwrittenForwardRef = _classThis = _classDescriptor.value;
                    if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                    __runInitializers(_classThis, _classExtraInitializers);
                })();
                return OverwrittenForwardRef = _classThis;
            })();
            let Overwritten = (() => {
                let _classDecorators = [(0, module_decorator_1.Module)({})];
                let _classDescriptor;
                let _classExtraInitializers = [];
                let _classThis;
                var Overwritten = _classThis = class {
                    static forwardRef() {
                        overwrittenForwardRefSpy();
                        return OverwrittenForwardRef;
                    }
                };
                __setFunctionName(_classThis, "Overwritten");
                (() => {
                    const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                    __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                    Overwritten = _classThis = _classDescriptor.value;
                    if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                    __runInitializers(_classThis, _classExtraInitializers);
                })();
                return Overwritten = _classThis;
            })();
            const overrideForwardRefSpy = sinon.spy();
            let OverrideForwardRef = (() => {
                let _classDecorators = [(0, module_decorator_1.Module)({})];
                let _classDescriptor;
                let _classExtraInitializers = [];
                let _classThis;
                var OverrideForwardRef = _classThis = class {
                };
                __setFunctionName(_classThis, "OverrideForwardRef");
                (() => {
                    const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                    __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                    OverrideForwardRef = _classThis = _classDescriptor.value;
                    if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                    __runInitializers(_classThis, _classExtraInitializers);
                })();
                return OverrideForwardRef = _classThis;
            })();
            let Override = (() => {
                let _classDecorators = [(0, module_decorator_1.Module)({})];
                let _classDescriptor;
                let _classExtraInitializers = [];
                let _classThis;
                var Override = _classThis = class {
                    static forwardRef() {
                        overrideForwardRefSpy();
                        return OverrideForwardRef;
                    }
                };
                __setFunctionName(_classThis, "Override");
                (() => {
                    const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                    __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                    Override = _classThis = _classDescriptor.value;
                    if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                    __runInitializers(_classThis, _classExtraInitializers);
                })();
                return Override = _classThis;
            })();
            let OverrideForwardRefTestModule = (() => {
                let _classDecorators = [(0, module_decorator_1.Module)({
                        imports: [Overwritten],
                    })];
                let _classDescriptor;
                let _classExtraInitializers = [];
                let _classThis;
                var OverrideForwardRefTestModule = _classThis = class {
                };
                __setFunctionName(_classThis, "OverrideForwardRefTestModule");
                (() => {
                    const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                    __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                    OverrideForwardRefTestModule = _classThis = _classDescriptor.value;
                    if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                    __runInitializers(_classThis, _classExtraInitializers);
                })();
                return OverrideForwardRefTestModule = _classThis;
            })();
            await scanner.scan(OverrideForwardRefTestModule, {
                overrides: [
                    {
                        moduleToReplace: Overwritten,
                        newModule: Override,
                    },
                ],
            });
            (0, chai_1.expect)(overwrittenForwardRefSpy.called).to.be.true;
            (0, chai_1.expect)(overrideForwardRefSpy.called).to.be.true;
        });
    });
    describe('reflectDynamicMetadata', () => {
        describe('when param has prototype', () => {
            it('should call "reflectParamInjectables" and "reflectInjectables"', () => {
                const reflectInjectables = sinon
                    .stub(scanner, 'reflectInjectables')
                    .callsFake(() => undefined);
                const reflectParamInjectables = sinon
                    .stub(scanner, 'reflectParamInjectables')
                    .callsFake(() => undefined);
                scanner.reflectDynamicMetadata({ prototype: true }, '');
                (0, chai_1.expect)(reflectInjectables.called).to.be.true;
                (0, chai_1.expect)(reflectParamInjectables.called).to.be.true;
            });
        });
        describe('when param has not prototype', () => {
            it('should not call ""reflectParamInjectables" and "reflectInjectables"', () => {
                const reflectInjectables = sinon
                    .stub(scanner, 'reflectInjectables')
                    .callsFake(() => undefined);
                const reflectParamInjectables = sinon
                    .stub(scanner, 'reflectParamInjectables')
                    .callsFake(() => undefined);
                scanner.reflectDynamicMetadata({}, '');
                (0, chai_1.expect)(reflectInjectables.called).to.be.false;
                (0, chai_1.expect)(reflectParamInjectables.called).to.be.false;
            });
        });
    });
    describe('insertInjectable', () => {
        class InjectableCls {
        }
        class HostCls {
        }
        const instanceWrapper = { id: 'random_id' };
        const token = 'token';
        const methodKey = 'methodKey';
        let addInjectableStub;
        let insertEnhancerMetadataCacheStub;
        beforeEach(() => {
            addInjectableStub = sinon
                .stub(untypedScanner.container, 'addInjectable')
                .callsFake(() => instanceWrapper);
            insertEnhancerMetadataCacheStub = sinon
                .stub(graphInspector, 'insertEnhancerMetadataCache')
                .callsFake(() => undefined);
        });
        describe('when injectable is of type function', () => {
            const subtype = 'filter';
            beforeEach(() => {
                scanner.insertInjectable(InjectableCls, token, HostCls, subtype, methodKey);
            });
            it('should call "addInjectable"', () => {
                (0, chai_1.expect)(addInjectableStub.calledWith(InjectableCls, token)).to.be.true;
            });
            it('should call "insertEnhancerMetadataCache"', () => {
                (0, chai_1.expect)(insertEnhancerMetadataCacheStub.calledWith({
                    moduleToken: token,
                    classRef: HostCls,
                    enhancerInstanceWrapper: instanceWrapper,
                    targetNodeId: instanceWrapper.id,
                    methodKey,
                    subtype,
                })).to.be.true;
            });
        });
        describe('when injectable is not of type function', () => {
            const injectableRef = new InjectableCls();
            const subtype = 'interceptor';
            beforeEach(() => {
                scanner.insertInjectable(injectableRef, token, HostCls, subtype, methodKey);
            });
            it('should not call "addInjectable"', () => {
                (0, chai_1.expect)(addInjectableStub.notCalled).to.be.true;
            });
            it('should call "insertEnhancerMetadataCache"', () => {
                (0, chai_1.expect)(insertEnhancerMetadataCacheStub.calledWith({
                    moduleToken: token,
                    classRef: HostCls,
                    enhancerRef: injectableRef,
                    methodKey,
                    subtype,
                })).to.be.true;
            });
        });
    });
    let CompMethod = (() => {
        var _a;
        let _instanceExtraInitializers = [];
        let _method_decorators;
        let _method2_decorators;
        return _a = class CompMethod {
                method() { }
                method2() { }
                constructor() {
                    __runInitializers(this, _instanceExtraInitializers);
                }
            },
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                _method_decorators = [(0, use_guards_decorator_1.UseGuards)(Guard)];
                _method2_decorators = [(0, use_guards_decorator_1.UseGuards)(Guard, Guard)];
                __esDecorate(_a, null, _method_decorators, { kind: "method", name: "method", static: false, private: false, access: { has: obj => "method" in obj, get: obj => obj.method }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_a, null, _method2_decorators, { kind: "method", name: "method2", static: false, private: false, access: { has: obj => "method2" in obj, get: obj => obj.method2 }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            })(),
            _a;
    })();
    describe('reflectKeyMetadata', () => {
        it('should return undefined', () => {
            const result = scanner.reflectKeyMetadata(TestComponent, 'key', 'method');
            (0, chai_1.expect)(result).to.be.undefined;
        });
        it('should return an array that consists of 1 element', () => {
            const methodKey = 'method';
            const result = scanner.reflectKeyMetadata(CompMethod, constants_1.GUARDS_METADATA, methodKey);
            (0, chai_1.expect)(result).to.be.deep.equal({ methodKey, metadata: [Guard] });
        });
        it('should return an array that consists of 2 elements', () => {
            const methodKey = 'method2';
            const result = scanner.reflectKeyMetadata(CompMethod, constants_1.GUARDS_METADATA, methodKey);
            (0, chai_1.expect)(result).to.be.deep.equal({ methodKey, metadata: [Guard, Guard] });
        });
    });
    describe('insertModule', () => {
        it('should call forwardRef() when forwardRef property exists', async () => {
            sinon.stub(container, 'addModule').returns({});
            const module = { forwardRef: sinon.stub().returns(class {
                }) };
            await scanner.insertModule(module, []);
            (0, chai_1.expect)(module.forwardRef.called).to.be.true;
        });
        it('should throw "InvalidClassModuleException" exception when supplying a class annotated with `@Injectable()` decorator', () => {
            sinon.stub(container, 'addModule').returns({});
            (0, chai_1.expect)(scanner.insertModule(TestComponent, [])).to.be.rejectedWith(invalid_class_module_exception_1.InvalidClassModuleException);
        });
        it('should throw "InvalidClassModuleException" exception when supplying a class annotated with `@Controller()` decorator', () => {
            sinon.stub(container, 'addModule').returns({});
            (0, chai_1.expect)(scanner.insertModule(TestController, [])).to.be.rejectedWith(invalid_class_module_exception_1.InvalidClassModuleException);
        });
        it('should throw "InvalidClassModuleException" exception when supplying a class annotated with (only) `@Catch()` decorator', () => {
            sinon.stub(container, 'addModule').returns({});
            (0, chai_1.expect)(scanner.insertModule(TestExceptionFilterWithoutInjectable, [])).to.be.rejectedWith(invalid_class_module_exception_1.InvalidClassModuleException);
        });
    });
    describe('insertImport', () => {
        it('should call forwardRef() when forwardRef property exists', async () => {
            const module = { forwardRef: sinon.stub().returns({}) };
            sinon.stub(container, 'addImport').returns({});
            await scanner.insertImport(module, [], 'test');
            (0, chai_1.expect)(module.forwardRef.called).to.be.true;
        });
        describe('when "related" is nil', () => {
            it('should throw exception', async () => {
                let error;
                try {
                    await scanner.insertImport(undefined, [], 'test');
                }
                catch (e) {
                    error = e;
                }
                (0, chai_1.expect)(error).to.not.be.undefined;
            });
        });
    });
    describe('insertProvider', () => {
        const token = 'token';
        describe('when provider is not custom', () => {
            it('should call container "addProvider" with expected args', () => {
                const provider = {};
                const expectation = mockContainer
                    .expects('addProvider')
                    .withArgs(provider, token);
                mockContainer.expects('addProvider').callsFake(() => false);
                scanner.insertProvider(provider, token);
                expectation.verify();
            });
        });
        describe('when provider is custom', () => {
            describe('and is global', () => {
                const provider = {
                    provide: constants_2.APP_INTERCEPTOR,
                    useValue: true,
                };
                it('should call container "addProvider" with expected args', () => {
                    const expectation = mockContainer.expects('addProvider').atLeast(1);
                    mockContainer.expects('addProvider').callsFake(() => false);
                    scanner.insertProvider(provider, token);
                    expectation.verify();
                });
                it('should push new object to "applicationProvidersApplyMap" array', () => {
                    mockContainer.expects('addProvider').callsFake(() => false);
                    scanner.insertProvider(provider, token);
                    const applyMap = untypedScanner.applicationProvidersApplyMap;
                    (0, chai_1.expect)(applyMap).to.have.length(1);
                    (0, chai_1.expect)(applyMap[0].moduleKey).to.be.eql(token);
                });
            });
            describe('and is global and request/transient scoped', () => {
                const provider = {
                    provide: constants_2.APP_INTERCEPTOR,
                    useValue: true,
                    scope: interfaces_1.Scope.REQUEST,
                };
                it('should call container "addInjectable" with expected args', () => {
                    const expectation = mockContainer.expects('addInjectable').atLeast(1);
                    mockContainer.expects('addInjectable').callsFake(() => false);
                    scanner.insertProvider(provider, token);
                    expectation.verify();
                });
            });
            describe('and is not global', () => {
                const component = {
                    provide: 'CUSTOM',
                    useValue: true,
                };
                it('should call container "addProvider" with expected args', () => {
                    const expectation = mockContainer
                        .expects('addProvider')
                        .withArgs(component, token);
                    mockContainer.expects('addProvider').callsFake(() => false);
                    scanner.insertProvider(component, token);
                    expectation.verify();
                });
                it('should not push new object to "applicationProvidersApplyMap" array', () => {
                    (0, chai_1.expect)(untypedScanner.applicationProvidersApplyMap).to.have.length(0);
                    mockContainer.expects('addProvider').callsFake(() => false);
                    scanner.insertProvider(component, token);
                    (0, chai_1.expect)(untypedScanner.applicationProvidersApplyMap).to.have.length(0);
                });
            });
        });
    });
    describe('applyApplicationProviders', () => {
        it('should apply each provider', () => {
            const provider = {
                moduleKey: 'moduleToken',
                providerKey: 'providerToken',
                type: constants_2.APP_GUARD,
            };
            untypedScanner.applicationProvidersApplyMap = [provider];
            const expectedInstance = {};
            const instanceWrapper = {
                instance: expectedInstance,
            };
            mockContainer.expects('getModules').callsFake(() => ({
                get: () => ({
                    providers: { get: () => instanceWrapper },
                }),
            }));
            const applySpy = sinon.spy();
            sinon.stub(scanner, 'getApplyProvidersMap').callsFake(() => ({
                [provider.type]: applySpy,
            }));
            const insertAttachedEnhancerStub = sinon.stub(graphInspector, 'insertAttachedEnhancer');
            scanner.applyApplicationProviders();
            (0, chai_1.expect)(applySpy.called).to.be.true;
            (0, chai_1.expect)(applySpy.calledWith(expectedInstance)).to.be.true;
            (0, chai_1.expect)(insertAttachedEnhancerStub.calledWith(instanceWrapper)).to.be.true;
        });
        it('should apply each globally scoped provider', () => {
            const provider = {
                moduleKey: 'moduleToken',
                providerKey: 'providerToken',
                type: constants_2.APP_GUARD,
                scope: interfaces_1.Scope.REQUEST,
            };
            untypedScanner.applicationProvidersApplyMap = [provider];
            const expectedInstanceWrapper = new instance_wrapper_1.InstanceWrapper();
            mockContainer.expects('getModules').callsFake(() => ({
                get: () => ({
                    injectables: { get: () => expectedInstanceWrapper },
                }),
            }));
            const applySpy = sinon.spy();
            sinon.stub(scanner, 'getApplyRequestProvidersMap').callsFake(() => ({
                [provider.type]: applySpy,
            }));
            const insertAttachedEnhancerStub = sinon.stub(graphInspector, 'insertAttachedEnhancer');
            scanner.applyApplicationProviders();
            (0, chai_1.expect)(applySpy.called).to.be.true;
            (0, chai_1.expect)(applySpy.calledWith(expectedInstanceWrapper)).to.be.true;
            (0, chai_1.expect)(insertAttachedEnhancerStub.calledWith(expectedInstanceWrapper)).to
                .be.true;
        });
    });
    describe('addScopedEnhancersMetadata', () => {
        const provider = {
            moduleKey: 'moduleToken',
            providerKey: 'providerToken',
            type: constants_2.APP_GUARD,
            scope: interfaces_1.Scope.REQUEST,
        };
        it('should add enhancers metadata to every controller and every entry provider', () => {
            untypedScanner.applicationProvidersApplyMap = [provider];
            const instance = new instance_wrapper_1.InstanceWrapper({ name: 'test' });
            const controllers = new Map();
            const providers = new Map();
            const fakeController = new instance_wrapper_1.InstanceWrapper();
            const fakeProvider = new instance_wrapper_1.InstanceWrapper();
            const providerToken = 'entryProvider';
            controllers.set('test', fakeController);
            providers.set(providerToken, fakeProvider);
            mockContainer.expects('getModules').callsFake(() => ({
                get: () => ({
                    injectables: { get: () => instance },
                    controllers,
                    entryProviders: Array.from(providers.values()),
                }),
                values() {
                    return [this.get()];
                },
            }));
            const addEnhancerMetadataControllerSpy = sinon.spy(fakeController, 'addEnhancerMetadata');
            const addEnhancerMetadataProviderSpy = sinon.spy(fakeProvider, 'addEnhancerMetadata');
            scanner.addScopedEnhancersMetadata();
            (0, chai_1.expect)(addEnhancerMetadataControllerSpy.called).to.be.true;
            (0, chai_1.expect)(addEnhancerMetadataControllerSpy.calledWith(instance)).to.be.true;
            (0, chai_1.expect)(addEnhancerMetadataProviderSpy.called).to.be.true;
            (0, chai_1.expect)(addEnhancerMetadataProviderSpy.calledWith(instance)).to.be.true;
        });
    });
    describe('getApplyProvidersMap', () => {
        describe(`when token is ${constants_2.APP_INTERCEPTOR}`, () => {
            it('call "addGlobalInterceptor"', () => {
                const addSpy = sinon.spy(untypedScanner.applicationConfig, 'addGlobalInterceptor');
                scanner.getApplyProvidersMap()[constants_2.APP_INTERCEPTOR](null);
                (0, chai_1.expect)(addSpy.called).to.be.true;
            });
        });
        describe(`when token is ${constants_2.APP_GUARD}`, () => {
            it('call "addGlobalGuard"', () => {
                const addSpy = sinon.spy(untypedScanner.applicationConfig, 'addGlobalGuard');
                scanner.getApplyProvidersMap()[constants_2.APP_GUARD](null);
                (0, chai_1.expect)(addSpy.called).to.be.true;
            });
        });
        describe(`when token is ${constants_2.APP_PIPE}`, () => {
            it('call "addGlobalPipe"', () => {
                const addSpy = sinon.spy(untypedScanner.applicationConfig, 'addGlobalPipe');
                scanner.getApplyProvidersMap()[constants_2.APP_PIPE](null);
                (0, chai_1.expect)(addSpy.called).to.be.true;
            });
        });
        describe(`when token is ${constants_2.APP_FILTER}`, () => {
            it('call "addGlobalFilter"', () => {
                const addSpy = sinon.spy(untypedScanner.applicationConfig, 'addGlobalFilter');
                scanner.getApplyProvidersMap()[constants_2.APP_FILTER](null);
                (0, chai_1.expect)(addSpy.called).to.be.true;
            });
        });
    });
    describe('getApplyRequestProvidersMap', () => {
        describe(`when token is ${constants_2.APP_INTERCEPTOR}`, () => {
            it('call "addGlobalRequestInterceptor"', () => {
                const addSpy = sinon.spy(untypedScanner.applicationConfig, 'addGlobalRequestInterceptor');
                scanner.getApplyRequestProvidersMap()[constants_2.APP_INTERCEPTOR](null);
                (0, chai_1.expect)(addSpy.called).to.be.true;
            });
        });
        describe(`when token is ${constants_2.APP_GUARD}`, () => {
            it('call "addGlobalRequestGuard"', () => {
                const addSpy = sinon.spy(untypedScanner.applicationConfig, 'addGlobalRequestGuard');
                scanner.getApplyRequestProvidersMap()[constants_2.APP_GUARD](null);
                (0, chai_1.expect)(addSpy.called).to.be.true;
            });
        });
        describe(`when token is ${constants_2.APP_PIPE}`, () => {
            it('call "addGlobalRequestPipe"', () => {
                const addSpy = sinon.spy(untypedScanner.applicationConfig, 'addGlobalRequestPipe');
                scanner.getApplyRequestProvidersMap()[constants_2.APP_PIPE](null);
                (0, chai_1.expect)(addSpy.called).to.be.true;
            });
        });
        describe(`when token is ${constants_2.APP_FILTER}`, () => {
            it('call "addGlobalRequestFilter"', () => {
                const addSpy = sinon.spy(untypedScanner.applicationConfig, 'addGlobalRequestFilter');
                scanner.getApplyRequestProvidersMap()[constants_2.APP_FILTER](null);
                (0, chai_1.expect)(addSpy.called).to.be.true;
            });
        });
    });
    describe('scanForModules', () => {
        it('should throw an exception when the imports array includes undefined', async () => {
            try {
                await scanner.scanForModules({
                    moduleDefinition: UndefinedModule,
                    scope: [UndefinedModule],
                });
            }
            catch (exception) {
                (0, chai_1.expect)(exception instanceof undefined_module_exception_1.UndefinedModuleException).to.be.true;
            }
        });
        it('should throw an exception when the imports array includes an invalid value', async () => {
            try {
                await scanner.scanForModules({
                    moduleDefinition: InvalidModule,
                    scope: [InvalidModule],
                });
            }
            catch (exception) {
                (0, chai_1.expect)(exception instanceof invalid_module_exception_1.InvalidModuleException).to.be.true;
            }
        });
    });
});
