"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require("@opentelemetry/api");
const context_async_hooks_1 = require("@opentelemetry/context-async-hooks");
const instrumentation_1 = require("@opentelemetry/instrumentation");
const resources_1 = require("@opentelemetry/resources");
const sdk_trace_base_1 = require("@opentelemetry/sdk-trace-base");
const semantic_conventions_1 = require("@opentelemetry/semantic-conventions");
const instrumentation_2 = require("@prisma/instrumentation");
const sqlcommenter_trace_context_1 = require("@prisma/sqlcommenter-trace-context");
const _matrix_1 = __importDefault(require("./_matrix"));
let prisma;
let inMemorySpanExporter;
beforeAll(() => {
    const contextManager = new context_async_hooks_1.AsyncLocalStorageContextManager().enable();
    api_1.context.setGlobalContextManager(contextManager);
    inMemorySpanExporter = new sdk_trace_base_1.InMemorySpanExporter();
    const basicTracerProvider = new sdk_trace_base_1.BasicTracerProvider({
        sampler: new sdk_trace_base_1.TraceIdRatioBasedSampler(0), // 0% sampling!!
        resource: (0, resources_1.resourceFromAttributes)({
            [semantic_conventions_1.ATTR_SERVICE_NAME]: 'test-name',
            [semantic_conventions_1.ATTR_SERVICE_VERSION]: '1.0.0',
        }),
        spanProcessors: [new sdk_trace_base_1.SimpleSpanProcessor(inMemorySpanExporter)],
    });
    api_1.trace.setGlobalTracerProvider(basicTracerProvider);
    (0, instrumentation_1.registerInstrumentations)({
        instrumentations: [new instrumentation_2.PrismaInstrumentation()],
    });
});
afterAll(() => {
    api_1.context.disable();
});
_matrix_1.default.setupTestSuite(() => {
    const queries = [];
    function checkQueriesHaveNotTraceparent() {
        const result = !queries.some((q) => q.includes('traceparent'));
        queries.length = 0;
        return result;
    }
    beforeAll(() => {
        prisma = newPrismaClient({
            log: [{ emit: 'event', level: 'query' }],
            comments: [(0, sqlcommenter_trace_context_1.traceContext)()],
        });
        // @ts-expect-error - client not typed for log opts for cross generator compatibility - can be improved once we drop the prisma-client-js generator
        prisma.$on('query', (e) => queries.push(e.query));
    });
    // https://github.com/prisma/prisma/issues/19088
    test('should perform a query and assert that no spans were generated', async () => {
        await prisma.user.findMany();
        const spans = inMemorySpanExporter.getFinishedSpans();
        expect(spans).toHaveLength(0);
        expect(checkQueriesHaveNotTraceparent()).toBe(true);
    });
    // https://github.com/prisma/prisma/issues/19088
    test('should perform a query and assert that no spans were generated via itx', async () => {
        await prisma.$transaction(async (prisma) => {
            await prisma.user.findMany();
        });
        const spans = inMemorySpanExporter.getFinishedSpans();
        expect(spans).toHaveLength(0);
        expect(checkQueriesHaveNotTraceparent()).toBe(true);
    });
}, {
    skipDefaultClientInstance: true,
    skipDriverAdapter: {
        from: ['js_d1'],
        reason: 'D1 does not support interactive transactions',
    },
});
