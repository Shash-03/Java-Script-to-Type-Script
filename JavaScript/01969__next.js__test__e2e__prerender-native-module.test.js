"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const e2e_utils_1 = require("e2e-utils");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const isReact18 = parseInt(process.env.NEXT_TEST_REACT_VERSION) === 18;
describe('prerender native module', () => {
    let next;
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                pages: new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'prerender-native-module/pages')),
                'data.sqlite': new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'prerender-native-module/data.sqlite')),
            },
            dependencies: {
                sqlite: '4.0.22',
                sqlite3: '5.0.2',
            },
            packageJson: {
                pnpm: {
                    onlyBuiltDependencies: ['sqlite3'],
                },
            },
        });
    });
    afterAll(() => next.destroy());
    it('should render index correctly', async () => {
        const browser = await (0, next_webdriver_1.default)(next.url, '/');
        expect(await browser.elementByCss('#index').text()).toBe('index page');
        expect(JSON.parse(await browser.elementByCss('#props').text())).toEqual({
            index: true,
        });
    });
    it('should render /blog/first correctly', async () => {
        const browser = await (0, next_webdriver_1.default)(next.url, '/blog/first');
        expect(await browser.elementByCss('#blog').text()).toBe('blog page');
        expect(JSON.parse(await browser.elementByCss('#props').text())).toEqual({
            params: { slug: 'first' },
            blog: true,
            users: [
                { id: 1, first_name: 'john', last_name: 'deux' },
                { id: 2, first_name: 'zeit', last_name: 'geist' },
            ],
        });
    });
    it('should render /blog/second correctly', async () => {
        const browser = await (0, next_webdriver_1.default)(next.url, '/blog/second');
        await browser.waitForElementByCss('#blog');
        expect(await browser.elementByCss('#blog').text()).toBe('blog page');
        expect(JSON.parse(await browser.elementByCss('#props').text())).toEqual({
            params: { slug: 'second' },
            blog: true,
            users: [
                { id: 1, first_name: 'john', last_name: 'deux' },
                { id: 2, first_name: 'zeit', last_name: 'geist' },
            ],
        });
    });
    if (global.isNextStart) {
        it('should output traces', async () => {
            const checks = [
                {
                    page: '/_app',
                    tests: [
                        /(webpack-runtime\.js|\[turbopack\]_runtime\.js)/,
                        /node_modules\/react\/index\.js/,
                        /node_modules\/react\/package\.json/,
                        isReact18
                            ? /node_modules\/react\/cjs\/react\.production\.min\.js/
                            : /node_modules\/react\/cjs\/react\.production\.js/,
                    ],
                    notTests: [],
                },
                {
                    page: '/blog/[slug]',
                    tests: [
                        /(webpack-runtime\.js|\[turbopack\]_runtime\.js)/,
                        /node_modules\/react\/index\.js/,
                        /node_modules\/react\/package\.json/,
                        isReact18
                            ? /node_modules\/react\/cjs\/react\.production\.min\.js/
                            : /node_modules\/react\/cjs\/react\.production\.js/,
                        /node_modules\/sqlite3\/.*?\.js/,
                        /node_modules\/sqlite3\/.*?\.node/,
                        /node_modules\/sqlite\/.*?\.js/,
                        /node_modules\/next/,
                        /\/data\.sqlite/,
                    ],
                    notTests: [],
                },
            ];
            for (const check of checks) {
                const contents = await next.readFile(path_1.default.join('.next/server/pages/', check.page + '.js.nft.json'));
                const { version, files } = JSON.parse(contents);
                expect(version).toBe(1);
                expect(check.tests.every((item) => files.some((file) => item.test(file)))).toBe(true);
                if (path_1.default.sep === '/') {
                    expect(check.notTests.some((item) => files.some((file) => item.test(file)))).toBe(false);
                }
            }
        });
    }
});
