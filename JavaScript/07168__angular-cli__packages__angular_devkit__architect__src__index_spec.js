"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@angular-devkit/core");
const node_util_1 = require("node:util");
const rxjs_1 = require("rxjs");
const testing_architect_host_1 = require("../testing/testing-architect-host");
const architect_1 = require("./architect");
const create_builder_1 = require("./create-builder");
const flush = (0, node_util_1.promisify)(setImmediate);
describe('architect', () => {
    let testArchitectHost;
    let architect;
    let called = 0;
    let options = {};
    const target1 = {
        project: 'test',
        target: 'test',
    };
    const target2 = {
        project: 'test',
        target: 'abc',
    };
    beforeEach(async () => {
        const registry = new core_1.schema.CoreSchemaRegistry();
        registry.addPostTransform(core_1.schema.transforms.addUndefinedDefaults);
        testArchitectHost = new testing_architect_host_1.TestingArchitectHost();
        architect = new architect_1.Architect(testArchitectHost, registry);
        options = {};
        called = 0;
        testArchitectHost.addBuilder('package:test', (0, create_builder_1.createBuilder)(async (o) => {
            called++;
            options = o;
            return new Promise((resolve) => {
                setTimeout(() => resolve({ success: true }), 10);
            });
        }));
        testArchitectHost.addBuilder('package:test-options', (0, create_builder_1.createBuilder)((o) => {
            options = o;
            return { success: true };
        }));
        testArchitectHost.addTarget(target1, 'package:test');
        testArchitectHost.addTarget(target2, 'package:test');
    });
    it('works', async () => {
        testArchitectHost.addBuilder('package:test', (0, create_builder_1.createBuilder)(() => ({ success: true })));
        const run = await architect.scheduleBuilder('package:test', {});
        expect(await run.result).toEqual(jasmine.objectContaining({ success: true }));
        await run.stop();
    });
    it('works with async builders', async () => {
        testArchitectHost.addBuilder('package:test', (0, create_builder_1.createBuilder)(async () => ({ success: true })));
        const run = await architect.scheduleBuilder('package:test', {});
        expect(await run.result).toEqual(jasmine.objectContaining({ success: true }));
        await run.stop();
    });
    it('supports async generator builders', async () => {
        testArchitectHost.addBuilder('package:test', (0, create_builder_1.createBuilder)(async function* () {
            yield { success: true };
        }));
        const run = await architect.scheduleBuilder('package:test', {});
        expect(await run.result).toEqual(jasmine.objectContaining({ success: true }));
        await run.stop();
    });
    it('runs builders parallel', async () => {
        const run = await architect.scheduleBuilder('package:test', {});
        const run2 = await architect.scheduleBuilder('package:test', {});
        await flush();
        expect(called).toBe(2);
        expect(await run.result).toEqual(jasmine.objectContaining({ success: true }));
        expect(await run2.result).toEqual(jasmine.objectContaining({ success: true }));
        expect(called).toBe(2);
        await run.stop();
    });
    it('runs targets parallel', async () => {
        const run = await architect.scheduleTarget(target1, {});
        const run2 = await architect.scheduleTarget(target1, {});
        await flush();
        expect(called).toBe(2);
        expect(await run.result).toEqual(jasmine.objectContaining({ success: true }));
        expect(await run2.result).toEqual(jasmine.objectContaining({ success: true }));
        expect(called).toBe(2);
        await run.stop();
    });
    it('passes options to builders', async () => {
        const o = { helloBuilder: 'world' };
        const run = await architect.scheduleBuilder('package:test-options', o);
        expect(await run.result).toEqual(jasmine.objectContaining({ success: true }));
        expect(options).toEqual(o);
        await run.stop();
    });
    it('passes options to targets', async () => {
        const o = { helloTarget: 'world' };
        const run = await architect.scheduleTarget(target1, o);
        expect(await run.result).toEqual(jasmine.objectContaining({ success: true }));
        expect(options).toEqual(o);
        await run.stop();
    });
    it(`errors when target configuration does not exist`, async () => {
        await expectAsync(architect.scheduleBuilder('test:test:invalid', {})).toBeRejectedWithError('Job name "test:test:invalid" does not exist.');
    });
    it('errors when builder cannot be resolved', async () => {
        try {
            await architect.scheduleBuilder('non:existent', {});
            expect('to throw').not.toEqual('to throw');
        }
        catch { }
    });
    it('works with watching observable builders', async () => {
        let results = 0;
        testArchitectHost.addBuilder('package:test-watch', (0, create_builder_1.createBuilder)((_, context) => {
            called++;
            return (0, rxjs_1.timer)(10, 10).pipe((0, rxjs_1.take)(10), (0, rxjs_1.map)(() => {
                context.reportRunning();
                return { success: true };
            }), (0, rxjs_1.tap)(() => results++));
        }));
        const run = await architect.scheduleBuilder('package:test-watch', {});
        await run.result;
        expect(called).toBe(1);
        expect(results).toBe(1);
        const all = await (0, rxjs_1.lastValueFrom)(run.output.pipe((0, rxjs_1.toArray)()));
        expect(called).toBe(1);
        expect(results).toBe(10);
        expect(all.length).toBe(10);
    });
    it('works with watching async generator builders', async () => {
        let results = 0;
        testArchitectHost.addBuilder('package:test-watch-gen', (0, create_builder_1.createBuilder)(async function* (_, context) {
            called++;
            for (let x = 0; x < 10; x++) {
                await new Promise(setImmediate);
                context.reportRunning();
                yield { success: true };
                results++;
            }
        }));
        const run = await architect.scheduleBuilder('package:test-watch-gen', {});
        await run.result;
        expect(called).toBe(1);
        expect(results).toBe(1);
        const all = await (0, rxjs_1.lastValueFrom)(run.output.pipe((0, rxjs_1.toArray)()));
        expect(called).toBe(1);
        expect(results).toBe(10);
        expect(all.length).toBe(10);
    });
    it('propagates all logging entries', async () => {
        const logCount = 100;
        testArchitectHost.addBuilder('package:test-logging', (0, create_builder_1.createBuilder)(async (_, context) => {
            for (let i = 0; i < logCount; ++i) {
                context.logger.info(i.toString());
            }
            return { success: true };
        }));
        const logger = new core_1.logging.Logger('test-logger');
        const logs = [];
        logger.subscribe({
            next(entry) {
                logs.push(entry.message);
            },
        });
        const run = await architect.scheduleBuilder('package:test-logging', {}, { logger });
        expect(await run.result).toEqual(jasmine.objectContaining({ success: true }));
        await run.stop();
        for (let i = 0; i < logCount; ++i) {
            expect(logs[i]).toBe(i.toString());
        }
    });
    it('reports errors in the builder', async () => {
        testArchitectHost.addBuilder('package:error', (0, create_builder_1.createBuilder)(() => {
            throw new Error('Error in the builder.');
        }));
        let run = undefined;
        try {
            try {
                // This should not throw.
                run = await architect.scheduleBuilder('package:error', {});
            }
            catch (err) {
                expect(err).toBeUndefined();
                throw err;
            }
            // This should throw.
            await run.result;
            expect('to throw').not.toEqual('to throw');
        }
        catch { }
        if (run) {
            await run.stop();
        }
    });
    it('reports errors in the builder (async)', async () => {
        testArchitectHost.addBuilder('package:error', (0, create_builder_1.createBuilder)(() => {
            return Promise.reject(new Error('Error async'));
        }));
        let run = undefined;
        try {
            try {
                // This should not throw.
                run = await architect.scheduleBuilder('package:error', {});
            }
            catch (err) {
                expect(err).toBeUndefined();
                throw err;
            }
            // This should throw.
            await run.result;
            expect('to throw').not.toEqual('to throw');
        }
        catch { }
        if (run) {
            await run.stop();
        }
    });
    it('reports errors in options', async () => {
        const builderName = 'options:error';
        const builder = (0, create_builder_1.createBuilder)(() => ({ success: true }));
        const optionSchema = { type: 'object', additionalProperties: false };
        testArchitectHost.addBuilder(builderName, builder, '', optionSchema);
        const run = await architect.scheduleBuilder(builderName, { extraProp: true });
        await expectAsync(run.result).toBeRejectedWith(jasmine.objectContaining({ message: jasmine.stringMatching('extraProp') }));
        await run.stop();
    });
    it('exposes getTargetOptions() properly', async () => {
        const goldenOptions = {
            value: 'value',
        };
        let options = {};
        const target = {
            project: 'project',
            target: 'target',
        };
        testArchitectHost.addTarget(target, 'package:target', goldenOptions);
        testArchitectHost.addBuilder('package:getTargetOptions', (0, create_builder_1.createBuilder)(async (_, context) => {
            options = await context.getTargetOptions(target);
            return { success: true };
        }));
        const run = await architect.scheduleBuilder('package:getTargetOptions', {});
        const output = await (0, rxjs_1.lastValueFrom)(run.output);
        expect(output.success).toBe(true);
        expect(options).toEqual(goldenOptions);
        await run.stop();
        // Use an invalid target and check for error.
        target.target = 'invalid';
        options = {};
        // This should not error.
        const run2 = await architect.scheduleBuilder('package:getTargetOptions', {});
        // But this should.
        try {
            await (0, rxjs_1.lastValueFrom)(run2.output);
            expect('THE ABOVE LINE SHOULD NOT ERROR').toBe('false');
        }
        catch { }
        await run2.stop();
    });
    it('exposes getBuilderNameForTarget()', async () => {
        const builderName = 'ImBlue:DabadeeDabada';
        testArchitectHost.addBuilder(builderName, (0, create_builder_1.createBuilder)(() => ({ success: true })));
        const target = {
            project: 'some-project',
            target: 'some-target',
        };
        testArchitectHost.addTarget(target, builderName);
        let actualBuilderName = '';
        testArchitectHost.addBuilder('package:do-it', (0, create_builder_1.createBuilder)(async (_, context) => {
            actualBuilderName = await context.getBuilderNameForTarget(target);
            return { success: true };
        }));
        const run = await architect.scheduleBuilder('package:do-it', {});
        const output = await (0, rxjs_1.lastValueFrom)(run.output);
        expect(output.success).toBe(true);
        expect(actualBuilderName).toEqual(builderName);
        await run.stop();
        // Use an invalid target and check for error.
        target.target = 'invalid';
        actualBuilderName = '';
        // This should not error.
        const run2 = await architect.scheduleBuilder('package:do-it', {});
        // But this should.
        try {
            await (0, rxjs_1.lastValueFrom)(run2.output);
            expect('THE ABOVE LINE SHOULD NOT ERROR').toBe('false');
        }
        catch { }
        await run2.stop();
    });
    it('exposes validateOptions()', async () => {
        const builderName = 'Hello:World';
        testArchitectHost.addBuilder(builderName, (0, create_builder_1.createBuilder)(() => ({ success: true })), '', {
            type: 'object',
            properties: {
                p0: { type: 'number', default: 123 },
                p1: { type: 'string' },
            },
            required: ['p1'],
        });
        let actualOptions = {};
        testArchitectHost.addBuilder('package:do-it', (0, create_builder_1.createBuilder)(async (options, context) => {
            actualOptions = await context.validateOptions(options, builderName);
            return { success: true };
        }));
        const run = await architect.scheduleBuilder('package:do-it', { p1: 'hello' });
        const output = await (0, rxjs_1.firstValueFrom)(run.output);
        expect(output.success).toBe(true);
        expect(actualOptions).toEqual({
            p0: 123,
            p1: 'hello',
        });
        await run.stop();
        // Should also error.
        const run2 = await architect.scheduleBuilder('package:do-it', {});
        await expectAsync((0, rxjs_1.lastValueFrom)(run2.output)).toBeRejectedWith(jasmine.objectContaining({ message: jasmine.stringMatching('p1') }));
        await run2.stop();
    });
});
