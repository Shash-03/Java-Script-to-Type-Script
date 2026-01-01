"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const route_config_1 = require("../../src/routes/route-config");
const route_tree_1 = require("../../src/routes/route-tree");
describe('RouteTree', () => {
    let routeTree;
    beforeEach(() => {
        routeTree = new route_tree_1.RouteTree();
    });
    describe('toObject and fromObject', () => {
        it('should convert the route tree to a nested object and back', () => {
            routeTree.insert('/home', { redirectTo: '/home-page', renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/about', { redirectTo: '/about-page', renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/products/:id', { renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/api/details', {
                redirectTo: '/api/details-page',
                renderMode: route_config_1.RenderMode.Server,
            });
            const routeTreeObj = routeTree.toObject();
            expect(routeTreeObj).toEqual([
                { redirectTo: '/home-page', route: '/home', renderMode: route_config_1.RenderMode.Server },
                { redirectTo: '/about-page', route: '/about', renderMode: route_config_1.RenderMode.Server },
                { route: '/products/*', renderMode: route_config_1.RenderMode.Server },
                { redirectTo: '/api/details-page', route: '/api/details', renderMode: route_config_1.RenderMode.Server },
            ]);
            const newRouteTree = route_tree_1.RouteTree.fromObject(routeTreeObj);
            expect(newRouteTree.match('/home')).toEqual({
                redirectTo: '/home-page',
                route: '/home',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(newRouteTree.match('/about')).toEqual({
                redirectTo: '/about-page',
                route: '/about',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(newRouteTree.match('/products/123')).toEqual({
                route: '/products/*',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(newRouteTree.match('/api/details')).toEqual({
                redirectTo: '/api/details-page',
                route: '/api/details',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should handle complex route structures when converting to and from object', () => {
            routeTree.insert('/shop/categories/:category/products/:id', {
                redirectTo: '/shop/products',
                renderMode: route_config_1.RenderMode.Server,
            });
            routeTree.insert('/shop/cart', {
                redirectTo: '/shop/cart-page',
                renderMode: route_config_1.RenderMode.Server,
            });
            const routeTreeObj = routeTree.toObject();
            const newRouteTree = route_tree_1.RouteTree.fromObject(routeTreeObj);
            expect(newRouteTree.match('/shop/categories/electronics/products/123')).toEqual({
                redirectTo: '/shop/products',
                route: '/shop/categories/*/products/*',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(newRouteTree.match('/shop/cart')).toEqual({
                redirectTo: '/shop/cart-page',
                route: '/shop/cart',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should construct a RouteTree from a nested object representation', () => {
            const routeTreeObj = [
                { redirectTo: '/home-page', route: '/home', renderMode: route_config_1.RenderMode.Server },
                { redirectTo: '/about-page', route: '/about', renderMode: route_config_1.RenderMode.Server },
                {
                    redirectTo: '/api/details-page',
                    route: '/api/*/details',
                    renderMode: route_config_1.RenderMode.Server,
                },
            ];
            const newRouteTree = route_tree_1.RouteTree.fromObject(routeTreeObj);
            expect(newRouteTree.match('/home')).toEqual({
                redirectTo: '/home-page',
                route: '/home',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(newRouteTree.match('/about')).toEqual({
                redirectTo: '/about-page',
                route: '/about',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(newRouteTree.match('/api/users/details')).toEqual({
                redirectTo: '/api/details-page',
                route: '/api/*/details',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(newRouteTree.match('/nonexistent')).toBeUndefined();
        });
        it('should handle an empty RouteTree correctly', () => {
            const routeTreeObj = routeTree.toObject();
            expect(routeTreeObj).toEqual([]);
            const newRouteTree = route_tree_1.RouteTree.fromObject(routeTreeObj);
            expect(newRouteTree.match('/any-path')).toBeUndefined();
        });
    });
    describe('match', () => {
        it('should handle empty routes', () => {
            routeTree.insert('', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('')).toEqual({ route: '/', renderMode: route_config_1.RenderMode.Server });
        });
        it('should insert and match basic routes', () => {
            routeTree.insert('/home', { renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/about', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/home')).toEqual({ route: '/home', renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/about')).toEqual({ route: '/about', renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/contact')).toBeUndefined();
        });
        it('should handle wildcard segments', () => {
            routeTree.insert('/api/users', { renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/api/products', { renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/api/*/details', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/api/users')).toEqual({
                route: '/api/users',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(routeTree.match('/api/products')).toEqual({
                route: '/api/products',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(routeTree.match('/api/orders/details')).toEqual({
                route: '/api/*/details',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should handle catch all (double wildcard) segments', () => {
            routeTree.insert('/api/users', { renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/api/*/users/**', { renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/api/**', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/api/users')).toEqual({
                route: '/api/users',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(routeTree.match('/api/products')).toEqual({
                route: '/api/**',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(routeTree.match('/api/info/users/details')).toEqual({
                route: '/api/*/users/**',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(routeTree.match('/api/user/details')).toEqual({
                route: '/api/**',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('matches routes correctly with exact, wildcard, and double wildcard patterns', () => {
            const meta = { renderMode: route_config_1.RenderMode.Client };
            // Set up the route tree with various route configurations
            routeTree.insert('/', meta);
            routeTree.insert('/*', meta);
            routeTree.insert('/*/*', meta);
            routeTree.insert('/**', meta);
            routeTree.insert('/blog', meta);
            routeTree.insert('/blog/*', meta);
            // Test route matches for exact routes
            expect(routeTree.match('/')?.route).toBe('/');
            expect(routeTree.match('/blog')?.route).toBe('/blog');
            // Test route matches for single wildcard routes
            expect(routeTree.match('/something')?.route).toBe('/*');
            expect(routeTree.match('/blog/article')?.route).toBe('/blog/*');
            // Test route matches for multiple wildcard routes
            expect(routeTree.match('/something/another')?.route).toBe('/*/*');
            // Additional test for wildcard fallback
            expect(routeTree.match('/something')?.route).toBe('/*');
            // Test route matches for catch all double wildcard routes
            expect(routeTree.match('/something/another/nested')?.route).toBe('/**');
        });
        it('should prefer exact matches in case of conflicts', () => {
            routeTree.insert('/blog/*', { renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/blog/article', { redirectTo: 'blog', renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/blog/article')).toEqual({
                route: '/blog/article',
                redirectTo: 'blog',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should handle parameterized segments as wildcards', () => {
            routeTree.insert('/users/:id', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/users/123')).toEqual({
                route: '/users/*',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should handle complex route structures', () => {
            routeTree.insert('/shop/categories/:category', { renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/shop/categories/:category/products/:id', {
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(routeTree.match('/shop/categories/electronics')).toEqual({
                route: '/shop/categories/*',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(routeTree.match('/shop/categories/electronics/products/456')).toEqual({
                route: '/shop/categories/*/products/*',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should return undefined for unmatched routes', () => {
            routeTree.insert('/foo', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/bar')).toBeUndefined();
        });
        it('should handle multiple wildcards in a path', () => {
            routeTree.insert('/a/*/b/*/c', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/a/1/b/2/c')).toEqual({
                route: '/a/*/b/*/c',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should handle trailing slashes', () => {
            routeTree.insert('/foo/', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/foo')).toEqual({ route: '/foo', renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/foo/')).toEqual({ route: '/foo', renderMode: route_config_1.RenderMode.Server });
        });
        it('should handle case-sensitive matching', () => {
            routeTree.insert('/case', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/CASE')).toBeUndefined();
        });
        it('should handle routes with special characters', () => {
            routeTree.insert('/path with spaces', { renderMode: route_config_1.RenderMode.Server });
            routeTree.insert('/path/with/slashes', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/path with spaces')).toEqual({
                route: '/path with spaces',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(routeTree.match('/path/with/slashes')).toEqual({
                route: '/path/with/slashes',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should correctly match catch-all segments with a prefix', () => {
            routeTree.insert('/de/**', { renderMode: route_config_1.RenderMode.Server });
            expect(routeTree.match('/de')).toEqual({
                route: '/de/**',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
    });
});
