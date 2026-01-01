"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const fs_extra_1 = __importDefault(require("fs-extra"));
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const next_test_utils_1 = require("next-test-utils");
if (!globalThis.isNextStart) {
    it('should skip for non-next start', () => { });
}
else {
    describe('output: standalone with app dir', () => {
        const { next, skipped } = (0, e2e_utils_1.nextTestSetup)({
            files: __dirname,
            skipStart: true,
            dependencies: {
                nanoid: '4.0.1',
            },
        });
        if (skipped) {
            return;
        }
        beforeAll(async () => {
            await next.patchFile('next.config.js', (await next.readFile('next.config.js')).replace('// output', 'output'));
            await next.start();
        });
        it('should handle trace files correctly for route groups (nodejs only)', async () => {
            expect(next.cliOutput).not.toContain('Failed to copy traced files');
            const serverDirPath = path_1.default.join(next.testDir, '.next/standalone/.next/server');
            for (const page of [
                '(newroot)/dashboard/another',
                '(newroot)/dashboard/project/[projectId]',
                '(rootonly)/dashboard/changelog',
            ]) {
                const pagePath = path_1.default.join(serverDirPath, 'app', page);
                expect(await fs_extra_1.default.pathExists(path_1.default.join(pagePath, 'page.js.nft.json'))).toBe(true);
                const files = (await fs_extra_1.default.readJSON(path_1.default.join(pagePath, 'page.js.nft.json'))).files;
                for (const file of files) {
                    expect(await fs_extra_1.default.pathExists(path_1.default.join(pagePath, file))).toBe(true);
                }
            }
        });
        it('should work correctly with output standalone', async () => {
            const tmpFolder = path_1.default.join(os_1.default.tmpdir(), 'next-standalone-' + Date.now());
            await fs_extra_1.default.move(path_1.default.join(next.testDir, '.next/standalone'), tmpFolder);
            let server;
            try {
                const testServer = path_1.default.join(tmpFolder, 'server.js');
                const appPort = await (0, next_test_utils_1.findPort)();
                server = await (0, next_test_utils_1.initNextServerScript)(testServer, /- Local:/, {
                    ...process.env,
                    PORT: appPort.toString(),
                }, undefined, {
                    cwd: tmpFolder,
                });
                for (const testPath of [
                    '/',
                    '/api/hello',
                    '/blog/first',
                    '/dashboard',
                    '/dashboard/another',
                    '/dashboard/changelog',
                    '/dashboard/deployments/breakdown',
                    '/dashboard/deployments/123',
                    '/dashboard/hello',
                    '/dashboard/project/123',
                    '/catch-all/first',
                ]) {
                    const res = await (0, next_test_utils_1.fetchViaHTTP)(appPort, testPath);
                    expect(res.status).toBe(200);
                }
            }
            finally {
                if (server)
                    await (0, next_test_utils_1.killApp)(server);
                await fs_extra_1.default.remove(tmpFolder);
            }
        });
    });
}
