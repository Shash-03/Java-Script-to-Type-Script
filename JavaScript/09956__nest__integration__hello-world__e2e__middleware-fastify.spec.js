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
var __propKey = (this && this.__propKey) || function (x) {
    return typeof x === "symbol" ? x : "".concat(x);
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const platform_fastify_1 = require("@nestjs/platform-fastify");
const testing_1 = require("@nestjs/testing");
const chai_1 = require("chai");
const request = __importStar(require("supertest"));
const app_module_1 = require("../src/app.module");
describe('Middleware (FastifyAdapter)', () => {
    let app;
    describe('should return expected values depending on the route', () => {
        const INCLUDED_VALUE = 'test_included';
        const QUERY_VALUE = 'test_query';
        const REQ_URL_VALUE = 'test_req_url';
        const RETURN_VALUE = 'test';
        const SCOPED_VALUE = 'test_scoped';
        const WILDCARD_VALUE = 'test_wildcard';
        let TestController = (() => {
            let _classDecorators = [(0, common_1.Controller)()];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            let _instanceExtraInitializers = [];
            let _express_style_wildcard_decorators;
            let _legacy_style_wildcard_decorators;
            let _test_decorators;
            let _query_decorators;
            let _wildcard_nested_decorators;
            let _included_decorators;
            var TestController = _classThis = class {
                express_style_wildcard() {
                    return RETURN_VALUE;
                }
                legacy_style_wildcard() {
                    return RETURN_VALUE;
                }
                test() {
                    return RETURN_VALUE;
                }
                query() {
                    return RETURN_VALUE;
                }
                wildcard_nested() {
                    return RETURN_VALUE;
                }
                included() {
                    return RETURN_VALUE;
                }
                constructor() {
                    __runInitializers(this, _instanceExtraInitializers);
                }
            };
            __setFunctionName(_classThis, "TestController");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                _express_style_wildcard_decorators = [(0, common_1.Get)('express_style_wildcard/wildcard_nested')];
                _legacy_style_wildcard_decorators = [(0, common_1.Get)('legacy_style_wildcard/wildcard_nested')];
                _test_decorators = [(0, common_1.Get)('test')];
                _query_decorators = [(0, common_1.Get)('query')];
                _wildcard_nested_decorators = [(0, common_1.Get)('tests/wildcard_nested')];
                _included_decorators = [(0, common_1.Get)('tests/included')];
                __esDecorate(_classThis, null, _express_style_wildcard_decorators, { kind: "method", name: "express_style_wildcard", static: false, private: false, access: { has: obj => "express_style_wildcard" in obj, get: obj => obj.express_style_wildcard }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _legacy_style_wildcard_decorators, { kind: "method", name: "legacy_style_wildcard", static: false, private: false, access: { has: obj => "legacy_style_wildcard" in obj, get: obj => obj.legacy_style_wildcard }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _test_decorators, { kind: "method", name: "test", static: false, private: false, access: { has: obj => "test" in obj, get: obj => obj.test }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _query_decorators, { kind: "method", name: "query", static: false, private: false, access: { has: obj => "query" in obj, get: obj => obj.query }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _wildcard_nested_decorators, { kind: "method", name: "wildcard_nested", static: false, private: false, access: { has: obj => "wildcard_nested" in obj, get: obj => obj.wildcard_nested }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _included_decorators, { kind: "method", name: "included", static: false, private: false, access: { has: obj => "included" in obj, get: obj => obj.included }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                TestController = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return TestController = _classThis;
        })();
        let TestQueryController = (() => {
            var _a;
            let _classDecorators = [(0, common_1.Controller)(QUERY_VALUE)];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            let _instanceExtraInitializers = [];
            let _member_decorators;
            var TestQueryController = _classThis = class {
                [(_member_decorators = [(0, common_1.Get)()], _a = __propKey(QUERY_VALUE))](test) {
                    return test;
                }
                constructor() {
                    __runInitializers(this, _instanceExtraInitializers);
                }
            };
            __setFunctionName(_classThis, "TestQueryController");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(_classThis, null, _member_decorators, { kind: "method", name: _a, static: false, private: false, access: { has: obj => _a in obj, get: obj => obj[_a] }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                TestQueryController = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return TestQueryController = _classThis;
        })();
        let TestModule = (() => {
            let _classDecorators = [(0, common_1.Module)({
                    imports: [app_module_1.AppModule],
                    controllers: [TestController, TestQueryController],
                })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var TestModule = _classThis = class {
                configure(consumer) {
                    consumer
                        .apply((req, res, next) => res.end(INCLUDED_VALUE))
                        .forRoutes({ path: 'tests/included', method: common_1.RequestMethod.POST })
                        .apply((req, res, next) => res.end(REQ_URL_VALUE))
                        .forRoutes('req/url/*')
                        .apply((req, res, next) => res.end(WILDCARD_VALUE))
                        .forRoutes('express_style_wildcard/*', 'tests/*path', 'legacy_style_wildcard/(.*)')
                        .apply((req, res, next) => res.end(QUERY_VALUE))
                        .forRoutes('query')
                        .apply((req, res, next) => next())
                        .forRoutes(TestQueryController)
                        .apply((req, res, next) => res.end(SCOPED_VALUE))
                        .forRoutes(TestController)
                        .apply((req, res, next) => res.end(RETURN_VALUE))
                        .exclude({ path: QUERY_VALUE, method: -1 })
                        .forRoutes('*');
                }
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
        beforeEach(async () => {
            app = (await testing_1.Test.createTestingModule({
                imports: [TestModule],
            }).compile()).createNestApplication(new platform_fastify_1.FastifyAdapter());
            await app.init();
        });
        it(`forRoutes(*)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/hello',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(RETURN_VALUE));
        });
        it(`forRoutes(TestController)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/test',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(SCOPED_VALUE));
        });
        it(`query?test=${QUERY_VALUE} forRoutes(query)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/query',
                query: {
                    test: QUERY_VALUE,
                },
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(QUERY_VALUE));
        });
        it(`${QUERY_VALUE}?test=${QUERY_VALUE} forRoutes(${QUERY_VALUE})`, () => {
            return app
                .inject({
                method: 'GET',
                url: QUERY_VALUE,
                query: {
                    test: QUERY_VALUE,
                },
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(QUERY_VALUE));
        });
        it(`forRoutes(tests/*path)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/tests/wildcard_nested',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(WILDCARD_VALUE));
        });
        it(`forRoutes(express_style_wildcard/*)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/express_style_wildcard/wildcard_nested',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(WILDCARD_VALUE));
        });
        it(`forRoutes(legacy_style_wildcard/*)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/legacy_style_wildcard/wildcard_nested',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(WILDCARD_VALUE));
        });
        it(`forRoutes(req/url/)`, () => {
            const reqUrl = '/test';
            return app
                .inject({
                method: 'GET',
                url: `/req/url${reqUrl}`,
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(REQ_URL_VALUE));
        });
        it(`GET forRoutes(POST tests/included)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/tests/included',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(WILDCARD_VALUE));
        });
        it(`POST forRoutes(POST tests/included)`, () => {
            return app
                .inject({
                method: 'POST',
                url: '/tests/included',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(INCLUDED_VALUE));
        });
        it(`GET forRoutes(POST /tests/%69ncluded) - ensure middleware is executed correctly with encoded characters`, () => {
            return app
                .inject({
                method: 'POST',
                url: '/tests/%69ncluded', // 'i' character is encoded
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(INCLUDED_VALUE));
        });
        afterEach(async () => {
            await app.close();
        });
    });
    describe('should execute middleware only once for given routes', () => {
        class Middleware {
            use(request, reply, next) {
                if (request.middlewareExecutionCount === undefined) {
                    request.middlewareExecutionCount = 1;
                }
                else {
                    request.middlewareExecutionCount++;
                }
                next();
            }
        }
        let AbcController = (() => {
            let _classDecorators = [(0, common_1.Controller)()];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            let _instanceExtraInitializers = [];
            let _a_decorators;
            let _ab_decorators;
            let _abc_decorators;
            let _withSimilar_decorators;
            let _withSimilarTest_decorators;
            let _withSimilarId_decorators;
            var AbcController = _classThis = class {
                async a(request) {
                    return this.validateExecutionCount({
                        request,
                        expected: 1,
                    });
                }
                async ab(request) {
                    return this.validateExecutionCount({
                        request,
                        expected: 1,
                    });
                }
                async abc(request) {
                    return this.validateExecutionCount({
                        request,
                        expected: 1,
                    });
                }
                async withSimilar(request) {
                    return this.validateExecutionCount({
                        request,
                        expected: 1,
                    });
                }
                async withSimilarTest(request) {
                    return this.validateExecutionCount({
                        request,
                        expected: 1,
                    });
                }
                async withSimilarId(request) {
                    return this.validateExecutionCount({
                        request,
                        expected: 1,
                    });
                }
                validateExecutionCount({ request, expected, }) {
                    let actual;
                    actual = request.raw.middlewareExecutionCount;
                    actual ?? (actual = 0);
                    return {
                        success: actual === expected,
                        actual,
                        expected,
                    };
                }
                constructor() {
                    __runInitializers(this, _instanceExtraInitializers);
                }
            };
            __setFunctionName(_classThis, "AbcController");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                _a_decorators = [(0, common_1.Get)('/a')];
                _ab_decorators = [(0, common_1.Get)('/a/b')];
                _abc_decorators = [(0, common_1.Get)('/a/b/c')];
                _withSimilar_decorators = [(0, common_1.Get)('/similar')];
                _withSimilarTest_decorators = [(0, common_1.Get)('/similar/test')];
                _withSimilarId_decorators = [(0, common_1.Get)('/similar/:id')];
                __esDecorate(_classThis, null, _a_decorators, { kind: "method", name: "a", static: false, private: false, access: { has: obj => "a" in obj, get: obj => obj.a }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _ab_decorators, { kind: "method", name: "ab", static: false, private: false, access: { has: obj => "ab" in obj, get: obj => obj.ab }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _abc_decorators, { kind: "method", name: "abc", static: false, private: false, access: { has: obj => "abc" in obj, get: obj => obj.abc }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _withSimilar_decorators, { kind: "method", name: "withSimilar", static: false, private: false, access: { has: obj => "withSimilar" in obj, get: obj => obj.withSimilar }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _withSimilarTest_decorators, { kind: "method", name: "withSimilarTest", static: false, private: false, access: { has: obj => "withSimilarTest" in obj, get: obj => obj.withSimilarTest }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _withSimilarId_decorators, { kind: "method", name: "withSimilarId", static: false, private: false, access: { has: obj => "withSimilarId" in obj, get: obj => obj.withSimilarId }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                AbcController = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return AbcController = _classThis;
        })();
        let TestModule = (() => {
            let _classDecorators = [(0, common_1.Module)({
                    controllers: [AbcController],
                })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var TestModule = _classThis = class {
                configure(consumer) {
                    consumer.apply(Middleware).forRoutes(AbcController);
                }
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
        beforeEach(async () => {
            app = (await testing_1.Test.createTestingModule({
                imports: [TestModule],
            }).compile()).createNestApplication(new platform_fastify_1.FastifyAdapter());
            await app.init();
        });
        it(`GET forRoutes(/a/b/c)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/a/b/c',
            })
                .then(({ payload }) => {
                (0, chai_1.expect)(payload).to.be.eql(JSON.stringify({
                    success: true,
                    actual: 1,
                    expected: 1,
                }));
            });
        });
        it(`GET forRoutes(/a/b)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/a/b',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(JSON.stringify({
                success: true,
                actual: 1,
                expected: 1,
            })));
        });
        it(`GET forRoutes(/a)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/a',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(JSON.stringify({
                success: true,
                actual: 1,
                expected: 1,
            })));
        });
        it(`GET forRoutes(/similar)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/similar',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(JSON.stringify({
                success: true,
                actual: 1,
                expected: 1,
            })));
        });
        it(`GET forRoutes(/similar/test)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/similar/test',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(JSON.stringify({
                success: true,
                actual: 1,
                expected: 1,
            })));
        });
        it(`GET forRoutes(/similar/arbitrary)`, () => {
            return app
                .inject({
                method: 'GET',
                url: '/similar/arbitrary',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(JSON.stringify({
                success: true,
                actual: 1,
                expected: 1,
            })));
        });
        afterEach(async () => {
            await app.close();
        });
    });
    describe('should have data attached in middleware', () => {
        let DataController = (() => {
            let _classDecorators = [(0, common_1.Controller)()];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            let _instanceExtraInitializers = [];
            let _data_decorators;
            let _pong_decorators;
            let _rootPath_decorators;
            let _record_decorators;
            var DataController = _classThis = class {
                async data(req) {
                    return {
                        success: true,
                        extras: req?.['raw']?.extras,
                        pong: req?.['raw']?.headers?.ping,
                    };
                }
                async pong(req) {
                    return { success: true, pong: req?.['raw']?.headers?.ping };
                }
                async rootPath(req) {
                    return { success: true, root: true };
                }
                async record(req, id) {
                    return { success: true, record: id };
                }
                constructor() {
                    __runInitializers(this, _instanceExtraInitializers);
                }
            };
            __setFunctionName(_classThis, "DataController");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                _data_decorators = [(0, common_1.Get)('data')];
                _pong_decorators = [(0, common_1.Get)('pong')];
                _rootPath_decorators = [(0, common_1.Get)('')];
                _record_decorators = [(0, common_1.Get)('record/:id')];
                __esDecorate(_classThis, null, _data_decorators, { kind: "method", name: "data", static: false, private: false, access: { has: obj => "data" in obj, get: obj => obj.data }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _pong_decorators, { kind: "method", name: "pong", static: false, private: false, access: { has: obj => "pong" in obj, get: obj => obj.pong }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _rootPath_decorators, { kind: "method", name: "rootPath", static: false, private: false, access: { has: obj => "rootPath" in obj, get: obj => obj.rootPath }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(_classThis, null, _record_decorators, { kind: "method", name: "record", static: false, private: false, access: { has: obj => "record" in obj, get: obj => obj.record }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                DataController = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return DataController = _classThis;
        })();
        let DataModule = (() => {
            let _classDecorators = [(0, common_1.Module)({
                    controllers: [DataController],
                })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var DataModule = _classThis = class {
                configure(consumer) {
                    consumer
                        .apply((req, res, next) => {
                        req.extras = { data: 'Data attached in middleware' };
                        req.headers['ping'] = 'pong';
                        // When global prefix is set and the route is the root path
                        if (req.originalUrl === '/api') {
                            return res.end(JSON.stringify({ success: true, pong: 'pong' }));
                        }
                        next();
                    })
                        .forRoutes('{*path}');
                }
            };
            __setFunctionName(_classThis, "DataModule");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                DataModule = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return DataModule = _classThis;
        })();
        beforeEach(async () => {
            app = (await testing_1.Test.createTestingModule({
                imports: [DataModule],
            }).compile()).createNestApplication(new platform_fastify_1.FastifyAdapter());
        });
        it(`GET forRoutes('{*path}') with global prefix (route: /api/pong)`, async () => {
            app.setGlobalPrefix('/api');
            await app.init();
            await app.getHttpAdapter().getInstance().ready();
            return app
                .inject({
                method: 'GET',
                url: '/api/pong',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(JSON.stringify({
                success: true,
                pong: 'pong',
            })));
        });
        it(`GET forRoutes('{*path}') with global prefix (route: /api)`, async () => {
            app.setGlobalPrefix('/api');
            await app.init();
            await app.getHttpAdapter().getInstance().ready();
            return app
                .inject({
                method: 'GET',
                url: '/api',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(JSON.stringify({
                success: true,
                pong: 'pong',
            })));
        });
        it(`GET forRoutes('{*path}') without prefix config`, async () => {
            await app.init();
            await app.getHttpAdapter().getInstance().ready();
            return app
                .inject({
                method: 'GET',
                url: '/pong',
            })
                .then(({ payload }) => (0, chai_1.expect)(payload).to.be.eql(JSON.stringify({
                success: true,
                pong: 'pong',
            })));
        });
        it(`GET forRoutes('{*path}') with global prefix and exclude patterns`, async () => {
            app.setGlobalPrefix('/api', { exclude: ['/'] });
            await app.init();
            await app.getHttpAdapter().getInstance().ready();
            await request(app.getHttpServer())
                .get('/')
                .expect(200, { success: true, root: true });
        });
        it(`GET forRoutes('{*path}') with global prefix and exclude pattern with wildcard`, async () => {
            app.setGlobalPrefix('/api', { exclude: ['/record/{*path}'] });
            await app.init();
            await app.getHttpAdapter().getInstance().ready();
            await request(app.getHttpServer())
                .get('/api/pong')
                .expect(200, { success: true, pong: 'pong' });
            await request(app.getHttpServer())
                .get('/record/abc123')
                .expect(200, { success: true, record: 'abc123' });
        });
        it(`GET forRoutes('{*path}') with global prefix and exclude pattern with parameter`, async () => {
            app.setGlobalPrefix('/api', { exclude: ['/record/:id'] });
            await app.init();
            await app.getHttpAdapter().getInstance().ready();
            await request(app.getHttpServer())
                .get('/record/abc123')
                .expect(200, { success: true, record: 'abc123' });
            await request(app.getHttpServer())
                .get('/api/pong')
                .expect(200, { success: true, pong: 'pong' });
        });
        it(`GET forRoutes('{*path}') with global prefix and global prefix options`, async () => {
            app.setGlobalPrefix('/api', { exclude: ['/'] });
            await app.init();
            await app.getHttpAdapter().getInstance().ready();
            await request(app.getHttpServer())
                .get('/api/data')
                .expect(200, {
                success: true,
                extras: { data: 'Data attached in middleware' },
                pong: 'pong',
            });
            await request(app.getHttpServer())
                .get('/')
                .expect(200, { success: true, root: true });
        });
        it(`GET forRoutes('{*path}') with global prefix that not starts with /`, async () => {
            app.setGlobalPrefix('api');
            await app.init();
            await app.getHttpAdapter().getInstance().ready();
            await request(app.getHttpServer())
                .get('/api/data')
                .expect(200, {
                success: true,
                extras: { data: 'Data attached in middleware' },
                pong: 'pong',
            });
            await request(app.getHttpServer()).get('/').expect(404);
        });
        afterEach(async () => {
            await app.close();
        });
    });
});
