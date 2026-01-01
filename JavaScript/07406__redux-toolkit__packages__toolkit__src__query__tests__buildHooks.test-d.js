"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const helpers_1 = require("@internal/tests/utils/helpers");
const react_1 = require("@reduxjs/toolkit/query/react");
const react_2 = require("react");
let amount = 0;
let nextItemId = 0;
const api = (0, react_1.createApi)({
    baseQuery: (arg) => {
        if (arg?.body && 'amount' in arg.body) {
            amount += 1;
        }
        if (arg?.body && 'forceError' in arg.body) {
            return {
                error: {
                    status: 500,
                    data: null,
                },
            };
        }
        if (arg?.body && 'listItems' in arg.body) {
            const items = [];
            for (let i = 0; i < 3; i++) {
                const item = { id: nextItemId++ };
                items.push(item);
            }
            return { data: items };
        }
        return {
            data: arg?.body ? { ...arg.body, ...(amount ? { amount } : {}) } : {},
        };
    },
    endpoints: (build) => ({
        getUser: build.query({
            query: () => ({
                body: { name: 'Timmy' },
            }),
        }),
        getUserAndForceError: build.query({
            query: () => ({
                body: {
                    forceError: true,
                },
            }),
        }),
        getIncrementedAmount: build.query({
            query: () => ({
                url: '',
                body: {
                    amount,
                },
            }),
        }),
        updateUser: build.mutation({
            query: (update) => ({ body: update }),
        }),
        getError: build.query({
            query: () => '/error',
        }),
        listItems: build.query({
            serializeQueryArgs: ({ endpointName }) => {
                return endpointName;
            },
            query: ({ pageNumber }) => ({
                url: `items?limit=1&offset=${pageNumber}`,
                body: {
                    listItems: true,
                },
            }),
            merge: (currentCache, newItems) => {
                currentCache.push(...newItems);
            },
            forceRefetch: () => {
                return true;
            },
        }),
    }),
});
describe('type tests', () => {
    test('useLazyQuery hook callback returns various properties to handle the result', () => {
        function User() {
            const [getUser] = api.endpoints.getUser.useLazyQuery();
            const [{ successMsg, errMsg, isAborted }, setValues] = (0, react_2.useState)({
                successMsg: '',
                errMsg: '',
                isAborted: false,
            });
            const handleClick = (abort) => async () => {
                const res = getUser(1);
                // no-op simply for clearer type assertions
                res.then((result) => {
                    if (result.isSuccess) {
                        expectTypeOf(result).toMatchTypeOf();
                    }
                    if (result.isError) {
                        expectTypeOf(result).toMatchTypeOf();
                    }
                });
                expectTypeOf(res.arg).toBeNumber();
                expectTypeOf(res.requestId).toBeString();
                expectTypeOf(res.abort).toEqualTypeOf();
                expectTypeOf(res.unsubscribe).toEqualTypeOf();
                expectTypeOf(res.updateSubscriptionOptions).toEqualTypeOf();
                expectTypeOf(res.refetch).toMatchTypeOf();
                expectTypeOf(res.unwrap()).resolves.toEqualTypeOf();
            };
            return (<div>
          <button onClick={handleClick(false)}>Fetch User successfully</button>
          <button onClick={handleClick(true)}>Fetch User and abort</button>
          <div>{successMsg}</div>
          <div>{errMsg}</div>
          <div>{isAborted ? 'Request was aborted' : ''}</div>
        </div>);
        }
    });
    test('useMutation hook callback returns various properties to handle the result', async () => {
        function User() {
            const [updateUser] = api.endpoints.updateUser.useMutation();
            const [successMsg, setSuccessMsg] = (0, react_2.useState)('');
            const [errMsg, setErrMsg] = (0, react_2.useState)('');
            const [isAborted, setIsAborted] = (0, react_2.useState)(false);
            const handleClick = async () => {
                const res = updateUser({ name: 'Banana' });
                expectTypeOf(res).resolves.toMatchTypeOf();
                expectTypeOf(res.arg).toMatchTypeOf();
                expectTypeOf(res.requestId).toBeString();
                expectTypeOf(res.abort).toEqualTypeOf();
                expectTypeOf(res.unwrap()).resolves.toEqualTypeOf();
                expectTypeOf(res.reset).toEqualTypeOf();
            };
            return (<div>
          <button onClick={handleClick}>Update User and abort</button>
          <div>{successMsg}</div>
          <div>{errMsg}</div>
          <div>{isAborted ? 'Request was aborted' : ''}</div>
        </div>);
        }
    });
    test('top level named hooks', () => {
        const api = (0, react_1.createApi)({
            baseQuery: (0, react_1.fetchBaseQuery)({ baseUrl: 'https://example.com/' }),
            tagTypes: ['Posts'],
            endpoints: (build) => ({
                getPosts: build.query({
                    query: () => ({ url: 'posts' }),
                    providesTags: (result) => result ? result.map(({ id }) => ({ type: 'Posts', id })) : [],
                }),
                updatePost: build.mutation({
                    query: ({ id, ...body }) => ({
                        url: `post/${id}`,
                        method: 'PUT',
                        body,
                    }),
                    invalidatesTags: (result, error, { id }) => [{ type: 'Posts', id }],
                }),
                addPost: build.mutation({
                    query: (body) => ({
                        url: `post`,
                        method: 'POST',
                        body,
                    }),
                    invalidatesTags: ['Posts'],
                }),
            }),
        });
        expectTypeOf(api.useGetPostsQuery).toEqualTypeOf(api.endpoints.getPosts.useQuery);
        expectTypeOf(api.useUpdatePostMutation).toEqualTypeOf(api.endpoints.updatePost.useMutation);
        expectTypeOf(api.useAddPostMutation).toEqualTypeOf(api.endpoints.addPost.useMutation);
    });
    test('UseQuery type can be used to recreate the hook type', () => {
        const fakeQuery = helpers_1.ANY;
        expectTypeOf(fakeQuery).toEqualTypeOf(api.endpoints.getUser.useQuery);
    });
    test('UseMutation type can be used to recreate the hook type', () => {
        const fakeMutation = helpers_1.ANY;
        expectTypeOf(fakeMutation).toEqualTypeOf(api.endpoints.updateUser.useMutation);
    });
    test('TypedQueryStateSelector creates a pre-typed version of QueryStateSelector', () => {
        const postsApiSlice = (0, react_1.createApi)({
            baseQuery: (0, react_1.fetchBaseQuery)({ baseUrl: 'https://dummyjson.com/posts' }),
            reducerPath: 'postsApi',
            tagTypes: ['Posts'],
            endpoints: (build) => ({
                getPosts: build.query({
                    query: (limit = 5) => `?limit=${limit}&select=title`,
                }),
            }),
        });
        const { useGetPostsQuery } = postsApiSlice;
        function PostById({ id }) {
            const { post } = useGetPostsQuery(undefined, {
                selectFromResult: (state) => ({
                    post: state.data?.posts.find((post) => post.id === id),
                }),
            });
            expectTypeOf(post).toEqualTypeOf();
            return <li>{post?.title}</li>;
        }
        const EMPTY_ARRAY = [];
        const typedSelectFromResult = (state) => ({ posts: state.data?.posts ?? EMPTY_ARRAY });
        function PostsList() {
            const { posts } = useGetPostsQuery(undefined, {
                selectFromResult: typedSelectFromResult,
            });
            expectTypeOf(posts).toEqualTypeOf();
            return (<div>
          <ul>
            {posts.map((post) => (<PostById key={post.id} id={post.id}/>))}
          </ul>
        </div>);
        }
    });
});
