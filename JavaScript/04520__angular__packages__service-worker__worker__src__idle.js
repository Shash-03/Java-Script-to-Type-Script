"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdleScheduler = void 0;
class IdleScheduler {
    constructor(adapter, delay, maxDelay, debug) {
        this.adapter = adapter;
        this.delay = delay;
        this.maxDelay = maxDelay;
        this.debug = debug;
        this.queue = [];
        this.scheduled = null;
        this.empty = Promise.resolve();
        this.emptyResolve = null;
        this.lastTrigger = null;
        this.lastRun = null;
        this.oldestScheduledAt = null;
    }
    async trigger() {
        this.lastTrigger = this.adapter.time;
        if (this.queue.length === 0) {
            return;
        }
        if (this.scheduled !== null) {
            this.scheduled.cancel = true;
        }
        const scheduled = {
            cancel: false,
        };
        this.scheduled = scheduled;
        // Ensure that no task remains pending for longer than `this.maxDelay` ms.
        const now = this.adapter.time;
        const maxDelay = Math.max(0, (this.oldestScheduledAt ?? now) + this.maxDelay - now);
        const delay = Math.min(maxDelay, this.delay);
        await this.adapter.timeout(delay);
        if (scheduled.cancel) {
            return;
        }
        this.scheduled = null;
        await this.execute();
    }
    async execute() {
        this.lastRun = this.adapter.time;
        while (this.queue.length > 0) {
            const queue = this.queue;
            this.queue = [];
            await queue.reduce(async (previous, task) => {
                await previous;
                try {
                    await task.run();
                }
                catch (err) {
                    this.debug.log(err, `while running idle task ${task.desc}`);
                }
            }, Promise.resolve());
        }
        if (this.emptyResolve !== null) {
            this.emptyResolve();
            this.emptyResolve = null;
        }
        this.empty = Promise.resolve();
        this.oldestScheduledAt = null;
    }
    schedule(desc, run) {
        this.queue.push({ desc, run });
        if (this.emptyResolve === null) {
            this.empty = new Promise((resolve) => {
                this.emptyResolve = resolve;
            });
        }
        if (this.oldestScheduledAt === null) {
            this.oldestScheduledAt = this.adapter.time;
        }
    }
    get size() {
        return this.queue.length;
    }
    get taskDescriptions() {
        return this.queue.map((task) => task.desc);
    }
}
exports.IdleScheduler = IdleScheduler;
