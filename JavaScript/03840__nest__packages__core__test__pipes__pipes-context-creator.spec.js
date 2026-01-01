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
const container_1 = require("../../injector/container");
const instance_wrapper_1 = require("../../injector/instance-wrapper");
const pipes_context_creator_1 = require("../../pipes/pipes-context-creator");
class Pipe {
}
describe('PipesContextCreator', () => {
    let creator;
    let container;
    let applicationConfig;
    beforeEach(() => {
        container = new container_1.NestContainer();
        applicationConfig = new application_config_1.ApplicationConfig();
        creator = new pipes_context_creator_1.PipesContextCreator(container, applicationConfig);
    });
    describe('createConcreteContext', () => {
        describe('when metadata is empty or undefined', () => {
            it('should return empty array', () => {
                (0, chai_1.expect)(creator.createConcreteContext(undefined)).to.be.deep.equal([]);
                (0, chai_1.expect)(creator.createConcreteContext([])).to.be.deep.equal([]);
            });
        });
        describe('when metadata is not empty or undefined', () => {
            const metadata = [null, {}, { transform: () => ({}) }];
            it('should return expected array', () => {
                const transforms = creator.createConcreteContext(metadata);
                (0, chai_1.expect)(transforms).to.have.length(1);
            });
        });
    });
    describe('getPipeInstance', () => {
        describe('when param is an object', () => {
            it('should return instance', () => {
                const instance = { transform: () => null };
                (0, chai_1.expect)(creator.getPipeInstance(instance)).to.be.eql(instance);
            });
        });
        describe('when param is a constructor', () => {
            it('should pick instance from container', () => {
                const wrapper = {
                    instance: 'test',
                    getInstanceByContextId: () => wrapper,
                };
                sinon.stub(creator, 'getInstanceByMetatype').callsFake(() => wrapper);
                (0, chai_1.expect)(creator.getPipeInstance(Pipe)).to.be.eql(wrapper.instance);
            });
            it('should return null', () => {
                sinon.stub(creator, 'getInstanceByMetatype').callsFake(() => null);
                (0, chai_1.expect)(creator.getPipeInstance(Pipe)).to.be.eql(null);
            });
        });
    });
    describe('getInstanceByMetatype', () => {
        describe('when "moduleContext" is nil', () => {
            it('should return undefined', () => {
                creator.moduleContext = undefined;
                (0, chai_1.expect)(creator.getInstanceByMetatype(null)).to.be.undefined;
            });
        });
        describe('when "moduleContext" is not nil', () => {
            beforeEach(() => {
                creator.moduleContext = 'test';
            });
            describe('and when module exists', () => {
                it('should return undefined', () => {
                    sinon.stub(container.getModules(), 'get').callsFake(() => undefined);
                    (0, chai_1.expect)(creator.getInstanceByMetatype(null)).to.be.undefined;
                });
            });
            describe('and when module does not exist', () => {
                it('should return instance', () => {
                    const instance = { test: true };
                    const module = { injectables: { get: () => instance } };
                    sinon
                        .stub(container.getModules(), 'get')
                        .callsFake(() => module);
                    (0, chai_1.expect)(creator.getInstanceByMetatype(class Test {
                    })).to.be.eql(instance);
                });
            });
        });
    });
    describe('getGlobalMetadata', () => {
        describe('when contextId is static and inquirerId is nil', () => {
            it('should return global pipes', () => {
                const expectedResult = applicationConfig.getGlobalPipes();
                (0, chai_1.expect)(creator.getGlobalMetadata()).to.be.equal(expectedResult);
            });
        });
        describe('otherwise', () => {
            it('should merge static global with request/transient scoped pipes', () => {
                const globalPipes = ['test'];
                const instanceWrapper = new instance_wrapper_1.InstanceWrapper();
                const instance = 'request-scoped';
                const scopedPipeWrappers = [instanceWrapper];
                sinon
                    .stub(applicationConfig, 'getGlobalPipes')
                    .callsFake(() => globalPipes);
                sinon
                    .stub(applicationConfig, 'getGlobalRequestPipes')
                    .callsFake(() => scopedPipeWrappers);
                sinon
                    .stub(instanceWrapper, 'getInstanceByContextId')
                    .callsFake(() => ({ instance }));
                (0, chai_1.expect)(creator.getGlobalMetadata({ id: 3 })).to.contains(instance, ...globalPipes);
            });
        });
    });
});
