"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("../../index");
const setup_1 = require("../setup");
const schema_1 = require("../../schema");
const ESBUILD_LOG_TEXT = 'Application bundle generation complete.';
(0, setup_1.describeKarmaBuilder)(index_1.execute, setup_1.KARMA_BUILDER_INFO, (harness, setupTarget, isApplicationTarget) => {
    describe('option: "builderMode"', () => {
        beforeEach(async () => {
            await setupTarget(harness);
        });
        it('"application" always uses esbuild', async () => {
            harness.useTarget('test', {
                ...setup_1.BASE_OPTIONS,
                // Must explicitly provide localize polyfill:
                polyfills: ['zone.js', '@angular/localize/init', 'zone.js/testing'],
                builderMode: schema_1.BuilderMode.Application,
            });
            const { result, logs } = await harness.executeOnce();
            expect(result?.success).toBeTrue();
            expect(logs).toContain(jasmine.objectContaining({
                message: jasmine.stringMatching(ESBUILD_LOG_TEXT),
            }));
        });
        it('"browser" always uses webpack', async () => {
            harness.useTarget('test', {
                ...setup_1.BASE_OPTIONS,
                builderMode: schema_1.BuilderMode.Browser,
            });
            const { result, logs } = await harness.executeOnce();
            expect(result?.success).toBeTrue();
            expect(logs).not.toContain(jasmine.objectContaining({
                message: jasmine.stringMatching(ESBUILD_LOG_TEXT),
            }));
        });
        it('"detect" follows configuration of the development builder', async () => {
            harness.useTarget('test', {
                ...setup_1.BASE_OPTIONS,
                builderMode: schema_1.BuilderMode.Detect,
            });
            const { result, logs } = await harness.executeOnce();
            expect(result?.success).toBeTrue();
            if (isApplicationTarget) {
                expect(logs).toContain(jasmine.objectContaining({
                    message: jasmine.stringMatching(ESBUILD_LOG_TEXT),
                }));
            }
            else {
                expect(logs).not.toContain(jasmine.objectContaining({
                    message: jasmine.stringMatching(ESBUILD_LOG_TEXT),
                }));
            }
        });
    });
});
