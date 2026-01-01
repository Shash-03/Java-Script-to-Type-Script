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
const incrementalUtils_js_1 = require("../../../harness/incrementalUtils.js");
const tsserverLogger_js_1 = require("../../../harness/tsserverLogger.js");
const Harness = __importStar(require("../../_namespaces/Harness.js"));
const ts = __importStar(require("../../_namespaces/ts.js"));
let lastWrittenToHost;
const noopFileWatcher = { close: ts.noop };
const mockHost = {
    args: [],
    newLine: "\n",
    useCaseSensitiveFileNames: true,
    write(s) {
        lastWrittenToHost = s;
    },
    readFile: ts.returnUndefined,
    writeFile: ts.noop,
    resolvePath() {
        return undefined;
    }, // TODO: GH#18217
    fileExists: () => false,
    directoryExists: () => false,
    getDirectories: () => [],
    createDirectory: ts.noop,
    getExecutingFilePath() {
        return "";
    },
    getCurrentDirectory() {
        return "";
    },
    getEnvironmentVariable() {
        return "";
    },
    readDirectory() {
        return [];
    },
    exit: ts.noop,
    setTimeout() {
        return 0;
    },
    clearTimeout: ts.noop,
    setImmediate: () => 0,
    clearImmediate: ts.noop,
    createHash: Harness.mockHash,
    watchFile: () => noopFileWatcher,
    watchDirectory: () => noopFileWatcher,
};
class TestSession extends ts.server.Session {
    getProjectService() {
        return this.projectService;
    }
}
describe("unittests:: tsserver:: Session:: General functionality", () => {
    let session;
    let lastSent;
    function createSession() {
        const opts = {
            host: mockHost,
            cancellationToken: ts.server.nullCancellationToken,
            useSingleInferredProject: false,
            useInferredProjectPerProjectRoot: false,
            byteLength: Buffer.byteLength,
            hrtime: process.hrtime,
            logger: (0, tsserverLogger_js_1.nullLogger)(),
            canUseEvents: true,
            incrementalVerifier: incrementalUtils_js_1.incrementalVerifier,
        };
        return new TestSession(opts);
    }
    // Disable sourcemap support for the duration of the test, as sourcemapping the errors generated during this test is slow and not something we care to test
    let oldPrepare;
    before(() => {
        oldPrepare = Error.prepareStackTrace;
        delete Error.prepareStackTrace;
    });
    after(() => {
        Error.prepareStackTrace = oldPrepare;
    });
    beforeEach(() => {
        session = createSession();
        session.send = (msg) => {
            lastSent = msg;
        };
    });
    describe("executeCommand", () => {
        it("should throw when commands are executed with invalid arguments", () => {
            const req = {
                command: ts.server.protocol.CommandTypes.Open,
                seq: 0,
                type: "request",
                arguments: {
                    file: undefined, // TODO: GH#18217
                },
            };
            (0, chai_1.expect)(() => session.executeCommand(req)).to.throw();
        });
        it("should output an error response when a command does not exist", () => {
            const req = {
                command: "foobar",
                seq: 0,
                type: "request",
            };
            session.executeCommand(req);
            const expected = {
                command: ts.server.protocol.CommandTypes.Unknown,
                type: "response",
                seq: 0,
                message: "Unrecognized JSON command: foobar",
                request_seq: 0,
                success: false,
                performanceData: undefined,
            };
            (0, chai_1.expect)(lastSent).to.deep.equal(expected);
        });
        it("should return a tuple containing the response and if a response is required on success", () => {
            const req = {
                command: ts.server.protocol.CommandTypes.Configure,
                seq: 0,
                type: "request",
                arguments: {
                    hostInfo: "unit test",
                    formatOptions: {
                        newLineCharacter: "`n",
                    },
                },
            };
            (0, chai_1.expect)(session.executeCommand(req)).to.deep.equal({
                responseRequired: false,
                performanceData: undefined,
            });
            (0, chai_1.expect)(lastSent).to.deep.equal({
                command: ts.server.protocol.CommandTypes.Configure,
                type: "response",
                success: true,
                request_seq: 0,
                seq: 0,
                body: undefined,
                performanceData: undefined,
            });
        });
        it("should handle literal types in request", () => {
            const configureRequest = {
                command: ts.server.protocol.CommandTypes.Configure,
                seq: 0,
                type: "request",
                arguments: {
                    formatOptions: {
                        indentStyle: ts.server.protocol.IndentStyle.Block,
                    },
                },
            };
            session.onMessage(JSON.stringify(configureRequest));
            assert.equal(session.getProjectService().getFormatCodeOptions("").indentStyle, ts.IndentStyle.Block);
            const setOptionsRequest = {
                command: ts.server.protocol.CommandTypes.CompilerOptionsForInferredProjects,
                seq: 1,
                type: "request",
                arguments: {
                    options: {
                        module: ts.server.protocol.ModuleKind.System,
                        target: ts.server.protocol.ScriptTarget.ES5,
                        jsx: ts.server.protocol.JsxEmit.React,
                        newLine: ts.server.protocol.NewLineKind.Lf,
                        moduleResolution: ts.server.protocol.ModuleResolutionKind.Node,
                    },
                },
            };
            session.onMessage(JSON.stringify(setOptionsRequest));
            assert.deepEqual(session.getProjectService().getCompilerOptionsForInferredProjects(), {
                module: ts.ModuleKind.System,
                target: ts.ScriptTarget.ES5,
                jsx: ts.JsxEmit.React,
                newLine: ts.NewLineKind.LineFeed,
                moduleResolution: ts.ModuleResolutionKind.Node10,
                allowNonTsExtensions: true, // injected by tsserver
            });
        });
        it("Status request gives ts.version", () => {
            const req = {
                command: ts.server.protocol.CommandTypes.Status,
                seq: 0,
                type: "request",
            };
            const expected = {
                version: ts.version,
            };
            assert.deepEqual(session.executeCommand(req).response, expected);
        });
    });
    describe("onMessage", () => {
        const allCommandNames = Object.values(ts.server.protocol.CommandTypes);
        it("should not throw when commands are executed with invalid arguments", () => {
            let i = 0;
            for (const name of allCommandNames) {
                const req = {
                    command: name,
                    seq: i,
                    type: "request",
                };
                i++;
                session.onMessage(JSON.stringify(req));
                req.seq = i;
                i++;
                req.arguments = {};
                session.onMessage(JSON.stringify(req));
                req.seq = i;
                i++;
                req.arguments = null; // eslint-disable-line no-restricted-syntax
                session.onMessage(JSON.stringify(req));
                req.seq = i;
                i++;
                req.arguments = "";
                session.onMessage(JSON.stringify(req));
                req.seq = i;
                i++;
                req.arguments = 0;
                session.onMessage(JSON.stringify(req));
                req.seq = i;
                i++;
                req.arguments = [];
                session.onMessage(JSON.stringify(req));
            }
            session.onMessage("GARBAGE NON_JSON DATA");
        });
        it("should output the response for a correctly handled message", () => {
            const req = {
                command: ts.server.protocol.CommandTypes.Configure,
                seq: 0,
                type: "request",
                arguments: {
                    hostInfo: "unit test",
                    formatOptions: {
                        newLineCharacter: "`n",
                    },
                },
            };
            session.onMessage(JSON.stringify(req));
            (0, chai_1.expect)(lastSent).to.deep.equal({
                command: ts.server.protocol.CommandTypes.Configure,
                type: "response",
                success: true,
                request_seq: 0,
                seq: 0,
                body: undefined,
                performanceData: undefined,
            });
        });
    });
    describe("send", () => {
        it("is an overrideable handle which sends protocol messages over the wire", () => {
            const msg = { seq: 0, type: "request", command: "" };
            const strmsg = JSON.stringify(msg);
            const len = 1 + Buffer.byteLength(strmsg, "utf8");
            const resultMsg = `Content-Length: ${len}\r\n\r\n${strmsg}\n`;
            session.send = ts.server.Session.prototype.send;
            assert(session.send);
            (0, chai_1.expect)(session.send(msg)).to.not.exist; // eslint-disable-line @typescript-eslint/no-unused-expressions
            (0, chai_1.expect)(lastWrittenToHost).to.equal(resultMsg);
        });
    });
    describe("addProtocolHandler", () => {
        it("can add protocol handlers", () => {
            const respBody = {
                item: false,
            };
            const command = "newhandle";
            const result = {
                response: respBody,
                responseRequired: true,
            };
            session.addProtocolHandler(command, () => result);
            (0, chai_1.expect)(session.executeCommand({
                command,
                seq: 0,
                type: "request",
            })).to.deep.equal(result);
        });
        it("throws when a duplicate handler is passed", () => {
            const respBody = {
                item: false,
            };
            const resp = {
                response: respBody,
                responseRequired: true,
            };
            const command = "newhandle";
            session.addProtocolHandler(command, () => resp);
            (0, chai_1.expect)(() => session.addProtocolHandler(command, () => resp))
                .to.throw(`Protocol handler already exists for command "${command}"`);
        });
    });
    describe("event", () => {
        it("can format event responses and send them", () => {
            const evt = "notify-test";
            const info = {
                test: true,
            };
            session.event(info, evt);
            (0, chai_1.expect)(lastSent).to.deep.equal({
                type: "event",
                seq: 0,
                event: evt,
                body: info,
            });
        });
    });
    describe("output", () => {
        it("can format command responses and send them", () => {
            const body = {
                block: {
                    key: "value",
                },
            };
            const command = "test";
            session.doOutput(body, command, /*reqSeq*/ 0, /*success*/ true, /*performanceData*/ undefined);
            (0, chai_1.expect)(lastSent).to.deep.equal({
                seq: 0,
                request_seq: 0,
                type: "response",
                command,
                body,
                success: true,
                performanceData: undefined,
            });
        });
    });
});
describe("unittests:: tsserver:: Session:: exceptions", () => {
    // Disable sourcemap support for the duration of the test, as sourcemapping the errors generated during this test is slow and not something we care to test
    let oldPrepare;
    let oldStackTraceLimit;
    before(() => {
        oldStackTraceLimit = Error.stackTraceLimit;
        oldPrepare = Error.prepareStackTrace;
        delete Error.prepareStackTrace;
        Error.stackTraceLimit = 10;
    });
    after(() => {
        Error.prepareStackTrace = oldPrepare;
        Error.stackTraceLimit = oldStackTraceLimit;
    });
    const command = "testhandler";
    class TestSession extends ts.server.Session {
        exceptionRaisingHandler(_request) {
            f1();
            return ts.Debug.fail(); // unreachable, throw to make compiler happy
            function f1() {
                throw new Error("myMessage");
            }
        }
        constructor() {
            super({
                host: mockHost,
                cancellationToken: ts.server.nullCancellationToken,
                useSingleInferredProject: false,
                useInferredProjectPerProjectRoot: false,
                typingsInstaller: undefined, // TODO: GH#18217
                byteLength: Buffer.byteLength,
                hrtime: process.hrtime,
                logger: (0, tsserverLogger_js_1.nullLogger)(),
                canUseEvents: true,
                incrementalVerifier: incrementalUtils_js_1.incrementalVerifier,
            });
            this.addProtocolHandler(command, this.exceptionRaisingHandler);
        }
        send(msg) {
            this.lastSent = msg;
        }
    }
    it("raised in a protocol handler generate an event", () => {
        const session = new TestSession();
        const request = {
            command,
            seq: 0,
            type: "request",
        };
        session.onMessage(JSON.stringify(request));
        const lastSent = session.lastSent;
        (0, chai_1.expect)(lastSent).to.contain({
            seq: 0,
            type: "response",
            command,
            success: false,
        });
        (0, chai_1.expect)(lastSent.message).has.string("myMessage").and.has.string("f1");
    });
});
describe("unittests:: tsserver:: Session:: how Session is extendable via subclassing", () => {
    class TestSession extends ts.server.Session {
        constructor() {
            super({
                host: mockHost,
                cancellationToken: ts.server.nullCancellationToken,
                useSingleInferredProject: false,
                useInferredProjectPerProjectRoot: false,
                typingsInstaller: undefined, // TODO: GH#18217
                byteLength: Buffer.byteLength,
                hrtime: process.hrtime,
                logger: (0, tsserverLogger_js_1.createHasErrorMessageLogger)(),
                canUseEvents: true,
                incrementalVerifier: incrementalUtils_js_1.incrementalVerifier,
            });
            this.customHandler = "testhandler";
            this.addProtocolHandler(this.customHandler, () => {
                return { response: undefined, responseRequired: true };
            });
        }
        send(msg) {
            this.lastSent = msg;
        }
    }
    it("can override methods such as send", () => {
        const session = new TestSession();
        const body = {
            block: {
                key: "value",
            },
        };
        const command = "test";
        session.doOutput(body, command, /*reqSeq*/ 0, /*success*/ true, /*performanceData*/ undefined);
        (0, chai_1.expect)(session.lastSent).to.deep.equal({
            seq: 0,
            request_seq: 0,
            type: "response",
            command,
            body,
            success: true,
            performanceData: undefined,
        });
    });
    it("can add and respond to new protocol handlers", () => {
        const session = new TestSession();
        (0, chai_1.expect)(session.executeCommand({
            seq: 0,
            type: "request",
            command: session.customHandler,
        })).to.deep.equal({
            response: undefined,
            responseRequired: true,
        });
    });
    it("has access to the project service", () => {
        new class extends TestSession {
            constructor() {
                super();
                assert(this.projectService);
                (0, chai_1.expect)(this.projectService).to.be.instanceOf(ts.server.ProjectService);
            }
        }();
    });
});
describe("unittests:: tsserver:: Session:: an example of using the Session API to create an in-process server", () => {
    class InProcSession extends ts.server.Session {
        constructor(client) {
            super({
                host: mockHost,
                cancellationToken: ts.server.nullCancellationToken,
                useSingleInferredProject: false,
                useInferredProjectPerProjectRoot: false,
                typingsInstaller: undefined, // TODO: GH#18217
                byteLength: Buffer.byteLength,
                hrtime: process.hrtime,
                logger: (0, tsserverLogger_js_1.createHasErrorMessageLogger)(),
                canUseEvents: true,
                incrementalVerifier: incrementalUtils_js_1.incrementalVerifier,
            });
            this.client = client;
            this.queue = [];
            this.addProtocolHandler("echo", (req) => ({
                response: req.arguments,
                responseRequired: true,
            }));
        }
        send(msg) {
            this.client.handle(msg);
        }
        enqueue(msg) {
            this.queue.unshift(msg);
        }
        handleRequest(msg) {
            let response;
            try {
                response = this.executeCommand(msg).response;
            }
            catch (e) {
                this.doOutput(/*info*/ undefined, msg.command, msg.seq, /*success*/ false, /*performanceData*/ undefined, e.toString());
                return;
            }
            if (response) {
                this.doOutput(response, msg.command, msg.seq, /*success*/ true, /*performanceData*/ undefined);
            }
        }
        consumeQueue() {
            while (this.queue.length > 0) {
                const elem = this.queue.pop();
                this.handleRequest(elem);
            }
        }
    }
    class InProcClient {
        constructor() {
            this.seq = 0;
            this.callbacks = [];
            this.eventHandlers = new Map();
        }
        handle(msg) {
            if (msg.type === "response") {
                const response = msg;
                const handler = this.callbacks[response.request_seq];
                if (handler) {
                    handler(response);
                    delete this.callbacks[response.request_seq];
                }
            }
            else if (msg.type === "event") {
                const event = msg;
                this.emit(event.event, event.body);
            }
        }
        emit(name, args) {
            const handler = this.eventHandlers.get(name);
            if (handler) {
                handler(args);
            }
        }
        on(name, handler) {
            this.eventHandlers.set(name, handler);
        }
        connect(session) {
            this.server = session;
        }
        execute(command, args, callback) {
            if (!this.server) {
                return;
            }
            this.seq++;
            this.server.enqueue({
                seq: this.seq,
                type: "request",
                command,
                arguments: args,
            });
            this.callbacks[this.seq] = callback;
        }
    }
    it("can be constructed and respond to commands", done => {
        const cli = new InProcClient();
        const session = new InProcSession(cli);
        const toEcho = {
            data: true,
        };
        const toEvent = {
            data: false,
        };
        let responses = 0;
        // Connect the client
        cli.connect(session);
        // Add an event handler
        cli.on("testevent", eventinfo => {
            (0, chai_1.expect)(eventinfo).to.equal(toEvent);
            responses++;
            (0, chai_1.expect)(responses).to.equal(1);
        });
        // Trigger said event from the server
        session.event(toEvent, "testevent");
        // Queue an echo command
        cli.execute("echo", toEcho, resp => {
            assert(resp.success, resp.message);
            responses++;
            (0, chai_1.expect)(responses).to.equal(2);
            (0, chai_1.expect)(resp.body).to.deep.equal(toEcho);
        });
        // Queue a configure command
        cli.execute("configure", {
            hostInfo: "unit test",
            formatOptions: {
                newLineCharacter: "`n",
            },
        }, resp => {
            assert(resp.success, resp.message);
            responses++;
            (0, chai_1.expect)(responses).to.equal(3);
            done();
        });
        // Consume the queue and trigger the callbacks
        session.consumeQueue();
    });
});
describe("unittests:: tsserver:: Session:: helpers", () => {
    it(ts.server.getLocationInNewDocument.name, () => {
        const text = `// blank line\nconst x = 0;`;
        const renameLocationInOldText = text.indexOf("0");
        const fileName = "/home/src/projects/project/a.ts";
        const edits = {
            fileName,
            textChanges: [
                {
                    span: { start: 0, length: 0 },
                    newText: "const newLocal = 0;\n\n",
                },
                {
                    span: { start: renameLocationInOldText, length: 1 },
                    newText: "newLocal",
                },
            ],
        };
        const renameLocationInNewText = renameLocationInOldText + edits.textChanges[0].newText.length;
        const res = ts.server.getLocationInNewDocument(text, fileName, renameLocationInNewText, [edits]);
        assert.deepEqual(res, { line: 4, offset: 11 });
    });
});
