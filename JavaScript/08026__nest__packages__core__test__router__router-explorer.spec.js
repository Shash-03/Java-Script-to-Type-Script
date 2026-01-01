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
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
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
const controller_decorator_1 = require("../../../common/decorators/core/controller.decorator");
const request_mapping_decorator_1 = require("../../../common/decorators/http/request-mapping.decorator");
const request_method_enum_1 = require("../../../common/enums/request-method.enum");
const version_type_enum_1 = require("../../../common/enums/version-type.enum");
const injector_1 = require("../../../core/injector/injector");
const application_config_1 = require("../../application-config");
const unknown_request_mapping_exception_1 = require("../../errors/exceptions/unknown-request-mapping.exception");
const execution_context_host_1 = require("../../helpers/execution-context-host");
const container_1 = require("../../injector/container");
const instance_wrapper_1 = require("../../injector/instance-wrapper");
const graph_inspector_1 = require("../../inspector/graph-inspector");
const metadata_scanner_1 = require("../../metadata-scanner");
const route_path_factory_1 = require("../../router/route-path-factory");
const router_exception_filters_1 = require("../../router/router-exception-filters");
const router_explorer_1 = require("../../router/router-explorer");
const noop_adapter_spec_1 = require("../utils/noop-adapter.spec");
describe('RouterExplorer', () => {
    let TestRoute = (() => {
        let _classDecorators = [(0, controller_decorator_1.Controller)('global')];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        let _instanceExtraInitializers = [];
        let _getTest_decorators;
        let _postTest_decorators;
        let _anotherTest_decorators;
        let _getTestUsingArray_decorators;
        var TestRoute = _classThis = class {
            getTest() { }
            postTest() { }
            anotherTest() { }
            getTestUsingArray() { }
            constructor() {
                __runInitializers(this, _instanceExtraInitializers);
            }
        };
        __setFunctionName(_classThis, "TestRoute");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _getTest_decorators = [(0, request_mapping_decorator_1.Get)('test')];
            _postTest_decorators = [(0, request_mapping_decorator_1.Post)('test')];
            _anotherTest_decorators = [(0, request_mapping_decorator_1.All)('another-test')];
            _getTestUsingArray_decorators = [(0, request_mapping_decorator_1.Get)(['foo', 'bar'])];
            __esDecorate(_classThis, null, _getTest_decorators, { kind: "method", name: "getTest", static: false, private: false, access: { has: obj => "getTest" in obj, get: obj => obj.getTest }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_classThis, null, _postTest_decorators, { kind: "method", name: "postTest", static: false, private: false, access: { has: obj => "postTest" in obj, get: obj => obj.postTest }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_classThis, null, _anotherTest_decorators, { kind: "method", name: "anotherTest", static: false, private: false, access: { has: obj => "anotherTest" in obj, get: obj => obj.anotherTest }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_classThis, null, _getTestUsingArray_decorators, { kind: "method", name: "getTestUsingArray", static: false, private: false, access: { has: obj => "getTestUsingArray" in obj, get: obj => obj.getTestUsingArray }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            TestRoute = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return TestRoute = _classThis;
    })();
    let TestRouteAlias = (() => {
        let _classDecorators = [(0, controller_decorator_1.Controller)(['global', 'global-alias'])];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        let _instanceExtraInitializers = [];
        let _getTest_decorators;
        let _postTest_decorators;
        let _anotherTest_decorators;
        let _getTestUsingArray_decorators;
        var TestRouteAlias = _classThis = class {
            getTest() { }
            postTest() { }
            anotherTest() { }
            getTestUsingArray() { }
            constructor() {
                __runInitializers(this, _instanceExtraInitializers);
            }
        };
        __setFunctionName(_classThis, "TestRouteAlias");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _getTest_decorators = [(0, request_mapping_decorator_1.Get)('test')];
            _postTest_decorators = [(0, request_mapping_decorator_1.Post)('test')];
            _anotherTest_decorators = [(0, request_mapping_decorator_1.All)('another-test')];
            _getTestUsingArray_decorators = [(0, request_mapping_decorator_1.Get)(['foo', 'bar'])];
            __esDecorate(_classThis, null, _getTest_decorators, { kind: "method", name: "getTest", static: false, private: false, access: { has: obj => "getTest" in obj, get: obj => obj.getTest }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_classThis, null, _postTest_decorators, { kind: "method", name: "postTest", static: false, private: false, access: { has: obj => "postTest" in obj, get: obj => obj.postTest }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_classThis, null, _anotherTest_decorators, { kind: "method", name: "anotherTest", static: false, private: false, access: { has: obj => "anotherTest" in obj, get: obj => obj.anotherTest }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_classThis, null, _getTestUsingArray_decorators, { kind: "method", name: "getTestUsingArray", static: false, private: false, access: { has: obj => "getTestUsingArray" in obj, get: obj => obj.getTestUsingArray }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            TestRouteAlias = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return TestRouteAlias = _classThis;
    })();
    class ClassWithMissingControllerDecorator {
    }
    let routerBuilder;
    let injector;
    let exceptionsFilter;
    let applicationConfig;
    let routePathFactory;
    let graphInspector;
    beforeEach(() => {
        const container = new container_1.NestContainer();
        applicationConfig = new application_config_1.ApplicationConfig();
        injector = new injector_1.Injector();
        routePathFactory = new route_path_factory_1.RoutePathFactory(applicationConfig);
        graphInspector = new graph_inspector_1.GraphInspector(container);
        exceptionsFilter = new router_exception_filters_1.RouterExceptionFilters(container, applicationConfig, null);
        routerBuilder = new router_explorer_1.RouterExplorer(new metadata_scanner_1.MetadataScanner(), container, injector, null, exceptionsFilter, applicationConfig, routePathFactory, graphInspector);
    });
    describe('applyPathsToRouterProxy', () => {
        it('should method return expected object which represent single route', () => {
            const bindStub = sinon.stub(routerBuilder, 'applyCallbackToRouter');
            const paths = [
                { path: [''], requestMethod: request_method_enum_1.RequestMethod.GET },
                { path: ['test'], requestMethod: request_method_enum_1.RequestMethod.GET },
                { path: ['foo', 'bar'], requestMethod: request_method_enum_1.RequestMethod.GET },
            ];
            routerBuilder.applyPathsToRouterProxy(null, paths, null, '', {}, '');
            (0, chai_1.expect)(bindStub.calledWith(null, paths[0], null)).to.be.true;
            (0, chai_1.expect)(bindStub.callCount).to.be.eql(paths.length);
        });
        it('should method return expected object which represents a single versioned route', () => {
            const bindStub = sinon.stub(routerBuilder, 'applyCallbackToRouter');
            const paths = [
                { path: [''], requestMethod: request_method_enum_1.RequestMethod.GET },
                { path: ['test'], requestMethod: request_method_enum_1.RequestMethod.GET },
                { path: ['foo', 'bar'], requestMethod: request_method_enum_1.RequestMethod.GET },
            ];
            const routePathMetadata = {
                versioningOptions: { type: version_type_enum_1.VersioningType.URI },
            };
            routerBuilder.applyPathsToRouterProxy(null, paths, null, '', routePathMetadata, '1');
            (0, chai_1.expect)(bindStub.calledWith(null, paths[0], null, '', routePathMetadata, '1')).to.be.true;
            (0, chai_1.expect)(bindStub.callCount).to.be.eql(paths.length);
        });
    });
    describe('extractRouterPath', () => {
        it('should return expected path', () => {
            (0, chai_1.expect)(routerBuilder.extractRouterPath(TestRoute)).to.be.eql(['/global']);
        });
        it('should return expected path with alias', () => {
            (0, chai_1.expect)(routerBuilder.extractRouterPath(TestRouteAlias)).to.be.eql([
                '/global',
                '/global-alias',
            ]);
        });
        it("should throw UnknownRequestMappingException when missing the `@Controller()` decorator in the class, displaying class's name", () => {
            (0, chai_1.expect)(() => routerBuilder.extractRouterPath(ClassWithMissingControllerDecorator)).to.throw(unknown_request_mapping_exception_1.UnknownRequestMappingException, /ClassWithMissingControllerDecorator/);
        });
    });
    describe('createRequestScopedHandler', () => {
        let nextSpy;
        beforeEach(() => {
            sinon.stub(injector, 'loadPerContext').callsFake(() => {
                throw new Error();
            });
            nextSpy = sinon.spy();
            sinon.stub(exceptionsFilter, 'create').callsFake(() => ({
                next: nextSpy,
            }));
        });
        describe('when "loadPerContext" throws', () => {
            const moduleKey = 'moduleKey';
            const methodKey = 'methodKey';
            const module = {
                controllers: new Map(),
            };
            const wrapper = new instance_wrapper_1.InstanceWrapper({
                instance: { [methodKey]: {} },
            });
            it('should delegate error to exception filters', async () => {
                const handler = routerBuilder.createRequestScopedHandler(wrapper, request_method_enum_1.RequestMethod.ALL, module, moduleKey, methodKey);
                await handler(null, null, null);
                (0, chai_1.expect)(nextSpy.called).to.be.true;
                (0, chai_1.expect)(nextSpy.getCall(0).args[0]).to.be.instanceOf(Error);
                (0, chai_1.expect)(nextSpy.getCall(0).args[1]).to.be.instanceOf(execution_context_host_1.ExecutionContextHost);
            });
        });
    });
    describe('applyVersionFilter', () => {
        it('should call and return the `applyVersionFilter` from the underlying http server', () => {
            const router = sinon.spy(new noop_adapter_spec_1.NoopHttpAdapter({}));
            const routePathMetadata = {
                methodVersion: sinon.fake(),
                versioningOptions: sinon.fake(),
            };
            const handler = sinon.stub();
            // We're using type assertion here because `applyVersionFilter` is private
            const versionFilter = routerBuilder.applyVersionFilter(router, routePathMetadata, handler);
            (0, chai_1.expect)(router.applyVersionFilter.calledOnceWithExactly(handler, routePathMetadata.methodVersion, routePathMetadata.versioningOptions)).to.be.true;
            (0, chai_1.expect)(router.applyVersionFilter.returnValues[0]).to.be.equal(versionFilter);
        });
    });
    describe('copyMetadataToCallback', () => {
        it('should then copy the metadata from the original callback to the target callback', () => {
            const originalCallback = () => { };
            Reflect.defineMetadata('test_metadata_key', 'test_metadata_value', originalCallback);
            const targetCallback = () => { };
            // We're using type assertion here because `copyMetadataToCallback` is private
            routerBuilder.copyMetadataToCallback(originalCallback, targetCallback);
            (0, chai_1.expect)(Reflect.getMetadata('test_metadata_key', targetCallback)).to.be.equal('test_metadata_value');
        });
    });
});
