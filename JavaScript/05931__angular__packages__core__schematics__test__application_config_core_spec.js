"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@angular-devkit/core");
const testing_1 = require("@angular-devkit/core/node/testing");
const schematics_1 = require("@angular-devkit/schematics");
const index_js_1 = require("@angular-devkit/schematics/testing/index.js");
const node_path_1 = require("node:path");
describe('application-config migration', () => {
    let runner;
    let host;
    let tree;
    let tmpDirPath;
    function writeFile(filePath, contents) {
        host.sync.write((0, core_1.normalize)(filePath), core_1.virtualFs.stringToFileBuffer(contents));
    }
    function runMigration() {
        return runner.runSchematic('application-config-core', {}, tree);
    }
    const migrationsJsonPath = (0, node_path_1.resolve)('../migrations.json');
    beforeEach(() => {
        runner = new index_js_1.SchematicTestRunner('test', migrationsJsonPath);
        host = new testing_1.TempScopedNodeJsSyncHost();
        tree = new index_js_1.UnitTestTree(new schematics_1.HostTree(host));
        tmpDirPath = (0, core_1.getSystemPath)(host.root);
        writeFile('/tsconfig.json', '{}');
        writeFile('/angular.json', JSON.stringify({
            version: 1,
            projects: { t: { root: '', architect: { build: { options: { tsConfig: './tsconfig.json' } } } } },
        }));
        process.chdir(tmpDirPath);
    });
    it('should migrate an import of ApplicationConfig', async () => {
        writeFile('/dir.ts', `
        import { Directive, inject } from '@angular/core';
        import { ApplicationConfig } from '@angular/platform-browser';
      `);
        await runMigration();
        const content = tree.readContent('/dir.ts');
        expect(content).toContain(`import { Directive, inject, ApplicationConfig } from '@angular/core';`);
        expect(content).not.toContain(`@angular/platform-browser`);
    });
    it('should migrate an aliased import of ApplicationConfig', async () => {
        writeFile('/dir.ts', `
        import { Directive, inject } from '@angular/core';
        import { ApplicationConfig as ApplicationConfigAlias } from '@angular/platform-browser';
      `);
        await runMigration();
        const content = tree.readContent('/dir.ts');
        expect(content).toContain(`import { Directive, inject, ApplicationConfig as ApplicationConfigAlias } from '@angular/core';`);
        expect(content).not.toContain(`@angular/platform-browser`);
    });
    it('should migrate a file that does not import @angular/core', async () => {
        writeFile('/dir.ts', `
        import { ApplicationConfig } from '@angular/platform-browser';
      `);
        await runMigration();
        const content = tree.readContent('/dir.ts');
        expect(content).toContain(`import { ApplicationConfig } from '@angular/core';`);
        expect(content).not.toContain(`@angular/platform-browser`);
    });
});
