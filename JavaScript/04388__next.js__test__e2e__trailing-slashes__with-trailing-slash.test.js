"use strict";
/* eslint-env jest */
/* eslint-disable jest/no-standalone-expect */
Object.defineProperty(exports, "__esModule", { value: true });
const shared_tests_util_1 = require("./shared-tests.util");
const e2e_utils_1 = require("e2e-utils");
const path_1 = require("path");
describe('Trailing slashes with trailingSlash: true', () => {
    const { next, isNextStart } = (0, e2e_utils_1.nextTestSetup)({
        files: __dirname,
        nextConfig: {
            trailingSlash: true,
        },
    });
    (0, shared_tests_util_1.testShouldRedirect)(next, [
        ['/about', '/about/'],
        ['/catch-all/hello/world', '/catch-all/hello/world/'],
        ['/catch-all/hello.world/', '/catch-all/hello.world'],
    ]);
    (0, shared_tests_util_1.testShouldResolve)(next, [
        // visited url, expected page, expected router path
        ['/', '/index.js', '/'],
        ['/about/', '/about.js', '/about'],
        [
            '/catch-all/hello/world/',
            '/catch-all/[...slug].js',
            '/catch-all/[...slug]',
        ],
        ['/about/?hello=world', '/about.js', '/about'],
    ]);
    (0, shared_tests_util_1.testLinkShouldRewriteTo)(next, [
        ['/linker?href=/', '/'],
        ['/linker?href=/about', '/about/'],
        ['/linker?href=/about/', '/about/'],
        ['/linker?href=/about?hello=world', '/about/?hello=world'],
        ['/linker?href=/about/?hello=world', '/about/?hello=world'],
        ['/linker?href=/catch-all/hello/', '/catch-all/hello/'],
        ['/linker?href=/catch-all/hello.world/', '/catch-all/hello.world'],
    ]);
    (0, shared_tests_util_1.testExternalLinkShouldRewriteTo)(next, [
        [
            `/external-linker?href=${encodeURI('https://nextjs.org')}`,
            'https://nextjs.org',
        ],
        [
            `/external-linker?href=${encodeURI('https://nextjs.org/')}`,
            'https://nextjs.org/',
        ],
    ]);
    (isNextStart ? it : it.skip)('should have a trailing redirect in the routesmanifest', async () => {
        const manifest = await next.readJSON((0, path_1.join)('.next', 'routes-manifest.json'));
        expect(manifest).toEqual(expect.objectContaining({
            redirects: expect.arrayContaining([
                expect.objectContaining({
                    source: '/:file((?!\\.well-known(?:/.*)?)(?:[^/]+/)*[^/]+\\.\\w+)/',
                    destination: '/:file',
                    statusCode: 308,
                }),
                expect.objectContaining({
                    source: '/:notfile((?!\\.well-known(?:/.*)?)(?:[^/]+/)*[^/\\.]+)',
                    destination: '/:notfile/',
                    statusCode: 308,
                }),
            ]),
        }));
    });
});
