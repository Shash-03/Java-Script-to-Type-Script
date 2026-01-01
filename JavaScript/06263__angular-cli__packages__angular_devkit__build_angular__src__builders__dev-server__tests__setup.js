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
exports.BASE_OPTIONS = exports.DEV_SERVER_BUILDER_INFO = exports.APPLICATION_BASE_OPTIONS = exports.APPLICATION_BUILDER_INFO = exports.describeBuilder = void 0;
exports.setupBrowserTarget = setupBrowserTarget;
exports.setupApplicationTarget = setupApplicationTarget;
const node_fs_1 = require("node:fs");
const node_path_1 = __importDefault(require("node:path"));
const build_1 = require("@angular/build");
const browser_1 = require("../../browser");
const setup_1 = require("../../browser/tests/setup");
var testing_1 = require("../../../testing");
Object.defineProperty(exports, "describeBuilder", { enumerable: true, get: function () { return testing_1.describeBuilder; } });
// TODO: Remove and use import after Vite-based dev server is moved to new package
exports.APPLICATION_BUILDER_INFO = Object.freeze({
    name: '@angular-devkit/build-angular:application',
    schemaPath: node_path_1.default.join(node_path_1.default.dirname(require.resolve('@angular/build/package.json')), 'src/builders/application/schema.json'),
});
/**
 * Contains all required application builder fields.
 * Also disables progress reporting to minimize logging output.
 */
exports.APPLICATION_BASE_OPTIONS = Object.freeze({
    index: 'src/index.html',
    browser: 'src/main.ts',
    outputPath: 'dist',
    tsConfig: 'src/tsconfig.app.json',
    progress: false,
    // Disable optimizations
    optimization: false,
    // Enable polling (if a test enables watch mode).
    // This is a workaround for bazel isolation file watch not triggering in tests.
    poll: 100,
});
exports.DEV_SERVER_BUILDER_INFO = Object.freeze({
    name: '@angular-devkit/build-angular:dev-server',
    schemaPath: __dirname + '/../schema.json',
});
/**
 * Contains all required dev-server builder fields.
 * The port is also set to zero to ensure a free port is used for each test which
 * supports parallel test execution.
 */
exports.BASE_OPTIONS = Object.freeze({
    buildTarget: 'test:build',
    port: 0,
    // Watch is not supported for testing in vite as currently there is no teardown logic to stop the watchers.
    watch: false,
});
/**
 * Cached browser builder option schema
 */
let browserSchema;
/**
 * Adds a `build` target to a builder test harness for the browser builder with the base options
 * used by the browser builder tests.
 *
 * @param harness The builder harness to use when setting up the browser builder target
 * @param extraOptions The additional options that should be used when executing the target.
 */
function setupBrowserTarget(harness, extraOptions) {
    browserSchema ?? (browserSchema = JSON.parse((0, node_fs_1.readFileSync)(setup_1.BROWSER_BUILDER_INFO.schemaPath, 'utf8')));
    harness.withBuilderTarget('build', browser_1.buildWebpackBrowser, {
        ...setup_1.BASE_OPTIONS,
        ...extraOptions,
    }, {
        builderName: setup_1.BROWSER_BUILDER_INFO.name,
        optionSchema: browserSchema,
    });
}
/**
 * Cached application builder option schema
 */
let applicationSchema;
/**
 * Adds a `build` target to a builder test harness for the application builder with the base options
 * used by the application builder tests.
 *
 * @param harness The builder harness to use when setting up the application builder target
 * @param extraOptions The additional options that should be used when executing the target.
 */
function setupApplicationTarget(harness, extraOptions) {
    applicationSchema ?? (applicationSchema = JSON.parse((0, node_fs_1.readFileSync)(exports.APPLICATION_BUILDER_INFO.schemaPath, 'utf8')));
    harness.withBuilderTarget('build', build_1.buildApplication, {
        ...exports.APPLICATION_BASE_OPTIONS,
        ...extraOptions,
    }, {
        builderName: exports.APPLICATION_BUILDER_INFO.name,
        optionSchema: applicationSchema,
    });
}
