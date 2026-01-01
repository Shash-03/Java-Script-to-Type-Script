"use strict";
/* eslint-env jest */
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '../');
let appPort;
let app;
let apiServerPort;
let apiServer;
const startApiServer = async (optEnv = {}, opts) => {
    const scriptPath = (0, path_1.join)(appDir, 'api-server.js');
    apiServerPort = await (0, next_test_utils_1.findPort)();
    const env = Object.assign({ ...process.env }, { PORT: `${apiServerPort}` }, optEnv);
    apiServer = await (0, next_test_utils_1.initNextServerScript)(scriptPath, /ready on/i, env, /ReferenceError: options is not defined/, opts);
};
function runTests() {
    it('includes polyfilled fetch when using getStaticProps', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/static');
        expect(html).toMatch(/bar/);
    });
    it('includes polyfilled fetch when using getServerSideProps', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/ssr');
        expect(html).toMatch(/bar/);
    });
    it('includes polyfilled fetch when using getInitialProps', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/getinitialprops');
        expect(html).toMatch(/bar/);
    });
}
describe('Fetch polyfill with ky-universal', () => {
    ;
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            await startApiServer();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort, {
                env: {
                    NEXT_PUBLIC_API_PORT: apiServerPort,
                },
            });
        });
        afterAll(async () => {
            await (0, next_test_utils_1.killApp)(app);
            await (0, next_test_utils_1.killApp)(apiServer);
        });
        runTests();
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await startApiServer();
            await (0, next_test_utils_1.nextBuild)(appDir, [], {
                env: {
                    NEXT_PUBLIC_API_PORT: apiServerPort,
                },
            });
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort);
        });
        afterAll(async () => {
            await (0, next_test_utils_1.killApp)(app);
            await (0, next_test_utils_1.killApp)(apiServer);
        });
        runTests();
    });
});
