"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = require("path");
const cheerio_1 = __importDefault(require("cheerio"));
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '../');
const outdir = (0, path_1.join)(appDir, 'out');
const nextConfig = new next_test_utils_1.File((0, path_1.join)(appDir, 'next.config.js'));
const pagesIndexJs = new next_test_utils_1.File((0, path_1.join)(appDir, 'pages', 'index.js'));
describe('Export with cloudinary loader next/legacy/image component', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await nextConfig.replace('{ /* replaceme */ }', JSON.stringify({
                output: 'export',
                images: {
                    loader: 'cloudinary',
                    path: 'https://example.com/',
                },
            }));
        });
        it('should build successfully', async () => {
            await fs_extra_1.default.remove((0, path_1.join)(appDir, '.next'));
            await fs_extra_1.default.remove(outdir);
            const { code } = await (0, next_test_utils_1.nextBuild)(appDir);
            expect(code).toBe(0);
        });
        it('should contain img element in html output', async () => {
            const html = await fs_extra_1.default.readFile((0, path_1.join)(outdir, 'index.html'));
            const $ = cheerio_1.default.load(html);
            expect($('img[alt="icon"]').attr('alt')).toBe('icon');
        });
        afterAll(async () => {
            await nextConfig.restore();
        });
    });
});
describe('Export with custom loader next/legacy/image component', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await nextConfig.replace('{ /* replaceme */ }', JSON.stringify({
                output: 'export',
                images: {
                    loader: 'custom',
                },
            }));
            await pagesIndexJs.replace('loader = undefined', 'loader = ({src}) => "/custom" + src');
        });
        it('should build successfully', async () => {
            await fs_extra_1.default.remove((0, path_1.join)(appDir, '.next'));
            await fs_extra_1.default.remove(outdir);
            const { code } = await (0, next_test_utils_1.nextBuild)(appDir);
            expect(code).toBe(0);
        });
        it('should contain img element with same src in html output', async () => {
            const html = await fs_extra_1.default.readFile((0, path_1.join)(outdir, 'index.html'));
            const $ = cheerio_1.default.load(html);
            expect($('img[src="/custom/o.png"]')).toBeDefined();
        });
        afterAll(async () => {
            await nextConfig.restore();
            await pagesIndexJs.restore();
        });
    });
});
describe('Export with custom loader config but no loader prop on next/legacy/image', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await nextConfig.replace('{ /* replaceme */ }', JSON.stringify({
                output: 'export',
                images: {
                    loader: 'custom',
                },
            }));
        });
        it('should fail build', async () => {
            await fs_extra_1.default.remove((0, path_1.join)(appDir, '.next'));
            await fs_extra_1.default.remove(outdir);
            const { code, stderr } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            expect(code).toBe(1);
            expect(stderr).toContain('Error: Image with src "/i.png" is missing "loader" prop');
        });
        afterAll(async () => {
            await nextConfig.restore();
            await pagesIndexJs.restore();
        });
    });
});
describe('Export with unoptimized next/legacy/image component', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        beforeAll(async () => {
            await nextConfig.replace('{ /* replaceme */ }', JSON.stringify({
                output: 'export',
                images: {
                    unoptimized: true,
                },
            }));
        });
        it('should build successfully', async () => {
            await fs_extra_1.default.remove((0, path_1.join)(appDir, '.next'));
            await fs_extra_1.default.remove(outdir);
            const { code } = await (0, next_test_utils_1.nextBuild)(appDir);
            expect(code).toBe(0);
        });
        it('should contain img element with same src in html output', async () => {
            const html = await fs_extra_1.default.readFile((0, path_1.join)(outdir, 'index.html'));
            const $ = cheerio_1.default.load(html);
            expect($('img[src="/o.png"]')).toBeDefined();
        });
        afterAll(async () => {
            await nextConfig.restore();
        });
    });
});
