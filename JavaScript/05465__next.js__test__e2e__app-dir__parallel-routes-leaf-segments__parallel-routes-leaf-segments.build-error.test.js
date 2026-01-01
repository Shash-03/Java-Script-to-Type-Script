"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
describe('parallel-routes-leaf-segments-build-error', () => {
    const { next, isNextDev, skipped } = (0, e2e_utils_1.nextTestSetup)({
        files: path_1.default.join(__dirname, 'fixtures', 'build-error'),
        skipStart: true,
        skipDeployment: true,
    });
    if (skipped) {
        it.skip('skip test', () => { });
        return;
    }
    if (isNextDev) {
        beforeAll(() => next.start());
    }
    else {
        beforeAll(async () => {
            try {
                await next.build();
            }
            catch {
                // Expect build error
            }
        });
    }
    describe('Non-leaf segment with child routes', () => {
        it('should throw MissingDefaultParallelRouteError for @header slot', async () => {
            if (isNextDev) {
                const browser = await next.browser('/with-children/child');
                await (0, next_test_utils_1.waitForRedbox)(browser);
                await (0, next_test_utils_1.retry)(async () => {
                    const logs = await browser.log();
                    expect(logs).toEqual(expect.arrayContaining([
                        expect.objectContaining({
                            message: expect.stringContaining('/with-children/@header/default.js'),
                        }),
                    ]));
                });
            }
            else {
                await (0, next_test_utils_1.retry)(() => {
                    expect(next.cliOutput).toContain('/with-children/@header/default.js');
                });
            }
        });
    });
    describe('Non-leaf segment with route groups and child routes', () => {
        it('should throw MissingDefaultParallelRouteError for parallel slots', async () => {
            if (isNextDev) {
                const browser = await next.browser('/with-groups-and-children/nested');
                await (0, next_test_utils_1.waitForRedbox)(browser);
                await (0, next_test_utils_1.retry)(async () => {
                    const logs = await browser.log();
                    expect(logs).toEqual(expect.arrayContaining([
                        expect.objectContaining({
                            message: expect.stringContaining('/with-groups-and-children/(dashboard)/(overview)/@metrics/default.js'),
                        }),
                    ]));
                });
            }
            else {
                await (0, next_test_utils_1.retry)(() => {
                    expect(next.cliOutput).toContain('/with-groups-and-children/(dashboard)/(overview)/@metrics/default.js');
                });
            }
        });
    });
});
