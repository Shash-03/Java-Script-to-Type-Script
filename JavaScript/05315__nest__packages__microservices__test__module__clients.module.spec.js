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
const client_1 = require("../../client");
const enums_1 = require("../../enums");
const module_1 = require("../../module");
describe('ClientsModule', () => {
    let dynamicModule;
    describe('register', () => {
        beforeEach(() => {
            dynamicModule = module_1.ClientsModule.register([
                {
                    name: 'test',
                    options: {},
                },
            ]);
        });
        it('should return an expected module ref', () => {
            (0, chai_1.expect)(dynamicModule.module).to.be.eql(module_1.ClientsModule);
        });
        it('should return an expected providers array', () => {
            const provider = dynamicModule.providers.find(p => 'useValue' in p && p.provide === 'test');
            (0, chai_1.expect)(provider).to.not.be.undefined;
            (0, chai_1.expect)(provider.useValue).to.be.deep.eq(module_1.ClientsModule['assignOnAppShutdownHook'](client_1.ClientProxyFactory.create({})));
        });
    });
    describe('registerAsync', () => {
        const useFactory = () => ({
            options: {},
        });
        const registerOption = {
            name: 'test',
            useFactory,
        };
        it('should return an expected module ref', () => {
            dynamicModule = module_1.ClientsModule.registerAsync([registerOption]);
            (0, chai_1.expect)(dynamicModule.module).to.be.eql(module_1.ClientsModule);
        });
        describe('when useFactory', () => {
            it('should return an expected providers array with useFactory', () => {
                dynamicModule = module_1.ClientsModule.registerAsync([registerOption]);
                (0, chai_1.expect)(dynamicModule.imports).to.be.deep.eq([]);
                (0, chai_1.expect)(dynamicModule.exports).to.be.eq(dynamicModule.providers);
                (0, chai_1.expect)(dynamicModule.providers).to.be.have.length(1);
                const provider = dynamicModule.providers[0];
                (0, chai_1.expect)(provider.provide).to.be.eql('test');
                (0, chai_1.expect)(provider.inject).to.be.deep.eq([]);
                (0, chai_1.expect)(provider.useFactory).to.be.an.instanceOf(Function);
            });
        });
        describe('when useClass', () => {
            it('should return an expected providers array with useClass', () => {
                let ClientOptionService = (() => {
                    let _classDecorators = [(0, common_1.Injectable)()];
                    let _classDescriptor;
                    let _classExtraInitializers = [];
                    let _classThis;
                    var ClientOptionService = _classThis = class {
                        createClientOptions() {
                            return {
                                transport: enums_1.Transport.TCP,
                                options: {},
                            };
                        }
                    };
                    __setFunctionName(_classThis, "ClientOptionService");
                    (() => {
                        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                        ClientOptionService = _classThis = _classDescriptor.value;
                        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                        __runInitializers(_classThis, _classExtraInitializers);
                    })();
                    return ClientOptionService = _classThis;
                })();
                const useClassOption = {
                    name: 'classTest',
                    useClass: ClientOptionService,
                };
                dynamicModule = module_1.ClientsModule.registerAsync([useClassOption]);
                (0, chai_1.expect)(dynamicModule.imports).to.be.deep.eq([]);
                (0, chai_1.expect)(dynamicModule.providers).to.be.have.length(2);
                const classTestProvider = dynamicModule
                    .providers[0];
                (0, chai_1.expect)(classTestProvider.provide).to.be.eql('classTest');
                (0, chai_1.expect)(classTestProvider.inject).to.be.deep.eq([ClientOptionService]);
                (0, chai_1.expect)(classTestProvider.useFactory).to.be.an.instanceOf(Function);
            });
            it('provider should call "createClientOptions"', async () => {
                const asyncOptions = {
                    useClass: Object,
                };
                const dynamicModule = module_1.ClientsModule.registerAsync([
                    asyncOptions,
                ]);
                const optionsFactory = {
                    createClientOptions: sinon.spy(),
                };
                try {
                    await dynamicModule.providers[0].useFactory(optionsFactory);
                }
                catch (e) {
                    console.log(e);
                }
                (0, chai_1.expect)(optionsFactory.createClientOptions.called).to.be.true;
            });
        });
        describe('when useExisting', () => {
            it('should provide an options', () => {
                const asyncOptions = {
                    useExisting: Object,
                };
                dynamicModule = module_1.ClientsModule.registerAsync([asyncOptions]);
                (0, chai_1.expect)(dynamicModule.providers).to.have.length(1);
                (0, chai_1.expect)(dynamicModule.imports).to.be.deep.eq([]);
                const classTestProvider = dynamicModule
                    .providers[0];
                (0, chai_1.expect)(classTestProvider.useFactory).to.be.an.instanceOf(Function);
            });
        });
    });
});
