"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const compiler_cli_1 = require("@angular/compiler-cli");
const testing_1 = require("@angular/compiler-cli/private/testing");
const testing_2 = require("../testing");
const output_migration_1 = require("./output_migration");
describe('output migration', () => {
    beforeEach(() => {
        (0, testing_1.initMockFileSystem)('Native');
    });
    it('should work', async () => {
        const migration = new output_migration_1.OutputMigration();
        const { fs } = await (0, testing_2.runTsurgeMigration)(migration, [
            {
                name: (0, compiler_cli_1.absoluteFrom)('/app.component.ts'),
                isProgramRootFile: true,
                contents: `
          import {Output, Component, EventEmitter} from '@angular/core';

          @Component()
          class AppComponent {
            @Output() clicked = new EventEmitter<void>();
          }
        `,
            },
        ]);
        expect(fs.readFile((0, compiler_cli_1.absoluteFrom)('/app.component.ts'))).toContain('// TODO: Actual migration logic');
    });
    it('should not migrate if there is a problematic usage', async () => {
        const migration = new output_migration_1.OutputMigration();
        const { fs } = await (0, testing_2.runTsurgeMigration)(migration, [
            {
                name: (0, compiler_cli_1.absoluteFrom)('/app.component.ts'),
                isProgramRootFile: true,
                contents: `
          import {Output, Component, EventEmitter} from '@angular/core';

          @Component()
          export class AppComponent {
            @Output() clicked = new EventEmitter<void>();
          }
        `,
            },
            {
                name: (0, compiler_cli_1.absoluteFrom)('/other.component.ts'),
                isProgramRootFile: true,
                contents: `
          import {AppComponent} from './app.component';

          const cmp: AppComponent = null!;
          cmp.clicked.pipe().subscribe();
        `,
            },
        ]);
        expect(fs.readFile((0, compiler_cli_1.absoluteFrom)('/app.component.ts'))).not.toContain('TODO');
    });
    it('should compute statistics', async () => {
        const migration = new output_migration_1.OutputMigration();
        const { getStatistics } = await (0, testing_2.runTsurgeMigration)(migration, [
            {
                name: (0, compiler_cli_1.absoluteFrom)('/app.component.ts'),
                isProgramRootFile: true,
                contents: `
          import {Output, Component, EventEmitter} from '@angular/core';

          @Component()
          export class AppComponent {
            @Output() clicked = new EventEmitter<void>();
            @Output() canBeMigrated = new EventEmitter<void>();
          }
        `,
            },
            {
                name: (0, compiler_cli_1.absoluteFrom)('/other.component.ts'),
                isProgramRootFile: true,
                contents: `
          import {AppComponent} from './app.component';

          const cmp: AppComponent = null!;
          cmp.clicked.pipe().subscribe();
        `,
            },
        ]);
        expect(await getStatistics()).toEqual({
            allOutputs: 2,
            migratedOutputs: 1,
        });
    });
});
