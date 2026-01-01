"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const typescript_1 = __importDefault(require("typescript"));
const testing_1 = require("../../../../../file_system/testing");
const uninvoked_function_in_text_interpolation_1 = require("../../../checks/uninvoked_function_in_text_interpolation");
const diagnostics_1 = require("../../../../../diagnostics");
const file_system_1 = require("../../../../../file_system");
const testing_2 = require("../../../../testing");
const extended_template_checker_1 = require("../../../src/extended_template_checker");
const testing_3 = require("../../../../../testing");
(0, testing_1.runInEachFileSystem)(() => {
    describe('UninvokedFunctionInTextInterpolationFactoryCheck', () => {
        it('binds the error code to its extended template diagnostic name', () => {
            expect(uninvoked_function_in_text_interpolation_1.factory.code).toBe(diagnostics_1.ErrorCode.UNINVOKED_FUNCTION_IN_TEXT_INTERPOLATION);
            expect(uninvoked_function_in_text_interpolation_1.factory.name).toBe(diagnostics_1.ExtendedTemplateDiagnosticName.UNINVOKED_FUNCTION_IN_TEXT_INTERPOLATION);
        });
    });
    describe('Uninvoked function in text interpolation compiler check', () => {
        it('should not produce a warning when a function is invoked in text interpolation', () => {
            const fileName = (0, file_system_1.absoluteFrom)('/main.ts');
            const { program, templateTypeChecker } = (0, testing_2.setup)([
                {
                    fileName,
                    templates: {
                        'TestCmp': `<p> {{ firstName() }} </p>`,
                    },
                    source: `
          export class TestCmp {
            protected firstName() {
              return 'Morgan';
            }
          }`,
                },
            ]);
            const sf = (0, file_system_1.getSourceFileOrError)(program, fileName);
            const component = (0, testing_2.getClass)(sf, 'TestCmp');
            const extendedTemplateChecker = new extended_template_checker_1.ExtendedTemplateCheckerImpl(templateTypeChecker, program.getTypeChecker(), [uninvoked_function_in_text_interpolation_1.factory], {});
            const diags = extendedTemplateChecker.getDiagnosticsForComponent(component);
            expect(diags.length).toBe(0);
        });
        it('should produce a warning when a function is not invoked in text interpolation', () => {
            const fileName = (0, file_system_1.absoluteFrom)('/main.ts');
            const { program, templateTypeChecker } = (0, testing_2.setup)([
                {
                    fileName,
                    templates: {
                        'TestCmp': `<p> {{ firstName }} </p>`,
                    },
                    source: `
          export class TestCmp {
            protected firstName() {
              return 'Morgan';
            }
          }`,
                },
            ]);
            const sf = (0, file_system_1.getSourceFileOrError)(program, fileName);
            const component = (0, testing_2.getClass)(sf, 'TestCmp');
            const extendedTemplateChecker = new extended_template_checker_1.ExtendedTemplateCheckerImpl(templateTypeChecker, program.getTypeChecker(), [uninvoked_function_in_text_interpolation_1.factory], {});
            const diags = extendedTemplateChecker.getDiagnosticsForComponent(component);
            expect(diags.length).toBe(1);
            expect(diags[0].category).toBe(typescript_1.default.DiagnosticCategory.Warning);
            expect(diags[0].code).toBe((0, diagnostics_1.ngErrorCode)(diagnostics_1.ErrorCode.UNINVOKED_FUNCTION_IN_TEXT_INTERPOLATION));
            expect(diags[0].messageText).toContain('firstName()');
            expect((0, testing_3.getSourceCodeForDiagnostic)(diags[0])).toBe('firstName');
        });
        it('should not produce a warning when a getter is invoked in text interpolation', () => {
            const fileName = (0, file_system_1.absoluteFrom)('/main.ts');
            const { program, templateTypeChecker } = (0, testing_2.setup)([
                {
                    fileName,
                    templates: {
                        'TestCmp': `<p> {{ firstName }} </p>`,
                    },
                    source: `
          export class TestCmp {
            get firstName() {
              return 'Morgan';
            }
          }`,
                },
            ]);
            const sf = (0, file_system_1.getSourceFileOrError)(program, fileName);
            const component = (0, testing_2.getClass)(sf, 'TestCmp');
            const extendedTemplateChecker = new extended_template_checker_1.ExtendedTemplateCheckerImpl(templateTypeChecker, program.getTypeChecker(), [uninvoked_function_in_text_interpolation_1.factory], {});
            const diags = extendedTemplateChecker.getDiagnosticsForComponent(component);
            expect(diags.length).toBe(0);
        });
        it('should produce a warning when a property method is not invoked in text interpolation (with and without safe navigation)', () => {
            const fileName = (0, file_system_1.absoluteFrom)('/main.ts');
            const { program, templateTypeChecker } = (0, testing_2.setup)([
                {
                    fileName,
                    templates: {
                        'TestCmp': `<p> {{ myObj.firstName }} - {{ myObj?.lastName }}</p>`,
                    },
                    source: `
          export class TestCmp {
            myObj = { firstName: () => "Gordon", lastName: () => "Freeman" };
          }`,
                },
            ]);
            const sf = (0, file_system_1.getSourceFileOrError)(program, fileName);
            const component = (0, testing_2.getClass)(sf, 'TestCmp');
            const extendedTemplateChecker = new extended_template_checker_1.ExtendedTemplateCheckerImpl(templateTypeChecker, program.getTypeChecker(), [uninvoked_function_in_text_interpolation_1.factory], {});
            const diags = extendedTemplateChecker.getDiagnosticsForComponent(component);
            expect(diags.length).toBe(1);
            expect(diags[0].category).toBe(typescript_1.default.DiagnosticCategory.Warning);
            expect(diags[0].code).toBe((0, diagnostics_1.ngErrorCode)(diagnostics_1.ErrorCode.UNINVOKED_FUNCTION_IN_TEXT_INTERPOLATION));
            expect(diags[0].messageText).toContain('firstName()');
            expect((0, testing_3.getSourceCodeForDiagnostic)(diags[0])).toBe('firstName');
        });
    });
});
