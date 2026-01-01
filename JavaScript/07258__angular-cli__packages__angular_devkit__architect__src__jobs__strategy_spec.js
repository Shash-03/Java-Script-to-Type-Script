"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const promises_1 = __importDefault(require("node:timers/promises"));
const api_1 = require("./api");
const create_job_handler_1 = require("./create-job-handler");
const simple_registry_1 = require("./simple-registry");
const simple_scheduler_1 = require("./simple-scheduler");
const strategy = __importStar(require("./strategy"));
const flush = () => promises_1.default.setTimeout(1);
describe('strategy.serialize()', () => {
    let registry;
    let scheduler;
    beforeEach(() => {
        registry = new simple_registry_1.SimpleJobRegistry();
        scheduler = new simple_scheduler_1.SimpleScheduler(registry);
    });
    it('works', async () => {
        let started = 0;
        let finished = 0;
        registry.register(strategy.serialize()((0, create_job_handler_1.createJobHandler)((input) => {
            started++;
            return new Promise((resolve) => setTimeout(() => {
                finished++;
                resolve(input.reduce((a, c) => a + c, 0));
            }, 100));
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        })), {
            argument: { items: { type: 'number' } },
            output: { type: 'number' },
            name: 'add',
        });
        const job1 = scheduler.schedule('add', [1, 2, 3, 4]);
        const job2 = scheduler.schedule('add', [1, 2, 3, 4, 5]);
        expect(started).toBe(0);
        expect(finished).toBe(0);
        job1.output.subscribe();
        await flush();
        expect(started).toBe(1);
        job2.output.subscribe();
        await flush();
        expect(started).toBe(1); // Job2 starts when Job1 ends.
        expect(finished).toBe(0);
        await Promise.all([
            job1.output.toPromise().then((s) => {
                expect(finished).toBe(1);
                expect(s).toBe(10);
            }),
            job2.output.toPromise().then((s) => {
                expect(finished).toBe(2);
                expect(s).toBe(15);
            }),
        ]);
        expect(started).toBe(2);
        expect(finished).toBe(2);
    });
    it('works across jobs', async () => {
        let started = 0;
        let finished = 0;
        const strategy1 = strategy.serialize();
        registry.register(strategy1((0, create_job_handler_1.createJobHandler)((input) => {
            started++;
            return new Promise((resolve) => setTimeout(() => {
                finished++;
                resolve(input.reduce((a, c) => a + c, 0));
            }, 100));
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        })), {
            argument: { items: { type: 'number' } },
            output: { type: 'number' },
            name: 'add',
        });
        registry.register(strategy1((0, create_job_handler_1.createJobHandler)((input) => {
            started++;
            return new Promise((resolve) => setTimeout(() => {
                finished++;
                resolve(input.reduce((a, c) => a + c, 100));
            }, 100));
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        })), {
            argument: { items: { type: 'number' } },
            output: { type: 'number' },
            name: 'add100',
        });
        const job1 = scheduler.schedule('add', [1, 2, 3, 4]);
        const job2 = scheduler.schedule('add100', [1, 2, 3, 4, 5]);
        expect(started).toBe(0);
        expect(finished).toBe(0);
        job1.output.subscribe();
        await flush();
        expect(started).toBe(1);
        job2.output.subscribe();
        await flush();
        expect(started).toBe(1); // Job2 starts when Job1 ends.
        expect(finished).toBe(0);
        await Promise.all([
            job1.output.toPromise().then((s) => {
                expect(finished).toBe(1);
                expect(s).toBe(10);
            }),
            job2.output.toPromise().then((s) => {
                expect(finished).toBe(2);
                expect(s).toBe(115);
            }),
        ]);
        expect(started).toBe(2);
        expect(finished).toBe(2);
    });
});
describe('strategy.reuse()', () => {
    let registry;
    let scheduler;
    beforeEach(() => {
        registry = new simple_registry_1.SimpleJobRegistry();
        scheduler = new simple_scheduler_1.SimpleScheduler(registry);
    });
    it('works', async () => {
        let started = 0;
        let finished = 0;
        registry.register(strategy.reuse()((0, create_job_handler_1.createJobHandler)((input) => {
            started++;
            return new Promise((resolve) => setTimeout(() => {
                finished++;
                resolve(input.reduce((a, c) => a + c, 0));
            }, 100));
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        })), {
            argument: { items: { type: 'number' } },
            output: { type: 'number' },
            name: 'add',
        });
        const job1 = scheduler.schedule('add', [1, 2, 3, 4]);
        const job2 = scheduler.schedule('add', []);
        expect(started).toBe(0);
        expect(finished).toBe(0);
        job1.output.subscribe();
        await flush();
        expect(started).toBe(1);
        expect(finished).toBe(0);
        job2.output.subscribe();
        expect(started).toBe(1); // job2 is reusing job1.
        expect(finished).toBe(0);
        let result = await job1.output.toPromise();
        expect(result).toBe(10);
        expect(started).toBe(1);
        expect(finished).toBe(1);
        expect(job1.state).toBe(api_1.JobState.Ended);
        expect(job2.state).toBe(api_1.JobState.Ended);
        const job3 = scheduler.schedule('add', [1, 2, 3, 4, 5]);
        const job4 = scheduler.schedule('add', []);
        job3.output.subscribe();
        await flush();
        expect(started).toBe(2);
        expect(finished).toBe(1);
        job4.output.subscribe();
        expect(started).toBe(2); // job4 is reusing job3.
        expect(finished).toBe(1);
        result = await job3.output.toPromise();
        expect(result).toBe(15);
        expect(started).toBe(2);
        expect(finished).toBe(2);
        expect(job3.state).toBe(api_1.JobState.Ended);
        expect(job4.state).toBe(api_1.JobState.Ended);
    });
});
describe('strategy.memoize()', () => {
    let registry;
    let scheduler;
    beforeEach(() => {
        registry = new simple_registry_1.SimpleJobRegistry();
        scheduler = new simple_scheduler_1.SimpleScheduler(registry);
    });
    it('works', async () => {
        let started = 0;
        let finished = 0;
        registry.register(strategy.memoize()((0, create_job_handler_1.createJobHandler)((input) => {
            started++;
            return new Promise((resolve) => setTimeout(() => {
                finished++;
                resolve(input.reduce((a, c) => a + c, 0));
            }, 100));
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        })), {
            argument: { items: { type: 'number' } },
            output: { type: 'number' },
            name: 'add',
        });
        const job1 = scheduler.schedule('add', [1, 2, 3, 4]);
        const job2 = scheduler.schedule('add', [1, 2, 3, 4]);
        const job3 = scheduler.schedule('add', [1, 2, 3, 4, 5]);
        const job4 = scheduler.schedule('add', [1, 2, 3, 4, 5]);
        expect(started).toBe(0);
        expect(finished).toBe(0);
        job1.output.subscribe();
        await flush();
        expect(started).toBe(1);
        expect(finished).toBe(0);
        job2.output.subscribe();
        expect(started).toBe(1); // job2 is reusing job1.
        expect(finished).toBe(0);
        job3.output.subscribe();
        await flush();
        expect(started).toBe(2);
        expect(finished).toBe(0);
        job4.output.subscribe();
        expect(started).toBe(2); // job4 is reusing job3.
        expect(finished).toBe(0);
        await Promise.all([
            job1.output.toPromise().then((s) => {
                // This is hard since job3 and job1 might finish out of order.
                expect(finished).toBeGreaterThanOrEqual(1);
                expect(s).toBe(10);
            }),
            job2.output.toPromise().then((s) => {
                // This is hard since job3 and job1 might finish out of order.
                expect(finished).toBeGreaterThanOrEqual(1);
                expect(job1.state).toBe(api_1.JobState.Ended);
                expect(job2.state).toBe(api_1.JobState.Ended);
                expect(s).toBe(10);
            }),
            job3.output.toPromise().then((s) => {
                // This is hard since job3 and job1 might finish out of order.
                expect(finished).toBeGreaterThanOrEqual(1);
                expect(s).toBe(15);
            }),
            job4.output.toPromise().then((s) => {
                expect(job3.state).toBe(api_1.JobState.Ended);
                expect(job4.state).toBe(api_1.JobState.Ended);
                // This is hard since job3 and job1 might finish out of order.
                expect(finished).toBeGreaterThanOrEqual(1);
                expect(s).toBe(15);
            }),
        ]);
        expect(started).toBe(2);
        expect(finished).toBe(2);
    });
});
