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
const common_1 = require("@nestjs/common");
const shared_utils_1 = require("@nestjs/common/utils/shared.utils");
const chai_1 = require("chai");
const createHttpError = __importStar(require("http-errors"));
const sinon = __importStar(require("sinon"));
const invalid_exception_filter_exception_1 = require("../../errors/exceptions/invalid-exception-filter.exception");
const exceptions_handler_1 = require("../../exceptions/exceptions-handler");
const execution_context_host_1 = require("../../helpers/execution-context-host");
const noop_adapter_spec_1 = require("../utils/noop-adapter.spec");
describe('ExceptionsHandler', () => {
    let adapter;
    let handler;
    let statusStub;
    let jsonStub;
    let response;
    beforeEach(() => {
        adapter = new noop_adapter_spec_1.NoopHttpAdapter({});
        handler = new exceptions_handler_1.ExceptionsHandler(adapter);
        statusStub = sinon.stub();
        jsonStub = sinon.stub();
        response = {
            status: statusStub,
            json: jsonStub,
        };
        response.status.returns(response);
        response.json.returns(response);
    });
    describe('next', () => {
        beforeEach(() => {
            sinon
                .stub(adapter, 'reply')
                .callsFake((responseRef, body, statusCode) => {
                if (statusCode) {
                    responseRef.status(statusCode);
                }
                if ((0, shared_utils_1.isNil)(body)) {
                    return responseRef.send();
                }
                return (0, shared_utils_1.isObject)(body)
                    ? responseRef.json(body)
                    : responseRef.send(String(body));
            });
        });
        it('should send expected response status code and message when exception is unknown', () => {
            handler.next(new Error(), new execution_context_host_1.ExecutionContextHost([0, response]));
            (0, chai_1.expect)(statusStub.calledWith(500)).to.be.true;
            (0, chai_1.expect)(jsonStub.calledWith({
                statusCode: 500,
                message: 'Internal server error',
            })).to.be.true;
        });
        describe('when exception is instantiated by "http-errors" library', () => {
            it('should send expected response status code and message', () => {
                const error = new createHttpError.NotFound('User does not exist');
                handler.next(error, new execution_context_host_1.ExecutionContextHost([0, response]));
                (0, chai_1.expect)(statusStub.calledWith(404)).to.be.true;
                (0, chai_1.expect)(jsonStub.calledWith({
                    statusCode: 404,
                    message: 'User does not exist',
                })).to.be.true;
            });
        });
        describe('when exception is an instance of HttpException', () => {
            it('should send expected response status code and json object', () => {
                const status = 401;
                const message = {
                    custom: 'Unauthorized',
                };
                handler.next(new common_1.HttpException(message, status), new execution_context_host_1.ExecutionContextHost([0, response]));
                (0, chai_1.expect)(statusStub.calledWith(status)).to.be.true;
                (0, chai_1.expect)(jsonStub.calledWith(message)).to.be.true;
            });
            it('should send expected response status code and transform message to json', () => {
                const status = 401;
                const message = 'Unauthorized';
                handler.next(new common_1.HttpException(message, status), new execution_context_host_1.ExecutionContextHost([0, response]));
                (0, chai_1.expect)(statusStub.calledWith(status)).to.be.true;
                (0, chai_1.expect)(jsonStub.calledWith({ message, statusCode: status })).to.be.true;
            });
        });
        describe('when "invokeCustomFilters" returns true', () => {
            beforeEach(() => {
                sinon.stub(handler, 'invokeCustomFilters').returns(true);
            });
            it('should do nothing', () => {
                handler.next(new Error(), sinon.createStubInstance(execution_context_host_1.ExecutionContextHost));
                (0, chai_1.expect)(statusStub.notCalled).to.be.true;
                (0, chai_1.expect)(jsonStub.notCalled).to.be.true;
            });
        });
    });
    describe('setCustomFilters', () => {
        const filters = ['test', 'test2'];
        it('should set custom filters', () => {
            handler.setCustomFilters(filters);
            (0, chai_1.expect)(handler.filters).to.be.eql(filters);
        });
        it('should throw exception when passed argument is not an array', () => {
            (0, chai_1.expect)(() => handler.setCustomFilters(null)).to.throws(invalid_exception_filter_exception_1.InvalidExceptionFilterException);
        });
    });
    describe('invokeCustomFilters', () => {
        describe('when filters array is empty', () => {
            it('should return false', () => {
                (0, chai_1.expect)(handler.invokeCustomFilters(null, null)).to.be.false;
            });
        });
        describe('when filters array is not empty', () => {
            let filters, funcSpy;
            class TestException {
            }
            beforeEach(() => {
                funcSpy = sinon.spy();
            });
            describe('when filter exists in filters array', () => {
                beforeEach(() => {
                    filters = [{ exceptionMetatypes: [TestException], func: funcSpy }];
                    handler.filters = filters;
                });
                it('should call funcSpy', () => {
                    handler.invokeCustomFilters(new TestException(), null);
                    (0, chai_1.expect)(funcSpy.notCalled).to.be.false;
                });
                it('should call funcSpy with exception and response passed as an arguments', () => {
                    const exception = new TestException();
                    const res = { foo: 'bar' };
                    handler.invokeCustomFilters(exception, res);
                    (0, chai_1.expect)(funcSpy.calledWith(exception, res)).to.be.true;
                });
                it('should return true', () => {
                    (0, chai_1.expect)(handler.invokeCustomFilters(new TestException(), null)).to.be
                        .true;
                });
            });
            describe('when filter does not exists in filters array', () => {
                it('should not call funcSpy', () => {
                    handler.invokeCustomFilters(new TestException(), null);
                    (0, chai_1.expect)(funcSpy.notCalled).to.be.true;
                });
                it('should return false', () => {
                    (0, chai_1.expect)(handler.invokeCustomFilters(new TestException(), null)).to.be
                        .false;
                });
            });
        });
    });
});
