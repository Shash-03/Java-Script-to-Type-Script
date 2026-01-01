"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '..');
const pagesDir = (0, path_1.join)(appDir, 'pages');
const writePage = async (content, testPage = (0, path_1.join)(pagesDir, 'test.js')) => {
    await fs_extra_1.default.ensureDir((0, path_1.dirname)(testPage));
    await fs_extra_1.default.writeFile(testPage, content);
};
describe('GSP build errors', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        afterEach(() => fs_extra_1.default.remove(pagesDir));
        (process.env.IS_TURBOPACK_TEST ? it.skip : it)('should fail build from module not found', async () => {
            await writePage(`
      __non_webpack_require__('a-cool-module')

      export function getStaticProps() {
        return {
          props: {}
        }
      }

      export default function () {
        return null
      }
    `);
            const { stderr, code } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            // eslint-disable-next-line jest/no-standalone-expect
            expect(code).toBe(1);
            // eslint-disable-next-line jest/no-standalone-expect
            expect(stderr).toContain('a-cool-module');
        });
        it('should fail build from ENOENT in getStaticProps', async () => {
            await writePage(`

      export function getStaticProps() {
        require('fs').readFileSync('a-cool-file')
        return {
          props: {}
        }
      }

      export default function () {
        return null
      }
    `);
            const { stderr, code } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            expect(code).toBe(1);
            expect(stderr).toContain('a-cool-file');
        });
        it('should fail build on normal error in getStaticProps', async () => {
            await writePage(`
      export function getStaticProps() {
        throw new Error('a cool error')
        return {
          props: {}
        }
      }

      export default function () {
        return null
      }
    `);
            const { stderr, code } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            expect(code).toBe(1);
            expect(stderr).toContain('a cool error');
        });
        it('should fail build from undefined error in getStaticProps', async () => {
            await writePage(`
      export function getStaticProps() {
        throw undefined
        return {
          props: {}
        }
      }

      export default function () {
        return null
      }
    `);
            const { stderr, code } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            expect(code).toBe(1);
            expect(stderr).toContain('undefined');
        });
        it('should fail build from string error in getStaticProps', async () => {
            await writePage(`
      export function getStaticProps() {
        throw 'a string error'
        return {
          props: {}
        }
      }

      export default function () {
        return null
      }
    `);
            const { stderr, code } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            expect(code).toBe(1);
            expect(stderr).toContain('a string error');
        });
        it('should handle non-serializable error in getStaticProps', async () => {
            await writePage(`
      export function getStaticProps() {
        const err = new Error('my custom error')
        err.hello = 'world'
        err.a = [1,2,3]
        err.original = err
        err.b = err.a

        throw err

        return {
          props: {}
        }
      }

      export default function () {
        return null
      }
    `);
            const { stderr, code } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            expect(code).toBe(1);
            expect(stderr).toContain('my custom error');
        });
        it('should handle non-serializable error in getStaticPaths', async () => {
            await writePage(`
      export function getStaticProps() {
        return {
          props: {}
        }
      }

      export function getStaticPaths() {
        const err = new Error('my custom error')
        err.hello = 'world'
        err.a = [1,2,3]
        err.original = err
        err.b = err.a

        throw err

        return {
          paths: [],
          fallback: true
        }
      }

      export default function () {
        return null
      }
    `, (0, path_1.join)(pagesDir, '[slug].js'));
            const { stderr, code } = await (0, next_test_utils_1.nextBuild)(appDir, [], { stderr: true });
            expect(code).toBe(1);
            expect(stderr).toContain('my custom error');
        });
    });
});
