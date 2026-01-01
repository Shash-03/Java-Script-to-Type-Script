"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const utils_1 = require("../_testing/utils");
const next_test_utils_1 = require("next-test-utils");
(process.env.IS_TURBOPACK_TEST ? describe : describe.skip)('actions-tree-shaking - reexport', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({
        files: __dirname,
        skipDeployment: true,
    });
    if (process.env.TEST_EDGE) {
        (0, utils_1.markLayoutAsEdge)(next);
    }
    it('should not tree-shake namespace exports the manifest', async () => {
        const actionsRoutesState = await (0, utils_1.getActionsRoutesStateByRuntime)(next);
        expect(actionsRoutesState).toMatchObject({
            'app/namespace-reexport/server/page': {
                // Turbopack does not tree-shake server side chunks
                rsc: process.env.IS_TURBOPACK_TEST ? 3 : 1,
            },
            'app/namespace-reexport/client/page': {
                'action-browser': 1,
            },
            // We're not able to tree-shake these re-exports here in webpack mode
            'app/named-reexport/server/page': {
                // Turbopack supports tree-shaking these re-exports
                rsc: 3,
            },
            'app/named-reexport/client/page': {
                // Turbopack supports tree-shaking these re-exports
                'action-browser': process.env.IS_TURBOPACK_TEST ? 1 : 3,
            },
        });
    });
    it('should keep all the action exports for namespace export case on client layer', async () => {
        const browser = await next.browser('/namespace-reexport-2/client');
        const outputSize = next.cliOutput.length;
        await browser.elementByCss('#test-1').click();
        await (0, next_test_utils_1.retry)(async () => {
            const output = next.cliOutput.slice(outputSize);
            expect(output).toContain('action: test-1');
        });
        await browser.elementByCss('#test-2').click();
        await (0, next_test_utils_1.retry)(async () => {
            const output = next.cliOutput.slice(outputSize);
            expect(output).toContain('action: test-2');
        });
    });
    it('should keep all the action exports for namespace export case on server layer', async () => {
        const outputSize = next.cliOutput.length;
        await next.browser('/namespace-reexport-2/server');
        await (0, next_test_utils_1.retry)(async () => {
            const output = next.cliOutput.slice(outputSize);
            expect(output).toContain('action: test-1');
            expect(output).toContain('action: test-2');
        });
    });
});
