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
const http_exception_1 = require("../../../common/exceptions/http.exception");
const exceptions_handler_1 = require("../../exceptions/exceptions-handler");
const execution_context_host_1 = require("../../helpers/execution-context-host");
const router_proxy_1 = require("../../router/router-proxy");
const noop_adapter_spec_1 = require("../utils/noop-adapter.spec");
describe('RouterProxy', () => {
    let routerProxy;
    let handler;
    const httpException = new http_exception_1.HttpException('test', 500);
    let nextStub;
    beforeEach(() => {
        handler = new exceptions_handler_1.ExceptionsHandler(new noop_adapter_spec_1.NoopHttpAdapter({}));
        nextStub = sinon.stub(handler, 'next');
        routerProxy = new router_proxy_1.RouterProxy();
    });
    describe('createProxy', () => {
        it('should method return thunk', () => {
            const proxy = routerProxy.createProxy(() => { }, handler);
            (0, chai_1.expect)(typeof proxy === 'function').to.be.true;
        });
        it('should method encapsulate callback passed as argument', async () => {
            const proxy = routerProxy.createProxy((req, res, next) => {
                throw httpException;
            }, handler);
            await proxy(null, null, null);
            (0, chai_1.expect)(nextStub.calledOnce).to.be.true;
            (0, chai_1.expect)(nextStub.calledWith(httpException, new execution_context_host_1.ExecutionContextHost([null, null, null]))).to.be.true;
        });
        it('should method encapsulate async callback passed as argument', async () => {
            const proxy = routerProxy.createProxy(async (req, res, next) => {
                throw httpException;
            }, handler);
            await proxy(null, null, null);
            (0, chai_1.expect)(nextStub.calledOnce).to.be.true;
            (0, chai_1.expect)(nextStub.calledWith(httpException, new execution_context_host_1.ExecutionContextHost([null, null, null]))).to.be.true;
        });
    });
    describe('createExceptionLayerProxy', () => {
        it('should method return thunk', () => {
            const proxy = routerProxy.createExceptionLayerProxy(() => { }, handler);
            (0, chai_1.expect)(typeof proxy === 'function').to.be.true;
        });
        it('should method encapsulate callback passed as argument', async () => {
            const proxy = routerProxy.createExceptionLayerProxy((err, req, res, next) => {
                throw httpException;
            }, handler);
            await proxy(null, null, null, null);
            (0, chai_1.expect)(nextStub.calledOnce).to.be.true;
            (0, chai_1.expect)(nextStub.calledWith(httpException, new execution_context_host_1.ExecutionContextHost([null, null, null]))).to.be.true;
        });
        it('should method encapsulate async callback passed as argument', async () => {
            const proxy = routerProxy.createExceptionLayerProxy(async (err, req, res, next) => {
                throw httpException;
            }, handler);
            await proxy(null, null, null, null);
            (0, chai_1.expect)(nextStub.calledOnce).to.be.true;
            (0, chai_1.expect)(nextStub.calledWith(httpException, new execution_context_host_1.ExecutionContextHost([null, null, null]))).to.be.true;
        });
    });
});
