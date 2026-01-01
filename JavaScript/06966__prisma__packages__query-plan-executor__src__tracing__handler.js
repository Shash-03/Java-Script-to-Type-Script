"use strict";
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _TracingHandler_tracer, _SpanScope_instances, _SpanScope_options, _SpanScope_parentSpan, _SpanScope_context, _SpanScope_startTime, _SpanScope_collector, _SpanScope_tracer, _SpanScope_endSpan, _SpanScope_endAsyncSpan, _SpanScope_finalizeSpan;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TracingHandler = void 0;
const api_1 = require("@opentelemetry/api");
const temporal_polyfill_1 = require("temporal-polyfill");
const collector_1 = require("./collector");
const options_1 = require("./options");
const span_1 = require("./span");
/**
 * An implementation of {@link TracingHelper} from `@prisma/client-engine-runtime`
 * that both hooks into into the real OpenTelemetry instrumentation and, if there
 * is an active {@link TracingCollector}, converts the spans into the format
 * expected by the client and sends them to the collector.
 */
class TracingHandler {
    constructor(tracer) {
        _TracingHandler_tracer.set(this, void 0);
        __classPrivateFieldSet(this, _TracingHandler_tracer, tracer, "f");
    }
    runInChildSpan(nameOrOptions, callback) {
        const options = (0, options_1.normalizeSpanOptions)(nameOrOptions);
        return new SpanScope(options, __classPrivateFieldGet(this, _TracingHandler_tracer, "f")).run(callback);
    }
}
exports.TracingHandler = TracingHandler;
_TracingHandler_tracer = new WeakMap();
class SpanScope {
    constructor(options, tracer) {
        _SpanScope_instances.add(this);
        _SpanScope_options.set(this, void 0);
        _SpanScope_parentSpan.set(this, void 0);
        _SpanScope_context.set(this, void 0);
        _SpanScope_startTime.set(this, void 0);
        _SpanScope_collector.set(this, void 0);
        _SpanScope_tracer.set(this, void 0);
        __classPrivateFieldSet(this, _SpanScope_startTime, temporal_polyfill_1.Temporal.Now.instant(), "f");
        __classPrivateFieldSet(this, _SpanScope_options, options, "f");
        __classPrivateFieldSet(this, _SpanScope_parentSpan, options.root ? undefined : api_1.trace.getActiveSpan(), "f");
        __classPrivateFieldSet(this, _SpanScope_context, api_1.context.active(), "f");
        __classPrivateFieldSet(this, _SpanScope_collector, collector_1.tracingCollectorContext.getActive(), "f");
        __classPrivateFieldSet(this, _SpanScope_tracer, tracer, "f");
    }
    run(callback) {
        return __classPrivateFieldGet(this, _SpanScope_tracer, "f").startActiveSpan(__classPrivateFieldGet(this, _SpanScope_options, "f").name, __classPrivateFieldGet(this, _SpanScope_options, "f"), (span) => {
            const spanProxy = new span_1.SpanProxy({
                span,
                parentSpan: __classPrivateFieldGet(this, _SpanScope_parentSpan, "f"),
                spanOptions: __classPrivateFieldGet(this, _SpanScope_options, "f"),
                trueStartTime: __classPrivateFieldGet(this, _SpanScope_startTime, "f"),
            });
            try {
                return __classPrivateFieldGet(this, _SpanScope_instances, "m", _SpanScope_endSpan).call(this, spanProxy, callback(spanProxy, __classPrivateFieldGet(this, _SpanScope_context, "f")));
            }
            catch (error) {
                __classPrivateFieldGet(this, _SpanScope_instances, "m", _SpanScope_finalizeSpan).call(this, spanProxy);
                throw error;
            }
        });
    }
}
_SpanScope_options = new WeakMap(), _SpanScope_parentSpan = new WeakMap(), _SpanScope_context = new WeakMap(), _SpanScope_startTime = new WeakMap(), _SpanScope_collector = new WeakMap(), _SpanScope_tracer = new WeakMap(), _SpanScope_instances = new WeakSet(), _SpanScope_endSpan = function _SpanScope_endSpan(span, result) {
    if (isPromiseLike(result)) {
        return __classPrivateFieldGet(this, _SpanScope_instances, "m", _SpanScope_endAsyncSpan).call(this, span, result);
    }
    __classPrivateFieldGet(this, _SpanScope_instances, "m", _SpanScope_finalizeSpan).call(this, span);
    return result;
}, _SpanScope_endAsyncSpan = function _SpanScope_endAsyncSpan(span, result) {
    return result.then((value) => {
        __classPrivateFieldGet(this, _SpanScope_instances, "m", _SpanScope_finalizeSpan).call(this, span);
        return value;
    }, (reason) => {
        __classPrivateFieldGet(this, _SpanScope_instances, "m", _SpanScope_finalizeSpan).call(this, span);
        throw reason;
    });
}, _SpanScope_finalizeSpan = function _SpanScope_finalizeSpan(span) {
    const endTime = temporal_polyfill_1.Temporal.Now.instant();
    const exportedSpan = span.endAndExport(endTime);
    __classPrivateFieldGet(this, _SpanScope_collector, "f")?.collectSpan(exportedSpan);
};
function isPromiseLike(value) {
    return value != null && typeof value['then'] === 'function';
}
