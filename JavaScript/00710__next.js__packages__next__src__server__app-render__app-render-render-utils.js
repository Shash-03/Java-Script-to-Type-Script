"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scheduleInSequentialTasks = scheduleInSequentialTasks;
exports.pipelineInSequentialTasks = pipelineInSequentialTasks;
const invariant_error_1 = require("../../shared/lib/invariant-error");
const app_render_scheduling_1 = require("./app-render-scheduling");
const fast_set_immediate_external_1 = require("../node-environment-extensions/fast-set-immediate.external");
/**
 * This is a utility function to make scheduling sequential tasks that run back to back easier.
 * We schedule on the same queue (setTimeout) at the same time to ensure no other events can sneak in between.
 */
function scheduleInSequentialTasks(render, followup) {
    if (process.env.NEXT_RUNTIME === 'edge') {
        throw new invariant_error_1.InvariantError('`scheduleInSequentialTasks` should not be called in edge runtime.');
    }
    else {
        return new Promise((resolve, reject) => {
            const scheduleTimeout = (0, app_render_scheduling_1.createAtomicTimerGroup)();
            let pendingResult;
            scheduleTimeout(() => {
                try {
                    (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                    pendingResult = render();
                }
                catch (err) {
                    reject(err);
                }
            });
            scheduleTimeout(() => {
                try {
                    (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                    followup();
                    resolve(pendingResult);
                }
                catch (err) {
                    reject(err);
                }
            });
        });
    }
}
/**
 * This is a utility function to make scheduling sequential tasks that run back to back easier.
 * We schedule on the same queue (setTimeout) at the same time to ensure no other events can sneak in between.
 * The function that runs in the second task gets access to the first tasks's result.
 */
function pipelineInSequentialTasks(one, two, three) {
    if (process.env.NEXT_RUNTIME === 'edge') {
        throw new invariant_error_1.InvariantError('`pipelineInSequentialTasks` should not be called in edge runtime.');
    }
    else {
        return new Promise((resolve, reject) => {
            const scheduleTimeout = (0, app_render_scheduling_1.createAtomicTimerGroup)();
            let oneResult;
            scheduleTimeout(() => {
                try {
                    (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                    oneResult = one();
                }
                catch (err) {
                    clearTimeout(twoId);
                    clearTimeout(threeId);
                    clearTimeout(fourId);
                    reject(err);
                }
            });
            let twoResult;
            const twoId = scheduleTimeout(() => {
                // if `one` threw, then this timeout would've been cleared,
                // so if we got here, we're guaranteed to have a value.
                try {
                    (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                    twoResult = two(oneResult);
                }
                catch (err) {
                    clearTimeout(threeId);
                    clearTimeout(fourId);
                    reject(err);
                }
            });
            let threeResult;
            const threeId = scheduleTimeout(() => {
                // if `two` threw, then this timeout would've been cleared,
                // so if we got here, we're guaranteed to have a value.
                try {
                    (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                    threeResult = three(twoResult);
                }
                catch (err) {
                    clearTimeout(fourId);
                    reject(err);
                }
            });
            // We wait a task before resolving/rejecting
            const fourId = scheduleTimeout(() => {
                resolve(threeResult);
            });
        });
    }
}
