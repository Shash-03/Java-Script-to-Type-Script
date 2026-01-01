"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@angular/core");
const testing_1 = require("@angular/core/testing");
const z = __importStar(require("zod"));
const public_api_1 = require("../../../../public_api");
describe('standard schema integration', () => {
    it('should perform sync validation using a standard schema', async () => {
        const injector = testing_1.TestBed.inject(core_1.Injector);
        const zodName = z.object({
            first: z.string().min(2),
            last: z.string().min(3),
        });
        const nameForm = (0, public_api_1.form)((0, core_1.signal)({ first: '', last: '' }), (p) => {
            (0, public_api_1.validateStandardSchema)(p, zodName);
        }, { injector });
        expect(nameForm.first().errors()).toEqual([
            jasmine.objectContaining({
                kind: 'standardSchema',
                issue: jasmine.objectContaining({
                    message: 'Too small: expected string to have >=2 characters',
                }),
            }),
        ]);
        expect(nameForm.last().errors()).toEqual([
            jasmine.objectContaining({
                kind: 'standardSchema',
                issue: jasmine.objectContaining({
                    message: 'Too small: expected string to have >=3 characters',
                }),
            }),
        ]);
    });
    it('should perform async validation using a standard schema', async () => {
        const injector = testing_1.TestBed.inject(core_1.Injector);
        const zodNameAsync = z
            .object({
            first: z.string().min(2),
            last: z.string().min(3),
        })
            .refine(() => Promise.resolve());
        const nameForm = (0, public_api_1.form)((0, core_1.signal)({ first: '', last: '' }), (p) => {
            (0, public_api_1.validateStandardSchema)(p, zodNameAsync);
        }, { injector });
        expect(nameForm.first().errors()).toEqual([]);
        expect(nameForm.last().errors()).toEqual([]);
        await testing_1.TestBed.inject(core_1.ApplicationRef).whenStable();
        expect(nameForm.first().errors()).toEqual([
            jasmine.objectContaining({
                kind: 'standardSchema',
                issue: jasmine.objectContaining({
                    message: 'Too small: expected string to have >=2 characters',
                }),
            }),
        ]);
        expect(nameForm.last().errors()).toEqual([
            jasmine.objectContaining({
                kind: 'standardSchema',
                issue: jasmine.objectContaining({
                    message: 'Too small: expected string to have >=3 characters',
                }),
            }),
        ]);
    });
    it('should support a partial schema', () => {
        const zodFlight = z.object({
            from: z.string().min(3),
            to: z.string().min(3),
        });
        const s = (0, public_api_1.schema)((p) => {
            (0, public_api_1.validateStandardSchema)(p, zodFlight);
        });
        // Just expect schema to be defined, really just interested in testing the typing.
        expect(s).toBeDefined();
    });
    it('should support zod looseObject', () => {
        const zodFlight = z.looseObject({
            from: z.string().min(3),
            to: z.string().min(3),
        });
        const s = (0, public_api_1.schema)((p) => {
            (0, public_api_1.validateStandardSchema)(p, zodFlight);
        });
        // Just expect schema to be defined, really just interested in testing the typing.
        expect(s).toBeDefined();
    });
    it('should support zod looseObject on child', () => {
        const zodFlight = z.looseObject({
            from: z.string().min(3),
            to: z.string().min(3),
        });
        const zodTrip = z.object({
            departure: zodFlight,
            return: zodFlight,
        });
        const s = (0, public_api_1.schema)((p) => {
            (0, public_api_1.validateStandardSchema)(p, zodTrip);
        });
        // Just expect schema to be defined, really just interested in testing the typing.
        expect(s).toBeDefined();
    });
    it('should type error on incompatible zod schema', () => {
        const zodFlight = z.looseObject({
            from: z.string().min(3),
            to: z.string().min(3),
            invalid: z.string(),
        });
        const s = (0, public_api_1.schema)((p) => {
            // @ts-expect-error
            (0, public_api_1.validateStandardSchema)(p, zodFlight);
        });
        // Just expect schema to be defined, really just interested in testing the typing.
        expect(s).toBeDefined();
    });
    it('should not allow unknown path', () => {
        const zodName = z.object({
            first: z.string().min(2),
            last: z.string().min(3),
        });
        const s = (0, public_api_1.schema)((p) => {
            //@ts-expect-error
            (0, public_api_1.validateStandardSchema)(p, zodName);
        });
        // Just expect schema to be defined, really just interested in testing the typing.
        expect(s).toBeDefined();
    });
    it('should treat empty value as subject to the given standard schema', () => {
        const model = (0, core_1.signal)('');
        const f = (0, public_api_1.form)(model, (p) => {
            (0, public_api_1.validateStandardSchema)(p, z.string().min(10));
        }, {
            injector: testing_1.TestBed.inject(core_1.Injector),
        });
        expect(f().errors().length).toBe(1);
    });
    it('should set the error message from the schema issue', () => {
        const model = (0, core_1.signal)({ age: -5 });
        const f = (0, public_api_1.form)(model, (p) => {
            (0, public_api_1.validateStandardSchema)(p.age, z.number().min(0, { message: 'Age must be non-negative' }));
        }, {
            injector: testing_1.TestBed.inject(core_1.Injector),
        });
        expect(f.age().errors()[0].message).toBe('Age must be non-negative');
    });
});
