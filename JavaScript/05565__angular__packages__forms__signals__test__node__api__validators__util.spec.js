"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../../../../src/api/rules/validation/util");
const validation_errors_1 = require("../../../../src/api/rules/validation/validation_errors");
const validation_1 = require("../../../../src/field/validation");
describe('validators utils', () => {
    describe('ensureCustomValidationResult', () => {
        it('should return null as is', () => {
            expect((0, util_1.ensureCustomValidationResult)(null)).toBe(null);
        });
        it('should return undefined as is', () => {
            expect((0, util_1.ensureCustomValidationResult)(undefined)).toBe(undefined);
        });
        it('should wrap a plain error object with customError', () => {
            const error = { kind: 'meow', fieldTree: {} };
            const result = (0, util_1.ensureCustomValidationResult)(error);
            expect(result).toEqual((0, validation_errors_1.customError)(error));
        });
        it('should not wrap an error with the same shape', () => {
            class WeirdError {
                constructor() {
                    this.kind = 'pirojok-the-weird-error';
                }
            }
            const weirdError = (0, validation_1.addDefaultField)(new WeirdError(), {});
            const result = (0, util_1.ensureCustomValidationResult)(weirdError);
            expect(result).toBe(weirdError);
        });
        it('should not wrap a custom user error', () => {
            class PirojokError {
                constructor(flavor) {
                    this.flavor = flavor;
                    this.kind = 'pirojok-the-error';
                }
            }
            const pirojokError = (0, validation_1.addDefaultField)(new PirojokError('jam'), {});
            const result = (0, util_1.ensureCustomValidationResult)(pirojokError);
            expect(result).toBe(pirojokError);
        });
        it('should not wrap a min error', () => {
            const min = (0, validation_errors_1.minError)(27);
            const result = (0, util_1.ensureCustomValidationResult)(min);
            expect(result).toBe(min);
        });
        it('should not wrap an error that is not a plain object', () => {
            const custom = (0, validation_errors_1.customError)({ kind: 'meow' });
            const result = (0, util_1.ensureCustomValidationResult)(custom);
            expect(result).toBe(custom);
        });
        describe('arrays', () => {
            it('should process a mixed array of validation errors', () => {
                const plainError = {
                    kind: 'plain',
                    fieldTree: {},
                };
                const custom = (0, validation_errors_1.customError)({ kind: 'custom' });
                const result = (0, util_1.ensureCustomValidationResult)([plainError, custom]);
                expect(result).toEqual([(0, validation_errors_1.customError)(plainError), custom]);
            });
        });
    });
});
