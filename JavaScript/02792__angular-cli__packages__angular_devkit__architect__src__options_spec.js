"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const options_1 = require("./options");
describe('mergeOptions', () => {
    it('overwrites literal values', () => {
        expect((0, options_1.mergeOptions)({
            onlyBase: 'base',
            a: 'foo',
            b: 42,
            c: true,
        }, {
            onlyOverride: 'override',
            a: 'bar',
            b: 43,
            c: false,
        })).toEqual({
            onlyBase: 'base',
            a: 'bar',
            b: 43,
            c: false,
            onlyOverride: 'override',
        });
    });
    it('merges object values one layer deep', () => {
        expect((0, options_1.mergeOptions)({
            obj: {
                nested: {
                    fromBase: true,
                },
                fromBase: true,
                overridden: false,
            },
        }, {
            obj: {
                nested: {
                    fromOverride: true,
                },
                overridden: true,
                fromOverride: true,
            },
        })).toEqual({
            obj: {
                nested: {
                    fromOverride: true,
                },
                fromBase: true,
                overridden: true,
                fromOverride: true,
            },
        });
    });
});
