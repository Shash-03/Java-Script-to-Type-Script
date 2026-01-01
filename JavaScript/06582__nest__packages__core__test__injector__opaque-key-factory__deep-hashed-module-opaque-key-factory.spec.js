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
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const sinon = __importStar(require("sinon"));
const deep_hashed_module_opaque_key_factory_1 = require("../../../injector/opaque-key-factory/deep-hashed-module-opaque-key-factory");
describe('DeepHashedModuleOpaqueKeyFactory', () => {
    const moduleId = 'constId';
    let factory;
    beforeEach(() => {
        factory = new deep_hashed_module_opaque_key_factory_1.DeepHashedModuleOpaqueKeyFactory();
        sinon.stub(factory, 'getModuleId').returns(moduleId);
    });
    describe('createForStatic', () => {
        class Module {
        }
        it('should return expected token', () => {
            const type = Module;
            const token1 = factory.createForStatic(type);
            const token2 = factory.createForStatic(type);
            (0, chai_1.expect)(token1).to.be.deep.eq(token2);
        });
    });
    describe('createForDynamic', () => {
        class Module {
        }
        it('should include dynamic metadata', () => {
            const type = Module;
            const token1 = factory.createForDynamic(type, {
                providers: [{}],
            });
            const token2 = factory.createForDynamic(type, {
                providers: [{}],
            });
            (0, chai_1.expect)(token1).to.be.deep.eq(token2);
        });
    });
    describe('getModuleName', () => {
        it('should map module metatype to name', () => {
            const metatype = () => { };
            (0, chai_1.expect)(factory.getModuleName(metatype)).to.be.eql(metatype.name);
        });
    });
    describe('getStringifiedOpaqueToken', () => {
        describe('when metadata exists', () => {
            it('should return hash', () => {
                const metadata = { providers: ['', {}] };
                (0, chai_1.expect)(factory.getStringifiedOpaqueToken(metadata)).to.be.eql(JSON.stringify(metadata));
            });
            it('should return hash with class', () => {
                class Provider {
                }
                const metadata = { providers: [Provider], exports: [Provider] };
                (0, chai_1.expect)(factory.getStringifiedOpaqueToken(metadata)).to.be.eql('{"providers":["Provider"],"exports":["Provider"]}');
            });
            it('should return hash with value provider with non-class function', () => {
                const provider = {
                    provide: 'ProvideValue',
                    useValue: function Provider() { },
                };
                const metadata = { providers: [provider] };
                (0, chai_1.expect)(factory.getStringifiedOpaqueToken(metadata)).to.be.eql(`{"providers":[{"provide":"ProvideValue","useValue":"${provider.useValue.toString()}"}]}`);
            });
            it('should serialize symbols in a dynamic metadata object', () => {
                const metadata = {
                    providers: [
                        {
                            provide: Symbol('a'),
                            useValue: 'a',
                        },
                        {
                            provide: Symbol('b'),
                            useValue: 'b',
                        },
                    ],
                };
                (0, chai_1.expect)(factory.getStringifiedOpaqueToken(metadata)).to.be.eql('{"providers":[{"provide":"Symbol(a)","useValue":"a"},{"provide":"Symbol(b)","useValue":"b"}]}');
            });
        });
        describe('when metadata does not exist', () => {
            it('should return empty string', () => {
                (0, chai_1.expect)(factory.getStringifiedOpaqueToken(undefined)).to.be.eql('');
            });
        });
    });
});
