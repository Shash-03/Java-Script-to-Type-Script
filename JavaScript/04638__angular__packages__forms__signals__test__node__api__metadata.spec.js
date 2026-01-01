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
const public_api_1 = require("../../../public_api");
describe('metadata', () => {
    it('should reduce values with MetadataReducer.and', () => {
        const KEY = (0, public_api_1.createMetadataKey)(public_api_1.MetadataReducer.and());
        const f = (0, public_api_1.form)((0, core_1.signal)({ x: 0, y: 0 }), (p) => {
            (0, public_api_1.metadata)(p.x, KEY, () => true);
            (0, public_api_1.metadata)(p.y, KEY, () => true);
            (0, public_api_1.metadata)(p.y, KEY, () => false);
            (0, public_api_1.metadata)(p.y, KEY, () => true);
        }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        expect(f().metadata(KEY)).toBe(undefined);
        expect(f.x().metadata(KEY)?.()).toBe(true);
        expect(f.y().metadata(KEY)?.()).toBe(false);
    });
    it('should reduce values with MetadataReducer.or', () => {
        const KEY = (0, public_api_1.createMetadataKey)(public_api_1.MetadataReducer.or());
        const f = (0, public_api_1.form)((0, core_1.signal)({ x: 0, y: 0 }), (p) => {
            (0, public_api_1.metadata)(p.x, KEY, () => false);
            (0, public_api_1.metadata)(p.y, KEY, () => false);
            (0, public_api_1.metadata)(p.y, KEY, () => true);
            (0, public_api_1.metadata)(p.y, KEY, () => false);
        }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        expect(f().metadata(KEY)).toBe(undefined);
        expect(f.x().metadata(KEY)?.()).toBe(false);
        expect(f.y().metadata(KEY)?.()).toBe(true);
    });
    it('should reduce values with MetadataReducer.list', () => {
        const KEY = (0, public_api_1.createMetadataKey)(public_api_1.MetadataReducer.list());
        const f = (0, public_api_1.form)((0, core_1.signal)({ x: 0, y: 0 }), (p) => {
            (0, public_api_1.metadata)(p.x, KEY, () => 'a');
            (0, public_api_1.metadata)(p.y, KEY, () => 'b');
            (0, public_api_1.metadata)(p.y, KEY, () => 'c');
        }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        expect(f().metadata(KEY)).toBe(undefined);
        expect(f.x().metadata(KEY)?.()).toEqual(['a']);
        expect(f.y().metadata(KEY)?.()).toEqual(['b', 'c']);
    });
    it('should reduce values with MetadataReducer.max', () => {
        const KEY = (0, public_api_1.createMetadataKey)(public_api_1.MetadataReducer.max());
        const f = (0, public_api_1.form)((0, core_1.signal)({ x: 0, y: 0 }), (p) => {
            (0, public_api_1.metadata)(p.x, KEY, () => 10);
            (0, public_api_1.metadata)(p.y, KEY, () => 10);
            (0, public_api_1.metadata)(p.y, KEY, () => 50);
            (0, public_api_1.metadata)(p.y, KEY, () => 20);
        }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        expect(f().metadata(KEY)).toBe(undefined);
        expect(f.x().metadata(KEY)?.()).toBe(10);
        expect(f.y().metadata(KEY)?.()).toBe(50);
    });
    it('should reduce values with MetadataReducer.min', () => {
        const KEY = (0, public_api_1.createMetadataKey)(public_api_1.MetadataReducer.min());
        const f = (0, public_api_1.form)((0, core_1.signal)({ x: 0, y: 0 }), (p) => {
            (0, public_api_1.metadata)(p.x, KEY, () => 10);
            (0, public_api_1.metadata)(p.y, KEY, () => 10);
            (0, public_api_1.metadata)(p.y, KEY, () => 5);
            (0, public_api_1.metadata)(p.y, KEY, () => 20);
        }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        expect(f().metadata(KEY)).toBe(undefined);
        expect(f.x().metadata(KEY)?.()).toBe(10);
        expect(f.y().metadata(KEY)?.()).toBe(5);
    });
    it('should reduce values with MetadataReducer.override', () => {
        const KEY = (0, public_api_1.createMetadataKey)(public_api_1.MetadataReducer.override());
        const f = (0, public_api_1.form)((0, core_1.signal)({ x: 0, y: 0 }), (p) => {
            (0, public_api_1.metadata)(p.x, KEY, () => 10);
            (0, public_api_1.metadata)(p.y, KEY, () => 10);
            (0, public_api_1.metadata)(p.y, KEY, () => 5);
            (0, public_api_1.metadata)(p.y, KEY, () => 20);
        }, { injector: testing_1.TestBed.inject(core_1.Injector) });
        expect(f().metadata(KEY)).toBe(undefined);
        expect(f.x().metadata(KEY)?.()).toBe(10);
        expect(f.y().metadata(KEY)?.()).toBe(20);
    });
});
