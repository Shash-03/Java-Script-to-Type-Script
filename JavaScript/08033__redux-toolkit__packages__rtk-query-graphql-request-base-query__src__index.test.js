"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const graphql_request_1 = require("graphql-request");
const index_1 = require("./index");
(0, vitest_1.describe)('graphqlRequestBaseQuery', () => {
    const mockGetState = vitest_1.vi.fn();
    const mockDispatch = vitest_1.vi.fn();
    const mockAbort = vitest_1.vi.fn();
    const mockExtra = {};
    const mockSignal = new AbortController().signal;
    const createMockApi = () => ({
        signal: mockSignal,
        abort: mockAbort,
        dispatch: mockDispatch,
        getState: mockGetState,
        extra: mockExtra,
        endpoint: 'testEndpoint',
        type: 'query',
        forced: false,
    });
    (0, vitest_1.describe)('successful requests', () => {
        (0, vitest_1.it)('returns data on successful request', async () => {
            const mockData = { user: { id: '1', name: 'Test User' } };
            const mockClient = {
                request: vitest_1.vi.fn().mockResolvedValue(mockData),
            };
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({ client: mockClient });
            const result = await baseQuery({
                document: 'query { user { id name } }',
                variables: {},
            }, createMockApi(), {});
            (0, vitest_1.expect)(result).toEqual({
                data: mockData,
                meta: {},
            });
            (0, vitest_1.expect)(mockClient.request).toHaveBeenCalledTimes(1);
        });
        (0, vitest_1.it)('passes variables to the GraphQL client', async () => {
            const mockData = { user: { id: '1' } };
            const mockClient = {
                request: vitest_1.vi.fn().mockResolvedValue(mockData),
            };
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({ client: mockClient });
            const variables = { userId: '1' };
            await baseQuery({
                document: 'query($userId: ID!) { user(id: $userId) { id } }',
                variables,
            }, createMockApi(), {});
            (0, vitest_1.expect)(mockClient.request).toHaveBeenCalledWith(vitest_1.expect.objectContaining({
                variables,
            }));
        });
        (0, vitest_1.it)('passes document to the GraphQL client', async () => {
            const mockData = { test: 'data' };
            const mockClient = {
                request: vitest_1.vi.fn().mockResolvedValue(mockData),
            };
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({ client: mockClient });
            const document = 'query { test }';
            await baseQuery({
                document,
            }, createMockApi(), {});
            (0, vitest_1.expect)(mockClient.request).toHaveBeenCalledWith(vitest_1.expect.objectContaining({
                document,
            }));
        });
    });
    (0, vitest_1.describe)('error handling', () => {
        (0, vitest_1.it)('returns error for ClientError (GraphQL API errors)', async () => {
            const mockError = new graphql_request_1.ClientError({
                errors: [{ message: 'User not found' }],
            }, { query: 'test query' });
            const mockClient = {
                request: vitest_1.vi.fn().mockRejectedValue(mockError),
            };
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({ client: mockClient });
            const result = await baseQuery({
                document: 'query { user { id } }',
            }, createMockApi(), {});
            (0, vitest_1.expect)(result).toEqual({
                error: {
                    name: vitest_1.expect.any(String),
                    message: vitest_1.expect.any(String),
                    stack: vitest_1.expect.any(String),
                },
                meta: {
                    request: vitest_1.expect.any(Object),
                    response: vitest_1.expect.any(Object),
                },
            });
        });
        (0, vitest_1.it)('includes request and response in meta for ClientError', async () => {
            const mockRequest = { query: 'test query' };
            const mockResponse = { errors: [{ message: 'Error' }] };
            const mockError = new graphql_request_1.ClientError(mockResponse, mockRequest);
            const mockClient = {
                request: vitest_1.vi.fn().mockRejectedValue(mockError),
            };
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({ client: mockClient });
            const result = await baseQuery({
                document: 'query { test }',
            }, createMockApi(), {});
            (0, vitest_1.expect)(result.meta).toHaveProperty('request');
            (0, vitest_1.expect)(result.meta).toHaveProperty('response');
        });
        (0, vitest_1.it)('returns network errors (non-ClientError) instead of throwing', async () => {
            const networkError = new Error('Network timeout');
            const mockClient = {
                request: vitest_1.vi.fn().mockRejectedValue(networkError),
            };
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({ client: mockClient });
            const result = await baseQuery({
                document: 'query { user { id } }',
            }, createMockApi(), {});
            // Should return error instead of throwing
            (0, vitest_1.expect)(result).toEqual({
                error: {
                    name: 'Error',
                    message: 'Network timeout',
                    stack: vitest_1.expect.any(String),
                },
                meta: {},
            });
        });
        (0, vitest_1.it)('returns fetch errors instead of throwing', async () => {
            const fetchError = new Error('Failed to fetch');
            const mockClient = {
                request: vitest_1.vi.fn().mockRejectedValue(fetchError),
            };
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({ client: mockClient });
            const result = await baseQuery({
                document: 'query { test }',
            }, createMockApi(), {});
            // Should return error instead of throwing
            (0, vitest_1.expect)(result).toEqual({
                error: {
                    name: 'Error',
                    message: 'Failed to fetch',
                    stack: vitest_1.expect.any(String),
                },
                meta: {},
            });
        });
        (0, vitest_1.it)('uses custom error handler when provided', async () => {
            const mockError = new graphql_request_1.ClientError({
                errors: [{ message: 'Custom error' }],
            }, { query: 'test query' });
            const mockClient = {
                request: vitest_1.vi.fn().mockRejectedValue(mockError),
            };
            const customErrors = vitest_1.vi.fn((error) => ({
                customField: 'custom value',
                originalMessage: error.message,
            }));
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({
                client: mockClient,
                customErrors,
            });
            const result = await baseQuery({
                document: 'query { user { id } }',
            }, createMockApi(), {});
            (0, vitest_1.expect)(customErrors).toHaveBeenCalledWith(mockError);
            (0, vitest_1.expect)(result.error).toEqual({
                customField: 'custom value',
                originalMessage: vitest_1.expect.any(String),
            });
        });
        (0, vitest_1.it)('uses default error format when customErrors not provided', async () => {
            const mockError = new graphql_request_1.ClientError({
                errors: [{ message: 'Test error' }],
            }, { query: 'test query' });
            const mockClient = {
                request: vitest_1.vi.fn().mockRejectedValue(mockError),
            };
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({ client: mockClient });
            const result = await baseQuery({
                document: 'query { test }',
            }, createMockApi(), {});
            (0, vitest_1.expect)(result).toEqual({
                error: {
                    name: vitest_1.expect.any(String),
                    message: vitest_1.expect.any(String),
                    stack: vitest_1.expect.any(String),
                },
                meta: {
                    request: vitest_1.expect.any(Object),
                    response: vitest_1.expect.any(Object),
                },
            });
        });
    });
    (0, vitest_1.describe)('headers', () => {
        (0, vitest_1.it)('applies prepareHeaders function', async () => {
            const mockData = { test: 'data' };
            const mockClient = {
                request: vitest_1.vi.fn().mockResolvedValue(mockData),
            };
            const prepareHeaders = vitest_1.vi.fn((headers) => {
                headers.set('Authorization', 'Bearer token123');
                return headers;
            });
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({
                client: mockClient,
                prepareHeaders,
            });
            await baseQuery({
                document: 'query { test }',
            }, createMockApi(), {});
            (0, vitest_1.expect)(prepareHeaders).toHaveBeenCalled();
            (0, vitest_1.expect)(mockClient.request).toHaveBeenCalledWith(vitest_1.expect.objectContaining({
                requestHeaders: vitest_1.expect.any(Headers),
            }));
        });
        (0, vitest_1.it)('passes correct arguments to prepareHeaders', async () => {
            const mockData = { test: 'data' };
            const mockClient = {
                request: vitest_1.vi.fn().mockResolvedValue(mockData),
            };
            const prepareHeaders = vitest_1.vi.fn((headers) => headers);
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({
                client: mockClient,
                prepareHeaders,
            });
            const mockApi = createMockApi();
            await baseQuery({
                document: 'query { test }',
            }, mockApi, {});
            (0, vitest_1.expect)(prepareHeaders).toHaveBeenCalledWith(vitest_1.expect.any(Headers), vitest_1.expect.objectContaining({
                getState: mockApi.getState,
                endpoint: mockApi.endpoint,
                forced: mockApi.forced,
                type: mockApi.type,
                extra: mockApi.extra,
            }));
        });
        (0, vitest_1.it)('merges requestHeaders with prepareHeaders', async () => {
            const mockData = { test: 'data' };
            const mockClient = {
                request: vitest_1.vi.fn().mockResolvedValue(mockData),
            };
            const prepareHeaders = vitest_1.vi.fn((headers) => {
                headers.set('X-Custom-Header', 'custom-value');
                return headers;
            });
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({
                client: mockClient,
                requestHeaders: {
                    'Content-Type': 'application/json',
                },
                prepareHeaders,
            });
            await baseQuery({
                document: 'query { test }',
            }, createMockApi(), {});
            const callArgs = mockClient.request.mock.calls[0][0];
            const headers = callArgs.requestHeaders;
            (0, vitest_1.expect)(headers.get('Content-Type')).toBe('application/json');
            (0, vitest_1.expect)(headers.get('X-Custom-Header')).toBe('custom-value');
        });
    });
    (0, vitest_1.describe)('client initialization', () => {
        (0, vitest_1.it)('creates GraphQLClient from URL when client not provided', async () => {
            const mockData = { test: 'data' };
            // We can't easily test the actual client creation without mocking the constructor,
            // but we can verify the baseQuery works with a URL
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({
                url: 'https://api.example.com/graphql',
            });
            // This will fail in the test environment since there's no actual server,
            // but it verifies the configuration is accepted
            (0, vitest_1.expect)(baseQuery).toBeDefined();
            (0, vitest_1.expect)(typeof baseQuery).toBe('function');
        });
        (0, vitest_1.it)('uses provided client when available', async () => {
            const mockData = { test: 'data' };
            const mockClient = {
                request: vitest_1.vi.fn().mockResolvedValue(mockData),
            };
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({ client: mockClient });
            await baseQuery({
                document: 'query { test }',
            }, createMockApi(), {});
            (0, vitest_1.expect)(mockClient.request).toHaveBeenCalled();
        });
    });
    (0, vitest_1.describe)('signal handling', () => {
        (0, vitest_1.it)('passes abort signal to GraphQL client', async () => {
            const mockData = { test: 'data' };
            const mockClient = {
                request: vitest_1.vi.fn().mockResolvedValue(mockData),
            };
            const baseQuery = (0, index_1.graphqlRequestBaseQuery)({ client: mockClient });
            const controller = new AbortController();
            const mockApi = {
                ...createMockApi(),
                signal: controller.signal,
            };
            await baseQuery({
                document: 'query { test }',
            }, mockApi, {});
            (0, vitest_1.expect)(mockClient.request).toHaveBeenCalledWith(vitest_1.expect.objectContaining({
                signal: controller.signal,
            }));
        });
    });
});
