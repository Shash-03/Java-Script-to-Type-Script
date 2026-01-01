"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const getDefaultMiddleware_1 = require("@internal/getDefaultMiddleware");
const toolkit_1 = require("@reduxjs/toolkit");
const getDefaultMiddleware = (0, getDefaultMiddleware_1.buildGetDefaultMiddleware)();
describe('type tests', () => {
    test('prepend single element', () => {
        const store = (0, toolkit_1.configureStore)({
            reducer: () => 0,
            middleware: (gDM) => gDM().prepend(middleware1),
        });
        expectTypeOf(store.dispatch('foo')).toBeNumber();
        expectTypeOf(store.dispatch(thunkCreator())).toEqualTypeOf();
        expectTypeOf(store.dispatch('foo')).not.toBeString();
    });
    test('prepend multiple (rest)', () => {
        const store = (0, toolkit_1.configureStore)({
            reducer: () => 0,
            middleware: (gDM) => gDM().prepend(middleware1, middleware2),
        });
        expectTypeOf(store.dispatch('foo')).toBeNumber();
        expectTypeOf(store.dispatch(5)).toBeString();
        expectTypeOf(store.dispatch(thunkCreator())).toEqualTypeOf();
        expectTypeOf(store.dispatch('foo')).not.toBeString();
    });
    test('prepend multiple (array notation)', () => {
        const store = (0, toolkit_1.configureStore)({
            reducer: () => 0,
            middleware: (gDM) => gDM().prepend([middleware1, middleware2]),
        });
        expectTypeOf(store.dispatch('foo')).toBeNumber();
        expectTypeOf(store.dispatch(5)).toBeString();
        expectTypeOf(store.dispatch(thunkCreator())).toEqualTypeOf();
        expectTypeOf(store.dispatch('foo')).not.toBeString();
    });
    test('concat single element', () => {
        const store = (0, toolkit_1.configureStore)({
            reducer: () => 0,
            middleware: (gDM) => gDM().concat(middleware1),
        });
        expectTypeOf(store.dispatch('foo')).toBeNumber();
        expectTypeOf(store.dispatch(thunkCreator())).toEqualTypeOf();
        expectTypeOf(store.dispatch('foo')).not.toBeString();
    });
    test('prepend multiple (rest)', () => {
        const store = (0, toolkit_1.configureStore)({
            reducer: () => 0,
            middleware: (gDM) => gDM().concat(middleware1, middleware2),
        });
        expectTypeOf(store.dispatch('foo')).toBeNumber();
        expectTypeOf(store.dispatch(5)).toBeString();
        expectTypeOf(store.dispatch(thunkCreator())).toEqualTypeOf();
        expectTypeOf(store.dispatch('foo')).not.toBeString();
    });
    test('concat multiple (array notation)', () => {
        const store = (0, toolkit_1.configureStore)({
            reducer: () => 0,
            middleware: (gDM) => gDM().concat([middleware1, middleware2]),
        });
        expectTypeOf(store.dispatch('foo')).toBeNumber();
        expectTypeOf(store.dispatch(5)).toBeString();
        expectTypeOf(store.dispatch(thunkCreator())).toEqualTypeOf();
        expectTypeOf(store.dispatch('foo')).not.toBeString();
    });
    test('concat and prepend', () => {
        const store = (0, toolkit_1.configureStore)({
            reducer: () => 0,
            middleware: (gDM) => gDM().concat(middleware1).prepend(middleware2),
        });
        expectTypeOf(store.dispatch('foo')).toBeNumber();
        expectTypeOf(store.dispatch(5)).toBeString();
        expectTypeOf(store.dispatch(thunkCreator())).toEqualTypeOf();
        expectTypeOf(store.dispatch('foo')).not.toBeString();
    });
    test('allows passing options to thunk', () => {
        const extraArgument = 42;
        const m2 = getDefaultMiddleware({
            thunk: false,
        });
        expectTypeOf(m2).toMatchTypeOf();
        const dummyMiddleware = (storeApi) => (next) => (action) => {
            return next(action);
        };
        const dummyMiddleware2 = (storeApi) => (next) => (action) => { };
        const testThunk = (dispatch, getState, extraArg) => {
            expect(extraArg).toBe(extraArgument);
        };
        const reducer = () => ({ counter: 123 });
        const store = (0, toolkit_1.configureStore)({
            reducer,
            middleware: (gDM) => {
                const middleware = gDM({
                    thunk: { extraArgument },
                    immutableCheck: false,
                    serializableCheck: false,
                    actionCreatorCheck: false,
                });
                const m3 = middleware.concat(dummyMiddleware, dummyMiddleware2);
                expectTypeOf(m3).toMatchTypeOf();
                return m3;
            },
        });
        expectTypeOf(store.dispatch).toMatchTypeOf();
        store.dispatch(testThunk);
    });
});
