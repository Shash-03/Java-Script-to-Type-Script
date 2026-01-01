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
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
const sinon = __importStar(require("sinon"));
const rpc_exception_1 = require("../../exceptions/rpc-exception");
const rpc_exceptions_handler_1 = require("../../exceptions/rpc-exceptions-handler");
describe('RpcExceptionsHandler', () => {
    let handler;
    beforeEach(() => {
        handler = new rpc_exceptions_handler_1.RpcExceptionsHandler();
    });
    describe('handle', () => {
        it('should method returns expected stream with message when exception is unknown', done => {
            const stream$ = handler.handle(new Error(), null);
            stream$
                .pipe((0, operators_1.catchError)((err) => {
                (0, chai_1.expect)(err).to.be.eql({
                    status: 'error',
                    message: 'Internal server error',
                });
                done();
                return rxjs_1.EMPTY;
            }))
                .subscribe(() => ({}));
        });
        describe('when exception is instance of WsException', () => {
            it('should method emit expected status and json object', done => {
                const message = {
                    custom: 'Unauthorized',
                };
                const stream$ = handler.handle(new rpc_exception_1.RpcException(message), null);
                stream$
                    .pipe((0, operators_1.catchError)((err) => {
                    (0, chai_1.expect)(err).to.be.eql(message);
                    done();
                    return rxjs_1.EMPTY;
                }))
                    .subscribe(() => ({}));
            });
            it('should method emit expected status and transform message to json', done => {
                const message = 'Unauthorized';
                const stream$ = handler.handle(new rpc_exception_1.RpcException(message), null);
                stream$
                    .pipe((0, operators_1.catchError)((err) => {
                    (0, chai_1.expect)(err).to.be.eql({ message, status: 'error' });
                    done();
                    return rxjs_1.EMPTY;
                }))
                    .subscribe(() => ({}));
            });
        });
        describe('when "invokeCustomFilters" returns observable', () => {
            const observable$ = (0, rxjs_1.of)(true);
            beforeEach(() => {
                sinon.stub(handler, 'invokeCustomFilters').returns(observable$);
            });
            it('should return observable', () => {
                const result = handler.handle(new rpc_exception_1.RpcException(''), null);
                (0, chai_1.expect)(result).to.be.eql(observable$);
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
            it('should return identity', () => {
                (0, chai_1.expect)(handler.invokeCustomFilters(null, null)).to.be.null;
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
                    handler.invokeCustomFilters(exception, null);
                    (0, chai_1.expect)(funcSpy.calledWith(exception)).to.be.true;
                });
                it('should return stream', () => {
                    (0, chai_1.expect)(handler.invokeCustomFilters(new TestException(), null)).to.be
                        .not.null;
                });
            });
            describe('when filter does not exists in filters array', () => {
                it('should not call funcSpy', () => {
                    handler.invokeCustomFilters(new TestException(), null);
                    (0, chai_1.expect)(funcSpy.notCalled).to.be.true;
                });
                it('should return null', () => {
                    (0, chai_1.expect)(handler.invokeCustomFilters(new TestException(), null)).to.be
                        .null;
                });
            });
        });
    });
});
