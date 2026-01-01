"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const forward_logs_utils_1 = require("./forward-logs-utils");
const safeStringify = (data) => (0, forward_logs_utils_1.logStringify)((0, forward_logs_utils_1.preLogSerializationClone)(data));
describe('forward-logs serialization', () => {
    describe('safeClone', () => {
        it('should handle primitive values and null', () => {
            expect((0, forward_logs_utils_1.preLogSerializationClone)(42)).toBe(42);
            expect((0, forward_logs_utils_1.preLogSerializationClone)('hello')).toBe('hello');
            expect((0, forward_logs_utils_1.preLogSerializationClone)(true)).toBe(true);
            expect((0, forward_logs_utils_1.preLogSerializationClone)(null)).toBe(null);
            expect((0, forward_logs_utils_1.preLogSerializationClone)(undefined)).toBe('__next_tagged_undefined');
        });
        it('should handle circular references', () => {
            const obj = { a: 1 };
            obj.self = obj;
            const cloned = (0, forward_logs_utils_1.preLogSerializationClone)(obj);
            expect(cloned.a).toBe(1);
            expect(cloned.self).toBe(cloned);
        });
        it('should handle promises', () => {
            const promise = Promise.resolve(42);
            expect((0, forward_logs_utils_1.preLogSerializationClone)(promise)).toBe('Promise {}');
        });
        it('should handle arrays', () => {
            const arr = [1, 'test', undefined, null];
            const cloned = (0, forward_logs_utils_1.preLogSerializationClone)(arr);
            expect(cloned).toEqual([1, 'test', '__next_tagged_undefined', null]);
        });
        it('should handle plain objects', () => {
            const obj = { a: 1, b: undefined, c: 'test' };
            const cloned = (0, forward_logs_utils_1.preLogSerializationClone)(obj);
            expect(cloned).toEqual({ a: 1, b: '__next_tagged_undefined', c: 'test' });
        });
        it('should handle objects with getters that throw', () => {
            const obj = {
                normalProp: 'works',
                get throwingGetter() {
                    throw new Error('Getter throws');
                },
            };
            const cloned = (0, forward_logs_utils_1.preLogSerializationClone)(obj);
            expect(cloned.normalProp).toBe('works');
            expect(cloned.throwingGetter).toBe('[Unable to view]');
        });
        it('should handle non-plain objects as toString', () => {
            const date = new Date('2023-01-01');
            const regex = /test/gi;
            const error = new Error('Test error');
            expect((0, forward_logs_utils_1.preLogSerializationClone)(date)).toBe('[object Date]');
            expect((0, forward_logs_utils_1.preLogSerializationClone)(regex)).toBe('[object RegExp]');
            expect((0, forward_logs_utils_1.preLogSerializationClone)(error)).toBe('[object Error]');
        });
        it('should handle array items that throw', () => {
            const throwingProxy = new Proxy({}, {
                get() {
                    throw new Error('Proxy throws');
                },
            });
            const arr = [1, throwingProxy, 'normal'];
            const cloned = (0, forward_logs_utils_1.preLogSerializationClone)(arr);
            expect(cloned).toEqual([1, '[Unable to view]', 'normal']);
        });
    });
    describe('logStringify', () => {
        it('should stringify safe cloned data', () => {
            expect(safeStringify(42)).toBe('42');
            expect(safeStringify('hello')).toBe('"hello"');
            expect(safeStringify(null)).toBe('null');
            expect(safeStringify(undefined)).toBe(`"__next_tagged_undefined"`);
        });
        it('should handle objects with circular references', () => {
            const obj = { a: 1 };
            obj.self = obj;
            const result = safeStringify(obj);
            expect(typeof result).toBe('string');
            expect(result).toContain('"a":1');
        });
        it('should return UNAVAILABLE_MARKER on stringify failure', () => {
            const problematicData = {
                toJSON() {
                    throw new Error('toJSON throws');
                },
            };
            const result = safeStringify(problematicData);
            expect(result).toBe(`"[Unable to view]"`);
        });
    });
});
