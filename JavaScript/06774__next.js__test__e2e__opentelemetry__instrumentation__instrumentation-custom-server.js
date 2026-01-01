"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
const resources_1 = require("@opentelemetry/resources");
const semantic_conventions_1 = require("@opentelemetry/semantic-conventions");
const sdk_trace_node_1 = require("@opentelemetry/sdk-trace-node");
const sdk_trace_base_1 = require("@opentelemetry/sdk-trace-base");
const core_1 = require("@opentelemetry/core");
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
                // ignore
            }
            if (response.status >= 400) {
                console.warn('WARN: TestExporter: response status:', response.status);
                return resultCallback({
                    code: core_1.ExportResultCode.FAILED,
                    error: new Error(`http status ${response.status}`),
                });
            }
        }
        catch (e) {
            console.warn('WARN: TestExporter: error:', e);
            return resultCallback({
                code: core_1.ExportResultCode.FAILED,
                error: e,
            });
        }
        resultCallback({ code: core_1.ExportResultCode.SUCCESS });
    }
    shutdown() {
        return Promise.resolve();
    }
}
function register() {
    const provider = new sdk_trace_node_1.NodeTracerProvider({
        resource: new resources_1.Resource({
            [semantic_conventions_1.SemanticResourceAttributes.SERVICE_NAME]: 'custom-server-test',
        }),
    });
    const port = process.env.TEST_OTEL_COLLECTOR_PORT;
    if (!port) {
        throw new Error('TEST_OTEL_COLLECTOR_PORT is not set');
    }
    provider.addSpanProcessor(new sdk_trace_base_1.SimpleSpanProcessor(new TestExporter(port)));
    provider.register();
}
