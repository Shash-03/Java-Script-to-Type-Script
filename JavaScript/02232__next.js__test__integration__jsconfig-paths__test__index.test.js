"use strict";
/* eslint-env jest */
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = require("path");
const cheerio_1 = __importDefault(require("cheerio"));
const strip_ansi_1 = __importDefault(require("next/dist/compiled/strip-ansi"));
const path = __importStar(require("path"));
const next_test_utils_1 = require("next-test-utils");
const JSON5 = __importStar(require("json5"));
const appDir = (0, path_1.join)(__dirname, '..');
let appPort;
let app;
async function get$(path, query) {
    const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, path, query);
    return cheerio_1.default.load(html);
}
function runTests() {
    describe('default behavior', () => {
        let output = '';
        beforeAll(async () => {
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort, {
                onStderr(msg) {
                    output += msg || '';
                },
                onStdout(msg) {
                    output += msg || '';
                },
            });
        });
        afterAll(() => (0, next_test_utils_1.killApp)(app));
        it('should alias components', async () => {
            const $ = await get$('/basic-alias');
            expect($('body').text()).toMatch(/World/);
        });
        it('should resolve the first item in the array first', async () => {
            const $ = await get$('/resolve-order');
            expect($('body').text()).toMatch(/Hello from a/);
        });
        it('should resolve the second item as fallback', async () => {
            const $ = await get$('/resolve-fallback');
            expect($('body').text()).toMatch(/Hello from only b/);
        });
        it('should resolve a single matching alias', async () => {
            const $ = await get$('/single-alias');
            expect($('body').text()).toMatch(/Hello/);
        });
        it('should have correct module not found error', async () => {
            const basicPage = (0, path_1.join)(appDir, 'pages/basic-alias.js');
            const contents = await fs_extra_1.default.readFile(basicPage, 'utf8');
            try {
                await fs_extra_1.default.writeFile(basicPage, contents.replace('@c/world', '@c/worldd'));
                await (0, next_test_utils_1.retry)(async () => {
                    await (0, next_test_utils_1.renderViaHTTP)(appPort, '/basic-alias');
                    expect((0, strip_ansi_1.default)(output)).toMatch(/Module not found: Can't resolve '@c\/worldd'/);
                });
            }
            finally {
                await fs_extra_1.default.writeFile(basicPage, contents);
            }
        });
    });
    describe('should build', () => {
        ;
        (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
            beforeAll(async () => {
                await (0, next_test_utils_1.nextBuild)(appDir);
            });
            it('should trace correctly', async () => {
                const singleAliasTrace = await fs_extra_1.default.readJSON((0, path_1.join)(appDir, '.next/server/pages/single-alias.js.nft.json'));
                const resolveOrderTrace = await fs_extra_1.default.readJSON((0, path_1.join)(appDir, '.next/server/pages/resolve-order.js.nft.json'));
                const resolveFallbackTrace = await fs_extra_1.default.readJSON((0, path_1.join)(appDir, '.next/server/pages/resolve-fallback.js.nft.json'));
                const basicAliasTrace = await fs_extra_1.default.readJSON((0, path_1.join)(appDir, '.next/server/pages/basic-alias.js.nft.json'));
                expect(singleAliasTrace.files.some((file) => file.includes('components/hello.js'))).toBe(false);
                expect(resolveOrderTrace.files.some((file) => file.includes('lib/a/api.js'))).toBe(false);
                expect(resolveOrderTrace.files.some((file) => file.includes('mypackage/data.js'))).toBe(true);
                expect(resolveFallbackTrace.files.some((file) => file.includes('lib/b/b-only.js'))).toBe(false);
                expect(basicAliasTrace.files.some((file) => file.includes('components/world.js'))).toBe(false);
            });
        });
    });
}
describe('jsconfig paths', () => {
    runTests();
});
const jsconfig = new next_test_utils_1.File(path.resolve(__dirname, '../jsconfig.json'));
describe('jsconfig paths without baseurl', () => {
    beforeAll(() => {
        const jsconfigContent = JSON5.parse(jsconfig.originalContent);
        delete jsconfigContent.compilerOptions.baseUrl;
        jsconfigContent.compilerOptions.paths = {
            '@c/*': ['./components/*'],
            '@lib/*': ['./lib/a/*', './lib/b/*'],
            '@mycomponent': ['./components/hello.js'],
        };
        jsconfig.write(JSON.stringify(jsconfigContent, null, 2));
    });
    afterAll(() => {
        jsconfig.restore();
    });
    runTests();
});
