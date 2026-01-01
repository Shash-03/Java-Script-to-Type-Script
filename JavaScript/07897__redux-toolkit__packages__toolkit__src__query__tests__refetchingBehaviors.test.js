"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = require("@reduxjs/toolkit/query/react");
const react_2 = require("@testing-library/react");
const msw_1 = require("msw");
const helpers_1 = require("../../tests/utils/helpers");
// Just setup a temporary in-memory counter for tests that `getIncrementedAmount`.
// This can be used to test how many renders happen due to data changes or
// the refetching behavior of components.
let amount = 0;
const defaultApi = (0, react_1.createApi)({
    baseQuery: async (arg) => {
        await (0, msw_1.delay)(150);
        if ('amount' in arg?.body) {
            amount += 1;
        }
        return {
            data: arg?.body
                ? { ...arg.body, ...(amount ? { amount } : {}) }
                : undefined,
        };
    },
    endpoints: (build) => ({
        getIncrementedAmount: build.query({
            query: () => ({
                url: '',
                body: {
                    amount,
                },
            }),
        }),
    }),
    refetchOnFocus: true,
    refetchOnReconnect: true,
});
const storeRef = (0, helpers_1.setupApiStore)(defaultApi);
const getIncrementedAmountState = () => storeRef.store.getState().api.queries['getIncrementedAmount(undefined)'];
afterEach(() => {
    amount = 0;
});
describe('refetchOnFocus tests', () => {
    test('useQuery hook respects refetchOnFocus: true when set in createApi options', async () => {
        let data, isLoading, isFetching;
        function User() {
            ;
            ({ data, isFetching, isLoading } =
                defaultApi.endpoints.getIncrementedAmount.useQuery());
            return (<div>
          <div data-testid="isLoading">{String(isLoading)}</div>
          <div data-testid="isFetching">{String(isFetching)}</div>
          <div data-testid="amount">{String(data?.amount)}</div>
        </div>);
        }
        (0, react_2.render)(<User />, { wrapper: storeRef.wrapper });
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('1'));
        react_2.fireEvent.focus(window);
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('2'));
    });
    test('useQuery hook respects refetchOnFocus: false from a hook and overrides createApi defaults', async () => {
        let data, isLoading, isFetching;
        function User() {
            ;
            ({ data, isFetching, isLoading } =
                defaultApi.endpoints.getIncrementedAmount.useQuery(undefined, {
                    refetchOnFocus: false,
                }));
            return (<div>
          <div data-testid="isLoading">{String(isLoading)}</div>
          <div data-testid="isFetching">{String(isFetching)}</div>
          <div data-testid="amount">{String(data?.amount)}</div>
        </div>);
        }
        (0, react_2.render)(<User />, { wrapper: storeRef.wrapper });
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('1'));
        react_2.fireEvent.focus(window);
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('1'));
    });
    test('useQuery hook prefers refetchOnFocus: true when multiple components have different configurations', async () => {
        let data, isLoading, isFetching;
        function User() {
            ;
            ({ data, isFetching, isLoading } =
                defaultApi.endpoints.getIncrementedAmount.useQuery(undefined, {
                    refetchOnFocus: false,
                }));
            return (<div>
          <div data-testid="isLoading">{String(isLoading)}</div>
          <div data-testid="isFetching">{String(isFetching)}</div>
          <div data-testid="amount">{String(data?.amount)}</div>
        </div>);
        }
        function UserWithRefetchTrue() {
            ;
            ({ data, isFetching, isLoading } =
                defaultApi.endpoints.getIncrementedAmount.useQuery(undefined, {
                    refetchOnFocus: true,
                }));
            return <div />;
        }
        (0, react_2.render)(<div>
        <User />
        <UserWithRefetchTrue />
      </div>, { wrapper: storeRef.wrapper });
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('1'));
        react_2.fireEvent.focus(window);
        expect(react_2.screen.getByTestId('isLoading').textContent).toBe('false');
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isFetching').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isFetching').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('2'));
    });
    test('useQuery hook cleans data if refetch without active subscribers', async () => {
        let data, isLoading, isFetching;
        function User() {
            ;
            ({ data, isFetching, isLoading } =
                defaultApi.endpoints.getIncrementedAmount.useQuery(undefined, {
                    refetchOnFocus: true,
                }));
            return (<div>
          <div data-testid="isLoading">{String(isLoading)}</div>
          <div data-testid="isFetching">{String(isFetching)}</div>
          <div data-testid="amount">{String(data?.amount)}</div>
        </div>);
        }
        const { unmount } = (0, react_2.render)(<User />, { wrapper: storeRef.wrapper });
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('1'));
        unmount();
        expect(getIncrementedAmountState()).not.toBeUndefined();
        react_2.fireEvent.focus(window);
        await (0, msw_1.delay)(1);
        expect(getIncrementedAmountState()).toBeUndefined();
    });
});
describe('refetchOnReconnect tests', () => {
    test('useQuery hook respects refetchOnReconnect: true when set in createApi options', async () => {
        let data, isLoading, isFetching;
        function User() {
            ;
            ({ data, isFetching, isLoading } =
                defaultApi.endpoints.getIncrementedAmount.useQuery());
            return (<div>
          <div data-testid="isLoading">{String(isLoading)}</div>
          <div data-testid="isFetching">{String(isFetching)}</div>
          <div data-testid="amount">{String(data?.amount)}</div>
        </div>);
        }
        (0, react_2.render)(<User />, { wrapper: storeRef.wrapper });
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('1'));
        (0, react_2.act)(() => {
            window.dispatchEvent(new Event('offline'));
            window.dispatchEvent(new Event('online'));
        });
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isFetching').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isFetching').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('2'));
    });
    test('useQuery hook should not refetch when refetchOnReconnect: false from a hook and overrides createApi defaults', async () => {
        let data, isLoading, isFetching;
        function User() {
            ;
            ({ data, isFetching, isLoading } =
                defaultApi.endpoints.getIncrementedAmount.useQuery(undefined, {
                    refetchOnReconnect: false,
                }));
            return (<div>
          <div data-testid="isLoading">{String(isLoading)}</div>
          <div data-testid="isFetching">{String(isFetching)}</div>
          <div data-testid="amount">{String(data?.amount)}</div>
        </div>);
        }
        (0, react_2.render)(<User />, { wrapper: storeRef.wrapper });
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('1'));
        (0, react_2.act)(() => {
            window.dispatchEvent(new Event('offline'));
            window.dispatchEvent(new Event('online'));
        });
        expect(react_2.screen.getByTestId('isFetching').textContent).toBe('false');
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('1'));
    });
    test('useQuery hook prefers refetchOnReconnect: true when multiple components have different configurations', async () => {
        let data, isLoading, isFetching;
        function User() {
            ;
            ({ data, isFetching, isLoading } =
                defaultApi.endpoints.getIncrementedAmount.useQuery(undefined, {
                    refetchOnReconnect: false,
                }));
            return (<div>
          <div data-testid="isLoading">{String(isLoading)}</div>
          <div data-testid="isFetching">{String(isFetching)}</div>
          <div data-testid="amount">{String(data?.amount)}</div>
        </div>);
        }
        function UserWithRefetchTrue() {
            ;
            ({ data, isFetching, isLoading } =
                defaultApi.endpoints.getIncrementedAmount.useQuery(undefined, {
                    refetchOnReconnect: true,
                }));
            return <div />;
        }
        (0, react_2.render)(<div>
        <User />
        <UserWithRefetchTrue />
      </div>, { wrapper: storeRef.wrapper });
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('1'));
        (0, react_2.act)(() => {
            window.dispatchEvent(new Event('offline'));
            window.dispatchEvent(new Event('online'));
        });
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isFetching').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isFetching').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('2'));
    });
});
describe('customListenersHandler', () => {
    const storeRef = (0, helpers_1.setupApiStore)(defaultApi, undefined, {
        withoutListeners: true,
    });
    test('setupListeners accepts a custom callback and executes it', async () => {
        const consoleSpy = vi.spyOn(console, 'log');
        consoleSpy.mockImplementation((...args) => {
            // console.info(...args)
        });
        const dispatchSpy = vi.spyOn(storeRef.store, 'dispatch');
        let unsubscribe = () => { };
        unsubscribe = (0, react_1.setupListeners)(storeRef.store.dispatch, (dispatch, actions) => {
            const handleOnline = () => dispatch(defaultApi.internalActions.onOnline());
            window.addEventListener('online', handleOnline, false);
            console.log('setup!');
            return () => {
                window.removeEventListener('online', handleOnline);
                console.log('cleanup!');
            };
        });
        await (0, msw_1.delay)(150);
        let data, isLoading, isFetching;
        function User() {
            ;
            ({ data, isFetching, isLoading } =
                defaultApi.endpoints.getIncrementedAmount.useQuery(undefined, {
                    refetchOnReconnect: true,
                }));
            return (<div>
          <div data-testid="isLoading">{String(isLoading)}</div>
          <div data-testid="isFetching">{String(isFetching)}</div>
          <div data-testid="amount">{String(data?.amount)}</div>
        </div>);
        }
        (0, react_2.render)(<User />, { wrapper: storeRef.wrapper });
        expect(consoleSpy).toHaveBeenCalledWith('setup!');
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isLoading').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('1'));
        (0, react_2.act)(() => {
            window.dispatchEvent(new Event('offline'));
            window.dispatchEvent(new Event('online'));
        });
        expect(dispatchSpy).toHaveBeenCalled();
        // Ignore RTKQ middleware internal data calls
        const mockCallsWithoutInternals = dispatchSpy.mock.calls.filter((call) => {
            const type = call[0]?.type ?? '';
            const reIsInternal = /internal/i;
            return !reIsInternal.test(type);
        });
        expect(defaultApi.internalActions.onOnline.match(mockCallsWithoutInternals[1][0])).toBe(true);
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isFetching').textContent).toBe('true'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('isFetching').textContent).toBe('false'));
        await (0, react_2.waitFor)(() => expect(react_2.screen.getByTestId('amount').textContent).toBe('2'));
        unsubscribe();
        expect(consoleSpy).toHaveBeenCalledWith('cleanup!');
    });
});
