"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@angular/core");
const structure_1 = require("../../../../src/api/structure");
const testing_1 = require("@angular/core/testing");
const rules_1 = require("../../../../src/api/rules");
const validation_errors_1 = require("../../../../src/api/rules/validation/validation_errors");
describe('validation errors', () => {
    it('supports returning a a plain object ', () => {
        const cat = (0, core_1.signal)('meow');
        const f = (0, structure_1.form)(cat, (p) => {
            (0, rules_1.validate)(p, () => {
                return { kind: 'i am a custom error' };
            });
        }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        expect(f().errors()[0]).toBeInstanceOf(validation_errors_1.CustomValidationError);
    });
    it('supports returning a list of errors', () => {
        const cat = (0, core_1.signal)('meow');
        const f = (0, structure_1.form)(cat, (p) => {
            (0, rules_1.validate)(p, () => {
                return [
                    {
                        kind: 'pirojok-the-error',
                    },
                    (0, validation_errors_1.customError)({ kind: 'meow' }),
                    (0, validation_errors_1.minError)(4),
                ];
            });
        }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        expect(f().errors()[0]).toBeInstanceOf(validation_errors_1.CustomValidationError);
        expect(f().errors()[1]).toBeInstanceOf(validation_errors_1.CustomValidationError);
        expect(f().errors()[2]).toBeInstanceOf(validation_errors_1.MinValidationError);
    });
    it('supports creating dynamic list of errors with explicit type', () => {
        const cat = (0, core_1.signal)('meow');
        const f = (0, structure_1.form)(cat, (p) => {
            (0, rules_1.validate)(p, () => {
                const array = [];
                array.push({
                    kind: 'custom',
                });
                array.push((0, validation_errors_1.minError)(5));
                return array;
            });
        }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        expect(f().errors()[0]).toBeInstanceOf(validation_errors_1.CustomValidationError);
        expect(f().errors()[1]).toBeInstanceOf(validation_errors_1.MinValidationError);
    });
    it('supports custom errors', () => {
        class PirojokError {
            constructor(flavor) {
                this.flavor = flavor;
                this.kind = 'pirojok-the-error';
            }
        }
        function createPirojokError(flavor) {
            return new PirojokError(flavor);
        }
        const cat = (0, core_1.signal)({ password: 'pirojok-the-password' });
        const f = (0, structure_1.form)(cat, (p) => {
            (0, rules_1.validate)(p.password, () => {
                return createPirojokError('cherry');
            });
        }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        const error = f.password().errors()[0];
        expect(error).toBeInstanceOf(PirojokError);
        if (error instanceof PirojokError) {
            expect(error.flavor).toBe('cherry');
        }
        else {
            fail('this should not happen');
        }
    });
    describe('type tests', () => {
        it('field on a validation result is not allowed', () => {
            //  field on a validation result is not allowed
            const TBD = () => ({
                kind: '3',
                dsdsd: 4,
                // @ts-expect-error
                field: 3,
            });
        });
        it('does not allow returning an error containing a field from a validator', () => {
            const cat = (0, core_1.signal)('meow');
            const f = (0, structure_1.form)(cat, (p) => {
                // @ts-expect-error
                (0, rules_1.validate)(p, () => {
                    return { kind: 'i am a custom error', field: {} };
                });
            }, { injector: testing_1.TestBed.inject(core_1.Injector) });
            expect(f().errors()[0]).toBeInstanceOf(validation_errors_1.CustomValidationError);
        });
        it('allows returning ValidationError from a validator', () => {
            const cat = (0, core_1.signal)('meow');
            const f = (0, structure_1.form)(cat, (p) => {
                (0, rules_1.validate)(p, () => {
                    return {};
                });
            }, { injector: testing_1.TestBed.inject(core_1.Injector) });
            expect(f().errors()[0]).toBeInstanceOf(validation_errors_1.CustomValidationError);
        });
        it('disallows pushin an error containing a field to a list of ValidationErrors', () => {
            const cat = (0, core_1.signal)('meow');
            (0, structure_1.form)(cat, (p) => {
                (0, rules_1.validate)(p, () => {
                    const array = [];
                    array.push({
                        kind: 'custom',
                        // @ts-expect-error
                        field: {},
                    });
                    return array;
                });
            }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        });
    });
});
