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
const test_utils_1 = require("../../../testing/test-utils");
describe('Browser Builder errors', () => {
    const targetSpec = { project: 'app', target: 'build' };
    let architect;
    beforeEach(async () => {
        await test_utils_1.host.initialize().toPromise();
        architect = (await (0, test_utils_1.createArchitect)(test_utils_1.host.root())).architect;
    });
    afterEach(async () => test_utils_1.host.restore().toPromise());
    it('shows error when files are not part of the compilation', async () => {
        test_utils_1.host.replaceInFile('src/tsconfig.app.json', /,\r?\n?\s*"polyfills\.ts"/, '');
        test_utils_1.host.replaceInFile('src/tsconfig.app.json', '"**/*.ts"', '"**/*.d.ts"');
        const logger = new core_1.logging.Logger('');
        const logs = [];
        logger.subscribe((e) => logs.push(e.message));
        const run = await architect.scheduleTarget(targetSpec, {}, { logger });
        const output = await run.result;
        expect(output.success).toBe(false);
        expect(logs.join()).toContain('polyfills.ts is missing from the TypeScript');
        await run.stop();
    });
    it('shows TS syntax errors', async () => {
        test_utils_1.host.appendToFile('src/app/app.component.ts', ']]]');
        const logger = new core_1.logging.Logger('');
        const logs = [];
        logger.subscribe((e) => logs.push(e.message));
        const run = await architect.scheduleTarget(targetSpec, {}, { logger });
        const output = await run.result;
        expect(output.success).toBe(false);
        expect(logs.join()).toContain('Declaration or statement expected');
        await run.stop();
    });
    it('shows static analysis errors', async () => {
        test_utils_1.host.replaceInFile('src/app/app.component.ts', `'app-root'`, `(() => 'app-root')()`);
        const logger = new core_1.logging.Logger('');
        const logs = [];
        logger.subscribe((e) => logs.push(e.message));
        const run = await architect.scheduleTarget(targetSpec, { aot: true }, { logger });
        const output = await run.result;
        expect(output.success).toBe(false);
        // Wait for the builder to complete
        await run.stop();
        expect(logs.join()).toContain('selector must be a string');
    });
    it('shows missing export errors', async () => {
        test_utils_1.host.writeMultipleFiles({
            'src/not-main.js': `
        import { missingExport } from 'rxjs';
        console.log(missingExport);
      `,
        });
        const overrides = { main: 'src/not-main.js' };
        const logger = new core_1.logging.Logger('');
        const logs = [];
        logger.subscribe((e) => logs.push(e.message));
        const run = await architect.scheduleTarget(targetSpec, overrides, { logger });
        const output = await run.result;
        expect(output.success).toBe(false);
        // Wait for the builder to complete
        await run.stop();
        expect(logs.join()).toContain(`export 'missingExport' (imported as 'missingExport') was not found in 'rxjs'`);
    });
});
