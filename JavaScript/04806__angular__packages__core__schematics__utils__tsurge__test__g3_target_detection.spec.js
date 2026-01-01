"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@angular/compiler-cli/private/testing");
const compiler_cli_1 = require("@angular/compiler-cli");
const output_migration_1 = require("./output_migration");
describe('google3 target detection', () => {
    let fs;
    beforeEach(() => {
        fs = (0, testing_1.initMockFileSystem)('Native');
        fs.ensureDir((0, compiler_cli_1.absoluteFrom)('/'));
    });
    describe('3P', () => {
        it('should create Angular programs by default', async () => {
            const tsconfigPath = (0, compiler_cli_1.absoluteFrom)('/tsconfig.json');
            fs.writeFile(tsconfigPath, JSON.stringify({
                compilerOptions: {},
            }));
            const migration = new output_migration_1.OutputMigration();
            const baseInfo = migration.createProgram(tsconfigPath, fs);
            expect(baseInfo.ngCompiler).toBeTruthy();
        });
    });
    describe('1P', () => {
        beforeEach(() => {
            process.env['GOOGLE3_TSURGE'] = '1';
        });
        afterEach(() => {
            process.env['GOOGLE3_TSURGE'] = undefined;
        });
        it('should create plain TS programs if there are no Angular options', async () => {
            const tsconfigPath = (0, compiler_cli_1.absoluteFrom)('/tsconfig.json');
            fs.writeFile(tsconfigPath, JSON.stringify({
                compilerOptions: {},
            }));
            const migration = new output_migration_1.OutputMigration();
            const baseInfo = migration.createProgram(tsconfigPath, fs);
            expect(baseInfo.ngCompiler).toBeFalsy();
        });
        it('should create an Angular program if there is a known Angular option', async () => {
            const tsconfigPath = (0, compiler_cli_1.absoluteFrom)('/tsconfig.json');
            fs.writeFile(tsconfigPath, JSON.stringify({
                compilerOptions: {},
                angularCompilerOptions: {
                    _useHostForImportGeneration: true,
                },
            }));
            const migration = new output_migration_1.OutputMigration();
            const baseInfo = migration.createProgram(tsconfigPath, fs);
            expect(baseInfo.ngCompiler).toBeTruthy();
        });
    });
});
