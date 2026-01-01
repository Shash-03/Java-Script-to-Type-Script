"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const sinon = __importStar(require("sinon"));
const services_1 = require("../../services");
describe('Logger', () => {
    describe('[static methods]', () => {
        describe('when the default logger is used', () => {
            let processStdoutWriteSpy;
            let processStderrWriteSpy;
            beforeEach(() => {
                processStdoutWriteSpy = sinon.spy(process.stdout, 'write');
                processStderrWriteSpy = sinon.spy(process.stderr, 'write');
            });
            afterEach(() => {
                processStdoutWriteSpy.restore();
                processStderrWriteSpy.restore();
            });
            it('should print one message to the console', () => {
                const message = 'random message';
                const context = 'RandomContext';
                services_1.Logger.log(message, context);
                (0, chai_1.expect)(processStdoutWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(message);
            });
            it('should print one message without context to the console', () => {
                const message = 'random message without context';
                services_1.Logger.log(message);
                (0, chai_1.expect)(processStdoutWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(message);
            });
            it('should print multiple messages to the console', () => {
                const messages = ['message 1', 'message 2', 'message 3'];
                const context = 'RandomContext';
                services_1.Logger.log(messages[0], messages[1], messages[2], context);
                (0, chai_1.expect)(processStdoutWriteSpy.calledThrice).to.be.true;
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(messages[0]);
                (0, chai_1.expect)(processStdoutWriteSpy.secondCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.secondCall.firstArg).to.include(messages[1]);
                (0, chai_1.expect)(processStdoutWriteSpy.thirdCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.thirdCall.firstArg).to.include(messages[2]);
            });
            it('should print one error to the console with context', () => {
                const message = 'random error';
                const context = 'RandomContext';
                services_1.Logger.error(message, context);
                (0, chai_1.expect)(processStderrWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(message);
            });
            it('should print one error to the console with stacktrace', () => {
                const message = 'random error';
                const stacktrace = 'Error: message\n    at <anonymous>:1:2';
                services_1.Logger.error(message, stacktrace);
                (0, chai_1.expect)(processStderrWriteSpy.calledTwice).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.not.include(`[]`);
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(message);
                (0, chai_1.expect)(processStderrWriteSpy.secondCall.firstArg).to.equal(stacktrace + '\n');
            });
            it('should print one error without context to the console', () => {
                const message = 'random error without context';
                services_1.Logger.error(message);
                (0, chai_1.expect)(processStderrWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(message);
            });
            it('should print error object without context to the console', () => {
                const error = new Error('Random text here');
                services_1.Logger.error(error);
                (0, chai_1.expect)(processStderrWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(`Error: Random text here`);
            });
            it('should serialise a plain JS object (as a message) without context to the console', () => {
                const error = {
                    randomError: true,
                };
                services_1.Logger.error(error);
                (0, chai_1.expect)(processStderrWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(`Object(${Object.keys(error).length})`);
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(`randomError: \x1b[33mtrue`);
            });
            it('should print one error with stacktrace and context to the console', () => {
                const message = 'random error with context';
                const stacktrace = 'stacktrace';
                const context = 'ErrorContext';
                services_1.Logger.error(message, stacktrace, context);
                (0, chai_1.expect)(processStderrWriteSpy.calledTwice).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(message);
                (0, chai_1.expect)(processStderrWriteSpy.secondCall.firstArg).to.equal(stacktrace + '\n');
                (0, chai_1.expect)(processStderrWriteSpy.secondCall.firstArg).to.not.include(context);
            });
            it('should print multiple 2 errors and one stacktrace to the console', () => {
                const messages = ['message 1', 'message 2'];
                const stack = 'stacktrace';
                const context = 'RandomContext';
                services_1.Logger.error(messages[0], messages[1], stack, context);
                (0, chai_1.expect)(processStderrWriteSpy.calledThrice).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(messages[0]);
                (0, chai_1.expect)(processStderrWriteSpy.secondCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStderrWriteSpy.secondCall.firstArg).to.include(messages[1]);
                (0, chai_1.expect)(processStderrWriteSpy.thirdCall.firstArg).to.not.include(`[${context}]`);
                (0, chai_1.expect)(processStderrWriteSpy.thirdCall.firstArg).to.equal(stack + '\n');
            });
        });
        describe('when the default logger is used and json mode is enabled', () => {
            const logger = new services_1.ConsoleLogger({ json: true });
            let processStdoutWriteSpy;
            let processStderrWriteSpy;
            beforeEach(() => {
                processStdoutWriteSpy = sinon.spy(process.stdout, 'write');
                processStderrWriteSpy = sinon.spy(process.stderr, 'write');
            });
            afterEach(() => {
                processStdoutWriteSpy.restore();
                processStderrWriteSpy.restore();
            });
            it('should print error with stack as JSON to the console', () => {
                const errorMessage = 'error message';
                const error = new Error(errorMessage);
                logger.error(error.message, error.stack);
                const json = JSON.parse(processStderrWriteSpy.firstCall?.firstArg);
                (0, chai_1.expect)(json.pid).to.equal(process.pid);
                (0, chai_1.expect)(json.level).to.equal('error');
                (0, chai_1.expect)(json.message).to.equal(errorMessage);
            });
            it('should log out to stdout as JSON', () => {
                const message = 'message 1';
                logger.log(message);
                const json = JSON.parse(processStdoutWriteSpy.firstCall?.firstArg);
                (0, chai_1.expect)(json.pid).to.equal(process.pid);
                (0, chai_1.expect)(json.level).to.equal('log');
                (0, chai_1.expect)(json.message).to.equal(message);
            });
            it('should log out an error to stderr as JSON', () => {
                const message = 'message 1';
                logger.error(message);
                const json = JSON.parse(processStderrWriteSpy.firstCall?.firstArg);
                (0, chai_1.expect)(json.pid).to.equal(process.pid);
                (0, chai_1.expect)(json.level).to.equal('error');
                (0, chai_1.expect)(json.message).to.equal(message);
            });
            it('should log Map object', () => {
                const map = new Map([
                    ['key1', 'value1'],
                    ['key2', 'value2'],
                ]);
                logger.log(map);
                const json = JSON.parse(processStdoutWriteSpy.firstCall?.firstArg);
                (0, chai_1.expect)(json.pid).to.equal(process.pid);
                (0, chai_1.expect)(json.level).to.equal('log');
                (0, chai_1.expect)(json.message).to.equal(`Map(2) { 'key1' => 'value1', 'key2' => 'value2' }`);
            });
            it('should log Set object', () => {
                const set = new Set(['value1', 'value2']);
                logger.log(set);
                const json = JSON.parse(processStdoutWriteSpy.firstCall?.firstArg);
                (0, chai_1.expect)(json.pid).to.equal(process.pid);
                (0, chai_1.expect)(json.level).to.equal('log');
                (0, chai_1.expect)(json.message).to.equal(`Set(2) { 'value1', 'value2' }`);
            });
            it('should log bigint', () => {
                const bigInt = BigInt(9007199254740991);
                logger.log(bigInt);
                const json = JSON.parse(processStdoutWriteSpy.firstCall?.firstArg);
                (0, chai_1.expect)(json.pid).to.equal(process.pid);
                (0, chai_1.expect)(json.level).to.equal('log');
                (0, chai_1.expect)(json.message).to.equal('9007199254740991');
            });
            it('should log symbol', () => {
                const symbol = Symbol('test');
                logger.log(symbol);
                const json = JSON.parse(processStdoutWriteSpy.firstCall?.firstArg);
                (0, chai_1.expect)(json.pid).to.equal(process.pid);
                (0, chai_1.expect)(json.level).to.equal('log');
                (0, chai_1.expect)(json.message).to.equal('Symbol(test)');
            });
        });
        describe('when the default logger is used, json mode is enabled and compact is false (utils.inspect)', () => {
            const logger = new services_1.ConsoleLogger({ json: true, compact: false });
            let processStdoutWriteSpy;
            let processStderrWriteSpy;
            beforeEach(() => {
                processStdoutWriteSpy = sinon.spy(process.stdout, 'write');
                processStderrWriteSpy = sinon.spy(process.stderr, 'write');
            });
            afterEach(() => {
                processStdoutWriteSpy.restore();
                processStderrWriteSpy.restore();
            });
            it('should log out to stdout as JSON (utils.inspect)', () => {
                const message = 'message 1';
                logger.log(message);
                const json = convertInspectToJSON(processStdoutWriteSpy.firstCall?.firstArg);
                (0, chai_1.expect)(json.pid).to.equal(process.pid);
                (0, chai_1.expect)(json.level).to.equal('log');
                (0, chai_1.expect)(json.message).to.equal(message);
            });
            it('should log out an error to stderr as JSON (utils.inspect)', () => {
                const message = 'message 1';
                logger.error(message);
                const json = convertInspectToJSON(processStderrWriteSpy.firstCall?.firstArg);
                (0, chai_1.expect)(json.pid).to.equal(process.pid);
                (0, chai_1.expect)(json.level).to.equal('error');
                (0, chai_1.expect)(json.message).to.equal(message);
            });
        });
        describe('when logging is disabled', () => {
            let processStdoutWriteSpy;
            let previousLoggerRef;
            beforeEach(() => {
                processStdoutWriteSpy = sinon.spy(process.stdout, 'write');
                previousLoggerRef =
                    services_1.Logger['localInstanceRef'] || services_1.Logger['staticInstanceRef'];
                services_1.Logger.overrideLogger(false);
            });
            afterEach(() => {
                processStdoutWriteSpy.restore();
                services_1.Logger.overrideLogger(previousLoggerRef);
            });
            it('should not print any message to the console', () => {
                const message = 'random message';
                const context = 'RandomContext';
                services_1.Logger.log(message, context);
                (0, chai_1.expect)(processStdoutWriteSpy.called).to.be.false;
            });
        });
        describe('when custom logger is being used', () => {
            class CustomLogger {
                log(message, context) { }
                error(message, trace, context) { }
                warn(message, context) { }
            }
            const customLogger = new CustomLogger();
            let previousLoggerRef;
            beforeEach(() => {
                previousLoggerRef =
                    services_1.Logger['localInstanceRef'] || services_1.Logger['staticInstanceRef'];
                services_1.Logger.overrideLogger(customLogger);
            });
            afterEach(() => {
                services_1.Logger.overrideLogger(previousLoggerRef);
            });
            it('should call custom logger "#log()" method', () => {
                const message = 'random message';
                const context = 'RandomContext';
                const customLoggerLogSpy = sinon.spy(customLogger, 'log');
                services_1.Logger.log(message, context);
                (0, chai_1.expect)(customLoggerLogSpy.called).to.be.true;
                (0, chai_1.expect)(customLoggerLogSpy.calledWith(message, context)).to.be.true;
            });
            it('should call custom logger "#error()" method', () => {
                const message = 'random message';
                const context = 'RandomContext';
                const customLoggerErrorSpy = sinon.spy(customLogger, 'error');
                services_1.Logger.error(message, context);
                (0, chai_1.expect)(customLoggerErrorSpy.called).to.be.true;
                (0, chai_1.expect)(customLoggerErrorSpy.calledWith(message, context)).to.be.true;
            });
        });
    });
    describe('ConsoleLogger', () => {
        it('should allow setting and resetting of context', () => {
            const logger = new services_1.ConsoleLogger();
            (0, chai_1.expect)(logger['context']).to.be.undefined;
            logger.setContext('context');
            (0, chai_1.expect)(logger['context']).to.equal('context');
            logger.resetContext();
            (0, chai_1.expect)(logger['context']).to.be.undefined;
            const loggerWithContext = new services_1.ConsoleLogger('context');
            (0, chai_1.expect)(loggerWithContext['context']).to.equal('context');
            loggerWithContext.setContext('other');
            (0, chai_1.expect)(loggerWithContext['context']).to.equal('other');
            loggerWithContext.resetContext();
            (0, chai_1.expect)(loggerWithContext['context']).to.equal('context');
        });
        describe('functions for message', () => {
            let processStdoutWriteSpy;
            const logger = new services_1.ConsoleLogger();
            const message = 'Hello World';
            beforeEach(() => {
                processStdoutWriteSpy = sinon.spy(process.stdout, 'write');
            });
            afterEach(() => {
                processStdoutWriteSpy.restore();
            });
            it('works', () => {
                logger.log(() => message);
                (0, chai_1.expect)(processStdoutWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(message);
                // Ensure we didn't serialize the function itself.
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).not.to.include(' => ');
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).not.to.include('function');
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).not.to.include('Function');
            });
        });
        describe('classes for message', () => {
            let processStdoutWriteSpy;
            beforeEach(() => {
                processStdoutWriteSpy = sinon.spy(process.stdout, 'write');
            });
            afterEach(() => {
                processStdoutWriteSpy.restore();
            });
            it("should display class's name or empty for anonymous classes", () => {
                const logger = new services_1.ConsoleLogger();
                // in-line anonymous class
                logger.log(class {
                });
                // named class
                class Test {
                    constructor() {
                        this.publicField = 'public field';
                    }
                }
                logger.log(Test);
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include('');
                (0, chai_1.expect)(processStdoutWriteSpy.secondCall.firstArg).to.include(Test.name);
            });
        });
        describe('forceConsole option', () => {
            let consoleLogSpy;
            let consoleErrorSpy;
            let processStdoutWriteStub;
            let processStderrWriteStub;
            beforeEach(() => {
                // Stub process.stdout.write to prevent actual output and track calls
                processStdoutWriteStub = sinon.stub(process.stdout, 'write');
                processStderrWriteStub = sinon.stub(process.stderr, 'write');
                consoleLogSpy = sinon.spy(console, 'log');
                consoleErrorSpy = sinon.spy(console, 'error');
            });
            afterEach(() => {
                processStdoutWriteStub.restore();
                processStderrWriteStub.restore();
                consoleLogSpy.restore();
                consoleErrorSpy.restore();
            });
            it('should use console.log instead of process.stdout.write when forceConsole is true', () => {
                const logger = new services_1.ConsoleLogger({ forceConsole: true });
                const message = 'test message';
                logger.log(message);
                // When forceConsole is true, console.log should be called
                (0, chai_1.expect)(consoleLogSpy.called).to.be.true;
                (0, chai_1.expect)(consoleLogSpy.firstCall.firstArg).to.include(message);
            });
            it('should use console.error instead of process.stderr.write when forceConsole is true', () => {
                const logger = new services_1.ConsoleLogger({ forceConsole: true });
                const message = 'error message';
                logger.error(message);
                (0, chai_1.expect)(consoleErrorSpy.called).to.be.true;
                (0, chai_1.expect)(consoleErrorSpy.firstCall.firstArg).to.include(message);
            });
            it('should use console.error for stack traces when forceConsole is true', () => {
                const logger = new services_1.ConsoleLogger({ forceConsole: true });
                const message = 'error with stack';
                const stack = 'Error: test\n    at <anonymous>:1:1';
                logger.error(message, stack);
                (0, chai_1.expect)(consoleErrorSpy.calledTwice).to.be.true;
                (0, chai_1.expect)(consoleErrorSpy.firstCall.firstArg).to.include(message);
                (0, chai_1.expect)(consoleErrorSpy.secondCall.firstArg).to.equal(stack);
            });
            it('should use process.stdout.write when forceConsole is false', () => {
                const logger = new services_1.ConsoleLogger({ forceConsole: false });
                const message = 'test message';
                logger.log(message);
                (0, chai_1.expect)(processStdoutWriteStub.called).to.be.true;
                (0, chai_1.expect)(processStdoutWriteStub.firstCall.firstArg).to.include(message);
                (0, chai_1.expect)(consoleLogSpy.called).to.be.false;
            });
            it('should work with JSON mode and forceConsole', () => {
                const logger = new services_1.ConsoleLogger({ json: true, forceConsole: true });
                const message = 'json message';
                logger.log(message);
                (0, chai_1.expect)(consoleLogSpy.called).to.be.true;
                const output = consoleLogSpy.firstCall.firstArg;
                const json = JSON.parse(output);
                (0, chai_1.expect)(json.message).to.equal(message);
            });
        });
    });
    describe('[instance methods]', () => {
        describe('when the default logger is used', () => {
            const logger = new services_1.Logger();
            let processStdoutWriteSpy;
            let processStderrWriteSpy;
            beforeEach(() => {
                processStdoutWriteSpy = sinon.spy(process.stdout, 'write');
                processStderrWriteSpy = sinon.spy(process.stderr, 'write');
            });
            afterEach(() => {
                processStdoutWriteSpy.restore();
                processStderrWriteSpy.restore();
            });
            it('should print one message to the console', () => {
                const message = 'random message';
                const context = 'RandomContext';
                logger.log(message, context);
                (0, chai_1.expect)(processStdoutWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(message);
            });
            it('should print one message without context to the console', () => {
                const message = 'random message without context';
                logger.log(message);
                (0, chai_1.expect)(processStdoutWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(message);
            });
            it('should print multiple messages to the console', () => {
                const messages = ['message 1', 'message 2', 'message 3'];
                const context = 'RandomContext';
                logger.log(messages[0], messages[1], messages[2], context);
                (0, chai_1.expect)(processStdoutWriteSpy.calledThrice).to.be.true;
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(messages[0]);
                (0, chai_1.expect)(processStdoutWriteSpy.secondCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.secondCall.firstArg).to.include(messages[1]);
                (0, chai_1.expect)(processStdoutWriteSpy.thirdCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.thirdCall.firstArg).to.include(messages[2]);
            });
            it('should print one error to the console with context', () => {
                const message = 'random error';
                const context = 'RandomContext';
                logger.error(message, context);
                (0, chai_1.expect)(processStderrWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(message);
            });
            it('should print one error to the console with stacktrace', () => {
                const message = 'random error';
                const stacktrace = new Error('err').stack;
                logger.error(message, stacktrace);
                (0, chai_1.expect)(processStderrWriteSpy.calledTwice).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.not.include(`[]`);
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(message);
                (0, chai_1.expect)(processStderrWriteSpy.secondCall.firstArg).to.equal(stacktrace + '\n');
            });
            it('should print one error without context to the console', () => {
                const message = 'random error without context';
                logger.error(message);
                (0, chai_1.expect)(processStderrWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(message);
            });
            it('should print one error with stacktrace and context to the console', () => {
                const message = 'random error with context';
                const stacktrace = 'stacktrace';
                const context = 'ErrorContext';
                logger.error(message, stacktrace, context);
                (0, chai_1.expect)(processStderrWriteSpy.calledTwice).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(message);
                (0, chai_1.expect)(processStderrWriteSpy.secondCall.firstArg).to.equal(stacktrace + '\n');
            });
            it('should print 2 errors and one stacktrace to the console', () => {
                const messages = ['message 1', 'message 2'];
                const stack = 'stacktrace';
                const context = 'RandomContext';
                logger.error(messages[0], messages[1], stack, context);
                (0, chai_1.expect)(processStderrWriteSpy.calledThrice).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(messages[0]);
                (0, chai_1.expect)(processStderrWriteSpy.secondCall.firstArg).to.include(`[${context}]`);
                (0, chai_1.expect)(processStderrWriteSpy.secondCall.firstArg).to.include(messages[1]);
                (0, chai_1.expect)(processStderrWriteSpy.thirdCall.firstArg).to.not.include(`[${context}]`);
                (0, chai_1.expect)(processStderrWriteSpy.thirdCall.firstArg).to.equal(stack + '\n');
            });
        });
        describe('when the default logger is used and global context is set and timestamp enabled', () => {
            const globalContext = 'GlobalContext';
            const logger = new services_1.Logger(globalContext, { timestamp: true });
            let processStdoutWriteSpy;
            let processStderrWriteSpy;
            beforeEach(() => {
                processStdoutWriteSpy = sinon.spy(process.stdout, 'write');
                processStderrWriteSpy = sinon.spy(process.stderr, 'write');
            });
            afterEach(() => {
                processStdoutWriteSpy.restore();
                processStderrWriteSpy.restore();
            });
            it('should print multiple messages to the console and append global context', () => {
                const messages = ['message 1', 'message 2', 'message 3'];
                logger.log(messages[0], messages[1], messages[2]);
                (0, chai_1.expect)(processStdoutWriteSpy.calledThrice).to.be.true;
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(`[${globalContext}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.include(messages[0]);
                (0, chai_1.expect)(processStdoutWriteSpy.secondCall.firstArg).to.include(`[${globalContext}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.secondCall.firstArg).to.include(messages[1]);
                (0, chai_1.expect)(processStdoutWriteSpy.secondCall.firstArg).to.include('ms');
                (0, chai_1.expect)(processStdoutWriteSpy.thirdCall.firstArg).to.include(`[${globalContext}]`);
                (0, chai_1.expect)(processStdoutWriteSpy.thirdCall.firstArg).to.include(messages[2]);
                (0, chai_1.expect)(processStdoutWriteSpy.thirdCall.firstArg).to.include('ms');
            });
            it('should log out an error to stderr but not include an undefined log', () => {
                const message = 'message 1';
                logger.error(message);
                (0, chai_1.expect)(processStderrWriteSpy.calledOnce).to.be.true;
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(`[${globalContext}]`);
                (0, chai_1.expect)(processStderrWriteSpy.firstCall.firstArg).to.include(message);
            });
        });
        describe('when logging is disabled', () => {
            const logger = new services_1.Logger();
            let processStdoutWriteSpy;
            let previousLoggerRef;
            beforeEach(() => {
                processStdoutWriteSpy = sinon.spy(process.stdout, 'write');
                previousLoggerRef =
                    services_1.Logger['localInstanceRef'] || services_1.Logger['staticInstanceRef'];
                services_1.Logger.overrideLogger(false);
            });
            afterEach(() => {
                processStdoutWriteSpy.restore();
                services_1.Logger.overrideLogger(previousLoggerRef);
            });
            it('should not print any message to the console', () => {
                const message = 'random message';
                const context = 'RandomContext';
                logger.log(message, context);
                (0, chai_1.expect)(processStdoutWriteSpy.called).to.be.false;
            });
        });
        describe('when custom logger is being used', () => {
            class CustomLogger {
                log(message, context) { }
                error(message, trace, context) { }
                warn(message, context) { }
            }
            describe('with global context', () => {
                const customLogger = new CustomLogger();
                const globalContext = 'RandomContext';
                const originalLogger = new services_1.Logger(globalContext);
                let previousLoggerRef;
                beforeEach(() => {
                    previousLoggerRef =
                        services_1.Logger['localInstanceRef'] || services_1.Logger['staticInstanceRef'];
                    services_1.Logger.overrideLogger(customLogger);
                });
                afterEach(() => {
                    services_1.Logger.overrideLogger(previousLoggerRef);
                });
                it('should call custom logger "#log()" method with context as second argument', () => {
                    const message = 'random log message with global context';
                    const customLoggerLogSpy = sinon.spy(customLogger, 'log');
                    originalLogger.log(message);
                    (0, chai_1.expect)(customLoggerLogSpy.called).to.be.true;
                    (0, chai_1.expect)(customLoggerLogSpy.calledWith(message, globalContext)).to.be
                        .true;
                });
                it('should call custom logger "#error()" method with context as third argument', () => {
                    const message = 'random error message with global context';
                    const customLoggerErrorSpy = sinon.spy(customLogger, 'error');
                    originalLogger.error(message);
                    (0, chai_1.expect)(customLoggerErrorSpy.called).to.be.true;
                    (0, chai_1.expect)(customLoggerErrorSpy.calledWith(message, undefined, globalContext)).to.be.true;
                });
            });
            describe('without global context', () => {
                const customLogger = new CustomLogger();
                const originalLogger = new services_1.Logger();
                let previousLoggerRef;
                beforeEach(() => {
                    previousLoggerRef =
                        services_1.Logger['localInstanceRef'] || services_1.Logger['staticInstanceRef'];
                    services_1.Logger.overrideLogger(customLogger);
                });
                afterEach(() => {
                    services_1.Logger.overrideLogger(previousLoggerRef);
                });
                it('should call custom logger "#log()" method', () => {
                    const message = 'random message';
                    const context = 'RandomContext';
                    const customLoggerLogSpy = sinon.spy(customLogger, 'log');
                    originalLogger.log(message, context);
                    (0, chai_1.expect)(customLoggerLogSpy.called).to.be.true;
                    (0, chai_1.expect)(customLoggerLogSpy.calledWith(message, context)).to.be.true;
                });
                it('should call custom logger "#error()" method', () => {
                    const message = 'random message';
                    const context = 'RandomContext';
                    const customLoggerErrorSpy = sinon.spy(customLogger, 'error');
                    originalLogger.error(message, undefined, context);
                    (0, chai_1.expect)(customLoggerErrorSpy.called).to.be.true;
                    (0, chai_1.expect)(customLoggerErrorSpy.calledWith(message, undefined, context))
                        .to.be.true;
                });
            });
        });
    });
    describe('ConsoleLogger', () => {
        let processStdoutWriteSpy;
        beforeEach(() => {
            processStdoutWriteSpy = sinon.spy(process.stdout, 'write');
        });
        afterEach(() => {
            processStdoutWriteSpy.restore();
        });
        it('should support custom formatter', () => {
            class CustomConsoleLogger extends services_1.ConsoleLogger {
                formatMessage(logLevel, message, pidMessage, formattedLogLevel, contextMessage, timestampDiff) {
                    return `Prefix: ${message}`;
                }
            }
            const consoleLogger = new CustomConsoleLogger();
            consoleLogger.debug('test');
            (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.equal(`Prefix: test`);
        });
        it('should support custom formatter and colorizer', () => {
            class CustomConsoleLogger extends services_1.ConsoleLogger {
                formatMessage(logLevel, message, pidMessage, formattedLogLevel, contextMessage, timestampDiff) {
                    const strMessage = this.stringifyMessage(message, logLevel);
                    return `Prefix: ${strMessage}`;
                }
                colorize(message, logLevel) {
                    return `~~~${message}~~~`;
                }
            }
            const consoleLogger = new CustomConsoleLogger();
            consoleLogger.debug('test');
            (0, chai_1.expect)(processStdoutWriteSpy.firstCall.firstArg).to.equal(`Prefix: ~~~test~~~`);
        });
        it('should stringify messages', () => {
            class CustomConsoleLogger extends services_1.ConsoleLogger {
                colorize(message, _) {
                    return message;
                }
            }
            const consoleLogger = new CustomConsoleLogger({ colors: false });
            const consoleLoggerSpy = sinon.spy(consoleLogger, 'stringifyMessage');
            consoleLogger.debug('str1', { key: 'str2' }, ['str3'], [{ key: 'str4' }], null, 1);
            (0, chai_1.expect)(consoleLoggerSpy.getCall(0).returnValue).to.equal('str1');
            (0, chai_1.expect)(consoleLoggerSpy.getCall(1).returnValue).to.equal(`Object(1) {
  key: 'str2'
}`);
            (0, chai_1.expect)(consoleLoggerSpy.getCall(2).returnValue).to.equal(`Array(1) [
  'str3'
]`);
            (0, chai_1.expect)(consoleLoggerSpy.getCall(3).returnValue).to.equal(`Array(1) [
  {
    key: 'str4'
  }
]`);
            (0, chai_1.expect)(consoleLoggerSpy.getCall(4).returnValue).to.equal('null');
            (0, chai_1.expect)(consoleLoggerSpy.getCall(5).returnValue).to.equal('1');
        });
    });
});
function convertInspectToJSON(inspectOutput) {
    const jsonLikeString = inspectOutput
        .replace(/'([^']+)'/g, '"$1"') // single-quoted strings
        .replace(/([a-zA-Z0-9_]+):/g, '"$1":') // unquoted object keys
        .replace(/\bundefined\b/g, 'null')
        .replace(/\[Function(: [^\]]+)?\]/g, '"[Function]"')
        .replace(/\[Circular\]/g, '"[Circular]"');
    try {
        return JSON.parse(jsonLikeString);
    }
    catch (error) {
        console.error('Error parsing the modified inspect output:', error);
        throw error;
    }
}
