"use strict";
/* eslint-env jest */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = require("path");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '../');
const appPage = (0, path_1.join)(appDir, 'pages/_app.js');
const documentPage = (0, path_1.join)(appDir, 'pages/_document.js');
let appPort;
let app;
describe('_app/_document add HMR', () => {
    beforeAll(async () => {
        appPort = await (0, next_test_utils_1.findPort)();
        app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
    });
    afterAll(() => (0, next_test_utils_1.killApp)(app));
    // TODO: figure out why test fails.
    it.skip('should HMR when _app is added', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/');
        try {
            const html = await browser.eval('document.documentElement.innerHTML');
            expect(html).not.toContain('custom _app');
            expect(html).toContain('index page');
            await fs_extra_1.default.writeFile(appPage, `
        export default function MyApp({ Component, pageProps }) {
          return (
            <>
              <p>custom _app</p>
              <Component {...pageProps} />
            </>
          )
        }
      `);
            await (0, next_test_utils_1.check)(async () => {
                const html = await browser.eval('document.documentElement.innerHTML');
                return html.includes('custom _app') && html.includes('index page')
                    ? 'success'
                    : html;
            }, 'success');
        }
        finally {
            await fs_extra_1.default.remove(appPage);
            await (0, next_test_utils_1.check)(async () => {
                const html = await browser.eval('document.documentElement.innerHTML');
                return !html.includes('custom _app') && html.includes('index page')
                    ? 'restored'
                    : html;
            }, 'restored');
        }
    });
    // TODO: Figure out why test fails.
    it.skip('should HMR when _document is added', async () => {
        const browser = await (0, next_webdriver_1.default)(appPort, '/');
        try {
            const html = await browser.eval('document.documentElement.innerHTML');
            expect(html).not.toContain('custom _document');
            expect(html).toContain('index page');
            await fs_extra_1.default.writeFile(documentPage, `
        import Document, { Html, Head, Main, NextScript } from 'next/document'

        class MyDocument extends Document {
          static async getInitialProps(ctx) {
            const initialProps = await Document.getInitialProps(ctx)
            return { ...initialProps }
          }

          render() {
            return (
              <Html>
                <Head />
                <body>
                  <p>custom _document</p>
                  <Main />
                  <NextScript />
                </body>
              </Html>
            )
          }
        }

        export default MyDocument

      `);
            await (0, next_test_utils_1.check)(async () => {
                const html = await browser.eval('document.documentElement.innerHTML');
                return html.includes('custom _document') && html.includes('index page')
                    ? 'success'
                    : html;
            }, 'success');
        }
        finally {
            await fs_extra_1.default.remove(documentPage);
            await (0, next_test_utils_1.check)(async () => {
                const html = await browser.eval('document.documentElement.innerHTML');
                return !html.includes('custom _document') && html.includes('index page')
                    ? 'restored'
                    : html;
            }, 'restored');
        }
    });
});
