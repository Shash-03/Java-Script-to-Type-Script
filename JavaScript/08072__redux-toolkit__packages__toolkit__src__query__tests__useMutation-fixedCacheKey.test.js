"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = require("@reduxjs/toolkit/query/react");
const react_2 = require("@testing-library/react");
const msw_1 = require("msw");
const vitest_1 = require("vitest");
const helpers_1 = require("../../tests/utils/helpers");
describe('fixedCacheKey', () => {
    const onNewCacheEntry = vitest_1.vi.fn();
    const api = (0, react_1.createApi)({
        async baseQuery(arg) {
            return { data: await arg };
        },
        endpoints: (build) => ({
            send: build.mutation({
                query: (arg) => arg,
            }),
        }),
    });
    const storeRef = (0, helpers_1.setupApiStore)(api);
    function Component({ name, fixedCacheKey, value = name, }) {
        const [trigger, result] = api.endpoints.send.useMutation({ fixedCacheKey });
        return (<div data-testid={name}>
        <div data-testid="status">{result.status}</div>
        <div data-testid="data">{result.data}</div>
        <div data-testid="originalArgs">{String(result.originalArgs)}</div>
        <button data-testid="trigger" onClick={() => trigger(value)}>
          trigger
        </button>
        <button data-testid="reset" onClick={result.reset}>
          reset
        </button>
      </div>);
    }
    test('two mutations without `fixedCacheKey` do not influence each other', async () => {
        (0, react_2.render)(<>
        <Component name="C1"/>
        <Component name="C2"/>
      </>, { wrapper: storeRef.wrapper });
        const c1 = react_2.screen.getByTestId('C1');
        const c2 = react_2.screen.getByTestId('C2');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('uninitialized');
        (0, react_2.act)(() => {
            (0, react_2.getByTestId)(c1, 'trigger').click();
        });
        await (0, react_2.waitFor)(() => expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('fulfilled'));
        expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('C1');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('uninitialized');
    });
    test('two mutations with the same `fixedCacheKey` do influence each other', async () => {
        (0, react_2.render)(<>
        <Component name="C1" fixedCacheKey="test"/>
        <Component name="C2" fixedCacheKey="test"/>
      </>, { wrapper: storeRef.wrapper });
        const c1 = react_2.screen.getByTestId('C1');
        const c2 = react_2.screen.getByTestId('C2');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('uninitialized');
        (0, react_2.act)(() => {
            (0, react_2.getByTestId)(c1, 'trigger').click();
        });
        await (0, react_2.waitFor)(() => {
            expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('fulfilled');
            expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('C1');
            expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('fulfilled');
            expect((0, react_2.getByTestId)(c2, 'data').textContent).toBe('C1');
        });
        // test reset from the other component
        (0, react_2.act)(() => {
            (0, react_2.getByTestId)(c2, 'reset').click();
        });
        await (0, react_2.waitFor)(() => {
            expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
            expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('');
            expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('uninitialized');
            expect((0, react_2.getByTestId)(c2, 'data').textContent).toBe('');
        });
    });
    test('resetting from the component that triggered the mutation resets for each shared result', async () => {
        (0, react_2.render)(<>
        <Component name="C1" fixedCacheKey="test-A"/>
        <Component name="C2" fixedCacheKey="test-A"/>
        <Component name="C3" fixedCacheKey="test-B"/>
        <Component name="C4" fixedCacheKey="test-B"/>
      </>, { wrapper: storeRef.wrapper });
        const c1 = react_2.screen.getByTestId('C1');
        const c2 = react_2.screen.getByTestId('C2');
        const c3 = react_2.screen.getByTestId('C3');
        const c4 = react_2.screen.getByTestId('C4');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c3, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c4, 'status').textContent).toBe('uninitialized');
        // trigger with a component using the first cache key
        (0, react_2.act)(() => {
            (0, react_2.getByTestId)(c1, 'trigger').click();
        });
        await (0, react_2.waitFor)(() => expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('fulfilled'));
        // the components with the first cache key should be affected
        expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('C1');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('fulfilled');
        expect((0, react_2.getByTestId)(c2, 'data').textContent).toBe('C1');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('fulfilled');
        // the components with the second cache key should be unaffected
        expect((0, react_2.getByTestId)(c3, 'data').textContent).toBe('');
        expect((0, react_2.getByTestId)(c3, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c4, 'data').textContent).toBe('');
        expect((0, react_2.getByTestId)(c4, 'status').textContent).toBe('uninitialized');
        // trigger with a component using the second cache key
        (0, react_2.act)(() => {
            (0, react_2.getByTestId)(c3, 'trigger').click();
        });
        await (0, react_2.waitFor)(() => expect((0, react_2.getByTestId)(c3, 'status').textContent).toBe('fulfilled'));
        // the components with the first cache key should be unaffected
        await (0, react_2.waitFor)(() => {
            expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('C1');
            expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('fulfilled');
            expect((0, react_2.getByTestId)(c2, 'data').textContent).toBe('C1');
            expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('fulfilled');
            // the component with the second cache key should be affected
            expect((0, react_2.getByTestId)(c3, 'data').textContent).toBe('C3');
            expect((0, react_2.getByTestId)(c3, 'status').textContent).toBe('fulfilled');
            expect((0, react_2.getByTestId)(c4, 'data').textContent).toBe('C3');
            expect((0, react_2.getByTestId)(c4, 'status').textContent).toBe('fulfilled');
        });
        // test reset from the component that triggered the mutation for the first cache key
        (0, react_2.act)(() => {
            (0, react_2.getByTestId)(c1, 'reset').click();
        });
        await (0, react_2.waitFor)(() => {
            // the components with the first cache key should be affected
            expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('');
            expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
            expect((0, react_2.getByTestId)(c2, 'data').textContent).toBe('');
            expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('uninitialized');
            // the components with the second cache key should be unaffected
            expect((0, react_2.getByTestId)(c3, 'data').textContent).toBe('C3');
            expect((0, react_2.getByTestId)(c3, 'status').textContent).toBe('fulfilled');
            expect((0, react_2.getByTestId)(c4, 'data').textContent).toBe('C3');
            expect((0, react_2.getByTestId)(c4, 'status').textContent).toBe('fulfilled');
        });
    });
    test('two mutations with different `fixedCacheKey` do not influence each other', async () => {
        (0, react_2.render)(<>
        <Component name="C1" fixedCacheKey="test"/>
        <Component name="C2" fixedCacheKey="toast"/>
      </>, { wrapper: storeRef.wrapper });
        const c1 = react_2.screen.getByTestId('C1');
        const c2 = react_2.screen.getByTestId('C2');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('uninitialized');
        (0, react_2.act)(() => {
            (0, react_2.getByTestId)(c1, 'trigger').click();
        });
        await (0, react_2.waitFor)(() => expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('fulfilled'));
        expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('C1');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('uninitialized');
    });
    test('unmounting and remounting keeps data intact', async () => {
        const { rerender } = (0, react_2.render)(<Component name="C1" fixedCacheKey="test"/>, {
            wrapper: storeRef.wrapper,
        });
        let c1 = react_2.screen.getByTestId('C1');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
        (0, react_2.act)(() => {
            (0, react_2.getByTestId)(c1, 'trigger').click();
        });
        await (0, react_2.waitFor)(() => expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('fulfilled'));
        expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('C1');
        rerender(<div />);
        expect(react_2.screen.queryByTestId('C1')).toBe(null);
        rerender(<Component name="C1" fixedCacheKey="test"/>);
        c1 = react_2.screen.getByTestId('C1');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('fulfilled');
        expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('C1');
    });
    test('(limitation) mutations using `fixedCacheKey` do not return `originalArgs`', async () => {
        (0, react_2.render)(<>
        <Component name="C1" fixedCacheKey="test"/>
        <Component name="C2" fixedCacheKey="test"/>
      </>, { wrapper: storeRef.wrapper });
        const c1 = react_2.screen.getByTestId('C1');
        const c2 = react_2.screen.getByTestId('C2');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('uninitialized');
        (0, react_2.act)(() => {
            (0, react_2.getByTestId)(c1, 'trigger').click();
        });
        await (0, react_2.waitFor)(() => expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('fulfilled'));
        expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('C1');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('fulfilled');
        expect((0, react_2.getByTestId)(c2, 'data').textContent).toBe('C1');
    });
    test('a component without `fixedCacheKey` has `originalArgs`', async () => {
        (0, react_2.render)(<Component name="C1"/>, {
            wrapper: storeRef.wrapper,
        });
        let c1 = react_2.screen.getByTestId('C1');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c1, 'originalArgs').textContent).toBe('undefined');
        await (0, react_2.act)(async () => {
            (0, react_2.getByTestId)(c1, 'trigger').click();
            await Promise.resolve();
        });
        expect((0, react_2.getByTestId)(c1, 'originalArgs').textContent).toBe('C1');
    });
    test('a component with `fixedCacheKey` does never have `originalArgs`', async () => {
        (0, react_2.render)(<Component name="C1" fixedCacheKey="test"/>, {
            wrapper: storeRef.wrapper,
        });
        let c1 = react_2.screen.getByTestId('C1');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c1, 'originalArgs').textContent).toBe('undefined');
        await (0, react_2.act)(async () => {
            (0, react_2.getByTestId)(c1, 'trigger').click();
        });
        expect((0, react_2.getByTestId)(c1, 'originalArgs').textContent).toBe('undefined');
    });
    test('using `fixedCacheKey` will always use the latest dispatched thunk, prevent races', async () => {
        let resolve1, resolve2;
        const p1 = new Promise((resolve) => {
            resolve1 = resolve;
        });
        const p2 = new Promise((resolve) => {
            resolve2 = resolve;
        });
        (0, react_2.render)(<>
        <Component name="C1" fixedCacheKey="test" value={p1}/>
        <Component name="C2" fixedCacheKey="test" value={p2}/>
      </>, { wrapper: storeRef.wrapper });
        const c1 = react_2.screen.getByTestId('C1');
        const c2 = react_2.screen.getByTestId('C2');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c2, 'status').textContent).toBe('uninitialized');
        await (0, react_2.act)(async () => {
            (0, react_2.getByTestId)(c1, 'trigger').click();
            await Promise.resolve();
        });
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('pending');
        expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('');
        (0, react_2.act)(() => {
            (0, react_2.getByTestId)(c2, 'trigger').click();
        });
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('pending');
        expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('');
        await (0, react_2.act)(async () => {
            resolve1('this should not show up any more');
            await Promise.resolve();
        });
        await (0, msw_1.delay)(150);
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('pending');
        expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('');
        await (0, react_2.act)(async () => {
            resolve2('this should be visible');
            await Promise.resolve();
        });
        await (0, msw_1.delay)(150);
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('fulfilled');
        expect((0, react_2.getByTestId)(c1, 'data').textContent).toBe('this should be visible');
    });
    test('using fixedCacheKey should create a new cache entry', async () => {
        api.enhanceEndpoints({
            endpoints: {
                send: {
                    onCacheEntryAdded: (arg) => onNewCacheEntry(arg),
                },
            },
        });
        (0, react_2.render)(<Component name="C1" fixedCacheKey={'testKey'}/>, {
            wrapper: storeRef.wrapper,
        });
        let c1 = react_2.screen.getByTestId('C1');
        expect((0, react_2.getByTestId)(c1, 'status').textContent).toBe('uninitialized');
        expect((0, react_2.getByTestId)(c1, 'originalArgs').textContent).toBe('undefined');
        await (0, react_2.act)(async () => {
            (0, react_2.getByTestId)(c1, 'trigger').click();
            await Promise.resolve();
        });
        expect(onNewCacheEntry).toHaveBeenCalledWith('C1');
        api.enhanceEndpoints({
            endpoints: {
                send: {
                    onCacheEntryAdded: undefined,
                },
            },
        });
    });
});
