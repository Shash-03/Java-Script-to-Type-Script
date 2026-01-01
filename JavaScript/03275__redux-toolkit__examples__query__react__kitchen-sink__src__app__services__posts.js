"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPost = exports.login = exports.useGetErrorProneQuery = exports.useUpdatePostMutation = exports.useLoginMutation = exports.useGetPostsQuery = exports.useGetPostQuery = exports.useDeletePostMutation = exports.useAddPostMutation = exports.postsApi = void 0;
const react_1 = require("@reduxjs/toolkit/query/react");
const api_1 = require("./api");
exports.postsApi = api_1.api.injectEndpoints({
    endpoints: (build) => ({
        login: build.mutation({
            query: (credentials) => ({
                url: 'login',
                method: 'POST',
                body: credentials,
            }),
            extraOptions: {
                backoff: () => {
                    // We intentionally error once on login, and this breaks out of retrying. The next login attempt will succeed.
                    react_1.retry.fail({ fake: 'error' });
                },
            },
        }),
        getPosts: build.query({
            query: () => ({ url: 'posts' }),
            providesTags: (result = []) => [
                ...result.map(({ id }) => ({ type: 'Posts', id })),
                { type: 'Posts', id: 'LIST' },
            ],
        }),
        addPost: build.mutation({
            query: (body) => ({
                url: `posts`,
                method: 'POST',
                body,
            }),
            invalidatesTags: [{ type: 'Posts', id: 'LIST' }],
        }),
        getPost: build.query({
            query: (id) => `posts/${id}`,
            providesTags: (_post, _err, id) => [{ type: 'Posts', id }],
        }),
        updatePost: build.mutation({
            query(data) {
                const { id, ...body } = data;
                return {
                    url: `posts/${id}`,
                    method: 'PUT',
                    body,
                };
            },
            invalidatesTags: (post) => [{ type: 'Posts', id: post?.id }],
        }),
        deletePost: build.mutation({
            query(id) {
                return {
                    url: `posts/${id}`,
                    method: 'DELETE',
                };
            },
            invalidatesTags: (post) => [{ type: 'Posts', id: post?.id }],
        }),
        getErrorProne: build.query({
            query: () => 'error-prone',
        }),
    }),
});
exports.useAddPostMutation = exports.postsApi.useAddPostMutation, exports.useDeletePostMutation = exports.postsApi.useDeletePostMutation, exports.useGetPostQuery = exports.postsApi.useGetPostQuery, exports.useGetPostsQuery = exports.postsApi.useGetPostsQuery, exports.useLoginMutation = exports.postsApi.useLoginMutation, exports.useUpdatePostMutation = exports.postsApi.useUpdatePostMutation, exports.useGetErrorProneQuery = exports.postsApi.useGetErrorProneQuery;
_a = exports.postsApi.endpoints, exports.login = _a.login, exports.getPost = _a.getPost;
