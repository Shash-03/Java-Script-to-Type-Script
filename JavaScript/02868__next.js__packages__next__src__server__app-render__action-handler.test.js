"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const action_handler_1 = require("./action-handler");
describe('parseHostHeader', () => {
    it('should return correct host', () => {
        expect((0, action_handler_1.parseHostHeader)({})).toBe(undefined);
        expect((0, action_handler_1.parseHostHeader)({
            host: 'www.foo.com',
        })).toEqual({ type: 'host', value: 'www.foo.com' });
        expect((0, action_handler_1.parseHostHeader)({
            host: undefined,
            'x-forwarded-host': 'www.foo.com',
        })).toEqual({ type: 'x-forwarded-host', value: 'www.foo.com' });
        expect((0, action_handler_1.parseHostHeader)({
            host: 'www.foo.com',
            'x-forwarded-host': undefined,
        })).toEqual({ type: 'host', value: 'www.foo.com' });
    });
    it('should return x-forwarded-host over host header', () => {
        expect((0, action_handler_1.parseHostHeader)({
            host: 'www.foo.com',
            'x-forwarded-host': 'www.bar.com',
        })).toEqual({ type: 'x-forwarded-host', value: 'www.bar.com' });
    });
    it('should return correct x-forwarded-host when provided in array', () => {
        expect((0, action_handler_1.parseHostHeader)({
            host: 'www.foo.com',
            'x-forwarded-host': ['www.bar.com', 'www.baz.com'],
        })).toEqual({ type: 'x-forwarded-host', value: 'www.bar.com' });
        expect((0, action_handler_1.parseHostHeader)({
            host: 'www.foo.com',
            'x-forwarded-host': [],
        })).toEqual({ type: 'host', value: 'www.foo.com' });
        expect((0, action_handler_1.parseHostHeader)({
            host: 'www.foo.com',
            'x-forwarded-host': 'www.bar.com, www.baz.com',
        })).toEqual({ type: 'x-forwarded-host', value: 'www.bar.com' });
    });
    it('should return whichever matches provided origin', () => {
        expect((0, action_handler_1.parseHostHeader)({
            host: 'www.foo.com',
            'x-forwarded-host': ['www.bar.com', 'www.baz.com'],
        }, 'www.foo.com')).toEqual({ type: 'host', value: 'www.foo.com' });
        expect((0, action_handler_1.parseHostHeader)({
            host: 'www.foo.com',
            'x-forwarded-host': ['www.bar.com'],
        }, 'www.bar.com')).toEqual({ type: 'x-forwarded-host', value: 'www.bar.com' });
        expect((0, action_handler_1.parseHostHeader)({
            host: 'www.foo.com',
            'x-forwarded-host': 'www.bar.com, www.baz.com',
        }, 'www.bar.com')).toEqual({ type: 'x-forwarded-host', value: 'www.bar.com' });
    });
});
