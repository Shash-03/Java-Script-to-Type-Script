"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const path_1 = require("path");
const cross_spawn_1 = __importDefault(require("cross-spawn"));
describe('next/font/google with proxy', () => {
    let next;
    let proxy;
    let PROXY_PORT;
    let SERVER_PORT;
    if (global.isNextDeploy) {
        it('should skip next deploy', () => { });
        return;
    }
    beforeAll(async () => {
        PROXY_PORT = await (0, next_test_utils_1.findPort)();
        SERVER_PORT = await (0, next_test_utils_1.findPort)();
        proxy = (0, cross_spawn_1.default)('node', [require.resolve('./with-proxy/server.js')], {
            stdio: 'inherit',
            env: {
                ...process.env,
                PROXY_PORT: PROXY_PORT.toString(),
                SERVER_PORT: SERVER_PORT.toString(),
            },
        });
        next = await (0, e2e_utils_1.createNext)({
            files: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'with-proxy')),
            env: {
                http_proxy: 'http://localhost:' + PROXY_PORT,
            },
        });
    });
    afterAll(async () => {
        await next.destroy();
        proxy.kill('SIGKILL');
    });
    (process.env.IS_TURBOPACK_TEST ? it.skip : it)('should use a proxy agent when proxy environment variable is set', async () => {
        await (0, next_test_utils_1.renderViaHTTP)(next.url, '/');
        const proxiedRequests = await (0, next_test_utils_1.fetchViaHTTP)(SERVER_PORT, '/requests').then((r) => r.json());
        // eslint-disable-next-line jest/no-standalone-expect
        expect(proxiedRequests).toContain('/css2?family=Oswald:wght@200..700&display=swap');
        // eslint-disable-next-line jest/no-standalone-expect
        expect(proxiedRequests).toContain('/s/oswald/v49/TK3iWkUHHAIjg752FD8Gl-1PK62t.woff2');
        // eslint-disable-next-line jest/no-standalone-expect
        expect(proxiedRequests).toContain('/s/oswald/v49/TK3iWkUHHAIjg752HT8Gl-1PK62t.woff2');
        // eslint-disable-next-line jest/no-standalone-expect
        expect(proxiedRequests).toContain('/s/oswald/v49/TK3iWkUHHAIjg752Fj8Gl-1PK62t.woff2');
        // eslint-disable-next-line jest/no-standalone-expect
        expect(proxiedRequests).toContain('/s/oswald/v49/TK3iWkUHHAIjg752GT8Gl-1PKw.woff2');
        // eslint-disable-next-line jest/no-standalone-expect
        expect(proxiedRequests).toContain('/s/oswald/v49/TK3iWkUHHAIjg752Fz8Gl-1PK62t.woff2');
    });
});
