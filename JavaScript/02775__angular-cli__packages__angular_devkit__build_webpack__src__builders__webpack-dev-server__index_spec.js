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
const architect_1 = require("@angular-devkit/architect");
const node_1 = require("@angular-devkit/architect/node");
const testing_1 = require("@angular-devkit/architect/testing");
const core_1 = require("@angular-devkit/core");
const node_2 = require("@angular-devkit/core/node");
const path = __importStar(require("node:path"));
describe('Dev Server Builder', () => {
    let testArchitectHost;
    let architect;
    let vfHost;
    const webpackTargetSpec = { project: 'app', target: 'serve' };
    async function createArchitect(workspaceRoot) {
        vfHost = new node_2.NodeJsSyncHost();
        const registry = new core_1.schema.CoreSchemaRegistry();
        registry.addPostTransform(core_1.schema.transforms.addUndefinedDefaults);
        const { workspace } = await core_1.workspaces.readWorkspace(workspaceRoot, core_1.workspaces.createWorkspaceHost(vfHost));
        testArchitectHost = new testing_1.TestingArchitectHost(workspaceRoot, workspaceRoot, new node_1.WorkspaceNodeModulesArchitectHost(workspace, workspaceRoot));
        architect = new architect_1.Architect(testArchitectHost, registry);
    }
    beforeEach(async () => {
        const ngJsonPath = path.join(__dirname, '../../../test/basic-app/angular.json');
        const workspaceRoot = path.dirname(require.resolve(ngJsonPath));
        await createArchitect(workspaceRoot);
    });
    it('works with CJS config', async () => {
        const run = await architect.scheduleTarget(webpackTargetSpec, {
            webpackConfig: 'webpack.config.cjs',
        });
        const output = (await run.result);
        expect(output.success).toBe(true);
        const response = await fetch(`http://localhost:${output.port}/bundle.js`);
        expect(await response.text()).toContain(`console.log('hello world')`);
        await run.stop();
    }, 30000);
    it('works with ESM config', async () => {
        const run = await architect.scheduleTarget(webpackTargetSpec, {
            webpackConfig: 'webpack.config.mjs',
        });
        const output = (await run.result);
        expect(output.success).toBe(true);
        const response = await fetch(`http://localhost:${output.port}/bundle.js`);
        expect(await response.text()).toContain(`console.log('hello world')`);
        await run.stop();
    }, 30000);
    it('works and returns emitted files', async () => {
        const run = await architect.scheduleTarget(webpackTargetSpec);
        const output = (await run.result);
        expect(output.success).toBe(true);
        expect(output.emittedFiles).toContain({
            id: 'main',
            name: 'main',
            initial: true,
            file: 'bundle.js',
            extension: '.js',
        });
        await run.stop();
    }, 30000);
});
