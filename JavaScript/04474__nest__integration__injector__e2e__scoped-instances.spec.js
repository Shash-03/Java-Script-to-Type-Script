"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const invalid_class_scope_exception_1 = require("@nestjs/core/errors/exceptions/invalid-class-scope.exception");
const testing_1 = require("@nestjs/testing");
const chai_1 = require("chai");
const scoped_controller_1 = require("../src/scoped/scoped.controller");
const scoped_module_1 = require("../src/scoped/scoped.module");
const scoped_service_1 = require("../src/scoped/scoped.service");
const transient_service_1 = require("../src/scoped/transient.service");
const transient3_service_1 = require("../src/scoped/transient3.service");
describe('Scoped Instances', () => {
    let testingModule;
    beforeEach(async () => {
        testingModule = await testing_1.Test.createTestingModule({
            imports: [scoped_module_1.ScopedModule],
        }).compile();
    });
    it('should dynamically resolve transient provider', async () => {
        const contextId = (0, core_1.createContextId)();
        const transient1 = await testingModule.resolve(transient_service_1.TransientService, contextId);
        const transient2 = await testingModule.resolve(transient_service_1.TransientService, contextId);
        const transientFactory = await testingModule.resolve(scoped_module_1.TRANSIENT_SCOPED_FACTORY);
        (0, chai_1.expect)(transient1).to.be.instanceOf(transient_service_1.TransientService);
        (0, chai_1.expect)(transient2).to.be.instanceOf(transient_service_1.TransientService);
        (0, chai_1.expect)(transient1).to.be.equal(transient2);
        (0, chai_1.expect)(transientFactory).to.be.true;
    });
    it('should dynamically resolve nested transient provider', async () => {
        const contextId = (0, core_1.createContextId)();
        const transientTwoDepthLevel = await testingModule.resolve(transient_service_1.TransientService, contextId);
        const transientThreeDepthLevel = await testingModule.resolve(transient3_service_1.Transient3Service, contextId);
        (0, chai_1.expect)(transientTwoDepthLevel.svc.logger).to.not.be.undefined;
        (0, chai_1.expect)(transientThreeDepthLevel.svc.svc.logger).to.not.be.undefined;
    });
    it('should dynamically resolve request-scoped provider', async () => {
        const request1 = await testingModule.resolve(scoped_service_1.ScopedService);
        const request2 = await testingModule.resolve(scoped_service_1.ScopedService);
        const ctxId = { id: 1 };
        const requestProvider = { host: 'localhost' };
        testingModule.registerRequestByContextId(requestProvider, ctxId);
        const request3 = await testingModule.resolve(scoped_service_1.ScopedService, ctxId);
        const requestFactory = await testingModule.resolve(scoped_module_1.REQUEST_SCOPED_FACTORY);
        (0, chai_1.expect)(request1).to.be.instanceOf(scoped_service_1.ScopedService);
        (0, chai_1.expect)(request2).to.be.instanceOf(scoped_service_1.ScopedService);
        (0, chai_1.expect)(request3).to.not.be.equal(request2);
        (0, chai_1.expect)(requestFactory).to.be.true;
        (0, chai_1.expect)(request3.request).to.be.equal(requestProvider);
    });
    it('should dynamically resolve request-scoped controller', async () => {
        const request1 = await testingModule.resolve(scoped_controller_1.ScopedController);
        const request2 = await testingModule.resolve(scoped_controller_1.ScopedController);
        const request3 = await testingModule.resolve(scoped_controller_1.ScopedController, { id: 1 });
        (0, chai_1.expect)(request1).to.be.instanceOf(scoped_controller_1.ScopedController);
        (0, chai_1.expect)(request2).to.be.instanceOf(scoped_controller_1.ScopedController);
        (0, chai_1.expect)(request3).to.not.be.equal(request2);
    });
    it('should throw an exception when "get()" method is used for scoped providers', () => {
        try {
            testingModule.get(scoped_controller_1.ScopedController);
        }
        catch (err) {
            (0, chai_1.expect)(err).to.be.instanceOf(invalid_class_scope_exception_1.InvalidClassScopeException);
        }
    });
    it('should throw an exception when "resolve()" method is used for static providers', async () => {
        try {
            await testingModule.resolve(scoped_module_1.STATIC_FACTORY);
        }
        catch (err) {
            (0, chai_1.expect)(err).to.be.instanceOf(invalid_class_scope_exception_1.InvalidClassScopeException);
        }
    });
});
