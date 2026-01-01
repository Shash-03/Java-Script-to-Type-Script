"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
describe('custom-error-500', () => {
    let next;
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                'pages/index.js': `
          export function getServerSideProps() {
            throw new Error('custom error')
          }
          
          export default function Page() {
            return <p>index page</p>
          }
        `,
                'pages/500.js': `
          export default function Custom500() {
            return (
              <>
                <p>pages/500</p>
              </>
            )
          }
        `,
                'pages/_error.js': `
          function Error({ hasError }) {
            return (
              <>
                <p>/_error</p>
              </>
            )
          }
          
          Error.getInitialProps = ({ err }) => {
            console.log(\`called Error.getInitialProps \${!!err}\`)
            return {
              hasError: !!err
            }
          }
          
          export default Error
        `,
            },
            dependencies: {},
        });
    });
    afterAll(() => next.destroy());
    it('should correctly use pages/500 and call Error.getInitialProps', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/');
        expect(html).toContain('pages/500');
        await (0, next_test_utils_1.check)(() => next.cliOutput, /called Error\.getInitialProps true/);
    });
    it('should work correctly with pages/404 present', async () => {
        await next.stop();
        await next.patchFile('pages/404.js', `
      export default function Page() {
        return <p>custom 404 page</p>
      }
    `);
        await next.start();
        const html = await (0, next_test_utils_1.renderViaHTTP)(next.url, '/');
        expect(html).toContain('pages/500');
        await (0, next_test_utils_1.check)(() => next.cliOutput, /called Error\.getInitialProps true/);
    });
});
