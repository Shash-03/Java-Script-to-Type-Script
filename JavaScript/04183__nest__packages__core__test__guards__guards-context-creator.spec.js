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
const application_config_1 = require("../../application-config");
const guards_context_creator_1 = require("../../guards/guards-context-creator");
const instance_wrapper_1 = require("../../injector/instance-wrapper");
class Guard {
}
describe('GuardsContextCreator', () => {
    let guardsContextCreator;
    let applicationConfig;
    let guards;
    let container;
    let getSpy;
    class Guard1 {
    }
    class Guard2 {
    }
    beforeEach(() => {
        guards = [
            {
                name: 'Guard1',
                token: Guard1,
                metatype: Guard1,
                instance: {
                    canActivate: () => true,
                },
                getInstanceByContextId: () => guards[0],
            },
            {
                name: 'Guard2',
                token: Guard2,
                metatype: Guard2,
                instance: {
                    canActivate: () => true,
                },
                getInstanceByContextId: () => guards[1],
            },
            {},
            undefined,
        ];
        getSpy = sinon.stub().returns({
            injectables: new Map([
                [Guard1, guards[0]],
                [Guard2, guards[1]],
            ]),
        });
        container = {
            getModules: () => ({
                get: getSpy,
            }),
        };
        applicationConfig = new application_config_1.ApplicationConfig();
        guardsContextCreator = new guards_context_creator_1.GuardsContextCreator(container, applicationConfig);
    });
    describe('createConcreteContext', () => {
        describe('when `moduleContext` is nil', () => {
            it('should return empty array', () => {
                const result = guardsContextCreator.createConcreteContext(guards);
                (0, chai_1.expect)(result).to.be.empty;
            });
        });
        describe('when `moduleContext` is defined', () => {
            beforeEach(() => {
                guardsContextCreator['moduleContext'] = 'test';
            });
            it('should filter metatypes', () => {
                const guardTypeRefs = [guards[0].metatype, guards[1].instance];
                (0, chai_1.expect)(guardsContextCreator.createConcreteContext(guardTypeRefs)).to.have.length(2);
            });
        });
    });
    describe('getGuardInstance', () => {
        describe('when param is an object', () => {
            it('should return instance', () => {
                const instance = { canActivate: () => null };
                (0, chai_1.expect)(guardsContextCreator.getGuardInstance(instance)).to.be.eql(instance);
            });
        });
        describe('when param is a constructor', () => {
            it('should pick instance from container', () => {
                const wrapper = {
                    instance: 'test',
                    getInstanceByContextId: () => wrapper,
                };
                sinon
                    .stub(guardsContextCreator, 'getInstanceByMetatype')
                    .callsFake(() => wrapper);
                (0, chai_1.expect)(guardsContextCreator.getGuardInstance(Guard)).to.be.eql(wrapper.instance);
            });
            it('should return null', () => {
                sinon
                    .stub(guardsContextCreator, 'getInstanceByMetatype')
                    .callsFake(() => null);
                (0, chai_1.expect)(guardsContextCreator.getGuardInstance(Guard)).to.be.eql(null);
            });
        });
    });
    describe('getInstanceByMetatype', () => {
        describe('when "moduleContext" is nil', () => {
            it('should return undefined', () => {
                guardsContextCreator.moduleContext = undefined;
                (0, chai_1.expect)(guardsContextCreator.getInstanceByMetatype(null)).to.be
                    .undefined;
            });
        });
        describe('when "moduleContext" is not nil', () => {
            beforeEach(() => {
                guardsContextCreator.moduleContext = 'test';
            });
            describe('but module does not exist', () => {
                it('should return undefined', () => {
                    (0, chai_1.expect)(guardsContextCreator.getInstanceByMetatype(class RandomModule {
                    })).to.be.undefined;
                });
            });
        });
    });
    describe('getGlobalMetadata', () => {
        describe('when contextId is static and inquirerId is nil', () => {
            it('should return global guards', () => {
                const expectedResult = applicationConfig.getGlobalGuards();
                (0, chai_1.expect)(guardsContextCreator.getGlobalMetadata()).to.be.equal(expectedResult);
            });
        });
        describe('otherwise', () => {
            it('should merge static global with request/transient scoped guards', () => {
                const globalGuards = ['test'];
                const instanceWrapper = new instance_wrapper_1.InstanceWrapper();
                const instance = 'request-scoped';
                const scopedGuardWrappers = [instanceWrapper];
                sinon
                    .stub(applicationConfig, 'getGlobalGuards')
                    .callsFake(() => globalGuards);
                sinon
                    .stub(applicationConfig, 'getGlobalRequestGuards')
                    .callsFake(() => scopedGuardWrappers);
                sinon
                    .stub(instanceWrapper, 'getInstanceByContextId')
                    .callsFake(() => ({ instance }));
                (0, chai_1.expect)(guardsContextCreator.getGlobalMetadata({ id: 3 })).to.contains(instance, ...globalGuards);
            });
        });
    });
});
