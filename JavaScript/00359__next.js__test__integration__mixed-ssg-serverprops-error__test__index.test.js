"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const constants_1 = require("next/dist/lib/constants");
const appDir = (0, path_1.join)(__dirname, '..');
const indexPage = (0, path_1.join)(appDir, 'pages/index.js');
const indexPageBak = `${indexPage}.bak`;
describe('Mixed getStaticProps and getServerSideProps error', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        // Uses Babel, not supported in Turbopack.
        ;
        (process.env.IS_TURBOPACK_TEST ? it.skip : it)('should error with getStaticProps but no default export', async () => {
            // TODO: remove after investigating why dev swc build fails here
            await fs_extra_1.default.writeFile((0, path_1.join)(appDir, '.babelrc'), '{ "presets": ["next/babel"] }');
            await fs_extra_1.default.move(indexPage, indexPageBak);
            await fs_extra_1.default.writeFile(indexPage, `
      export function getStaticProps() {
        return {
          props: {}
        }
      }
    `);
            const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            await fs_extra_1.default.remove((0, path_1.join)(appDir, '.babelrc'));
            await fs_extra_1.default.remove(indexPage);
            await fs_extra_1.default.move(indexPageBak, indexPage);
            // eslint-disable-next-line jest/no-standalone-expect
            expect(stderr).toContain('found page without a React Component as default export in');
        });
        (process.env.IS_TURBOPACK_TEST ? it.skip : it)('should error when exporting both getStaticProps and getServerSideProps', async () => {
            // TODO: remove after investigating why dev swc build fails here
            await fs_extra_1.default.writeFile((0, path_1.join)(appDir, '.babelrc'), '{ "presets": ["next/babel"] }');
            const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            await fs_extra_1.default.remove((0, path_1.join)(appDir, '.babelrc'));
            // eslint-disable-next-line jest/no-standalone-expect
            expect(stderr).toContain(constants_1.SERVER_PROPS_SSG_CONFLICT);
        });
        (process.env.IS_TURBOPACK_TEST ? it.skip : it)('should error when exporting both getStaticPaths and getServerSideProps', async () => {
            // TODO: remove after investigating why dev swc build fails here
            await fs_extra_1.default.writeFile((0, path_1.join)(appDir, '.babelrc'), '{ "presets": ["next/babel"] }');
            await fs_extra_1.default.move(indexPage, indexPageBak);
            await fs_extra_1.default.writeFile(indexPage, `
      export const getStaticPaths = async () => {
        return {
          props: { world: 'world' }, fallback: true
        }
      }

      export const getServerSideProps = async () => {
        return {
          props: { world: 'world' }
        }
      }

      export default ({ world }) => <p>Hello {world}</p>
    `);
            const { stderr, code } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            await fs_extra_1.default.remove((0, path_1.join)(appDir, '.babelrc'));
            await fs_extra_1.default.remove(indexPage);
            await fs_extra_1.default.move(indexPageBak, indexPage);
            // eslint-disable-next-line jest/no-standalone-expect
            expect(code).toBe(1);
            // eslint-disable-next-line jest/no-standalone-expect
            expect(stderr).toContain(constants_1.SERVER_PROPS_SSG_CONFLICT);
        });
        it('should error when exporting getStaticPaths on a non-dynamic page', async () => {
            await fs_extra_1.default.move(indexPage, indexPageBak);
            await fs_extra_1.default.writeFile(indexPage, `
      export const getStaticPaths = async () => {
        return {
          props: { world: 'world' }, fallback: true
        }
      }

      export default ({ world }) => <p>Hello {world}</p>
    `);
            const { stderr, code } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            await fs_extra_1.default.remove(indexPage);
            await fs_extra_1.default.move(indexPageBak, indexPage);
            expect(code).toBe(1);
            expect(stderr).toContain("getStaticPaths is only allowed for dynamic SSG pages and was found on '/'.");
        });
    });
});
