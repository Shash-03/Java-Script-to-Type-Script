"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-env jest */
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
describe('pnpm support', () => {
    let next;
    afterEach(async () => {
        try {
            await next?.destroy();
        }
        catch (_) { }
    });
    it('should build with dependencies installed via pnpm', async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                pages: new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'app/pages')),
                'next.config.js': new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'app/next.config.js')),
            },
            packageJson: {
                scripts: {
                    build: 'next build',
                    start: 'next start',
                },
            },
            buildCommand: 'pnpm run build',
        });
        expect(await next.readFile('pnpm-lock.yaml')).toBeTruthy();
        expect(next.cliOutput).toMatch(/Compiled successfully/);
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/');
        expect(html).toContain('Hello World');
        const manifest = JSON.parse(await next.readFile('.next/next-server.js.nft.json'));
        for (const ignore of ['next/dist/pages', '.wasm', 'compiled/@ampproject']) {
            let matchingFile;
            try {
                matchingFile = manifest.files.some((file) => file.includes(ignore));
                expect(!!matchingFile).toBe(false);
            }
            catch (err) {
                require('console').error(`Found unexpected file in manifest ${matchingFile} matched ${ignore}`);
                throw err;
            }
        }
    });
    it('should execute client-side JS on each page in output: "standalone"', async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                pages: new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'app-multi-page/pages')),
                '.npmrc': new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'app-multi-page/.npmrc')),
                'next.config.js': new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'app-multi-page/next.config.js')),
            },
            packageJson: {
                scripts: {
                    dev: 'next dev',
                    build: 'next build',
                    start: 'next start',
                },
            },
            buildCommand: 'pnpm run build',
        });
        await next.stop();
        expect(next.cliOutput).toMatch(/Compiled successfully/);
        let appPort;
        let server;
        let browser;
        try {
            appPort = await (0, next_test_utils_1.findPort)();
            const standaloneDir = path_1.default.join(next.testDir, '.next/standalone/', path_1.default.basename(next.testDir));
            // simulate what happens in a Dockerfile
            await fs_extra_1.default.remove(path_1.default.join(next.testDir, 'node_modules'));
            await fs_extra_1.default.copy(path_1.default.join(next.testDir, './.next/static'), path_1.default.join(standaloneDir, './.next/static'), { overwrite: true });
            server = await (0, next_test_utils_1.initNextServerScript)(path_1.default.join(standaloneDir, 'server.js'), /- Local:/, {
                ...process.env,
                PORT: appPort,
            }, undefined, {
                cwd: standaloneDir,
            });
            await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            browser = await (0, next_webdriver_1.default)(appPort, '/', {
                waitHydration: false,
            });
            expect(await browser.waitForElementByCss('#world').text()).toBe('World');
            await browser.close();
            browser = await (0, next_webdriver_1.default)(appPort, '/about', {
                waitHydration: false,
            });
            expect(await browser.waitForElementByCss('#world').text()).toBe('World');
            await browser.close();
        }
        finally {
            if (server) {
                await (0, next_test_utils_1.killApp)(server);
            }
        }
    });
});
