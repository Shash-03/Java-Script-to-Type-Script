"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const next_test_utils_1 = require("next-test-utils");
const strip_ansi_1 = __importDefault(require("strip-ansi"));
describe('fetch failures have good stack traces in edge runtime', () => {
    const { next, isNextStart, isNextDev, skipped } = (0, e2e_utils_1.nextTestSetup)({
        files: __dirname,
        // don't have access to runtime logs on deploy
        skipDeployment: true,
    });
    if (skipped) {
        return;
    }
    // TODO: Failure is not specific to Turbopack, edge runtime errors don't have source maps applied.
    ;
    (process.env.IS_TURBOPACK_TEST && isNextStart ? it.skip : it)('when awaiting `fetch` using an unknown domain, stack traces are preserved', async () => {
        const outputIndex = next.cliOutput.length;
        const browser = await (0, next_webdriver_1.default)(next.url, '/api/unknown-domain');
        if (isNextStart) {
            // eslint-disable-next-line jest/no-standalone-expect
            expect(next.cliOutput.slice(outputIndex)).toMatch(/at.+\/pages\/api\/unknown-domain.js/);
        }
        else if (isNextDev) {
            // eslint-disable-next-line jest/no-standalone-expect
            expect((0, strip_ansi_1.default)(next.cliOutput.slice(outputIndex))).toContain('⨯ Error [TypeError]: fetch failed' +
                '\n    at anotherFetcher (src/fetcher.js:6:16)' +
                '\n    at fetcher (src/fetcher.js:2:16)' +
                '\n    at UnknownDomainEndpoint (pages/api/unknown-domain.js:6:16)' +
                '\n  4 |' +
                '\n  5 | async function anotherFetcher(...args) {' +
                '\n> 6 |   return await fetch(...args)' +
                '\n    |                ^' +
                '\n  7 | }' +
                '\n  8 |' +
                // TODO(veil): Why double error?
                '\n⨯ Error [TypeError]: fetch failed');
            // Turbopack produces incorrect mappings in the sourcemap.
            // eslint-disable-next-line jest/no-standalone-expect
            await expect(browser).toDisplayRedbox(`
         {
           "description": "fetch failed",
           "environmentLabel": null,
           "label": "Runtime TypeError",
           "source": "src/fetcher.js (6:16) @ anotherFetcher
         > 6 |   return await fetch(...args)
             |                ^",
           "stack": [
             "anotherFetcher src/fetcher.js (6:16)",
             "fetcher src/fetcher.js (2:16)",
             "UnknownDomainEndpoint pages/api/unknown-domain.js (6:16)",
           ],
         }
        `);
        }
    });
    // TODO: It need to have source maps picked up by node.js
    it.skip('when returning `fetch` using an unknown domain, stack traces are preserved', async () => {
        await (0, next_webdriver_1.default)(next.url, '/api/unknown-domain-no-await');
        await (0, next_test_utils_1.check)(() => (0, strip_ansi_1.default)(next.cliOutput), /at.+\/pages\/api\/unknown-domain-no-await.ts:4/);
    });
});
