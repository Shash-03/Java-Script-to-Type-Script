"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const get_page_static_info_1 = require("next/dist/build/analysis/get-page-static-info");
const install_bindings_1 = require("next/dist/build/swc/install-bindings");
const page_types_1 = require("next/dist/lib/page-types");
const path_1 = require("path");
const fixtureDir = (0, path_1.join)(__dirname, 'fixtures');
function createNextConfig() {
    return {};
}
describe('parse page static info', () => {
    beforeAll(async () => {
        await (0, install_bindings_1.installBindings)();
    });
    it('should parse nodejs runtime correctly', async () => {
        const { runtime, getServerSideProps, getStaticProps } = await (0, get_page_static_info_1.getPagesPageStaticInfo)({
            page: 'nodejs-ssr',
            pageFilePath: (0, path_1.join)(fixtureDir, 'page-runtime/nodejs-ssr.js'),
            nextConfig: createNextConfig(),
            pageType: page_types_1.PAGE_TYPES.PAGES,
            isDev: false,
        });
        expect(runtime).toBe('nodejs');
        expect(getServerSideProps).toBe(true);
        expect(getStaticProps).toBe(false);
    });
    it('should parse static runtime correctly', async () => {
        const { runtime, getServerSideProps, getStaticProps } = await (0, get_page_static_info_1.getPagesPageStaticInfo)({
            page: 'nodejs',
            pageFilePath: (0, path_1.join)(fixtureDir, 'page-runtime/nodejs.js'),
            nextConfig: createNextConfig(),
            pageType: page_types_1.PAGE_TYPES.PAGES,
            isDev: false,
        });
        expect(runtime).toBe('nodejs');
        expect(getServerSideProps).toBe(false);
        expect(getStaticProps).toBe(false);
    });
    it('should parse edge runtime correctly', async () => {
        const { runtime } = await (0, get_page_static_info_1.getPagesPageStaticInfo)({
            page: 'edge',
            pageFilePath: (0, path_1.join)(fixtureDir, 'page-runtime/edge.js'),
            nextConfig: createNextConfig(),
            pageType: page_types_1.PAGE_TYPES.PAGES,
            isDev: false,
        });
        expect(runtime).toBe('experimental-edge');
    });
    it('should return undefined if no runtime is specified', async () => {
        const { runtime } = await (0, get_page_static_info_1.getPagesPageStaticInfo)({
            page: 'static',
            pageFilePath: (0, path_1.join)(fixtureDir, 'page-runtime/static.js'),
            nextConfig: createNextConfig(),
            pageType: page_types_1.PAGE_TYPES.PAGES,
            isDev: false,
        });
        expect(runtime).toBe(undefined);
    });
    it('should parse ssr info with variable exported gSSP correctly', async () => {
        const { getServerSideProps, getStaticProps } = await (0, get_page_static_info_1.getPagesPageStaticInfo)({
            page: 'ssr-variable-gssp',
            pageFilePath: (0, path_1.join)(fixtureDir, 'page-runtime/ssr-variable-gssp.js'),
            nextConfig: createNextConfig(),
            pageType: page_types_1.PAGE_TYPES.PAGES,
            isDev: false,
        });
        expect(getStaticProps).toBe(false);
        expect(getServerSideProps).toBe(true);
    });
});
