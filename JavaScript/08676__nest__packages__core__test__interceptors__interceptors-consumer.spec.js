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
const async_hooks_1 = require("async_hooks");
const chai_1 = require("chai");
const rxjs_1 = require("rxjs");
const sinon = __importStar(require("sinon"));
const interceptors_consumer_1 = require("../../interceptors/interceptors-consumer");
describe('InterceptorsConsumer', () => {
    let consumer;
    let interceptors;
    beforeEach(() => {
        consumer = new interceptors_consumer_1.InterceptorsConsumer();
        interceptors = [
            {
                intercept: sinon.stub().callsFake((ctx, handler) => handler.handle()),
            },
            {
                intercept: sinon
                    .stub()
                    .callsFake(async (ctx, handler) => handler.handle()),
            },
        ];
    });
    describe('intercept', () => {
        describe('when interceptors array is empty', () => {
            let next;
            beforeEach(() => {
                next = sinon.spy();
            });
            it('should call next()', async () => {
                await consumer.intercept([], null, { constructor: null }, null, next);
                (0, chai_1.expect)(next.calledOnce).to.be.true;
            });
        });
        describe('when interceptors array is not empty', () => {
            let next;
            beforeEach(() => {
                next = sinon.stub().returns(Promise.resolve(''));
            });
            it('does not call `intercept` (lazy evaluation)', async () => {
                await consumer.intercept(interceptors, null, { constructor: null }, null, next);
                (0, chai_1.expect)(interceptors[0].intercept.called).to.be.false;
                (0, chai_1.expect)(interceptors[1].intercept.called).to.be.false;
            });
            it('should call every `intercept` method when subscribe', async () => {
                const intercepted = await consumer.intercept(interceptors, null, { constructor: null }, null, next);
                await transformToResult(intercepted);
                (0, chai_1.expect)(interceptors[0].intercept.calledOnce).to.be.true;
                (0, chai_1.expect)(interceptors[1].intercept.calledOnce).to.be.true;
            });
            it('should not call `next` (lazy evaluation)', async () => {
                await consumer.intercept(interceptors, null, { constructor: null }, null, next);
                (0, chai_1.expect)(next.called).to.be.false;
            });
            it('should call `next` when subscribe', async () => {
                const intercepted = await consumer.intercept(interceptors, null, { constructor: null }, null, next);
                await transformToResult(intercepted);
                (0, chai_1.expect)(next.called).to.be.true;
            });
        });
        describe('when AsyncLocalStorage is used', () => {
            it('should allow an interceptor to set values in AsyncLocalStorage that are accessible from the controller', async () => {
                const storage = new async_hooks_1.AsyncLocalStorage();
                class StorageInterceptor {
                    intercept(_context, next) {
                        return storage.run({ value: 'hello' }, () => next.handle());
                    }
                }
                const next = () => {
                    return Promise.resolve(storage.getStore().value);
                };
                const intercepted = await consumer.intercept([new StorageInterceptor()], null, { constructor: null }, null, next);
                const result = await transformToResult(intercepted);
                (0, chai_1.expect)(result).to.equal('hello');
            });
        });
        describe('when retrying is enabled', () => {
            it('should retry a specified amount of times', async () => {
                let count = 0;
                const next = () => {
                    count++;
                    if (count < 3) {
                        return Promise.reject(new Error('count not reached'));
                    }
                    return Promise.resolve(count);
                };
                class RetryInterceptor {
                    intercept(_context, next) {
                        return next.handle().pipe((0, rxjs_1.retry)(4));
                    }
                }
                const intercepted = await consumer.intercept([new RetryInterceptor()], null, { constructor: null }, null, next);
                (0, chai_1.expect)(await transformToResult(intercepted)).to.equal(3);
            });
        });
    });
    describe('createContext', () => {
        it('should return execution context object', () => {
            const instance = { constructor: {} };
            const callback = () => null;
            const context = consumer.createContext([], instance, callback);
            (0, chai_1.expect)(context.getClass()).to.be.eql(instance.constructor);
            (0, chai_1.expect)(context.getHandler()).to.be.eql(callback);
        });
    });
    describe('transformDeferred', () => {
        describe('when next() result is plain value', () => {
            it('should return Observable', async () => {
                const val = 3;
                const next = async () => val;
                (0, chai_1.expect)(await (0, rxjs_1.lastValueFrom)(consumer.transformDeferred(next))).to.be.eql(val);
            });
        });
        describe('when next() result is Promise', () => {
            it('should return Observable', async () => {
                const val = 3;
                const next = async () => val;
                (0, chai_1.expect)(await (0, rxjs_1.lastValueFrom)(consumer.transformDeferred(next))).to.be.eql(val);
            });
        });
        describe('when next() result is Observable', () => {
            it('should return Observable', async () => {
                const val = 3;
                const next = async () => (0, rxjs_1.of)(val);
                (0, chai_1.expect)(await (0, rxjs_1.lastValueFrom)(consumer.transformDeferred(next))).to.be.eql(val);
            });
        });
    });
    describe('deferred promise conversion', () => {
        it('should convert promise to observable deferred', async () => {
            class TestError extends Error {
            }
            const testInterceptors = [
                {
                    intercept: sinon.stub().callsFake(async (ctx, handler) => {
                        return (0, rxjs_1.merge)(handler.handle(), (0, rxjs_1.defer)(() => {
                            throw new TestError();
                        }));
                    }),
                },
                {
                    intercept: sinon
                        .stub()
                        .callsFake(async (ctx, handler) => handler.handle()),
                },
                {
                    intercept: sinon
                        .stub()
                        .callsFake(async (ctx, handler) => handler.handle()),
                },
            ];
            const observable = await consumer.intercept(testInterceptors, null, { constructor: null }, null, async () => 1);
            try {
                await transformToResult(observable);
            }
            catch (error) {
                if (!(error instanceof TestError)) {
                    throw error;
                }
            }
            (0, chai_1.expect)(testInterceptors[2].intercept.called).to.be.false;
        });
    });
});
async function transformToResult(resultOrDeferred) {
    if (resultOrDeferred && typeof resultOrDeferred.subscribe === 'function') {
        return (0, rxjs_1.lastValueFrom)(resultOrDeferred);
    }
    return resultOrDeferred;
}
