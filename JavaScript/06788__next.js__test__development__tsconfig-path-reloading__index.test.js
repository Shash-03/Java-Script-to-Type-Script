"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const cheerio_1 = __importDefault(require("cheerio"));
const path_1 = require("path");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const fs_extra_1 = __importDefault(require("fs-extra"));
describe('tsconfig-path-reloading', () => {
    let next;
    const tsConfigFile = 'tsconfig.json';
    const indexPage = 'pages/index.tsx';
    function runTests({ addAfterStart }) {
        beforeAll(async () => {
            let tsConfigContent = await fs_extra_1.default.readFile((0, path_1.join)(__dirname, 'app/tsconfig.json'), 'utf8');
            next = await (0, e2e_utils_1.createNext)({
                files: {
                    components: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'app/components')),
                    pages: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'app/pages')),
                    lib: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'app/lib')),
                    ...(addAfterStart
                        ? {}
                        : {
                            [tsConfigFile]: tsConfigContent,
                        }),
                },
                dependencies: {
                    typescript: 'latest',
                    '@types/react': 'latest',
                    '@types/node': 'latest',
                },
            });
            if (addAfterStart) {
                await next.patchFile(tsConfigFile, tsConfigContent);
            }
        });
        afterAll(() => next.destroy());
        it('should load with initial paths config correctly', async () => {
            const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/');
            const $ = cheerio_1.default.load(html);
            expect(html).toContain('first button');
            expect(html).toContain('second button');
            expect($('#first-data').text()).toContain(JSON.stringify({
                hello: 'world',
            }));
        });
        it('should recover from module not found when paths is updated', async () => {
            const indexContent = await next.readFile(indexPage);
            const tsconfigContent = await next.readFile(tsConfigFile);
            const parsedTsConfig = JSON.parse(tsconfigContent);
            const browser = await (0, next_webdriver_1.default)(next.url, '/');
            try {
                const html = await browser.eval('document.documentElement.innerHTML');
                expect(html).toContain('first button');
                expect(html).toContain('second button');
                expect(html).toContain('id="first-data"');
                expect(html).not.toContain('id="second-data"');
                await next.patchFile(indexPage, `import {secondData} from "@lib/second-data"\n${indexContent.replace('</p>', `</p><p id="second-data">{JSON.stringify(secondData)}</p>`)}`);
                await (0, next_test_utils_1.waitForRedbox)(browser);
                expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toContain("'@lib/second-data'");
                await next.patchFile(tsConfigFile, JSON.stringify({
                    ...parsedTsConfig,
                    compilerOptions: {
                        ...parsedTsConfig.compilerOptions,
                        paths: {
                            ...parsedTsConfig.compilerOptions.paths,
                            '@lib/*': ['lib/first-lib/*', 'lib/second-lib/*'],
                        },
                    },
                }, null, 2));
                await (0, next_test_utils_1.waitForNoRedbox)(browser);
                const html2 = await browser.eval('document.documentElement.innerHTML');
                expect(html2).toContain('first button');
                expect(html2).toContain('second button');
                expect(html2).toContain('first-data');
                expect(html2).toContain('second-data');
            }
            finally {
                await next.patchFile(indexPage, indexContent);
                await next.patchFile(tsConfigFile, tsconfigContent);
                await (0, next_test_utils_1.check)(async () => {
                    const html3 = await browser.eval('document.documentElement.innerHTML');
                    return html3.includes('id="first-data"') &&
                        !html3.includes('id="second-data"')
                        ? 'success'
                        : html3;
                }, 'success');
            }
        });
        it('should automatically fast refresh content when path is added without error', async () => {
            const indexContent = await next.readFile(indexPage);
            const tsconfigContent = await next.readFile(tsConfigFile);
            const parsedTsConfig = JSON.parse(tsconfigContent);
            const browser = await (0, next_webdriver_1.default)(next.url, '/');
            try {
                const html = await browser.eval('document.documentElement.innerHTML');
                expect(html).toContain('first button');
                expect(html).toContain('second button');
                expect(html).toContain('first-data');
                await next.patchFile(tsConfigFile, JSON.stringify({
                    ...parsedTsConfig,
                    compilerOptions: {
                        ...parsedTsConfig.compilerOptions,
                        paths: {
                            ...parsedTsConfig.compilerOptions.paths,
                            '@myotherbutton': ['components/button-3.tsx'],
                        },
                    },
                }, null, 2));
                await next.patchFile(indexPage, indexContent.replace('@mybutton', '@myotherbutton'));
                await (0, next_test_utils_1.waitForNoRedbox)(browser);
                await (0, next_test_utils_1.check)(async () => {
                    const html2 = await browser.eval('document.documentElement.innerHTML');
                    expect(html2).toContain('first button');
                    expect(html2).not.toContain('second button');
                    expect(html2).toContain('third button');
                    expect(html2).toContain('first-data');
                    return 'success';
                }, 'success');
            }
            finally {
                await next.patchFile(indexPage, indexContent);
                await next.patchFile(tsConfigFile, tsconfigContent);
                await (0, next_test_utils_1.check)(async () => {
                    const html3 = await browser.eval('document.documentElement.innerHTML');
                    return html3.includes('first button') &&
                        !html3.includes('third button')
                        ? 'success'
                        : html3;
                }, 'success');
            }
        });
    }
    describe('tsconfig', () => {
        runTests({});
    });
    describe('tsconfig added after starting dev', () => {
        runTests({ addAfterStart: true });
    });
});
