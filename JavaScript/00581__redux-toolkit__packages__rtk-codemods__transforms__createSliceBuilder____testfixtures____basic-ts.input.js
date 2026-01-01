"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTodo = exports.incrementAsync = exports.todoAdapter = void 0;
const toolkit_1 = require("@reduxjs/toolkit");
exports.todoAdapter = (0, toolkit_1.createEntityAdapter)();
const todoInitialState = exports.todoAdapter.getInitialState();
const fetchCount = (amount = 1) => {
    return new Promise((resolve) => setTimeout(() => resolve({ data: amount }), 500));
};
exports.incrementAsync = (0, toolkit_1.createAsyncThunk)('counter/fetchCount', async (amount) => {
    const response = await fetchCount(amount);
    return response.data;
});
const { addOne } = exports.todoAdapter;
const todoSlice = (0, toolkit_1.createSlice)({
    name: 'todo',
    initialState: todoInitialState,
    reducers: {
        deleteTodo: exports.todoAdapter.removeOne
    },
    extraReducers: {
        [exports.incrementAsync.pending]: (state, action) => {
            // stuff
        },
        [exports.incrementAsync.rejected]: exports.todoAdapter.removeAll,
        [exports.incrementAsync.fulfilled](state, action) {
            // stuff
        },
        todoAdded: exports.todoAdapter.addOne,
        [todoAdded1a]: (state, action) => {
            // stuff
        },
        [todoAdded1b]: (state, action) => action.payload,
        [todoAdded1c + 'test']: (state, action) => {
            // stuff
        },
        [todoAdded1d](state, action) {
            // stuff
        },
        [todoAdded1e]: function (state, action) {
            // stuff
        },
        todoAdded1f: (state, action) => {
            //stuff
        },
        [todoAdded1g]: addOne,
        todoAdded1h: exports.todoAdapter.addOne,
    }
});
exports.deleteTodo = todoSlice.actions.deleteTodo;
const counterInitialState = {
    value: 0,
    status: 'idle'
};
const counterSlice = (0, toolkit_1.createSlice)({
    name: 'counter',
    initialState: counterInitialState,
    extraReducers: {
        [exports.deleteTodo](state, action) {
            // stuff
        }
    }
});
