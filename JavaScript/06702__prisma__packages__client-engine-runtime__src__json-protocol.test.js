"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_runtime_utils_1 = require("@prisma/client-runtime-utils");
const json_protocol_1 = require("./json-protocol");
describe('deserializeJsonResponse', () => {
    test('primitives', () => {
        expect((0, json_protocol_1.deserializeJsonResponse)(1)).toBe(1);
        expect((0, json_protocol_1.deserializeJsonResponse)('foo')).toBe('foo');
        expect((0, json_protocol_1.deserializeJsonResponse)(null)).toBe(null);
        expect((0, json_protocol_1.deserializeJsonResponse)(false)).toBe(false);
    });
    test('Date', () => {
        const value = (0, json_protocol_1.deserializeJsonResponse)({ $type: 'DateTime', value: '1980-01-02T00:00:00.000Z' });
        expect(value).toBeInstanceOf(Date);
        expect(value).toEqual(new Date('1980-01-02T00:00:00.000Z'));
    });
    test('BigInt', () => {
        const value = (0, json_protocol_1.deserializeJsonResponse)({ $type: 'BigInt', value: '123' });
        expect(value).toBe(123n);
    });
    test('Bytes', () => {
        const value = (0, json_protocol_1.deserializeJsonResponse)({ $type: 'Bytes', value: 'aGVsbG8gd29ybGQ=' });
        expect(value).toBeInstanceOf(Uint8Array);
        expect(value).toEqual(new Uint8Array(Buffer.from('hello world')));
    });
    test('Decimal', () => {
        const value = (0, json_protocol_1.deserializeJsonResponse)({ $type: 'Decimal', value: '123.45' });
        expect(value).toBeInstanceOf(client_runtime_utils_1.Decimal);
        expect(value).toEqual(new client_runtime_utils_1.Decimal('123.45'));
    });
    test('Json', () => {
        const value = (0, json_protocol_1.deserializeJsonResponse)({ $type: 'Json', value: '{"foo":123}' });
        expect(value).toEqual({ foo: 123 });
    });
    test('object', () => {
        expect((0, json_protocol_1.deserializeJsonResponse)({
            name: 'John',
            height: 173.45,
            money: { $type: 'Decimal', value: '123.45' },
            profile: {
                birthday: { $type: 'DateTime', value: '1980-01-02T00:00:00.000Z' },
            },
        })).toEqual({
            name: 'John',
            height: 173.45,
            money: new client_runtime_utils_1.Decimal('123.45'),
            profile: {
                birthday: new Date('1980-01-02T00:00:00.000Z'),
            },
        });
    });
    test('array', () => {
        expect((0, json_protocol_1.deserializeJsonResponse)(['foo', 123, { $type: 'BigInt', value: '123' }])).toEqual(['foo', 123, 123n]);
    });
});
