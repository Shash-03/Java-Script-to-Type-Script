"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const utils_1 = require("@internal/query/utils");
afterAll(() => {
    vitest_1.vi.restoreAllMocks();
});
describe('isOnline', () => {
    test('Assumes online=true in a node env', () => {
        vitest_1.vi.spyOn(window, 'navigator', 'get').mockImplementation(() => undefined);
        expect(navigator).toBeUndefined();
        expect((0, utils_1.isOnline)()).toBe(true);
    });
    test('Returns false if navigator isOnline=false', () => {
        vitest_1.vi.spyOn(window, 'navigator', 'get').mockImplementation(() => ({ onLine: false }));
        expect((0, utils_1.isOnline)()).toBe(false);
    });
    test('Returns true if navigator isOnline=true', () => {
        vitest_1.vi.spyOn(window, 'navigator', 'get').mockImplementation(() => ({ onLine: true }));
        expect((0, utils_1.isOnline)()).toBe(true);
    });
});
describe('isDocumentVisible', () => {
    test('Assumes true when in a non-browser env', () => {
        vitest_1.vi.spyOn(window, 'document', 'get').mockImplementation(() => undefined);
        expect(window.document).toBeUndefined();
        expect((0, utils_1.isDocumentVisible)()).toBe(true);
    });
    test('Returns false when hidden=true', () => {
        vitest_1.vi.spyOn(window, 'document', 'get').mockImplementation(() => ({ visibilityState: 'hidden' }));
        expect((0, utils_1.isDocumentVisible)()).toBe(false);
    });
    test('Returns true when visibilityState=prerender', () => {
        vitest_1.vi.spyOn(window, 'document', 'get').mockImplementation(() => ({ visibilityState: 'prerender' }));
        expect(document.visibilityState).toBe('prerender');
        expect((0, utils_1.isDocumentVisible)()).toBe(true);
    });
    test('Returns true when visibilityState=visible', () => {
        vitest_1.vi.spyOn(window, 'document', 'get').mockImplementation(() => ({ visibilityState: 'visible' }));
        expect(document.visibilityState).toBe('visible');
        expect((0, utils_1.isDocumentVisible)()).toBe(true);
    });
    test('Returns true when visibilityState=undefined', () => {
        vitest_1.vi.spyOn(window, 'document', 'get').mockImplementation(() => ({ visibilityState: undefined }));
        expect(document.visibilityState).toBeUndefined();
        expect((0, utils_1.isDocumentVisible)()).toBe(true);
    });
});
describe('joinUrls', () => {
    test.each([
        ['/api/', '/banana', '/api/banana'],
        ['/api/', 'banana', '/api/banana'],
        ['/api', '/banana', '/api/banana'],
        ['/api', 'banana', '/api/banana'],
        ['', '/banana', '/banana'],
        ['', 'banana', 'banana'],
        ['api', '?a=1', 'api?a=1'],
        ['api/', '?a=1', 'api/?a=1'],
        ['api', 'banana?a=1', 'api/banana?a=1'],
        ['api/', 'banana?a=1', 'api/banana?a=1'],
        ['https://example.com/api', 'banana', 'https://example.com/api/banana'],
        ['https://example.com/api', '/banana', 'https://example.com/api/banana'],
        ['https://example.com/api/', 'banana', 'https://example.com/api/banana'],
        ['https://example.com/api/', '/banana', 'https://example.com/api/banana'],
        ['https://example.com/api/', 'https://example.org', 'https://example.org'],
        ['https://example.com/api/', '//example.org', '//example.org'],
    ])('%s and %s join to %s', (base, url, expected) => {
        expect((0, utils_1.joinUrls)(base, url)).toBe(expected);
    });
});
