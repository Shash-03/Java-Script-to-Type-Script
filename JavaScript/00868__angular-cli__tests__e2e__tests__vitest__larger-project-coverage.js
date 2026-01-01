"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const process_1 = require("../../utils/process");
const vitest_1 = require("../../utils/vitest");
const node_assert_1 = __importDefault(require("node:assert"));
const packages_1 = require("../../utils/packages");
const project_1 = require("../../utils/project");
const fs_1 = require("../../utils/fs");
async function default_1() {
    await (0, vitest_1.applyVitestBuilder)();
    await (0, packages_1.installPackage)('@vitest/coverage-v8@4');
    // Add coverage and threshold configuration to ensure coverage is calculated.
    // Use the 'json' reporter to get a machine-readable output for assertions.
    await (0, project_1.updateJsonFile)('angular.json', (json) => {
        const project = Object.values(json['projects'])[0];
        const test = project['architect']['test'];
        test.options = {
            coverageReporters: ['json', 'text'],
            coverageThresholds: {
                // The generated component/service/pipe files are basic
                // A threshold of 75 should be safe.
                statements: 75,
            },
        };
    });
    const artifactCount = 100;
    const initialTestCount = 1;
    const generatedFiles = await generateArtifactsInBatches(artifactCount);
    const totalTests = initialTestCount + artifactCount;
    const expectedMessage = new RegExp(`${totalTests} passed`);
    const coverageJsonPath = 'coverage/test-project/coverage-final.json';
    // Run tests in default (JSDOM) mode with coverage
    const { stdout: jsdomStdout } = await (0, process_1.ng)('test', '--no-watch', '--coverage');
    node_assert_1.default.match(jsdomStdout, expectedMessage, `Expected ${totalTests} tests to pass in JSDOM mode.`);
    // Assert that every generated file is in the coverage report by reading the JSON output.
    const jsdomSummary = JSON.parse(await (0, fs_1.readFile)(coverageJsonPath));
    const jsdomSummaryKeys = Object.keys(jsdomSummary);
    for (const file of generatedFiles) {
        const found = jsdomSummaryKeys.some((key) => key.endsWith(file));
        node_assert_1.default.ok(found, `Expected ${file} to be in the JSDOM coverage report.`);
    }
    // Setup for browser mode
    await (0, packages_1.installPackage)('playwright@1');
    await (0, packages_1.installPackage)('@vitest/browser-playwright@4');
    // Run tests in browser mode with coverage
    const { stdout: browserStdout } = await (0, process_1.ng)('test', '--no-watch', '--coverage', '--browsers', 'ChromiumHeadless');
    node_assert_1.default.match(browserStdout, expectedMessage, `Expected ${totalTests} tests to pass in browser mode.`);
    // Assert that every generated file is in the coverage report for browser mode.
    const browserSummary = JSON.parse(await (0, fs_1.readFile)(coverageJsonPath));
    const browserSummaryKeys = Object.keys(browserSummary);
    for (const file of generatedFiles) {
        const found = browserSummaryKeys.some((key) => key.endsWith(file));
        node_assert_1.default.ok(found, `Expected ${file} to be in the browser coverage report.`);
    }
}
async function generateArtifactsInBatches(artifactCount) {
    const BATCH_SIZE = 5;
    const generatedFiles = [];
    let commands = [];
    for (let i = 0; i < artifactCount; i++) {
        const type = i % 3;
        const name = `test-artifact-${i}`;
        let generateType;
        let fileSuffix;
        switch (type) {
            case 0:
                generateType = 'component';
                fileSuffix = '.ts';
                break;
            case 1:
                generateType = 'service';
                fileSuffix = '.ts';
                break;
            default:
                generateType = 'pipe';
                fileSuffix = '-pipe.ts';
                break;
        }
        commands.push((0, process_1.ng)('generate', generateType, name, '--skip-tests=false'));
        generatedFiles.push(`${name}${fileSuffix}`);
        if (commands.length === BATCH_SIZE || i === artifactCount - 1) {
            await Promise.all(commands);
            commands = [];
        }
    }
    return generatedFiles;
}
