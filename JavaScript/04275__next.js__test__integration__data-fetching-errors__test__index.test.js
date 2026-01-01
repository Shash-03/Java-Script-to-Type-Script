"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const next_test_utils_1 = require("next-test-utils");
const path_1 = require("path");
const constants_1 = require("../../../../packages/next/dist/lib/constants");
const constants_2 = require("../../../../packages/next/dist/shared/lib/constants");
const appDir = (0, path_1.join)(__dirname, '..');
const indexPage = (0, path_1.join)(appDir, 'pages/index.js');
let app;
let appPort;
let origIndexPage = '';
const runTests = (isDev = false) => {
    const getStderr = async () => {
        if (isDev) {
            let stderr = '';
            appPort = await (0, next_test_utils_1.findPort)();
            app = await (0, next_test_utils_1.launchApp)(appDir, appPort, {
                onStderr(msg) {
                    stderr += msg || '';
                },
            });
            await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
            await (0, next_test_utils_1.killApp)(app);
            return stderr;
        }
        else {
            const { stderr } = await (0, next_test_utils_1.nextBuild)(appDir, undefined, { stderr: true });
            return stderr;
        }
    };
    it('should show error for getStaticProps as component member', async () => {
        await fs_extra_1.default.writeFile(indexPage, `
      const Page = () => 'hi'
      Page.getStaticProps = () => ({ props: { hello: 'world' }})
      export default Page
    `);
        expect(await getStderr()).toContain(`getStaticProps can not be attached to a page's component and must be exported from the page`);
    });
    it('should show error for getServerSideProps as component member', async () => {
        await fs_extra_1.default.writeFile(indexPage, `
      import React from 'react'
      export default class MyPage extends React.Component {
        static async getServerSideProps() {
          return {
            props: {
              hello: 'world'
            }
          }
        }
        render() {
          return 'hi'
        }
      }
    `);
        expect(await getStderr()).toContain(`getServerSideProps can not be attached to a page's component and must be exported from the page`);
    });
    it('should show error for getStaticPaths as component member', async () => {
        await fs_extra_1.default.writeFile(indexPage, `
      const Page = () => 'hi'
      Page.getStaticPaths = () => ({ paths: [], fallback: true })
      export default Page
    `);
        expect(await getStderr()).toContain(`getStaticPaths can not be attached to a page's component and must be exported from the page`);
    });
    it('should show error for undefined getStaticProps', async () => {
        await fs_extra_1.default.writeFile(indexPage, `
        export function getStaticProps() {}
        export default function Page() {
          return <div />;
        }
      `);
        expect(await getStderr()).toContain(constants_1.GSP_NO_RETURNED_VALUE);
    });
    if (isDev) {
        it('should show error for undefined getServerSideProps', async () => {
            await fs_extra_1.default.writeFile(indexPage, `
          export function getServerSideProps() {}
          export default function Page() {
            return <div />;
          }
        `);
            expect(await getStderr()).toContain(constants_1.GSSP_NO_RETURNED_VALUE);
        });
    }
};
describe('GS(S)P Page Errors', () => {
    beforeAll(async () => {
        origIndexPage = await fs_extra_1.default.readFile(indexPage, 'utf8');
    });
    afterAll(() => fs_extra_1.default.writeFile(indexPage, origIndexPage));
    (process.env.TURBOPACK_BUILD ? describe.skip : describe)('development mode', () => {
        runTests(true);
    });
    (process.env.TURBOPACK_DEV ? describe.skip : describe)('production mode', () => {
        runTests();
        it('Error stack printed to stderr', async () => {
            try {
                await fs_extra_1.default.writeFile(indexPage, `export default function Page() {
            return <div/>
          }
            export function getStaticProps() {
              // Make it pass on the build phase
              if(process.env.NEXT_PHASE === "${constants_2.PHASE_PRODUCTION_BUILD}") {
                return { props: { foo: 'bar' }, revalidate: 1 }
              }

              throw new Error("Oops")
            }
            `);
                await (0, next_test_utils_1.nextBuild)(appDir);
                appPort = await (0, next_test_utils_1.findPort)();
                let stderr = '';
                app = await (0, next_test_utils_1.nextStart)(appDir, appPort, {
                    onStderr: (msg) => {
                        stderr += msg || '';
                    },
                });
                await (0, next_test_utils_1.check)(async () => {
                    await (0, next_test_utils_1.renderViaHTTP)(appPort, '/');
                    return stderr;
                }, /error: oops/i);
                expect(stderr).toContain('Error: Oops');
            }
            finally {
                await (0, next_test_utils_1.killApp)(app);
            }
        });
    });
});
