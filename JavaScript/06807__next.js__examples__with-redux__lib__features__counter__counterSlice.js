"use strict";
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
exports.incrementIfOdd = exports.selectStatus = exports.selectCount = exports.incrementAsync = exports.incrementByAmount = exports.increment = exports.decrement = exports.counterSlice = void 0;
const createAppSlice_1 = require("@/lib/createAppSlice");
const counterAPI_1 = require("./counterAPI");
const initialState = {
    value: 0,
    status: "idle",
};
// If you are not using async thunks you can use the standalone `createSlice`.
exports.counterSlice = (0, createAppSlice_1.createAppSlice)({
    name: "counter",
    // `createSlice` will infer the state type from the `initialState` argument
    initialState,
    // The `reducers` field lets us define reducers and generate associated actions
    reducers: (create) => ({
        increment: create.reducer((state) => {
            // Redux Toolkit allows us to write "mutating" logic in reducers. It
            // doesn't actually mutate the state because it uses the Immer library,
            // which detects changes to a "draft state" and produces a brand new
            // immutable state based off those changes
            state.value += 1;
        }),
        decrement: create.reducer((state) => {
            state.value -= 1;
        }),
        // Use the `PayloadAction` type to declare the contents of `action.payload`
        incrementByAmount: create.reducer((state, action) => {
            state.value += action.payload;
        }),
        // The function below is called a thunk and allows us to perform async logic. It
        // can be dispatched like a regular action: `dispatch(incrementAsync(10))`. This
        // will call the thunk with the `dispatch` function as the first argument. Async
        // code can then be executed and other actions can be dispatched. Thunks are
        // typically used to make async requests.
        incrementAsync: create.asyncThunk(async (amount) => {
            const response = await (0, counterAPI_1.fetchCount)(amount);
            // The value we return becomes the `fulfilled` action payload
            return response.data;
        }, {
            pending: (state) => {
                state.status = "loading";
            },
            fulfilled: (state, action) => {
                state.status = "idle";
                state.value += action.payload;
            },
            rejected: (state) => {
                state.status = "failed";
            },
        }),
    }),
    // You can define your selectors here. These selectors receive the slice
    // state as their first argument.
    selectors: {
        selectCount: (counter) => counter.value,
        selectStatus: (counter) => counter.status,
    },
});
// Action creators are generated for each case reducer function.
_a = exports.counterSlice.actions, exports.decrement = _a.decrement, exports.increment = _a.increment, exports.incrementByAmount = _a.incrementByAmount, exports.incrementAsync = _a.incrementAsync;
// Selectors returned by `slice.selectors` take the root state as their first argument.
_b = exports.counterSlice.selectors, exports.selectCount = _b.selectCount, exports.selectStatus = _b.selectStatus;
// We can also write thunks by hand, which may contain both sync and async logic.
// Here's an example of conditionally dispatching actions based on current state.
const incrementIfOdd = (amount) => (dispatch, getState) => {
    const currentValue = (0, exports.selectCount)(getState());
    if (currentValue % 2 === 1 || currentValue % 2 === -1) {
        dispatch((0, exports.incrementByAmount)(amount));
    }
};
exports.incrementIfOdd = incrementIfOdd;
