"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
require("./instrumentation-polyfill");
const resources_1 = require("@opentelemetry/resources");
const semantic_conventions_1 = require("@opentelemetry/semantic-conventions");
const sdk_trace_base_1 = require("@opentelemetry/sdk-trace-base");
const context_async_hooks_1 = require("@opentelemetry/context-async-hooks");
const sdk_trace_base_2 = require("@opentelemetry/sdk-trace-base");
const core_1 = require("@opentelemetry/core");
const customKey = Symbol.for('opentelemetry.test/custom');
const serializeSpan = (span) => ({
    runtime: process.env.NEXT_RUNTIME,
    traceId: span.spanContext().traceId,
    parentId: span.parentSpanId,
    traceState: span.spanContext().traceState?.serialize(),
    name: span.name,
    id: span.spanContext().spanId,
    kind: span.kind,
    timestamp: (0, core_1.hrTimeToMicroseconds)(span.startTime),
    duration: (0, core_1.hrTimeToMicroseconds)(span.duration),
    attributes: span.attributes,
    status: span.status,
    events: span.events,
    links: span.links,
});
class TestExporter {
    constructor(port) {
        this.port = port;
    }
    async export(spans, resultCallback) {
        try {
            const response = await fetch(`http://localhost:${this.port}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(spans.map(serializeSpan)),
            });
            try {
                await response.arrayBuffer();
            }
            catch (e) {
                // ignore.
            }
            if (response.status >= 400) {
                console.warn('WARN: TestExporter: response status:', response.status);
                resultCallback({
                    code: core_1.ExportResultCode.FAILED,
                    error: new Error(`http status ${response.status}`),
                });
            }
        }
        catch (e) {
            console.warn('WARN: TestExporterP: error:', e);
            resultCallback({ code: core_1.ExportResultCode.FAILED, error: e });
        }
        resultCallback({ code: core_1.ExportResultCode.SUCCESS });
    }
    shutdown() {
        return Promise.resolve();
    }
}
const register = () => {
    const contextManager = new context_async_hooks_1.AsyncLocalStorageContextManager();
    contextManager.enable();
    const provider = new sdk_trace_base_1.BasicTracerProvider({
        resource: new resources_1.Resource({
            [semantic_conventions_1.SemanticResourceAttributes.SERVICE_NAME]: 'test-next-app',
        }),
        sampler: new CustomSampler(),
    });
    if (!process.env.TEST_OTEL_COLLECTOR_PORT) {
        throw new Error('TEST_OTEL_COLLECTOR_PORT is not set');
    }
    const port = parseInt(process.env.TEST_OTEL_COLLECTOR_PORT);
    provider.addSpanProcessor(new sdk_trace_base_2.SimpleSpanProcessor(new TestExporter(port)));
    provider.register({
        contextManager,
        propagator: new core_1.CompositePropagator({
            propagators: [new CustomPropagator(), new core_1.W3CTraceContextPropagator()],
        }),
    });
};
exports.register = register;
class CustomPropagator {
    fields() {
        return ['x-custom'];
    }
    inject(context, carrier, setter) { }
    extract(context, carrier, getter) {
        const value = getter.get(carrier, 'x-custom');
        if (!value) {
            return context;
        }
        return context.setValue(customKey, value);
    }
}
class CustomSampler {
    shouldSample(context) {
        const value = context.getValue(customKey);
        return {
            decision: sdk_trace_base_2.SamplingDecision.RECORD_AND_SAMPLED,
            attributes: value ? { custom: value } : {},
        };
    }
    toString() {
        return 'CustomSampler';
    }
}
