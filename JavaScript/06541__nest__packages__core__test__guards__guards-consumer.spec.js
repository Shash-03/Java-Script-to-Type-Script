"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const rxjs_1 = require("rxjs");
const guards_consumer_1 = require("../../guards/guards-consumer");
const async_hooks_1 = require("async_hooks");
describe('GuardsConsumer', () => {
    let consumer;
    let guards;
    beforeEach(() => {
        consumer = new guards_consumer_1.GuardsConsumer();
        guards = [{ canActivate: () => true }, { canActivate: () => true }];
    });
    describe('tryActivate', () => {
        describe('when guards array is empty', () => {
            it('should return true', async () => {
                const canActivate = await consumer.tryActivate([], [], { constructor: null }, null);
                (0, chai_1.expect)(canActivate).to.be.true;
            });
        });
        describe('when guards array is not empty', () => {
            describe('when at least on guard returns false', () => {
                it('should return false', async () => {
                    const canActivate = await consumer.tryActivate([...guards, { canActivate: () => false }], [], { constructor: null }, null);
                    (0, chai_1.expect)(canActivate).to.be.false;
                });
            });
            describe('when each guard returns true', () => {
                it('should return true', async () => {
                    const canActivate = await consumer.tryActivate(guards, [], { constructor: null }, null);
                    (0, chai_1.expect)(canActivate).to.be.true;
                });
            });
            describe('when sync guards initialize AsyncLocalStorages', () => {
                it('should keep local storages accessible', async () => {
                    const storage1 = new async_hooks_1.AsyncLocalStorage();
                    const storage2 = new async_hooks_1.AsyncLocalStorage();
                    const canActivate = await consumer.tryActivate([
                        {
                            canActivate: () => {
                                storage1.enterWith(1);
                                return true;
                            },
                        },
                        {
                            canActivate: () => {
                                storage2.enterWith(2);
                                return true;
                            },
                        },
                    ], [], { constructor: null }, null);
                    (0, chai_1.expect)(canActivate).to.be.true;
                    (0, chai_1.expect)(storage1.getStore()).to.equal(1);
                    (0, chai_1.expect)(storage2.getStore()).to.equal(2);
                });
            });
        });
    });
    describe('pickResult', () => {
        describe('when result is Observable', () => {
            it('should return result', async () => {
                (0, chai_1.expect)(await consumer.pickResult((0, rxjs_1.of)(true))).to.be.true;
            });
        });
        describe('when result is Promise', () => {
            it('should await promise', async () => {
                (0, chai_1.expect)(await consumer.pickResult(Promise.resolve(true))).to.be.true;
            });
        });
    });
});
