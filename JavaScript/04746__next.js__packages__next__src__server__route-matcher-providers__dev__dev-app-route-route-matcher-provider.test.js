"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const route_kind_1 = require("../../route-kind");
const dev_app_route_route_matcher_provider_1 = require("./dev-app-route-route-matcher-provider");
describe.each(['webpack', 'turbopack'])('DevAppRouteRouteMatcher %s', (bundler) => {
    const isTurbopack = bundler === 'turbopack';
    const dir = '<root>';
    const extensions = ['ts', 'tsx', 'js', 'jsx'];
    it('returns no routes with an empty filesystem', async () => {
        const reader = { read: jest.fn(() => []) };
        const matcher = new dev_app_route_route_matcher_provider_1.DevAppRouteRouteMatcherProvider(dir, extensions, reader, isTurbopack);
        const matchers = await matcher.matchers();
        expect(matchers).toHaveLength(0);
        expect(reader.read).toHaveBeenCalledWith(dir);
    });
    describe('filename matching', () => {
        it.each([
            {
                files: [`${dir}/some/other/route.ts`],
                route: {
                    kind: route_kind_1.RouteKind.APP_ROUTE,
                    pathname: '/some/other',
                    filename: `${dir}/some/other/route.ts`,
                    page: '/some/other/route',
                    bundlePath: 'app/some/other/route',
                },
            },
            {
                files: [`${dir}/route.ts`],
                route: {
                    kind: route_kind_1.RouteKind.APP_ROUTE,
                    pathname: '/',
                    filename: `${dir}/route.ts`,
                    page: '/route',
                    bundlePath: 'app/route',
                },
            },
            {
                files: [`${dir}/%5Fnotignored/route.ts`],
                route: {
                    kind: route_kind_1.RouteKind.APP_ROUTE,
                    pathname: '/_notignored',
                    filename: `${dir}/%5Fnotignored/route.ts`,
                    page: `/${isTurbopack ? '_' : '%5F'}notignored/route`,
                    bundlePath: `app/${isTurbopack ? '_' : '%5F'}notignored/route`,
                },
            },
        ])("matches the '$route.page' route specified with the provided files", async ({ files, route }) => {
            console.log({ files });
            const reader = {
                read: jest.fn(() => [
                    ...extensions.map((ext) => `${dir}/some/page.${ext}`),
                    ...extensions.map((ext) => `${dir}/api/other.${ext}`),
                    ...files,
                ]),
            };
            const matcher = new dev_app_route_route_matcher_provider_1.DevAppRouteRouteMatcherProvider(dir, extensions, reader, isTurbopack);
            const matchers = await matcher.matchers();
            expect(matchers).toHaveLength(1);
            expect(reader.read).toHaveBeenCalledWith(dir);
            expect(matchers[0].definition).toEqual(route);
        });
    });
});
