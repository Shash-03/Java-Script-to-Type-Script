"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const promises_1 = require("node:timers/promises");
const core_1 = require("@angular-devkit/core");
const rxjs_1 = require("rxjs");
const index_1 = require("../../index");
const setup_1 = require("../setup");
// In each of the test below we'll have to call setTimeout to wait for the coverage
// analysis to be done. This is because karma-coverage performs the analysis
// asynchronously but the promise that it returns is not awaited by Karma.
// Coverage analysis begins when onRunComplete() is invoked, and output files
// are subsequently written to disk. For more information, see
// https://github.com/karma-runner/karma-coverage/blob/32acafa90ed621abd1df730edb44ae55a4009c2c/lib/reporter.js#L221
const coveragePath = 'coverage/lcov.info';
(0, setup_1.describeKarmaBuilder)(index_1.execute, setup_1.KARMA_BUILDER_INFO, (harness, setupTarget) => {
    describe('Behavior: "codeCoverage"', () => {
        beforeEach(async () => {
            await setupTarget(harness);
        });
        it('should generate coverage report when file was previously processed by Babel', async () => {
            // Force Babel transformation.
            await harness.appendToFile('src/app/app.component.ts', '// async');
            harness.useTarget('test', {
                ...setup_1.BASE_OPTIONS,
                codeCoverage: true,
            });
            const { result } = await harness.executeOnce();
            expect(result?.success).toBeTrue();
            await (0, promises_1.setTimeout)(1000);
            harness.expectFile(coveragePath).toExist();
        });
        it('should exit with non-zero code when coverage is below threshold', async () => {
            await harness.modifyFile('karma.conf.js', (content) => content.replace('coverageReporter: {', `coverageReporter: {
             check: {
               global: {
                 statements: 100,
                 lines: 100,
                 branches: 100,
                 functions: 100
               }
             },
            `));
            await harness.appendToFile('src/app/app.component.ts', `
           export function nonCovered(): boolean {
             return true;
           }
         `);
            harness.useTarget('test', {
                ...setup_1.BASE_OPTIONS,
                codeCoverage: true,
            });
            await harness
                .execute()
                .pipe(
            // In incremental mode, karma-coverage does not have the ability to mark a
            // run as failed if code coverage does not pass. This is because it does
            // the coverage asynchoronously and Karma does not await the promise
            // returned by the plugin.
            // However the program must exit with non-zero exit code.
            // This is a more common use case of coverage testing and must be supported.
            (0, rxjs_1.last)(), (0, rxjs_1.tap)((buildEvent) => expect(buildEvent.result?.success).toBeFalse()))
                .toPromise();
        });
        it('should remapped instrumented code back to the original source', async () => {
            await harness.modifyFile('karma.conf.js', (content) => content.replace('lcov', 'html'));
            await harness.modifyFile('src/app/app.component.ts', (content) => {
                return content.replace(`title = 'app'`, core_1.tags.stripIndents `
          title = 'app';

          async foo() {
            return 'foo';
          }
        `);
            });
            harness.useTarget('test', {
                ...setup_1.BASE_OPTIONS,
                codeCoverage: true,
            });
            const { result } = await harness.executeOnce();
            expect(result?.success).toBeTrue();
            await (0, promises_1.setTimeout)(1000);
            harness
                .expectFile('coverage/app.component.ts.html')
                .content.toContain('<span class="fstat-no" title="function not covered" >async </span>foo()');
        });
    });
});
