"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const fs_extra_1 = __importDefault(require("fs-extra"));
const next_test_utils_1 = require("next-test-utils");
const path_1 = require("path");
let MY_DEPLOYMENT_ID = 'test-deployment-id';
describe('standalone mode: runtimeServerDeploymentId', () => {
    let next;
    let server;
    let appPort;
    let output = '';
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: __dirname,
            env: {
                NEXT_DEPLOYMENT_ID: MY_DEPLOYMENT_ID,
            },
            skipStart: true,
        });
        let { exitCode } = await next.build();
        // eslint-disable-next-line jest/no-standalone-expect
        expect(exitCode).toBe(0);
        await fs_extra_1.default.move((0, path_1.join)(next.testDir, '.next/standalone'), (0, path_1.join)(next.testDir, 'standalone'));
        for (const file of await fs_extra_1.default.readdir(next.testDir)) {
            if (file !== 'standalone') {
                await fs_extra_1.default.remove((0, path_1.join)(next.testDir, file));
                console.log('removed', file);
            }
        }
        const testServer = (0, path_1.join)(next.testDir, 'standalone/server.js');
        appPort = await (0, next_test_utils_1.findPort)();
        server = await (0, next_test_utils_1.initNextServerScript)(testServer, /- Local:/, {
            ...process.env,
            HOSTNAME: '::',
            PORT: appPort,
            NEXT_DEPLOYMENT_ID: MY_DEPLOYMENT_ID,
        }, undefined, {
            cwd: next.testDir,
            onStdout(msg) {
                output += msg;
            },
            onStderr(msg) {
                output += msg;
            },
        });
    });
    afterAll(async () => {
        await next.destroy();
        if (server)
            await (0, next_test_utils_1.killApp)(server);
    });
    it.each([
        'app-page',
        'app-page-edge',
        'app-route',
        'app-route-edge',
        'pages-page',
        'pages-page-edge',
        'api/pages-route',
        'api/pages-route-edge',
    ])('it should load %s', async (name) => {
        expect(output).toContain(`- Local:`);
        let html = await (0, next_test_utils_1.renderViaHTTP)(appPort, `/${name}`);
        expect(html).toContain(`Hello from ${name}`);
    });
});
