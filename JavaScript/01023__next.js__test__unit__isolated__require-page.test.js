"use strict";
/* eslint-env jest */
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const constants_1 = require("next/constants");
const normalize_page_path_1 = require("next/dist/shared/lib/page-path/normalize-page-path");
const require_1 = require("next/dist/server/require");
const utils_1 = require("next/dist/shared/lib/utils");
const sep = '/';
const distDir = (0, path_1.join)(__dirname, '_resolvedata');
const pathToBundles = (0, path_1.join)(distDir, constants_1.SERVER_DIRECTORY, constants_1.CLIENT_STATIC_FILES_PATH, 'development', 'pages');
describe('pageNotFoundError', () => {
    it('Should throw error with ENOENT code', () => {
        expect.assertions(1);
        try {
            throw new utils_1.PageNotFoundError('test');
        }
        catch (err) {
            expect(err.code).toBe('ENOENT');
        }
    });
});
describe('normalizePagePath', () => {
    it('Should turn / into /index', () => {
        expect((0, normalize_page_path_1.normalizePagePath)('/')).toBe(`${sep}index`);
    });
    it('Should turn _error into /_error', () => {
        expect((0, normalize_page_path_1.normalizePagePath)('_error')).toBe(`${sep}_error`);
    });
    it('Should turn /abc into /abc', () => {
        expect((0, normalize_page_path_1.normalizePagePath)('/abc')).toBe(`${sep}abc`);
    });
    it('Should turn /abc/def into /abc/def', () => {
        expect((0, normalize_page_path_1.normalizePagePath)('/abc/def')).toBe(`${sep}abc${sep}def`);
    });
    it('Should throw on /../../test.js', () => {
        expect(() => (0, normalize_page_path_1.normalizePagePath)('/../../test.js')).toThrow();
    });
});
describe('getPagePath', () => {
    it('Should not append /index to the / page', () => {
        expect(() => (0, require_1.getPagePath)('/', distDir, undefined, false)).toThrow('Cannot find module for page: /');
    });
    it('Should prepend / when a page does not have it', () => {
        const pagePath = (0, require_1.getPagePath)('_error', distDir, undefined, false);
        expect(pagePath).toBe((0, path_1.join)(pathToBundles, `${sep}_error.js`));
    });
    it('Should throw with paths containing ../', () => {
        expect(() => (0, require_1.getPagePath)('/../../package.json', distDir, undefined, false)).toThrow();
    });
});
describe('requirePage', () => {
    it('Should not find page /index when using /', async () => {
        await expect((0, require_1.requirePage)('/', distDir, false)).rejects.toThrow('Cannot find module for page: /');
    });
    it('Should require /index.js when using /index', async () => {
        const page = await (0, require_1.requirePage)('/index', distDir, false);
        expect(page.test).toBe('hello');
    });
    it('Should require /world.js when using /world', async () => {
        const page = await (0, require_1.requirePage)('/world', distDir, false);
        expect(page.test).toBe('world');
    });
    it('Should throw when using /../../test.js', async () => {
        expect.assertions(1);
        try {
            await (0, require_1.requirePage)('/../../test', distDir, false);
        }
        catch (err) {
            expect(err.code).toBe('ENOENT');
        }
    });
    it('Should throw when using non existent pages like /non-existent.js', async () => {
        expect.assertions(1);
        try {
            await (0, require_1.requirePage)('/non-existent', distDir, false);
        }
        catch (err) {
            expect(err.code).toBe('ENOENT');
        }
    });
    it('Should bubble up errors in the child component', async () => {
        expect.assertions(1);
        try {
            await (0, require_1.requirePage)('/non-existent-child', distDir, false);
        }
        catch (err) {
            expect(err.code).toBe('MODULE_NOT_FOUND');
        }
    });
});
