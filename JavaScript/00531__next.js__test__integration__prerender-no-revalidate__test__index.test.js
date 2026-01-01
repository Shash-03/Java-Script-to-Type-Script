"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const next_test_utils_1 = require("next-test-utils");
const path_1 = require("path");
const appDir = (0, path_1.join)(__dirname, '..');
let app;
let appPort;
let buildId;
let stderr;
function runTests(route, routePath) {
    it(`[${route}] should not revalidate when set to false`, async () => {
        const fileName = (0, path_1.join)(appDir, '.next', 'server', (0, next_test_utils_1.getPageFileFromPagesManifest)(appDir, routePath));
        const initialHtml = await (0, next_test_utils_1.renderViaHTTP)(appPort, route);
        const initialFileHtml = await fs_extra_1.default.readFile(fileName, 'utf8');
        let newHtml = await (0, next_test_utils_1.renderViaHTTP)(appPort, route);
        expect(initialHtml).toBe(newHtml);
        expect(await fs_extra_1.default.readFile(fileName, 'utf8')).toBe(initialFileHtml);
        await (0, next_test_utils_1.waitFor)(500);
        newHtml = await (0, next_test_utils_1.renderViaHTTP)(appPort, route);
        expect(initialHtml).toBe(newHtml);
        expect(await fs_extra_1.default.readFile(fileName, 'utf8')).toBe(initialFileHtml);
        await (0, next_test_utils_1.waitFor)(500);
        newHtml = await (0, next_test_utils_1.renderViaHTTP)(appPort, route);
        expect(initialHtml).toBe(newHtml);
        expect(await fs_extra_1.default.readFile(fileName, 'utf8')).toBe(initialFileHtml);
        expect(stderr).not.toContain('GSP was re-run');
    });
    it(`[${route}] should not revalidate /_next/data when set to false`, async () => {
        const fileName = (0, path_1.join)(appDir, '.next', 'server', (0, next_test_utils_1.getPageFileFromPagesManifest)(appDir, routePath));
        const route = (0, path_1.join)(`/_next/data/${buildId}`, `${routePath}.json`);
        const initialData = JSON.parse(await (0, next_test_utils_1.renderViaHTTP)(appPort, route));
        const initialFileJson = await fs_extra_1.default.readFile(fileName, 'utf8');
        expect(JSON.parse(await (0, next_test_utils_1.renderViaHTTP)(appPort, route))).toEqual(initialData);
        expect(await fs_extra_1.default.readFile(fileName, 'utf8')).toBe(initialFileJson);
        await (0, next_test_utils_1.waitFor)(500);
        expect(JSON.parse(await (0, next_test_utils_1.renderViaHTTP)(appPort, route))).toEqual(initialData);
        expect(await fs_extra_1.default.readFile(fileName, 'utf8')).toBe(initialFileJson);
        await (0, next_test_utils_1.waitFor)(500);
        expect(JSON.parse(await (0, next_test_utils_1.renderViaHTTP)(appPort, route))).toEqual(initialData);
        expect(await fs_extra_1.default.readFile(fileName, 'utf8')).toBe(initialFileJson);
        expect(stderr).not.toContain('GSP was re-run');
    });
}
describe('SSG Prerender No Revalidate', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await fs_extra_1.default.remove((0, path_1.join)(appDir, '.next'));
            await (0, next_test_utils_1.nextBuild)(appDir, []);
            appPort = await (0, next_test_utils_1.findPort)();
            stderr = '';
            app = await (0, next_test_utils_1.nextStart)(appDir, appPort, {
                onStderr: (msg) => {
                    stderr += msg;
                },
            });
            buildId = await fs_extra_1.default.readFile((0, path_1.join)(appDir, '.next/BUILD_ID'), 'utf8');
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        runTests('/', '/');
        runTests('/named', '/named');
        runTests('/nested', '/nested');
        runTests('/nested/named', '/nested/named');
    });
});
