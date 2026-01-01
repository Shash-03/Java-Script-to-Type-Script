"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const uri_js_1 = require("../../../../base/common/uri.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const extensions_js_1 = require("../../../../platform/extensions/common/extensions.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const telemetry_js_1 = require("../../../../platform/telemetry/common/telemetry.js");
const telemetryLogAppender_test_js_1 = require("../../../../platform/telemetry/test/common/telemetryLogAppender.test.js");
const extHostTelemetry_js_1 = require("../../common/extHostTelemetry.js");
const workbenchTestServices_js_1 = require("../../../test/common/workbenchTestServices.js");
suite('ExtHostTelemetry', function () {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    const mockEnvironment = {
        isExtensionDevelopmentDebug: false,
        extensionDevelopmentLocationURI: undefined,
        extensionTestsLocationURI: undefined,
        appRoot: undefined,
        appName: 'test',
        isExtensionTelemetryLoggingOnly: false,
        appHost: 'test',
        appLanguage: 'en',
        globalStorageHome: uri_js_1.URI.parse('fake'),
        workspaceStorageHome: uri_js_1.URI.parse('fake'),
        appUriScheme: 'test',
    };
    const mockTelemetryInfo = {
        firstSessionDate: '2020-01-01T00:00:00.000Z',
        sessionId: 'test',
        machineId: 'test',
        sqmId: 'test',
        devDeviceId: 'test'
    };
    const mockRemote = {
        authority: 'test',
        isRemote: false,
        connectionData: null
    };
    const mockExtensionIdentifier = {
        identifier: new extensions_js_1.ExtensionIdentifier('test-extension'),
        targetPlatform: extensions_js_1.TargetPlatform.UNIVERSAL,
        isBuiltin: true,
        isUserBuiltin: true,
        isUnderDevelopment: true,
        name: 'test-extension',
        publisher: 'vscode',
        version: '1.0.0',
        engines: { vscode: '*' },
        extensionLocation: uri_js_1.URI.parse('fake'),
        enabledApiProposals: undefined,
        preRelease: false,
    };
    const createExtHostTelemetry = () => {
        const extensionTelemetry = new extHostTelemetry_js_1.ExtHostTelemetry(false, new class extends (0, workbenchTestServices_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.environment = mockEnvironment;
                this.telemetryInfo = mockTelemetryInfo;
                this.remote = mockRemote;
            }
        }, new telemetryLogAppender_test_js_1.TestTelemetryLoggerService(log_js_1.DEFAULT_LOG_LEVEL));
        store.add(extensionTelemetry);
        extensionTelemetry.$initializeTelemetryLevel(telemetry_js_1.TelemetryLevel.USAGE, true, { usage: true, error: true });
        return extensionTelemetry;
    };
    const createLogger = (functionSpy, extHostTelemetry, options) => {
        const extensionTelemetry = extHostTelemetry ?? createExtHostTelemetry();
        // This is the appender which the extension would contribute
        const appender = {
            sendEventData: (eventName, data) => {
                functionSpy.dataArr.push({ eventName, data });
            },
            sendErrorData: (exception, data) => {
                functionSpy.exceptionArr.push({ exception, data });
            },
            flush: () => {
                functionSpy.flushCalled = true;
            }
        };
        if (extHostTelemetry) {
            store.add(extHostTelemetry);
        }
        const logger = extensionTelemetry.instantiateLogger(mockExtensionIdentifier, appender, options);
        store.add(logger);
        return logger;
    };
    test('Validate sender instances', function () {
        // eslint-disable-next-line local/code-no-any-casts
        assert_1.default.throws(() => extHostTelemetry_js_1.ExtHostTelemetryLogger.validateSender(null));
        // eslint-disable-next-line local/code-no-any-casts
        assert_1.default.throws(() => extHostTelemetry_js_1.ExtHostTelemetryLogger.validateSender(1));
        // eslint-disable-next-line local/code-no-any-casts
        assert_1.default.throws(() => extHostTelemetry_js_1.ExtHostTelemetryLogger.validateSender({}));
        assert_1.default.throws(() => {
            // eslint-disable-next-line local/code-no-any-casts
            extHostTelemetry_js_1.ExtHostTelemetryLogger.validateSender({
                sendErrorData: () => { },
                sendEventData: true
            });
        });
        assert_1.default.throws(() => {
            // eslint-disable-next-line local/code-no-any-casts
            extHostTelemetry_js_1.ExtHostTelemetryLogger.validateSender({
                sendErrorData: 123,
                sendEventData: () => { },
            });
        });
        assert_1.default.throws(() => {
            // eslint-disable-next-line local/code-no-any-casts
            extHostTelemetry_js_1.ExtHostTelemetryLogger.validateSender({
                sendErrorData: () => { },
                sendEventData: () => { },
                flush: true
            });
        });
    });
    test('Ensure logger gets proper telemetry level during initialization', function () {
        const extensionTelemetry = createExtHostTelemetry();
        let config = extensionTelemetry.getTelemetryDetails();
        assert_1.default.strictEqual(config.isCrashEnabled, true);
        assert_1.default.strictEqual(config.isUsageEnabled, true);
        assert_1.default.strictEqual(config.isErrorsEnabled, true);
        // Initialize would never be called twice, but this is just for testing
        extensionTelemetry.$initializeTelemetryLevel(telemetry_js_1.TelemetryLevel.ERROR, true, { usage: true, error: true });
        config = extensionTelemetry.getTelemetryDetails();
        assert_1.default.strictEqual(config.isCrashEnabled, true);
        assert_1.default.strictEqual(config.isUsageEnabled, false);
        assert_1.default.strictEqual(config.isErrorsEnabled, true);
        extensionTelemetry.$initializeTelemetryLevel(telemetry_js_1.TelemetryLevel.CRASH, true, { usage: true, error: true });
        config = extensionTelemetry.getTelemetryDetails();
        assert_1.default.strictEqual(config.isCrashEnabled, true);
        assert_1.default.strictEqual(config.isUsageEnabled, false);
        assert_1.default.strictEqual(config.isErrorsEnabled, false);
        extensionTelemetry.$initializeTelemetryLevel(telemetry_js_1.TelemetryLevel.USAGE, true, { usage: false, error: true });
        config = extensionTelemetry.getTelemetryDetails();
        assert_1.default.strictEqual(config.isCrashEnabled, true);
        assert_1.default.strictEqual(config.isUsageEnabled, false);
        assert_1.default.strictEqual(config.isErrorsEnabled, true);
        extensionTelemetry.dispose();
    });
    test('Simple log event to TelemetryLogger', function () {
        const functionSpy = { dataArr: [], exceptionArr: [], flushCalled: false };
        const logger = createLogger(functionSpy);
        logger.logUsage('test-event', { 'test-data': 'test-data' });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 1);
        assert_1.default.strictEqual(functionSpy.dataArr[0].eventName, `${mockExtensionIdentifier.name}/test-event`);
        assert_1.default.strictEqual(functionSpy.dataArr[0].data['test-data'], 'test-data');
        logger.logUsage('test-event', { 'test-data': 'test-data' });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 2);
        logger.logError('test-event', { 'test-data': 'test-data' });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 3);
        logger.logError(new Error('test-error'), { 'test-data': 'test-data' });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 3);
        assert_1.default.strictEqual(functionSpy.exceptionArr.length, 1);
        // Assert not flushed
        assert_1.default.strictEqual(functionSpy.flushCalled, false);
        // Call flush and assert that flush occurs
        logger.dispose();
        assert_1.default.strictEqual(functionSpy.flushCalled, true);
    });
    test('Simple log event to TelemetryLogger with options', function () {
        const functionSpy = { dataArr: [], exceptionArr: [], flushCalled: false };
        const logger = createLogger(functionSpy, undefined, { additionalCommonProperties: { 'common.foo': 'bar' } });
        logger.logUsage('test-event', { 'test-data': 'test-data' });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 1);
        assert_1.default.strictEqual(functionSpy.dataArr[0].eventName, `${mockExtensionIdentifier.name}/test-event`);
        assert_1.default.strictEqual(functionSpy.dataArr[0].data['test-data'], 'test-data');
        assert_1.default.strictEqual(functionSpy.dataArr[0].data['common.foo'], 'bar');
        logger.logUsage('test-event', { 'test-data': 'test-data' });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 2);
        logger.logError('test-event', { 'test-data': 'test-data' });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 3);
        logger.logError(new Error('test-error'), { 'test-data': 'test-data' });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 3);
        assert_1.default.strictEqual(functionSpy.exceptionArr.length, 1);
        // Assert not flushed
        assert_1.default.strictEqual(functionSpy.flushCalled, false);
        // Call flush and assert that flush occurs
        logger.dispose();
        assert_1.default.strictEqual(functionSpy.flushCalled, true);
    });
    test('Log error should get common properties #193205', function () {
        const functionSpy = { dataArr: [], exceptionArr: [], flushCalled: false };
        const logger = createLogger(functionSpy, undefined, { additionalCommonProperties: { 'common.foo': 'bar' } });
        logger.logError(new Error('Test error'));
        assert_1.default.strictEqual(functionSpy.exceptionArr.length, 1);
        assert_1.default.strictEqual(functionSpy.exceptionArr[0].data['common.foo'], 'bar');
        assert_1.default.strictEqual(functionSpy.exceptionArr[0].data['common.product'], 'test');
        logger.logError('test-error-event');
        assert_1.default.strictEqual(functionSpy.dataArr.length, 1);
        assert_1.default.strictEqual(functionSpy.dataArr[0].data['common.foo'], 'bar');
        assert_1.default.strictEqual(functionSpy.dataArr[0].data['common.product'], 'test');
        logger.logError('test-error-event', { 'test-data': 'test-data' });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 2);
        assert_1.default.strictEqual(functionSpy.dataArr[1].data['common.foo'], 'bar');
        assert_1.default.strictEqual(functionSpy.dataArr[1].data['common.product'], 'test');
        logger.logError('test-error-event', { properties: { 'test-data': 'test-data' } });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 3);
        assert_1.default.strictEqual(functionSpy.dataArr[2].data.properties['common.foo'], 'bar');
        assert_1.default.strictEqual(functionSpy.dataArr[2].data.properties['common.product'], 'test');
        logger.dispose();
        assert_1.default.strictEqual(functionSpy.flushCalled, true);
    });
    test('Ensure logger properly cleans PII', function () {
        const functionSpy = { dataArr: [], exceptionArr: [], flushCalled: false };
        const logger = createLogger(functionSpy);
        // Log an event with a bunch of PII, this should all get cleaned out
        logger.logUsage('test-event', {
            'fake-password': 'pwd=123',
            'fake-email': 'no-reply@example.com',
            'fake-token': 'token=123',
            'fake-slack-token': 'xoxp-123',
            'fake-path': '/Users/username/.vscode/extensions',
        });
        assert_1.default.strictEqual(functionSpy.dataArr.length, 1);
        assert_1.default.strictEqual(functionSpy.dataArr[0].eventName, `${mockExtensionIdentifier.name}/test-event`);
        assert_1.default.strictEqual(functionSpy.dataArr[0].data['fake-password'], '<REDACTED: Generic Secret>');
        assert_1.default.strictEqual(functionSpy.dataArr[0].data['fake-email'], '<REDACTED: Email>');
        assert_1.default.strictEqual(functionSpy.dataArr[0].data['fake-token'], '<REDACTED: Generic Secret>');
        assert_1.default.strictEqual(functionSpy.dataArr[0].data['fake-slack-token'], '<REDACTED: Slack Token>');
        assert_1.default.strictEqual(functionSpy.dataArr[0].data['fake-path'], '<REDACTED: user-file-path>');
    });
    test('Ensure output channel is logged to', function () {
        // Have to re-duplicate code here because I the logger service isn't exposed in the simple setup functions
        const loggerService = new telemetryLogAppender_test_js_1.TestTelemetryLoggerService(log_js_1.LogLevel.Trace);
        const extensionTelemetry = new extHostTelemetry_js_1.ExtHostTelemetry(false, new class extends (0, workbenchTestServices_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.environment = mockEnvironment;
                this.telemetryInfo = mockTelemetryInfo;
                this.remote = mockRemote;
            }
        }, loggerService);
        extensionTelemetry.$initializeTelemetryLevel(telemetry_js_1.TelemetryLevel.USAGE, true, { usage: true, error: true });
        const functionSpy = { dataArr: [], exceptionArr: [], flushCalled: false };
        const logger = createLogger(functionSpy, extensionTelemetry);
        // Ensure headers are logged on instantiation
        assert_1.default.strictEqual(loggerService.createLogger().logs.length, 0);
        logger.logUsage('test-event', { 'test-data': 'test-data' });
        // Initial header is logged then the event
        assert_1.default.strictEqual(loggerService.createLogger().logs.length, 1);
        assert_1.default.ok(loggerService.createLogger().logs[0].startsWith('test-extension/test-event'));
    });
});
