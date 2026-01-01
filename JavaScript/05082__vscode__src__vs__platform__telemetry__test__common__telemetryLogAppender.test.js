"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestTelemetryLoggerService = void 0;
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importDefault(require("assert"));
const event_js_1 = require("../../../../base/common/event.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const environment_js_1 = require("../../../environment/common/environment.js");
const instantiationServiceMock_js_1 = require("../../../instantiation/test/common/instantiationServiceMock.js");
const log_js_1 = require("../../../log/common/log.js");
const productService_js_1 = require("../../../product/common/productService.js");
const telemetryLogAppender_js_1 = require("../../common/telemetryLogAppender.js");
class TestTelemetryLogger extends log_js_1.AbstractLogger {
    constructor(logLevel = log_js_1.DEFAULT_LOG_LEVEL) {
        super();
        this.logs = [];
        this.setLevel(logLevel);
    }
    trace(message, ...args) {
        if (this.canLog(log_js_1.LogLevel.Trace)) {
            this.logs.push(message + JSON.stringify(args));
        }
    }
    debug(message, ...args) {
        if (this.canLog(log_js_1.LogLevel.Debug)) {
            this.logs.push(message);
        }
    }
    info(message, ...args) {
        if (this.canLog(log_js_1.LogLevel.Info)) {
            this.logs.push(message);
        }
    }
    warn(message, ...args) {
        if (this.canLog(log_js_1.LogLevel.Warning)) {
            this.logs.push(message.toString());
        }
    }
    error(message, ...args) {
        if (this.canLog(log_js_1.LogLevel.Error)) {
            this.logs.push(message);
        }
    }
    flush() { }
}
class TestTelemetryLoggerService {
    constructor(logLevel) {
        this.logLevel = logLevel;
        this.onDidChangeVisibility = event_js_1.Event.None;
        this.onDidChangeLogLevel = event_js_1.Event.None;
        this.onDidChangeLoggers = event_js_1.Event.None;
    }
    getLogger() {
        return this.logger;
    }
    createLogger() {
        if (!this.logger) {
            this.logger = new TestTelemetryLogger(this.logLevel);
        }
        return this.logger;
    }
    setLogLevel() { }
    getLogLevel() { return log_js_1.LogLevel.Info; }
    setVisibility() { }
    getDefaultLogLevel() { return this.logLevel; }
    registerLogger() { }
    deregisterLogger() { }
    getRegisteredLoggers() { return []; }
    getRegisteredLogger() { return undefined; }
}
exports.TestTelemetryLoggerService = TestTelemetryLoggerService;
suite('TelemetryLogAdapter', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('Do not Log Telemetry if log level is not trace', async () => {
        const testLoggerService = new TestTelemetryLoggerService(log_js_1.DEFAULT_LOG_LEVEL);
        const testInstantiationService = new instantiationServiceMock_js_1.TestInstantiationService();
        const testObject = new telemetryLogAppender_js_1.TelemetryLogAppender('', false, testLoggerService, testInstantiationService.stub(environment_js_1.IEnvironmentService, {}), testInstantiationService.stub(productService_js_1.IProductService, {}));
        testObject.log('testEvent', { hello: 'world', isTrue: true, numberBetween1And3: 2 });
        assert_1.default.strictEqual(testLoggerService.createLogger().logs.length, 0);
        testObject.dispose();
        testInstantiationService.dispose();
    });
    test('Log Telemetry if log level is trace', async () => {
        const testLoggerService = new TestTelemetryLoggerService(log_js_1.LogLevel.Trace);
        const testInstantiationService = new instantiationServiceMock_js_1.TestInstantiationService();
        const testObject = new telemetryLogAppender_js_1.TelemetryLogAppender('', false, testLoggerService, testInstantiationService.stub(environment_js_1.IEnvironmentService, {}), testInstantiationService.stub(productService_js_1.IProductService, {}));
        testObject.log('testEvent', { hello: 'world', isTrue: true, numberBetween1And3: 2 });
        assert_1.default.strictEqual(testLoggerService.createLogger().logs[0], 'telemetry/testEvent' + JSON.stringify([{
                properties: {
                    hello: 'world',
                },
                measurements: {
                    isTrue: 1, numberBetween1And3: 2
                }
            }]));
        testObject.dispose();
        testInstantiationService.dispose();
    });
});
