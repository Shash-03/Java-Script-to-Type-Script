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
const testing_1 = require("@angular/core/testing");
const public_api_1 = require("../../../../public_api");
const validation_errors_1 = require("../../../../src/api/rules/validation/validation_errors");
describe('required validator', () => {
    it('returns required Error when the value is not present', () => {
        const cat = (0, core_1.signal)({ name: '' });
        const f = (0, public_api_1.form)(cat, (p) => {
            (0, public_api_1.required)(p.name);
        }, {
            injector: testing_1.TestBed.inject(core_1.Injector),
        });
        expect(f.name().errors()).toEqual([(0, validation_errors_1.requiredError)({ fieldTree: f.name })]);
        f.name().value.set('pirojok-the-cat');
        expect(f.name().errors()).toEqual([]);
    });
    it('supports custom errors', () => {
        const cat = (0, core_1.signal)({ name: '', age: 5 });
        const f = (0, public_api_1.form)(cat, (p) => {
            (0, public_api_1.required)(p.name, {
                error: (ctx) => (0, validation_errors_1.customError)({ kind: `required-${ctx.valueOf(p.age)}` }),
            });
        }, {
            injector: testing_1.TestBed.inject(core_1.Injector),
        });
        expect(f.name().errors()).toEqual([(0, validation_errors_1.customError)({ kind: 'required-5', fieldTree: f.name })]);
        f.name().value.set('pirojok-the-cat');
        expect(f.name().errors()).toEqual([]);
    });
    it('supports custom error messages', () => {
        const cat = (0, core_1.signal)({ name: '', age: 5 });
        const f = (0, public_api_1.form)(cat, (p) => {
            (0, public_api_1.required)(p.name, {
                message: 'required error',
            });
        }, {
            injector: testing_1.TestBed.inject(core_1.Injector),
        });
        expect(f.name().errors()).toEqual([
            (0, validation_errors_1.requiredError)({ message: 'required error', fieldTree: f.name }),
        ]);
        f.name().value.set('pirojok-the-cat');
        expect(f.name().errors()).toEqual([]);
    });
    it('supports custom condition', () => {
        const cat = (0, core_1.signal)({ name: '', age: 5 });
        const f = (0, public_api_1.form)(cat, (p) => {
            (0, public_api_1.required)(p.name, {
                when({ valueOf }) {
                    return valueOf(p.age) > 10;
                },
            });
        }, {
            injector: testing_1.TestBed.inject(core_1.Injector),
        });
        expect(f.name().errors()).toEqual([]);
        f.age().value.set(15);
        expect(f.name().errors()).toEqual([(0, validation_errors_1.requiredError)({ fieldTree: f.name })]);
    });
    it('supports returning custom plain error, and wraps it as custom', () => {
        const cat = (0, core_1.signal)({ name: 'meow', age: 5 });
        const f = (0, public_api_1.form)(cat, (p) => {
            (0, public_api_1.required)(p.name, {
                error: () => {
                    return { kind: 'pirojok-the-error' };
                },
            });
        }, {
            injector: testing_1.TestBed.inject(core_1.Injector),
        });
        expect(f.name().errors()).toEqual([]);
        f.name().value.set('');
        expect(f.name().errors()).toEqual([
            (0, validation_errors_1.customError)({ kind: 'pirojok-the-error', fieldTree: f.name }),
        ]);
    });
});
