"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = require("fs");
const os_1 = require("os");
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const e2e_utils_1 = require("e2e-utils");
const child_process_1 = require("child_process");
function createTemporaryFixture(fixtureName) {
    const fixturePath = (0, path_1.join)(__dirname, fixtureName);
    const stat = (0, fs_1.statSync)(fixturePath);
    if (!stat.isDirectory()) {
        throw new Error(`Fixture ${fixtureName} is not a directory.`);
    }
    const dir = (0, fs_1.mkdtempSync)((0, path_1.join)((0, os_1.tmpdir)(), fixtureName));
    (0, fs_1.cpSync)(fixturePath, dir, { recursive: true });
    return dir;
}
describe.skip('next test', () => {
    const { next: basicExample, skipped } = (0, e2e_utils_1.nextTestSetup)({
        files: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'basic-example')),
        dependencies: {
            '@playwright/test': '1.43.1',
        },
        skipStart: true,
        // This doesn't need to be deployed as it's using `experimental-test` mode
        skipDeployment: true,
    });
    if (skipped)
        return;
    afterAll(async () => {
        await basicExample.destroy();
    });
    describe('first time setup', () => {
        it.each([['first-time-setup-js'], ['first-time-setup-ts']])('should correctly install missing dependencies and generate missing configuration file for %s', async (fixtureName) => {
            const fixture = createTemporaryFixture(fixtureName);
            try {
                const { stdout } = await (0, next_test_utils_1.nextTest)(fixture, [], {
                    stderr: true,
                    stdout: true,
                    cwd: fixture,
                });
                expect(stdout).toContain('Installing devDependencies');
                expect(stdout).toContain('@playwright/test');
                expect(stdout).toContain(`Successfully generated ${fixtureName === 'first-time-setup-js'
                    ? 'playwright.config.js'
                    : 'playwright.config.ts'}. Create your first test and then run \`next experimental-test\`.`);
                const pkgJSON = JSON.parse((0, fs_1.readFileSync)((0, path_1.join)(fixture, 'package.json'), 'utf-8'));
                expect(pkgJSON.devDependencies).toHaveProperty('@playwright/test');
            }
            finally {
                (0, fs_1.rmSync)(fixture, { recursive: true, force: true });
            }
        });
        it('should fail if next.js config is missing experimental#testProxy', async () => {
            const fixture = createTemporaryFixture('first-time-setup-js');
            try {
                (0, fs_1.writeFileSync)((0, path_1.join)(fixture, 'next.config.js'), 'module.exports = {}');
                const { stderr } = await (0, next_test_utils_1.nextTest)(fixture, [], {
                    stderr: true,
                    stdout: true,
                    cwd: fixture,
                });
                expect(stderr).toContain('`next experimental-test` requires the `experimental.testProxy: true` configuration option.');
            }
            finally {
                (0, fs_1.rmSync)(fixture, { recursive: true, force: true });
            }
        });
    });
    // TODO: fix the playwright download issue
    it.skip('should execute playwright tests', async () => {
        const { stdout } = (0, child_process_1.spawnSync)('pnpm', ['next', 'experimental-test'], {
            cwd: basicExample.testDir,
            encoding: 'utf-8',
            env: {
                ...process.env,
                JEST_WORKER_ID: undefined, // Playwright complains about being executed by Jest
            },
        });
        expect(stdout).toContain('1 passed');
    });
    describe('test runner validation', () => {
        beforeEach(() => {
            // First, test that `defaultTestRunner` takes precedence over the default playwright.
            (0, fs_1.writeFileSync)((0, path_1.join)(basicExample.testDir, 'next.config.js'), "module.exports = { experimental: { testProxy: true, defaultTestRunner: 'invalid-test-runner'}}");
        });
        afterEach(() => {
            (0, fs_1.writeFileSync)((0, path_1.join)(basicExample.testDir, 'next.config.js'), 'module.exports = { experimental: { testProxy: true }}');
        });
        it('should validate configured/specified test runner', async () => {
            let { stderr } = (0, child_process_1.spawnSync)('pnpm', ['next', 'experimental-test'], {
                cwd: basicExample.testDir,
                encoding: 'utf-8',
                env: {
                    ...process.env,
                    JEST_WORKER_ID: undefined, // Playwright complains about being executed by Jest
                },
            });
            // Assert the assigned `defaultTestRunner` is printed in the error
            expect(stderr).toContain('Test runner invalid-test-runner is not supported.');
            ({ stderr } = (0, child_process_1.spawnSync)('pnpm', ['next', 'experimental-test', '--test-runner=invalid-test-runner-2'], {
                cwd: basicExample.testDir,
                encoding: 'utf-8',
                env: {
                    ...process.env,
                    JEST_WORKER_ID: undefined, // Playwright complains about being executed by Jest
                },
            }));
            // Assert the assigned `--test-runner` arg is printed in the error
            expect(stderr).toContain('Test runner invalid-test-runner-2 is not supported.');
        });
    });
    it('should pass args to test runner', async () => {
        const { stdout } = (0, child_process_1.spawnSync)('pnpm', ['next', 'experimental-test', '--list'], {
            cwd: basicExample.testDir,
            encoding: 'utf-8',
            env: {
                ...process.env,
                JEST_WORKER_ID: undefined, // Playwright complains about being executed by Jest
            },
        });
        expect(stdout).toMatchInlineSnapshot(`
      "Listing tests:
        [chromium] › app/page.spec.js:3:1 › home page
      Total: 1 test in 1 file
      "
    `);
    });
});
