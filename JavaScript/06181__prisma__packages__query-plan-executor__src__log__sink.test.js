"use strict";
var __addDisposableResource = (this && this.__addDisposableResource) || function (env, value, async) {
    if (value !== null && value !== void 0) {
        if (typeof value !== "object" && typeof value !== "function") throw new TypeError("Object expected.");
        var dispose, inner;
        if (async) {
            if (!Symbol.asyncDispose) throw new TypeError("Symbol.asyncDispose is not defined.");
            dispose = value[Symbol.asyncDispose];
        }
        if (dispose === void 0) {
            if (!Symbol.dispose) throw new TypeError("Symbol.dispose is not defined.");
            dispose = value[Symbol.dispose];
            if (async) inner = dispose;
        }
        if (typeof dispose !== "function") throw new TypeError("Object not disposable.");
        if (inner) dispose = function() { try { inner.call(this); } catch (e) { return Promise.reject(e); } };
        env.stack.push({ value: value, dispose: dispose, async: async });
    }
    else if (async) {
        env.stack.push({ async: true });
    }
    return value;
};
var __disposeResources = (this && this.__disposeResources) || (function (SuppressedError) {
    return function (env) {
        function fail(e) {
            env.error = env.hasError ? new SuppressedError(e, env.error, "An error was suppressed during disposal.") : e;
            env.hasError = true;
        }
        var r, s = 0;
        function next() {
            while (r = env.stack.pop()) {
                try {
                    if (!r.async && s === 1) return s = 0, env.stack.push(r), Promise.resolve().then(next);
                    if (r.dispose) {
                        var result = r.dispose.call(r.value);
                        if (r.async) return s |= 2, Promise.resolve(result).then(next, function(e) { fail(e); return next(); });
                    }
                    else s |= 1;
                }
                catch (e) {
                    fail(e);
                }
            }
            if (s === 1) return env.hasError ? Promise.reject(env.error) : Promise.resolve();
            if (env.hasError) throw env.error;
        }
        return next();
    };
})(typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
});
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const event_1 = require("./event");
const filter_1 = require("./filter");
const sink_1 = require("./sink");
(0, vitest_1.describe)('CapturingSink', () => {
    (0, vitest_1.it)('captures events', () => {
        const sink = new sink_1.CapturingSink();
        const event1 = new event_1.LogEvent('info', 'info message');
        const event2 = new event_1.LogEvent('error', 'error message');
        sink.write(event1);
        sink.write(event2);
        (0, vitest_1.expect)(sink.events.length).toEqual(2);
        (0, vitest_1.expect)(sink.events[0]).toEqual(event1);
        (0, vitest_1.expect)(sink.events[1]).toEqual(event2);
    });
});
(0, vitest_1.describe)('CompositeSink', () => {
    (0, vitest_1.it)('writes to all sinks', () => {
        const sink1 = new sink_1.CapturingSink();
        const sink2 = new sink_1.CapturingSink();
        const sink3 = new sink_1.CapturingSink();
        const compositeSink = new sink_1.CompositeSink(sink1, sink2, sink3);
        const event = new event_1.LogEvent('info', 'test message');
        compositeSink.write(event);
        (0, vitest_1.expect)(sink1.events.length).toEqual(1);
        (0, vitest_1.expect)(sink1.events[0]).toEqual(event);
        (0, vitest_1.expect)(sink2.events.length).toEqual(1);
        (0, vitest_1.expect)(sink2.events[0]).toEqual(event);
        (0, vitest_1.expect)(sink3.events.length).toEqual(1);
        (0, vitest_1.expect)(sink3.events[0]).toEqual(event);
    });
});
(0, vitest_1.describe)('FilteringSink', () => {
    (0, vitest_1.it)('applies filter', () => {
        const innerSink = new sink_1.CapturingSink();
        const keepFilter = () => filter_1.FilterDecision.Keep;
        const discardFilter = () => filter_1.FilterDecision.Discard;
        const keepSink = new sink_1.FilteringSink(innerSink, keepFilter);
        const discardSink = new sink_1.FilteringSink(innerSink, discardFilter);
        const event1 = new event_1.LogEvent('info', 'should be kept');
        const event2 = new event_1.LogEvent('info', 'should be discarded');
        keepSink.write(event1);
        (0, vitest_1.expect)(innerSink.events.length).toEqual(1);
        (0, vitest_1.expect)(innerSink.events[0]).toEqual(event1);
        discardSink.write(event2);
        (0, vitest_1.expect)(innerSink.events.length).toEqual(1); // Still just one event
    });
});
(0, vitest_1.describe)('ConsoleSink', () => {
    (0, vitest_1.it)('writes to console with correct log level', () => {
        const env_1 = { stack: [], error: void 0, hasError: false };
        try {
            const formatter = {
                format: (event) => [event.message],
            };
            const formatSpy = vitest_1.vi.spyOn(formatter, 'format');
            const debugSpy = __addDisposableResource(env_1, vitest_1.vi.spyOn(console, 'debug'), false);
            const logSpy = __addDisposableResource(env_1, vitest_1.vi.spyOn(console, 'log'), false);
            const infoSpy = __addDisposableResource(env_1, vitest_1.vi.spyOn(console, 'info'), false);
            const warnSpy = __addDisposableResource(env_1, vitest_1.vi.spyOn(console, 'warn'), false);
            const errorSpy = __addDisposableResource(env_1, vitest_1.vi.spyOn(console, 'error'), false);
            const sink = new sink_1.ConsoleSink(formatter);
            // Test each log level
            sink.write(new event_1.LogEvent('debug', 'debug message'));
            sink.write(new event_1.LogEvent('query', 'query message'));
            sink.write(new event_1.LogEvent('info', 'info message'));
            sink.write(new event_1.LogEvent('warn', 'warn message'));
            sink.write(new event_1.LogEvent('error', 'error message'));
            // Verify formatter was called for each event
            (0, vitest_1.expect)(formatSpy).toHaveBeenCalledTimes(5);
            // Verify console methods were called with the formatted output
            (0, vitest_1.expect)(debugSpy).toHaveBeenCalledTimes(1);
            (0, vitest_1.expect)(debugSpy).toHaveBeenCalledWith('debug message');
            (0, vitest_1.expect)(logSpy).toHaveBeenCalledTimes(1);
            (0, vitest_1.expect)(logSpy).toHaveBeenCalledWith('query message');
            (0, vitest_1.expect)(infoSpy).toHaveBeenCalledTimes(1);
            (0, vitest_1.expect)(infoSpy).toHaveBeenCalledWith('info message');
            (0, vitest_1.expect)(warnSpy).toHaveBeenCalledTimes(1);
            (0, vitest_1.expect)(warnSpy).toHaveBeenCalledWith('warn message');
            (0, vitest_1.expect)(errorSpy).toHaveBeenCalledTimes(1);
            (0, vitest_1.expect)(errorSpy).toHaveBeenCalledWith('error message');
        }
        catch (e_1) {
            env_1.error = e_1;
            env_1.hasError = true;
        }
        finally {
            __disposeResources(env_1);
        }
    });
});
