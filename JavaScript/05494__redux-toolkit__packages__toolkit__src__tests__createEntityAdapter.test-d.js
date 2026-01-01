"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const toolkit_1 = require("@reduxjs/toolkit");
function extractReducers(adapter) {
    const { selectId, sortComparer, getInitialState, getSelectors, ...rest } = adapter;
    return rest;
}
describe('type tests', () => {
    test('should be usable in a slice, with all the "reducer-like" functions', () => {
        const adapter = (0, toolkit_1.createEntityAdapter)();
        const slice = (0, toolkit_1.createSlice)({
            name: 'test',
            initialState: adapter.getInitialState(),
            reducers: {
                ...extractReducers(adapter),
            },
        });
        expectTypeOf(slice.actions.addOne).toMatchTypeOf();
        expectTypeOf(slice.actions.addMany).toMatchTypeOf();
        expectTypeOf(slice.actions.setAll).toMatchTypeOf();
        expectTypeOf(slice.actions.removeOne).toMatchTypeOf();
        expectTypeOf(slice.actions.addMany).not.toMatchTypeOf();
        expectTypeOf(slice.actions.setAll).not.toMatchTypeOf();
        expectTypeOf(slice.actions.removeOne).toMatchTypeOf();
        expectTypeOf(slice.actions.removeMany).toMatchTypeOf();
        expectTypeOf(slice.actions.removeMany).not.toMatchTypeOf();
        expectTypeOf(slice.actions.removeAll).toMatchTypeOf();
        expectTypeOf(slice.actions.updateOne).toMatchTypeOf();
        expectTypeOf(slice.actions.updateMany).not.toMatchTypeOf();
        expectTypeOf(slice.actions.upsertOne).toMatchTypeOf();
        expectTypeOf(slice.actions.updateMany).toMatchTypeOf();
        expectTypeOf(slice.actions.upsertOne).toMatchTypeOf();
        expectTypeOf(slice.actions.upsertMany).toMatchTypeOf();
        expectTypeOf(slice.actions.upsertMany).not.toMatchTypeOf();
    });
    test('should not be able to mix with a different EntityAdapter', () => {
        const adapter = (0, toolkit_1.createEntityAdapter)();
        const adapter2 = (0, toolkit_1.createEntityAdapter)();
        (0, toolkit_1.createSlice)({
            name: 'test',
            initialState: adapter.getInitialState(),
            reducers: {
                addOne: adapter.addOne,
                // @ts-expect-error
                addOne2: adapter2.addOne,
            },
        });
    });
    test('should be usable in a slice with extra properties', () => {
        const adapter = (0, toolkit_1.createEntityAdapter)();
        (0, toolkit_1.createSlice)({
            name: 'test',
            initialState: adapter.getInitialState({ extraData: 'test' }),
            reducers: {
                addOne: adapter.addOne,
            },
        });
    });
    test('should not be usable in a slice with an unfitting state', () => {
        const adapter = (0, toolkit_1.createEntityAdapter)();
        (0, toolkit_1.createSlice)({
            name: 'test',
            initialState: { somethingElse: '' },
            reducers: {
                // @ts-expect-error
                addOne: adapter.addOne,
            },
        });
    });
    test('should not be able to create an adapter unless the type has an Id or an idSelector is provided', () => {
        // @ts-expect-error
        const adapter = (0, toolkit_1.createEntityAdapter)();
        const adapter2 = (0, toolkit_1.createEntityAdapter)({
            selectId: (e) => e.value,
        });
    });
});
