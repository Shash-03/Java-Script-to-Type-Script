"use strict";
var __addDisposableResource = (this && this.__addDisposableResource) || function (env, value, async) {
    if (value !== null && value !== void 0) {
        if (typeof value !== "object" && typeof value !== "function") throw new TypeError("Object expected.");
        var dispose, inner;
        if (async) {
            if (!Symbol.asyncDispose) throw new TypeError("Symbol.asyncDispose is not defined.");
            dispose = value[Symbol.asyncDispose];
        }
        if (dispose === void 0) {
            if (!Symbol.dispose) throw new TypeError("Symbol.dispose is not defined.");
            dispose = value[Symbol.dispose];
            if (async) inner = dispose;
        }
        if (typeof dispose !== "function") throw new TypeError("Object not disposable.");
        if (inner) dispose = function() { try { inner.call(this); } catch (e) { return Promise.reject(e); } };
        env.stack.push({ value: value, dispose: dispose, async: async });
    }
    else if (async) {
        env.stack.push({ async: true });
    }
    return value;
};
var __disposeResources = (this && this.__disposeResources) || (function (SuppressedError) {
    return function (env) {
        function fail(e) {
            env.error = env.hasError ? new SuppressedError(e, env.error, "An error was suppressed during disposal.") : e;
            env.hasError = true;
        }
        var r, s = 0;
        function next() {
            while (r = env.stack.pop()) {
                try {
                    if (!r.async && s === 1) return s = 0, env.stack.push(r), Promise.resolve().then(next);
                    if (r.dispose) {
                        var result = r.dispose.call(r.value);
                        if (r.async) return s |= 2, Promise.resolve(result).then(next, function(e) { fail(e); return next(); });
                    }
                    else s |= 1;
                }
                catch (e) {
                    fail(e);
                }
            }
            if (s === 1) return env.hasError ? Promise.reject(env.error) : Promise.resolve();
            if (env.hasError) throw env.error;
        }
        return next();
    };
})(typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
});
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-env jest */
const path_1 = __importDefault(require("path"));
const development_sandbox_1 = require("development-sandbox");
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
describe('dynamic metadata error', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({
        files: new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'fixtures', 'default-template')),
        skipStart: true,
    });
    it('should error when id is missing in generateImageMetadata', async () => {
        const env_1 = { stack: [], error: void 0, hasError: false };
        try {
            const iconFilePath = 'app/metadata-base/unset/icon.tsx';
            const contentMissingIdProperty = `
    import { ImageResponse } from 'next/og'
    export async function generateImageMetadata() {
      return [
        {
          contentType: 'image/png',
          size: { width: 48, height: 48 },
          // id: 100,
        },
        {
          contentType: 'image/png',
          size: { width: 48, height: 48 },
          id: 101,
        },
      ]
    }
  
    export default function icon() {
      return new ImageResponse(<div>icon</div>)
    }
    `;
            const _sandbox = __addDisposableResource(env_1, await (0, development_sandbox_1.createSandbox)(next, new Map([[iconFilePath, contentMissingIdProperty]]), '/metadata-base/unset/icon/100'), true);
            await (0, next_test_utils_1.retry)(async () => {
                expect(next.cliOutput).toContain(`id property is required for every item returned from generateImageMetadata`);
            });
        }
        catch (e_1) {
            env_1.error = e_1;
            env_1.hasError = true;
        }
        finally {
            const result_1 = __disposeResources(env_1);
            if (result_1)
                await result_1;
        }
    });
    it('should error when id is missing in generateSitemaps', async () => {
        const env_2 = { stack: [], error: void 0, hasError: false };
        try {
            const sitemapFilePath = 'app/metadata-base/unset/sitemap.tsx';
            const contentMissingIdProperty = `
    import { MetadataRoute } from 'next'
  
    export async function generateSitemaps() {
      return [
        { },
      ]
    }
  
    export default function sitemap({ id }): MetadataRoute.Sitemap {
      return [
        {
          url: 'https://example.com/',
          lastModified: '2021-01-01',
        },
      ]
    }`;
            const _sandbox = __addDisposableResource(env_2, await (0, development_sandbox_1.createSandbox)(next, new Map([[sitemapFilePath, contentMissingIdProperty]]), '/metadata-base/unset/sitemap/100.xml'), true);
            await (0, next_test_utils_1.retry)(async () => {
                expect(next.cliOutput).toContain(`id property is required for every item returned from generateSitemaps`);
            });
        }
        catch (e_2) {
            env_2.error = e_2;
            env_2.hasError = true;
        }
        finally {
            const result_2 = __disposeResources(env_2);
            if (result_2)
                await result_2;
        }
    });
    it('should error if the default export of dynamic image is missing', async () => {
        const env_3 = { stack: [], error: void 0, hasError: false };
        try {
            const ogImageFilePath = 'app/opengraph-image.tsx';
            const ogImageFileContentWithoutDefaultExport = `
    // Missing default export
    export function foo() {}  
    `;
            const _sandbox = __addDisposableResource(env_3, await (0, development_sandbox_1.createSandbox)(next, new Map([[ogImageFilePath, ogImageFileContentWithoutDefaultExport]]), '/opengraph-image'), true);
            await (0, next_test_utils_1.retry)(async () => {
                expect(next.cliOutput).toContain(`Default export is missing in`);
            });
        }
        catch (e_3) {
            env_3.error = e_3;
            env_3.hasError = true;
        }
        finally {
            const result_3 = __disposeResources(env_3);
            if (result_3)
                await result_3;
        }
    });
});
