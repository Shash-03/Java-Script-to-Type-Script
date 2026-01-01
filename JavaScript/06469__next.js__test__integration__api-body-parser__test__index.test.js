"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const get_port_1 = __importDefault(require("get-port"));
const appDir = (0, path_1.join)(__dirname, '../');
let appPort;
let app;
let server;
const context = {};
function runTests() {
    it('should parse JSON body', async () => {
        appPort = await (0, next_test_utils_1.findPort)();
        app = await (0, next_test_utils_1.launchApp)(appDir, appPort, {});
        const data = await makeRequest();
        expect(data).toEqual([{ title: 'Nextjs' }]);
        await (0, next_test_utils_1.killApp)(app);
    });
    it('should not throw if request body is already parsed in custom middleware', async () => {
        await startServer();
        const data = await makeRequest();
        expect(data).toEqual([{ title: 'Nextjs' }]);
        await (0, next_test_utils_1.killApp)(server);
    });
    it("should not throw if request's content-type is invalid", async () => {
        await startServer();
        const status = await makeRequestWithInvalidContentType();
        expect(status).toBe(200);
        await (0, next_test_utils_1.killApp)(server);
    });
}
async function makeRequest() {
    const data = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/api', null, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify([{ title: 'Nextjs' }]),
    }).then((res) => res.ok && res.json());
    return data;
}
async function makeRequestWithInvalidContentType() {
    const status = await (0, next_test_utils_1.fetchViaHTTP)(appPort, '/api', null, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json;',
        },
        body: JSON.stringify([{ title: 'Nextjs' }]),
    }).then((res) => res.status);
    return status;
}
const startServer = async (optEnv = {}, opts) => {
    const scriptPath = (0, path_1.join)(appDir, 'server.js');
    context.appPort = appPort = await (0, get_port_1.default)();
    const env = Object.assign({ ...process.env }, { PORT: `${appPort}`, CUSTOM_SERVER: 'true' }, optEnv);
    server = await (0, next_test_utils_1.initNextServerScript)(scriptPath, /ready on/i, env, /ReferenceError: options is not defined/, opts);
};
runTests();
