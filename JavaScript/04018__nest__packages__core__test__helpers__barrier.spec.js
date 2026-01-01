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
const barrier_1 = require("../../../core/helpers/barrier");
const sinon = __importStar(require("sinon"));
const chai = __importStar(require("chai"));
const chaiAsPromised = __importStar(require("chai-as-promised"));
const promises_1 = require("timers/promises");
chai.use(chaiAsPromised);
describe('Barrier', () => {
    const targetCount = 3;
    let barrier;
    let barrierResolveSpy;
    beforeEach(() => {
        barrier = new barrier_1.Barrier(targetCount);
        barrierResolveSpy = sinon.spy(barrier, 'resolve');
    });
    afterEach(() => {
        // resolve any promises that may still be waiting in the background
        barrier.resolve();
    });
    describe('signal', () => {
        it('should resolve the barrier when target count is reached', async () => {
            for (let i = 0; i < targetCount; i++) {
                barrier.signal();
            }
            (0, chai_1.expect)(barrierResolveSpy.called).to.be.true;
        });
        it('should not resolve the barrier when target count is not reached', async () => {
            for (let i = 0; i < targetCount - 1; i++) {
                barrier.signal();
            }
            (0, chai_1.expect)(barrierResolveSpy.called).to.be.false;
            (0, chai_1.expect)(barrier.currentCount).to.be.equal(targetCount - 1);
        });
    });
    describe('wait', () => {
        it('should resolve when target count is reached', async () => {
            const waitPromise = barrier.wait();
            for (let i = 0; i < targetCount; i++) {
                barrier.signal();
            }
            (0, chai_1.expect)(waitPromise).to.be.fulfilled;
        });
        it('should not resolve when target count is not reached', async () => {
            const waitPromise = barrier.wait();
            for (let i = 0; i < targetCount - 1; i++) {
                barrier.signal();
            }
            (0, chai_1.expect)(waitPromise).not.to.be.fulfilled;
        });
    });
    describe('signalAndWait', () => {
        it('should resolve when target count is reached', async () => {
            const promise = Promise.all(Array.from({ length: targetCount }, () => barrier.signalAndWait()));
            // wait for the promise to be resolved
            await promise;
            (0, chai_1.expect)(promise).to.be.fulfilled;
            (0, chai_1.expect)(barrierResolveSpy.called).to.be.true;
        });
        it('should not resolve when target count is not reached', async () => {
            const promise = Promise.all(Array.from({ length: targetCount - 1 }, () => barrier.signalAndWait()));
            /*
             * Give the promise some time to work. We cannot await the promise because the test case would
             * get stuck.
             */
            await (0, promises_1.setTimeout)(5);
            (0, chai_1.expect)(promise).not.to.be.fulfilled;
            (0, chai_1.expect)(barrierResolveSpy.called).to.be.false;
        });
    });
});
