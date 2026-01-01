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
/* eslint-env jest */
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const Log = __importStar(require("./utils/log"));
// using after is a compile-time error in build mode.
const _describe = e2e_utils_1.isNextDev ? describe : describe.skip;
_describe('after() - pages', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({
        files: __dirname,
    });
    let currentCliOutputIndex = 0;
    beforeEach(() => {
        currentCliOutputIndex = next.cliOutput.length;
    });
    const getLogs = () => {
        return Log.readCliLogs(next.cliOutput.slice(currentCliOutputIndex));
    };
    it('runs in middleware', async () => {
        const requestId = `${Date.now()}`;
        const res = await next.fetch(`/middleware/redirect-source?requestId=${requestId}`, {
            redirect: 'follow',
            headers: {
                cookie: 'testCookie=testValue',
            },
        });
        expect(res.status).toBe(200);
        await (0, next_test_utils_1.retry)(() => {
            expect(getLogs()).toContainEqual({
                source: '[middleware] /middleware/redirect-source',
                requestId,
                cookies: { testCookie: 'testValue' },
            });
        });
    });
    describe('invalid usages', () => {
        describe('errors at compile time when used in pages dir', () => {
            it.each([
                {
                    title: 'errors when used in getServerSideProps',
                    path: '/pages-dir/invalid-in-gssp',
                },
                {
                    title: 'errors when used in getStaticProps',
                    path: '/pages-dir/123/invalid-in-gsp',
                },
                {
                    title: 'errors when used in within a page component',
                    path: '/pages-dir/invalid-in-page',
                },
            ])('$title', async ({ path }) => {
                const browser = await next.browser(path);
                await (0, next_test_utils_1.waitForRedbox)(browser);
                expect(await (0, next_test_utils_1.getRedboxSource)(browser)).toMatch(/You're importing a component that needs "?after"?\. That only works in a Server Component which is not supported in the pages\/ directory\./);
                expect(getLogs()).toHaveLength(0);
            });
        });
    });
});
