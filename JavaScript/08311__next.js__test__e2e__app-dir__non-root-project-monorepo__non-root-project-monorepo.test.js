"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const path = __importStar(require("path"));
describe('non-root-project-monorepo', () => {
    const { next, skipped, isTurbopack, isNextDev, isRspack } = (0, e2e_utils_1.nextTestSetup)({
        files: {
            apps: new e2e_utils_1.FileRef(path.resolve(__dirname, 'apps')),
            packages: new e2e_utils_1.FileRef(path.resolve(__dirname, 'packages')),
            'pnpm-workspace.yaml': `packages:
      - 'apps/*'
      - 'packages/*'
      `,
        },
        packageJson: require('./package.json'),
        buildCommand: 'pnpm build',
        startCommand: global.isNextDev ? 'pnpm dev' : 'pnpm start',
        installCommand: 'pnpm i',
        skipDeployment: true,
    });
    if (skipped) {
        return;
    }
    describe('monorepo-package', () => {
        it('should work during RSC', async () => {
            const $ = await next.render$('/monorepo-package-rsc');
            expect($('p').text()).toBe('Hello Typescript');
        });
        it('should work during SSR', async () => {
            const $ = await next.render$('/monorepo-package-ssr');
            expect($('p').text()).toBe('Hello Typescript');
        });
        it('should work on client-side', async () => {
            const browser = await next.browser('/monorepo-package-ssr');
            expect(await browser.elementByCss('p').text()).toBe('Hello Typescript');
            await (0, next_test_utils_1.waitForNoRedbox)(browser);
            expect(await browser.elementByCss('p').text()).toBe('Hello Typescript');
            await browser.close();
        });
    });
    describe('import.meta.url', () => {
        it('should work during RSC', async () => {
            const $ = await next.render$('/import-meta-url-rsc');
            expect($('p').text()).toMatch(/^file:\/\/.*\/next-install-[^/]+\/apps\/web\/app\/import-meta-url-rsc\/page.tsx$/);
        });
        it('should work during SSR', async () => {
            const $ = await next.render$('/import-meta-url-ssr');
            expect($('p').text()).toMatch(/^file:\/\/.*\/next-install-[^/]+\/apps\/web\/app\/import-meta-url-ssr\/page.tsx$/);
        });
        it('should work on client-side', async () => {
            const browser = await next.browser('/import-meta-url-ssr');
            await (0, next_test_utils_1.waitForNoRedbox)(browser);
            if (isTurbopack) {
                // Turbopack intentionally doesn't expose the full path to the browser bundles
                expect(await browser.elementByCss('p').text()).toBe('file:///ROOT/apps/web/app/import-meta-url-ssr/page.tsx');
            }
            else {
                expect(await browser.elementByCss('p').text()).toMatch(/^file:\/\/.*\/next-install-[^/]+\/apps\/web\/app\/import-meta-url-ssr\/page.tsx$/);
            }
            await browser.close();
        });
    });
    if (isNextDev) {
        describe('source-maps', () => {
            it('should work on RSC', async () => {
                const browser = await next.browser('/source-maps-rsc');
                await (0, next_test_utils_1.waitForRedbox)(browser);
                if (isTurbopack) {
                    // TODO the function name should be hidden
                    expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toMatchInlineSnapshot(`
           "app/separate-file.ts (1:7) @ module evaluation

           > 1 | throw new Error('Expected error')
               |       ^
             2 |"
          `);
                    expect(await (0, next_test_utils_1.getRedboxCallStack)(browser)).toMatchInlineSnapshot(`
           [
             "module evaluation app/separate-file.ts (1:7)",
             "innerArrowFunction app/source-maps-rsc/page.tsx (13:28)",
             "innerFunction app/source-maps-rsc/page.tsx (10:3)",
             "Page app/source-maps-rsc/page.tsx (4:5)",
           ]
          `);
                }
                else if (isRspack) {
                    expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toMatchInlineSnapshot(`
           "app/separate-file.ts (1:11) @ eval

           > 1 | throw new Error('Expected error')
               |           ^
             2 |"
          `);
                    expect(await (0, next_test_utils_1.getRedboxCallStack)(browser)).toMatchInlineSnapshot(`
           [
             "eval app/separate-file.ts (1:11)",
             "<FIXME-file-protocol>",
             "<FIXME-file-protocol>",
             "innerArrowFunction app/source-maps-rsc/page.tsx (14:3)",
             "innerFunction app/source-maps-rsc/page.tsx (10:3)",
             "Page app/source-maps-rsc/page.tsx (4:5)",
           ]
          `);
                }
                else {
                    // TODO the function name is incorrect
                    expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toMatchInlineSnapshot(`
           "app/separate-file.ts (1:11) @ eval

           > 1 | throw new Error('Expected error')
               |           ^
             2 |"
          `);
                    // TODO(veil): webpack runtime code shouldn't be included in stack trace (see https://linear.app/vercel/issue/NDX-509)
                    // TODO(veil): https://linear.app/vercel/issue/NDX-677
                    expect(await (0, next_test_utils_1.getRedboxCallStack)(browser)).toMatchInlineSnapshot(`
           [
             "eval app/separate-file.ts (1:11)",
             "<FIXME-file-protocol>",
             "innerArrowFunction app/source-maps-rsc/page.tsx (14:3)",
             "innerFunction app/source-maps-rsc/page.tsx (10:3)",
             "Page app/source-maps-rsc/page.tsx (4:5)",
           ]
          `);
                }
                await browser.close();
            });
            it('should work on SSR', async () => {
                const browser = await next.browser('/source-maps-ssr');
                await (0, next_test_utils_1.waitForRedbox)(browser);
                if (isTurbopack) {
                    // TODO the function name should be hidden
                    expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toMatchInlineSnapshot(`
           "app/separate-file.ts (1:7) @ module evaluation

           > 1 | throw new Error('Expected error')
               |       ^
             2 |"
          `);
                    expect(await (0, next_test_utils_1.getRedboxCallStack)(browser)).toMatchInlineSnapshot(`
           [
             "module evaluation app/separate-file.ts (1:7)",
             "innerArrowFunction app/source-maps-ssr/page.tsx (15:28)",
             "innerFunction app/source-maps-ssr/page.tsx (12:3)",
             "Page app/source-maps-ssr/page.tsx (6:5)",
           ]
          `);
                }
                else if (isRspack) {
                    expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toMatchInlineSnapshot(`
           "app/separate-file.ts (1:7) @ eval

           > 1 | throw new Error('Expected error')
               |       ^
             2 |"
          `);
                    expect(await (0, next_test_utils_1.getRedboxCallStack)(browser)).toMatchInlineSnapshot(`
           [
             "eval app/separate-file.ts (1:7)",
             "<FIXME-next-dist-dir>",
             "<FIXME-next-dist-dir>",
             "<FIXME-next-dist-dir>",
             "innerArrowFunction app/source-maps-ssr/page.tsx (16:3)",
             "innerFunction app/source-maps-ssr/page.tsx (12:3)",
             "Page app/source-maps-ssr/page.tsx (6:5)",
           ]
          `);
                }
                else {
                    // TODO the function name should be hidden
                    expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toMatchInlineSnapshot(`
            "app/separate-file.ts (1:7) @ eval

            > 1 | throw new Error('Expected error')
                |       ^
              2 |"
          `);
                    // TODO(veil): webpack runtime code shouldn't be included in stack trace (see https://linear.app/vercel/issue/NDX-509)
                    expect(await (0, next_test_utils_1.getRedboxCallStack)(browser)).toMatchInlineSnapshot(`
           [
             "eval app/separate-file.ts (1:7)",
             "<FIXME-next-dist-dir>",
             "innerArrowFunction app/source-maps-ssr/page.tsx (16:3)",
             "innerFunction app/source-maps-ssr/page.tsx (12:3)",
             "Page app/source-maps-ssr/page.tsx (6:5)",
           ]
          `);
                }
                await browser.close();
            });
            it('should work on client-side', async () => {
                const browser = await next.browser('/source-maps-client');
                await (0, next_test_utils_1.waitForRedbox)(browser);
                if (isTurbopack) {
                    // TODO the function name should be hidden
                    expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toMatchInlineSnapshot(`
           "app/separate-file.ts (1:7) @ module evaluation

           > 1 | throw new Error('Expected error')
               |       ^
             2 |"
          `);
                    expect(await (0, next_test_utils_1.getRedboxCallStack)(browser)).toMatchInlineSnapshot(`
           [
             "module evaluation app/separate-file.ts (1:7)",
             "innerArrowFunction app/source-maps-client/page.tsx (16:28)",
             "innerFunction app/source-maps-client/page.tsx (13:3)",
             "effectCallback app/source-maps-client/page.tsx (7:5)",
           ]
          `);
                }
                else if (isRspack) {
                    expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toMatchInlineSnapshot(`
           "app/separate-file.ts (1:7) @ eval

           > 1 | throw new Error('Expected error')
               |       ^
             2 |"
          `);
                    expect(await (0, next_test_utils_1.getRedboxCallStack)(browser)).toMatchInlineSnapshot(`
           [
             "eval app/separate-file.ts (1:7)",
             "<FIXME-next-dist-dir>",
             "<FIXME-next-dist-dir>",
             "<FIXME-next-dist-dir>",
             "innerArrowFunction app/source-maps-client/page.tsx (17:3)",
             "innerFunction app/source-maps-client/page.tsx (13:3)",
             "effectCallback app/source-maps-client/page.tsx (7:5)",
           ]
          `);
                }
                else {
                    // TODO the function name should be hidden
                    expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toMatchInlineSnapshot(`
            "app/separate-file.ts (1:7) @ eval

            > 1 | throw new Error('Expected error')
                |       ^
              2 |"
          `);
                    // TODO(veil): webpack runtime code shouldn't be included in stack trace (see https://linear.app/vercel/issue/NDX-509)
                    expect(await (0, next_test_utils_1.getRedboxCallStack)(browser)).toMatchInlineSnapshot(`
           [
             "eval app/separate-file.ts (1:7)",
             "<FIXME-next-dist-dir>",
             "innerArrowFunction app/source-maps-client/page.tsx (17:3)",
             "innerFunction app/source-maps-client/page.tsx (13:3)",
             "effectCallback app/source-maps-client/page.tsx (7:5)",
           ]
          `);
                }
                await browser.close();
            });
        });
    }
});
