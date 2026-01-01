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
const public_api_1 = require("../../public_api");
describe('path', () => {
    describe('Active path', () => {
        it('Disallows using parent paths for applyWhen', () => {
            const data = (0, core_1.signal)({ first: '', needLastName: false, last: '' });
            (0, public_api_1.form)(data, (path) => {
                (0, public_api_1.applyWhen)(path, ({ value }) => value().needLastName, ( /* UNUSED */) => {
                    expect(() => {
                        (0, public_api_1.validate)(path.last, ({ value }) => value().length > 0 ? undefined : (0, public_api_1.requiredError)());
                    }).toThrowError();
                });
            }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        });
        it('Disallows using parent paths for apply', () => {
            const data = (0, core_1.signal)({ first: '', needLastName: false, last: '' });
            (0, public_api_1.form)(data, (path) => {
                (0, public_api_1.apply)(path, () => {
                    expect(() => {
                        (0, public_api_1.validate)(path.last, () => {
                            return (0, public_api_1.customError)();
                        });
                    }).toThrowError();
                });
            }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        });
        it('Disallows using the same path', () => {
            const data = (0, core_1.signal)({ first: '', needLastName: false, last: '' });
            (0, public_api_1.form)(data, (path) => {
                (0, public_api_1.apply)(path, () => {
                    expect(() => {
                        (0, public_api_1.validate)(path, () => {
                            return (0, public_api_1.customError)();
                        });
                    }).toThrowError();
                });
            }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        });
        it('Disallows using parent paths for apply', () => {
            const data = (0, core_1.signal)({
                needLastName: false,
                items: [{ first: '', last: '' }],
            });
            (0, public_api_1.form)(data, (path) => {
                (0, public_api_1.applyEach)(path.items, () => {
                    expect(() => {
                        (0, public_api_1.validate)(path.needLastName, () => {
                            return (0, public_api_1.customError)();
                        });
                    }).toThrowError();
                });
            }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        });
    });
});
