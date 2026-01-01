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
const execution_context_host_1 = require("@nestjs/core/helpers/execution-context-host");
const chai_1 = require("chai");
const sinon = __importStar(require("sinon"));
const ws_exception_1 = require("../../errors/ws-exception");
const ws_exceptions_handler_1 = require("../../exceptions/ws-exceptions-handler");
describe('WsExceptionsHandler', () => {
    let handler;
    let emitStub;
    let client;
    let pattern;
    let data;
    let executionContextHost;
    beforeEach(() => {
        handler = new ws_exceptions_handler_1.WsExceptionsHandler();
        emitStub = sinon.stub();
        client = {
            emit: emitStub,
        };
        pattern = 'test';
        data = { foo: 'bar' };
        executionContextHost = new execution_context_host_1.ExecutionContextHost([client, data, pattern]);
        client.emit.returns(client);
    });
    describe('handle', () => {
        describe('when "includeCause" is set to true (default)', () => {
            it('should method emit expected status code message when exception is unknown', () => {
                handler.handle(new Error(), executionContextHost);
                (0, chai_1.expect)(emitStub.calledWith('exception', {
                    status: 'error',
                    message: 'Internal server error',
                    cause: {
                        pattern,
                        data,
                    },
                })).to.be.true;
            });
            describe('when exception is instance of WsException', () => {
                it('should method emit expected status and json object', () => {
                    const message = {
                        custom: 'Unauthorized',
                    };
                    handler.handle(new ws_exception_1.WsException(message), executionContextHost);
                    (0, chai_1.expect)(emitStub.calledWith('exception', message)).to.be.true;
                });
                it('should method emit expected status and transform message to json', () => {
                    const message = 'Unauthorized';
                    handler.handle(new ws_exception_1.WsException(message), executionContextHost);
                    console.log(emitStub.getCall(0).args);
                    (0, chai_1.expect)(emitStub.calledWith('exception', {
                        message,
                        status: 'error',
                        cause: {
                            pattern,
                            data,
                        },
                    })).to.be.true;
                });
            });
        });
        describe('when "includeCause" is set to false', () => {
            beforeEach(() => {
                handler = new ws_exceptions_handler_1.WsExceptionsHandler({ includeCause: false });
            });
            it('should method emit expected status code message when exception is unknown', () => {
                handler.handle(new Error(), new execution_context_host_1.ExecutionContextHost([client, pattern, data]));
                (0, chai_1.expect)(emitStub.calledWith('exception', {
                    status: 'error',
                    message: 'Internal server error',
                })).to.be.true;
            });
            describe('when exception is instance of WsException', () => {
                it('should method emit expected status and json object', () => {
                    const message = {
                        custom: 'Unauthorized',
                    };
                    handler.handle(new ws_exception_1.WsException(message), executionContextHost);
                    (0, chai_1.expect)(emitStub.calledWith('exception', message)).to.be.true;
                });
                it('should method emit expected status and transform message to json', () => {
                    const message = 'Unauthorized';
                    handler.handle(new ws_exception_1.WsException(message), executionContextHost);
                    (0, chai_1.expect)(emitStub.calledWith('exception', { message, status: 'error' }))
                        .to.be.true;
                });
            });
        });
        describe('when "invokeCustomFilters" returns true', () => {
            beforeEach(() => {
                sinon.stub(handler, 'invokeCustomFilters').returns(true);
            });
            it('should not call `emit`', () => {
                handler.handle(new ws_exception_1.WsException(''), executionContextHost);
                (0, chai_1.expect)(emitStub.notCalled).to.be.true;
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
            (0, chai_1.expect)(() => handler.setCustomFilters(null)).to.throw();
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
