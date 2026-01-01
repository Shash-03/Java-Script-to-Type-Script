"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const toolkit_1 = require("@reduxjs/toolkit");
const react_1 = require("@reduxjs/toolkit/query/react");
const react_2 = require("@testing-library/react");
const msw_1 = require("msw");
const React = __importStar(require("react"));
const react_redux_1 = require("react-redux");
const helpers_1 = require("../../tests/utils/helpers");
const MyContext = React.createContext(null);
describe('buildCreateApi', () => {
    test('Works with all hooks provided', async () => {
        const customCreateApi = (0, react_1.buildCreateApi)((0, react_1.coreModule)(), (0, react_1.reactHooksModule)({
            hooks: {
                useDispatch: (0, react_redux_1.createDispatchHook)(MyContext),
                useSelector: (0, react_redux_1.createSelectorHook)(MyContext),
                useStore: (0, react_redux_1.createStoreHook)(MyContext),
            },
        }));
        const api = customCreateApi({
            baseQuery: async (arg) => {
                await (0, msw_1.delay)(150);
                return {
                    data: arg?.body ? { ...arg.body } : {},
                };
            },
            endpoints: (build) => ({
                getUser: build.query({
                    query: () => ({
                        body: { name: 'Timmy' },
                    }),
                }),
            }),
        });
        let getRenderCount = () => 0;
        const storeRef = (0, helpers_1.setupApiStore)(api, {}, { withoutTestLifecycles: true });
        // Copy of 'useQuery hook basic render count assumptions' from `buildHooks.test.tsx`
        function User() {
            const { isFetching } = api.endpoints.getUser.useQuery(1);
            getRenderCount = (0, helpers_1.useRenderCounter)();
            return (<div>
          <div data-testid="isFetching">{String(isFetching)}</div>
        </div>);
        }
        function Wrapper({ children }) {
            return (<react_redux_1.Provider store={storeRef.store} context={MyContext}>
          {children}
        </react_redux_1.Provider>);
        }
        (0, react_2.render)(<User />, { wrapper: Wrapper });
        // By the time this runs, the initial render will happen, and the query
        //  will start immediately running by the time we can expect this
        expect(getRenderCount()).toBe(2);
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isFetching').textContent).toBe('false'));
        expect(getRenderCount()).toBe(3);
    });
    test("Throws an error if you don't provide all hooks", async () => {
        const callBuildCreateApi = () => {
            const customCreateApi = (0, react_1.buildCreateApi)((0, react_1.coreModule)(), (0, react_1.reactHooksModule)({
                // @ts-ignore
                hooks: {
                    useDispatch: (0, react_redux_1.createDispatchHook)(MyContext),
                    useSelector: (0, react_redux_1.createSelectorHook)(MyContext),
                },
            }));
        };
        expect(callBuildCreateApi).toThrowErrorMatchingInlineSnapshot(`
      [Error: When using custom hooks for context, all 3 hooks need to be provided: useDispatch, useSelector, useStore.
      Hook useStore was either not provided or not a function.]
    `);
    });
    test('allows passing createSelector instance', async () => {
        const memoize = vi.fn(toolkit_1.lruMemoize);
        const createSelector = (0, toolkit_1.createSelectorCreator)(memoize);
        const createApi = (0, react_1.buildCreateApi)((0, react_1.coreModule)({ createSelector }), (0, react_1.reactHooksModule)({ createSelector }));
        const api = createApi({
            baseQuery: async (arg) => {
                await (0, msw_1.delay)(150);
                return {
                    data: arg?.body ? { ...arg.body } : {},
                };
            },
            endpoints: (build) => ({
                getUser: build.query({
                    query: () => ({
                        body: { name: 'Timmy' },
                    }),
                }),
            }),
        });
        const storeRef = (0, helpers_1.setupApiStore)(api, {}, { withoutTestLifecycles: true });
        await storeRef.store.dispatch(api.endpoints.getUser.initiate(1));
        const selectUser = api.endpoints.getUser.select(1);
        expect(selectUser(storeRef.store.getState()).data).toEqual({
            name: 'Timmy',
        });
        expect(memoize).toHaveBeenCalledTimes(4);
        memoize.mockClear();
        function User() {
            const { isFetching } = api.endpoints.getUser.useQuery(1);
            return (<div>
          <div data-testid="isFetching">{String(isFetching)}</div>
        </div>);
        }
        function Wrapper({ children }) {
            return <react_redux_1.Provider store={storeRef.store}>{children}</react_redux_1.Provider>;
        }
        (0, react_2.render)(<User />, { wrapper: Wrapper });
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isFetching').textContent).toBe('false'));
        // select() + selectFromResult
        expect(memoize).toHaveBeenCalledTimes(8);
    });
});
