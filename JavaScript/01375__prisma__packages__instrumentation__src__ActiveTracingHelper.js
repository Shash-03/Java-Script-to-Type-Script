"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActiveTracingHelper = void 0;
const api_1 = require("@opentelemetry/api");
// If true, will publish internal spans as well
const showAllTraces = process.env.PRISMA_SHOW_ALL_TRACES === 'true';
// https://www.w3.org/TR/trace-context/#examples-of-http-traceparent-headers
// If traceparent ends with -00 this trace will not be sampled
// the query engine needs the `10` for the span and trace id otherwise it does not parse this
const nonSampledTraceParent = `00-10-10-00`;
function engineSpanKindToOtelSpanKind(engineSpanKind) {
    switch (engineSpanKind) {
        case 'client':
            return api_1.SpanKind.CLIENT;
        case 'internal':
        default: // Other span kinds aren't currently supported
            return api_1.SpanKind.INTERNAL;
    }
}
class ActiveTracingHelper {
    constructor({ tracerProvider, ignoreSpanTypes }) {
        this.tracerProvider = tracerProvider;
        this.ignoreSpanTypes = ignoreSpanTypes;
    }
    isEnabled() {
        return true;
    }
    getTraceParent(context) {
        const span = api_1.trace.getSpanContext(context ?? api_1.context.active());
        if (span) {
            return `00-${span.traceId}-${span.spanId}-0${span.traceFlags}`;
        }
        return nonSampledTraceParent;
    }
    dispatchEngineSpans(spans) {
        const tracer = this.tracerProvider.getTracer('prisma');
        const linkIds = new Map();
        const roots = spans.filter((span) => span.parentId === null);
        for (const root of roots) {
            dispatchEngineSpan(tracer, root, spans, linkIds, this.ignoreSpanTypes);
        }
    }
    getActiveContext() {
        return api_1.context.active();
    }
    runInChildSpan(options, callback) {
        if (typeof options === 'string') {
            options = { name: options };
        }
        if (options.internal && !showAllTraces) {
            return callback();
        }
        const tracer = this.tracerProvider.getTracer('prisma');
        const context = options.context ?? this.getActiveContext();
        const name = `prisma:client:${options.name}`;
        if (shouldIgnoreSpan(name, this.ignoreSpanTypes)) {
            return callback();
        }
        // these spans will not be nested by default even in recursive calls
        // it used to be useful for showing middleware sequentially instead of nested
        if (options.active === false) {
            const span = tracer.startSpan(name, options, context);
            return endSpan(span, callback(span, context));
        }
        // by default spans are "active", which means context is propagated in
        // nested calls, which is useful for representing most of the calls
        return tracer.startActiveSpan(name, options, (span) => endSpan(span, callback(span, context)));
    }
}
exports.ActiveTracingHelper = ActiveTracingHelper;
function dispatchEngineSpan(tracer, engineSpan, allSpans, linkIds, ignoreSpanTypes) {
    if (shouldIgnoreSpan(engineSpan.name, ignoreSpanTypes))
        return;
    const spanOptions = {
        attributes: engineSpan.attributes,
        kind: engineSpanKindToOtelSpanKind(engineSpan.kind),
        startTime: engineSpan.startTime,
    };
    tracer.startActiveSpan(engineSpan.name, spanOptions, (span) => {
        linkIds.set(engineSpan.id, span.spanContext().spanId);
        if (engineSpan.links) {
            span.addLinks(engineSpan.links.flatMap((link) => {
                const linkedId = linkIds.get(link);
                if (!linkedId) {
                    return [];
                }
                return {
                    context: {
                        spanId: linkedId,
                        traceId: span.spanContext().traceId,
                        traceFlags: span.spanContext().traceFlags,
                    },
                };
            }));
        }
        const children = allSpans.filter((s) => s.parentId === engineSpan.id);
        for (const child of children) {
            dispatchEngineSpan(tracer, child, allSpans, linkIds, ignoreSpanTypes);
        }
        span.end(engineSpan.endTime);
    });
}
function endSpan(span, result) {
    if (isPromiseLike(result)) {
        return result.then((value) => {
            span.end();
            return value;
        }, (reason) => {
            span.end();
            throw reason;
        });
    }
    span.end();
    return result;
}
function isPromiseLike(value) {
    return value != null && typeof value['then'] === 'function';
}
function shouldIgnoreSpan(spanName, ignoreSpanTypes) {
    return ignoreSpanTypes.some((pattern) => typeof pattern === 'string' ? pattern === spanName : pattern.test(spanName));
}
