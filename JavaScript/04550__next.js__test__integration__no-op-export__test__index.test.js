"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_2 = require("path");
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_2.join)(__dirname, '../');
const nextConfig = (0, path_2.join)(appDir, 'next.config.js');
const addPage = async (page, content) => {
    const pagePath = (0, path_2.join)(appDir, 'pages', page);
    await fs_extra_1.default.ensureDir(path_1.default.dirname(pagePath));
    await fs_extra_1.default.writeFile(pagePath, content);
};
describe('no-op export', () => {
    ;
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        afterEach(async () => {
            await Promise.all(['.next', 'pages', 'next.config.js', 'out'].map((file) => fs_extra_1.default.remove((0, path_2.join)(appDir, file))));
        });
        it('should not error for all server-side pages build', async () => {
            await addPage('_error.js', `
      import React from 'react'
      export default class Error extends React.Component {
        static async getInitialProps() {
          return {
            props: {
              statusCode: 'oops'
            }
          }
        }
        render() {
          return 'error page'
        }
      }
    `);
            await addPage('[slug].js', `
      export const getStaticProps = () => {
        return {
          props: {}
        }
      }
      export const getStaticPaths = () => {
        return {
          paths: [],
          fallback: false
        }
      }
      export default function Page() {
        return 'page'
      }
    `);
            const result = await (0, next_test_utils_1.nextBuild)(appDir, undefined, {
                stderr: 'log',
                stdout: 'log',
            });
            expect(result.code).toBe(0);
        });
        it('should not error for empty exportPathMap', async () => {
            await addPage('index.js', `
      export default function Index() {
        return 'hello world'
      }
    `);
            await fs_extra_1.default.writeFile(nextConfig, `
      module.exports = {
        output: 'export',
        exportPathMap() {
          return {}
        }
      }
    `);
            const buildResult = await (0, next_test_utils_1.nextBuild)(appDir, undefined, {
                stderr: 'log',
                stdout: 'log',
            });
            expect(buildResult.code).toBe(0);
        });
    });
});
