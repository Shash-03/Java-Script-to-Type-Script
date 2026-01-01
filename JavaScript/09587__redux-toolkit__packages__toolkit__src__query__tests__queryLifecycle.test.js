"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const server_1 = require("@internal/query/tests/mocks/server");
const helpers_1 = require("@internal/tests/utils/helpers");
const query_1 = require("@reduxjs/toolkit/query");
const react_1 = require("@testing-library/react");
const msw_1 = require("msw");
const vitest_1 = require("vitest");
const api = (0, query_1.createApi)({
    baseQuery: (0, query_1.fetchBaseQuery)({ baseUrl: 'https://example.com' }),
    endpoints: () => ({}),
});
const storeRef = (0, helpers_1.setupApiStore)(api);
const onStart = vitest_1.vi.fn();
const onSuccess = vitest_1.vi.fn();
const onError = vitest_1.vi.fn();
beforeEach(() => {
    onStart.mockClear();
    onSuccess.mockClear();
    onError.mockClear();
});
describe.each([['query'], ['mutation']])('generic cases: %s', (type) => {
    test(`${type}: onStart only`, async () => {
        const extended = api.injectEndpoints({
            overrideExisting: true,
            endpoints: (build) => ({
                injected: build[type]({
                    query: () => '/success',
                    onQueryStarted(arg) {
                        onStart(arg);
                    },
                }),
            }),
        });
        storeRef.store.dispatch(extended.endpoints.injected.initiate('arg'));
        expect(onStart).toHaveBeenCalledWith('arg');
    });
    test(`${type}: onStart and onSuccess`, async () => {
        const extended = api.injectEndpoints({
            overrideExisting: true,
            endpoints: (build) => ({
                injected: build[type]({
                    query: () => '/success',
                    async onQueryStarted(arg, { queryFulfilled }) {
                        onStart(arg);
                        // awaiting without catching like this would result in an `unhandledRejection` exception if there was an error
                        // unfortunately we cannot test for that in jest.
                        const result = await queryFulfilled;
                        onSuccess(result);
                    },
                }),
            }),
        });
        storeRef.store.dispatch(extended.endpoints.injected.initiate('arg'));
        expect(onStart).toHaveBeenCalledWith('arg');
        await (0, react_1.waitFor)(() => {
            expect(onSuccess).toHaveBeenCalledWith({
                data: { value: 'success' },
                meta: {
                    request: expect.any(Request),
                    response: expect.any(Object), // Response is not available in jest env
                },
            });
        });
    });
    test(`${type}: onStart and onError`, async () => {
        const extended = api.injectEndpoints({
            overrideExisting: true,
            endpoints: (build) => ({
                injected: build[type]({
                    query: () => '/error',
                    async onQueryStarted(arg, { queryFulfilled }) {
                        onStart(arg);
                        try {
                            const result = await queryFulfilled;
                            onSuccess(result);
                        }
                        catch (e) {
                            onError(e);
                        }
                    },
                }),
            }),
        });
        storeRef.store.dispatch(extended.endpoints.injected.initiate('arg'));
        expect(onStart).toHaveBeenCalledWith('arg');
        await (0, react_1.waitFor)(() => {
            expect(onError).toHaveBeenCalledWith({
                error: {
                    status: 500,
                    data: { value: 'error' },
                },
                isUnhandledError: false,
                meta: {
                    request: expect.any(Request),
                    response: expect.any(Object), // Response is not available in jest env
                },
            });
        });
        expect(onSuccess).not.toHaveBeenCalled();
    });
});
test('query: getCacheEntry (success)', async () => {
    const snapshot = vitest_1.vi.fn();
    const extended = api.injectEndpoints({
        overrideExisting: true,
        endpoints: (build) => ({
            injected: build.query({
                query: () => '/success',
                async onQueryStarted(arg, { dispatch, getState, getCacheEntry, queryFulfilled }) {
                    try {
                        snapshot(getCacheEntry());
                        const result = await queryFulfilled;
                        onSuccess(result);
                        snapshot(getCacheEntry());
                    }
                    catch (e) {
                        onError(e);
                        snapshot(getCacheEntry());
                    }
                },
            }),
        }),
    });
    const promise = storeRef.store.dispatch(extended.endpoints.injected.initiate('arg'));
    await (0, react_1.waitFor)(() => {
        expect(onSuccess).toHaveBeenCalled();
    });
    expect(snapshot).toHaveBeenCalledTimes(2);
    expect(snapshot.mock.calls[0][0]).toMatchObject({
        endpointName: 'injected',
        isError: false,
        isLoading: true,
        isSuccess: false,
        isUninitialized: false,
        originalArgs: 'arg',
        requestId: promise.requestId,
        startedTimeStamp: expect.any(Number),
        status: 'pending',
    });
    expect(snapshot.mock.calls[1][0]).toMatchObject({
        data: {
            value: 'success',
        },
        endpointName: 'injected',
        fulfilledTimeStamp: expect.any(Number),
        isError: false,
        isLoading: false,
        isSuccess: true,
        isUninitialized: false,
        originalArgs: 'arg',
        requestId: promise.requestId,
        startedTimeStamp: expect.any(Number),
        status: 'fulfilled',
    });
});
test('query: getCacheEntry (error)', async () => {
    const snapshot = vitest_1.vi.fn();
    const extended = api.injectEndpoints({
        overrideExisting: true,
        endpoints: (build) => ({
            injected: build.query({
                query: () => '/error',
                async onQueryStarted(arg, { dispatch, getState, getCacheEntry, queryFulfilled }) {
                    try {
                        snapshot(getCacheEntry());
                        const result = await queryFulfilled;
                        onSuccess(result);
                        snapshot(getCacheEntry());
                    }
                    catch (e) {
                        onError(e);
                        snapshot(getCacheEntry());
                    }
                },
            }),
        }),
    });
    const promise = storeRef.store.dispatch(extended.endpoints.injected.initiate('arg'));
    await (0, react_1.waitFor)(() => {
        expect(onError).toHaveBeenCalled();
    });
    expect(snapshot.mock.calls[0][0]).toMatchObject({
        endpointName: 'injected',
        isError: false,
        isLoading: true,
        isSuccess: false,
        isUninitialized: false,
        originalArgs: 'arg',
        requestId: promise.requestId,
        startedTimeStamp: expect.any(Number),
        status: 'pending',
    });
    expect(snapshot.mock.calls[1][0]).toMatchObject({
        error: {
            data: { value: 'error' },
            status: 500,
        },
        endpointName: 'injected',
        isError: true,
        isLoading: false,
        isSuccess: false,
        isUninitialized: false,
        originalArgs: 'arg',
        requestId: promise.requestId,
        startedTimeStamp: expect.any(Number),
        status: 'rejected',
    });
});
test('mutation: getCacheEntry (success)', async () => {
    const snapshot = vitest_1.vi.fn();
    const extended = api.injectEndpoints({
        overrideExisting: true,
        endpoints: (build) => ({
            injected: build.mutation({
                query: () => '/success',
                async onQueryStarted(arg, { dispatch, getState, getCacheEntry, queryFulfilled }) {
                    try {
                        snapshot(getCacheEntry());
                        const result = await queryFulfilled;
                        onSuccess(result);
                        snapshot(getCacheEntry());
                    }
                    catch (e) {
                        onError(e);
                        snapshot(getCacheEntry());
                    }
                },
            }),
        }),
    });
    const promise = storeRef.store.dispatch(extended.endpoints.injected.initiate('arg'));
    await (0, react_1.waitFor)(() => {
        expect(onSuccess).toHaveBeenCalled();
    });
    expect(snapshot).toHaveBeenCalledTimes(2);
    expect(snapshot.mock.calls[0][0]).toMatchObject({
        endpointName: 'injected',
        isError: false,
        isLoading: true,
        isSuccess: false,
        isUninitialized: false,
        startedTimeStamp: expect.any(Number),
        status: 'pending',
    });
    expect(snapshot.mock.calls[1][0]).toMatchObject({
        data: {
            value: 'success',
        },
        endpointName: 'injected',
        fulfilledTimeStamp: expect.any(Number),
        isError: false,
        isLoading: false,
        isSuccess: true,
        isUninitialized: false,
        startedTimeStamp: expect.any(Number),
        status: 'fulfilled',
    });
});
test('mutation: getCacheEntry (error)', async () => {
    const snapshot = vitest_1.vi.fn();
    const extended = api.injectEndpoints({
        overrideExisting: true,
        endpoints: (build) => ({
            injected: build.mutation({
                query: () => '/error',
                async onQueryStarted(arg, { dispatch, getState, getCacheEntry, queryFulfilled }) {
                    try {
                        snapshot(getCacheEntry());
                        const result = await queryFulfilled;
                        onSuccess(result);
                        snapshot(getCacheEntry());
                    }
                    catch (e) {
                        onError(e);
                        snapshot(getCacheEntry());
                    }
                },
            }),
        }),
    });
    const promise = storeRef.store.dispatch(extended.endpoints.injected.initiate('arg'));
    await (0, react_1.waitFor)(() => {
        expect(onError).toHaveBeenCalled();
    });
    expect(snapshot.mock.calls[0][0]).toMatchObject({
        endpointName: 'injected',
        isError: false,
        isLoading: true,
        isSuccess: false,
        isUninitialized: false,
        startedTimeStamp: expect.any(Number),
        status: 'pending',
    });
    expect(snapshot.mock.calls[1][0]).toMatchObject({
        error: {
            data: { value: 'error' },
            status: 500,
        },
        endpointName: 'injected',
        isError: true,
        isLoading: false,
        isSuccess: false,
        isUninitialized: false,
        startedTimeStamp: expect.any(Number),
        status: 'rejected',
    });
});
test('query: updateCachedData', async () => {
    const extended = api.injectEndpoints({
        overrideExisting: true,
        endpoints: (build) => ({
            injected: build.query({
                query: () => '/success',
                async onQueryStarted(arg, { dispatch, getState, getCacheEntry, updateCachedData, queryFulfilled, }) {
                    // calling `updateCachedData` when there is no data yet should not do anything
                    // but if there is a cache value it will be updated & overwritten by the next successful result
                    updateCachedData((draft) => {
                        draft.value += '.';
                    });
                    try {
                        await queryFulfilled;
                        onSuccess(getCacheEntry().data);
                    }
                    catch (error) {
                        updateCachedData((draft) => {
                            draft.value += 'x';
                        });
                        onError(getCacheEntry().data);
                    }
                },
            }),
        }),
    });
    // request 1: success
    expect(onSuccess).not.toHaveBeenCalled();
    storeRef.store.dispatch(extended.endpoints.injected.initiate('arg'));
    await (0, react_1.waitFor)(() => {
        expect(onSuccess).toHaveBeenCalled();
    });
    expect(onSuccess).toHaveBeenCalledWith({ value: 'success' });
    onSuccess.mockClear();
    // request 2: error
    expect(onError).not.toHaveBeenCalled();
    server_1.server.use(msw_1.http.get('https://example.com/success', () => {
        return msw_1.HttpResponse.json({ value: 'failed' }, { status: 500 });
    }, { once: true }));
    storeRef.store.dispatch(extended.endpoints.injected.initiate('arg', { forceRefetch: true }));
    await (0, react_1.waitFor)(() => {
        expect(onError).toHaveBeenCalled();
    });
    expect(onError).toHaveBeenCalledWith({ value: 'success.x' });
    // request 3: success
    expect(onSuccess).not.toHaveBeenCalled();
    storeRef.store.dispatch(extended.endpoints.injected.initiate('arg', { forceRefetch: true }));
    await (0, react_1.waitFor)(() => {
        expect(onSuccess).toHaveBeenCalled();
    });
    expect(onSuccess).toHaveBeenCalledWith({ value: 'success' });
    onSuccess.mockClear();
});
test('infinite query: updateCachedData', async () => {
    const extended = api.injectEndpoints({
        overrideExisting: true,
        endpoints: (build) => ({
            infiniteInjected: build.infiniteQuery({
                query: () => '/success',
                infiniteQueryOptions: {
                    initialPageParam: 1,
                    getNextPageParam: (lastPage, allPages, lastPageParam, allPageParams) => lastPageParam + 1,
                },
                async onQueryStarted(arg, { dispatch, getState, getCacheEntry, updateCachedData, queryFulfilled, }) {
                    // calling `updateCachedData` when there is no data yet should not do anything
                    // but if there is a cache value it will be updated & overwritten by the next successful result
                    updateCachedData((draft) => {
                        draft.pages = [{ value: '.' }];
                        draft.pageParams = [1];
                    });
                    try {
                        await queryFulfilled;
                        onSuccess(getCacheEntry().data);
                    }
                    catch (error) {
                        updateCachedData((draft) => {
                            draft.pages = [{ value: 'success.x' }];
                            draft.pageParams = [1];
                        });
                        onError(getCacheEntry().data);
                    }
                },
            }),
        }),
    });
    // request 1: success
    expect(onSuccess).not.toHaveBeenCalled();
    storeRef.store.dispatch(extended.endpoints.infiniteInjected.initiate('arg'));
    await (0, react_1.waitFor)(() => {
        expect(onSuccess).toHaveBeenCalled();
    });
    expect(onSuccess).toHaveBeenCalledWith({
        pages: [{ value: 'success' }],
        pageParams: [1],
    });
    onSuccess.mockClear();
    // request 2: error
    expect(onError).not.toHaveBeenCalled();
    server_1.server.use(msw_1.http.get('https://example.com/success', () => {
        return msw_1.HttpResponse.json({ value: 'failed' }, { status: 500 });
    }, { once: true }));
    storeRef.store.dispatch(extended.endpoints.infiniteInjected.initiate('arg', { forceRefetch: true }));
    await (0, react_1.waitFor)(() => {
        expect(onError).toHaveBeenCalled();
    });
    expect(onError).toHaveBeenCalledWith({
        pages: [{ value: 'success.x' }],
        pageParams: [1],
    });
    // request 3: success
    expect(onSuccess).not.toHaveBeenCalled();
    storeRef.store.dispatch(extended.endpoints.infiniteInjected.initiate('arg', { forceRefetch: true }));
    await (0, react_1.waitFor)(() => {
        expect(onSuccess).toHaveBeenCalled();
    });
    expect(onSuccess).toHaveBeenCalledWith({
        pages: [{ value: 'success' }],
        pageParams: [1],
    });
    onSuccess.mockClear();
});
test('query: will only start lifecycle if query is not skipped due to `condition`', async () => {
    const extended = api.injectEndpoints({
        overrideExisting: true,
        endpoints: (build) => ({
            injected: build.query({
                query: () => '/success',
                onQueryStarted(arg) {
                    onStart(arg);
                },
            }),
        }),
    });
    const promise = storeRef.store.dispatch(extended.endpoints.injected.initiate('arg'));
    expect(onStart).toHaveBeenCalledOnce();
    storeRef.store.dispatch(extended.endpoints.injected.initiate('arg'));
    expect(onStart).toHaveBeenCalledOnce();
    await promise;
    storeRef.store.dispatch(extended.endpoints.injected.initiate('arg', { forceRefetch: true }));
    expect(onStart).toHaveBeenCalledTimes(2);
});
