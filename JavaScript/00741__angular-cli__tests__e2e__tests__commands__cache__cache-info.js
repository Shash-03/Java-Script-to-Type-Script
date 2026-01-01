"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const process_1 = require("../../../utils/process");
const project_1 = require("../../../utils/project");
const ENV_NO_COLOR = {
    'NO_COLOR': '1',
};
async function default_1() {
    const originalCIValue = process.env['CI'];
    try {
        // Should be enabled by default for local builds.
        await configureTest('0' /** envCI */);
        await (0, process_1.execAndWaitForOutputToMatch)('ng', ['cache', 'info'], /Effective Status\s*: Enabled/, {
            ...process.env,
            ...ENV_NO_COLOR,
        });
        // Should be disabled by default for CI builds.
        await configureTest('1' /** envCI */, { enabled: true });
        await (0, process_1.execAndWaitForOutputToMatch)('ng', ['cache', 'info'], /Effective Status\s*: Disabled/, {
            ...process.env,
            ...ENV_NO_COLOR,
        });
        // Should be enabled by when environment is local and env is not CI.
        await configureTest('0' /** envCI */, { environment: 'local' });
        await (0, process_1.execAndWaitForOutputToMatch)('ng', ['cache', 'info'], /Effective Status\s*: Enabled/, {
            ...process.env,
            ...ENV_NO_COLOR,
        });
        // Should be disabled by when environment is local and env is CI.
        await configureTest('1' /** envCI */, { environment: 'local' });
        await (0, process_1.execAndWaitForOutputToMatch)('ng', ['cache', 'info'], /Effective Status\s*: Disabled/, {
            ...process.env,
            ...ENV_NO_COLOR,
        });
        // Effective status should be enabled when 'environment' is set to 'all' or 'ci'.
        await configureTest('1' /** envCI */, { environment: 'all' });
        await (0, process_1.execAndWaitForOutputToMatch)('ng', ['cache', 'info'], /Effective Status\s*: Enabled/, {
            ...process.env,
            ...ENV_NO_COLOR,
        });
        // Effective status should be enabled when 'environment' is set to 'ci' and run is in ci
        await configureTest('1' /** envCI */, { environment: 'ci' });
        await (0, process_1.execAndWaitForOutputToMatch)('ng', ['cache', 'info'], /Effective Status\s*: Enabled/, {
            ...process.env,
            ...ENV_NO_COLOR,
        });
        // Effective status should be disabled when 'enabled' is set to false
        await configureTest('1' /** envCI */, { environment: 'all', enabled: false });
        await (0, process_1.execAndWaitForOutputToMatch)('ng', ['cache', 'info'], /Effective Status\s*: Disabled/, {
            ...process.env,
            ...ENV_NO_COLOR,
        });
    }
    finally {
        process.env['CI'] = originalCIValue;
    }
}
async function configureTest(envCI, cacheOptions) {
    process.env['CI'] = envCI;
    await (0, project_1.updateJsonFile)('angular.json', (config) => {
        config.cli ?? (config.cli = {});
        config.cli.cache = cacheOptions;
    });
}
