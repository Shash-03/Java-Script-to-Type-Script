"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const driver_1 = require("../src/driver");
describe('isLocalhost', () => {
    it('should return true for localhost HTTP URLs', () => {
        expect((0, driver_1.isLocalhost)('http://localhost')).toBe(true);
        expect((0, driver_1.isLocalhost)('http://localhost/')).toBe(true);
        expect((0, driver_1.isLocalhost)('http://localhost:8080')).toBe(true);
        expect((0, driver_1.isLocalhost)('http://localhost:8080/')).toBe(true);
        expect((0, driver_1.isLocalhost)('http://localhost:3000/app')).toBe(true);
    });
    it('should return true for localhost HTTPS URLs', () => {
        expect((0, driver_1.isLocalhost)('https://localhost')).toBe(true);
        expect((0, driver_1.isLocalhost)('https://localhost/')).toBe(true);
        expect((0, driver_1.isLocalhost)('https://localhost:8080')).toBe(true);
        expect((0, driver_1.isLocalhost)('https://localhost:8080/')).toBe(true);
        expect((0, driver_1.isLocalhost)('https://localhost:3000/app')).toBe(true);
    });
    it('should return true for IPv6 localhost URLs', () => {
        expect((0, driver_1.isLocalhost)('http://[::1]')).toBe(true);
        expect((0, driver_1.isLocalhost)('http://[::1]/')).toBe(true);
        expect((0, driver_1.isLocalhost)('http://[::1]:8080')).toBe(true);
        expect((0, driver_1.isLocalhost)('https://[::1]:8080/')).toBe(true);
        expect((0, driver_1.isLocalhost)('[::1]:3000/path')).toBe(true);
    });
    it('should return true for IPv4 localhost (127.x.x.x) URLs', () => {
        expect((0, driver_1.isLocalhost)('http://127.0.0.1')).toBe(true);
        expect((0, driver_1.isLocalhost)('http://127.0.0.1/')).toBe(true);
        expect((0, driver_1.isLocalhost)('http://127.0.0.1:8080')).toBe(true);
        expect((0, driver_1.isLocalhost)('https://127.0.0.1:3000/app')).toBe(true);
        expect((0, driver_1.isLocalhost)('http://127.1.2.3:8080')).toBe(true);
        expect((0, driver_1.isLocalhost)('127.0.0.1:5000/test')).toBe(true);
    });
    it('should return true for URLs without protocol', () => {
        expect((0, driver_1.isLocalhost)('localhost')).toBe(true);
        expect((0, driver_1.isLocalhost)('localhost:8080')).toBe(true);
        expect((0, driver_1.isLocalhost)('localhost/path')).toBe(true);
        expect((0, driver_1.isLocalhost)('127.0.0.1')).toBe(true);
        expect((0, driver_1.isLocalhost)('[::1]:8080')).toBe(true);
    });
    it('should return false for non-localhost URLs', () => {
        expect((0, driver_1.isLocalhost)('http://example.com')).toBe(false);
        expect((0, driver_1.isLocalhost)('https://angular.dev')).toBe(false);
        expect((0, driver_1.isLocalhost)('http://192.168.1.1')).toBe(false);
        expect((0, driver_1.isLocalhost)('https://10.0.0.1:8080')).toBe(false);
        expect((0, driver_1.isLocalhost)('http://google.com')).toBe(false);
    });
    it('should return false for localhost-like domains that are not actual localhost', () => {
        expect((0, driver_1.isLocalhost)('http://mylocalhost.com')).toBe(false);
        expect((0, driver_1.isLocalhost)('https://sub.localhost.domain.com')).toBe(false);
        expect((0, driver_1.isLocalhost)('https://notlocalhost.com')).toBe(false);
        expect((0, driver_1.isLocalhost)('http://localhost.example.com')).toBe(false);
        expect((0, driver_1.isLocalhost)('fake-localhost.net')).toBe(false);
    });
    it('should return false for malformed URLs', () => {
        expect((0, driver_1.isLocalhost)('')).toBe(false);
        expect((0, driver_1.isLocalhost)('not-a-url')).toBe(false);
        expect((0, driver_1.isLocalhost)('http://')).toBe(false);
    });
    it('should handle edge cases correctly', () => {
        expect((0, driver_1.isLocalhost)('localhost/')).toBe(true);
        expect((0, driver_1.isLocalhost)('localhost:80/')).toBe(true);
        expect((0, driver_1.isLocalhost)('127.0.0.1/')).toBe(true);
        expect((0, driver_1.isLocalhost)('[::1]/')).toBe(true);
        expect((0, driver_1.isLocalhost)('http://localhost/very/long/path')).toBe(true);
        expect((0, driver_1.isLocalhost)('https://127.0.0.1:443/api/endpoint')).toBe(true);
    });
    it('should properly handle word boundaries for localhost', () => {
        expect((0, driver_1.isLocalhost)('http://mylocalhost.com')).toBe(false);
        expect((0, driver_1.isLocalhost)('https://sublocalhost.org')).toBe(false);
        expect((0, driver_1.isLocalhost)('notlocalhost.net')).toBe(false);
        expect((0, driver_1.isLocalhost)('http://localhost')).toBe(true);
        expect((0, driver_1.isLocalhost)('localhost:3000')).toBe(true);
    });
});
