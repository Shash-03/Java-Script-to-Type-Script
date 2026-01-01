"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const receive_logs_1 = require("./receive-logs");
describe('stripFormatSpecifiers', () => {
    it('should only process when first arg is string containing %', () => {
        expect((0, receive_logs_1.stripFormatSpecifiers)([])).toEqual([]);
        expect((0, receive_logs_1.stripFormatSpecifiers)([123])).toEqual([123]);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['no percent'])).toEqual(['no percent']);
    });
    it('should replace format specifiers with their arguments', () => {
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%s', 'string'])).toEqual(['string']);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['Hello %s', 'world'])).toEqual([
            'Hello world',
        ]);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%d', 42])).toEqual(['42']);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%i', 123])).toEqual(['123']);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%f', 3.14])).toEqual(['3.14']);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%o', { a: 1 }])).toEqual(['{ a: 1 }']);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%O', { a: 1 }])).toEqual(['{ a: 1 }']);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%j', { a: 1 }])).toEqual(['{ a: 1 }']);
    });
    it('should strip CSS styling from %c format specifier', () => {
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%c', 'css'])).toEqual(['']);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%cStyled text', 'color: red'])).toEqual([
            'Styled text',
        ]);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%cError: %s', 'color: red', 'Something failed'])).toEqual(['Error: Something failed']);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%cRed %cBlue', 'color: red', 'color: blue'])).toEqual(['Red Blue']);
        expect((0, receive_logs_1.stripFormatSpecifiers)([
            '%cDownload the React DevTools for a better development experience: https://react.dev/link/react-devtools',
            'font-weight:bold',
        ])).toEqual([
            'Download the React DevTools for a better development experience: https://react.dev/link/react-devtools',
        ]);
        expect((0, receive_logs_1.stripFormatSpecifiers)([
            '%cStyled %s text %d',
            'color: red',
            'interpolated',
            42,
        ])).toEqual(['Styled interpolated text 42']);
    });
    it('should handle escaped percent signs', () => {
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%%'])).toEqual(['%']);
        expect((0, receive_logs_1.stripFormatSpecifiers)(['100%%', 'unused'])).toEqual([
            '100%',
            'unused',
        ]);
    });
    it('should preserve excess arguments after all specifiers consumed', () => {
        expect((0, receive_logs_1.stripFormatSpecifiers)(['%s', 'used', 'excess1', 'excess2'])).toEqual(['used', 'excess1', 'excess2']);
    });
    it('should handle % at end of string', () => {
        expect((0, receive_logs_1.stripFormatSpecifiers)(['ends with %'])).toEqual(['ends with %']);
    });
});
