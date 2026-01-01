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
const ts = __importStar(require("../../_namespaces/ts.js"));
const helpers_js_1 = require("../helpers.js");
const tsserver_js_1 = require("../helpers/tsserver.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
describe("unittests:: tsserver:: cancellationToken::", () => {
    // Disable sourcemap support for the duration of the test, as sourcemapping the errors generated during this test is slow and not something we care to test
    let oldPrepare;
    before(() => {
        oldPrepare = Error.prepareStackTrace;
        delete Error.prepareStackTrace;
    });
    after(() => {
        Error.prepareStackTrace = oldPrepare;
    });
    it("is attached to request", () => {
        const f1 = {
            path: "/home/src/projects/myproject/app.ts",
            content: "let xyz = 1;",
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([f1]);
        const session = new tsserver_js_1.TestSession({ host, useCancellationToken: true });
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Open,
            arguments: { file: f1.path },
        });
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Geterr,
            arguments: { files: [f1.path], delay: 0 },
        });
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.DocumentHighlights,
            arguments: { file: f1.path, line: 1, offset: 6, filesToSearch: [f1.path] },
        });
        host.runQueuedTimeoutCallbacks();
        host.runQueuedImmediateCallbacks();
        host.runQueuedImmediateCallbacks();
        (0, tsserver_js_1.baselineTsserverLogs)("cancellationT", "is attached to request", session);
    });
    it("Geterr is cancellable", () => {
        const f1 = {
            path: "/home/src/projects/myproject/app.ts",
            content: "let x = 1",
        };
        const config = {
            path: "/home/src/projects/myproject/tsconfig.json",
            content: (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {},
            }),
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([f1, config]);
        const session = new tsserver_js_1.TestSession({
            host,
            useCancellationToken: true,
        });
        {
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.Open,
                arguments: { file: f1.path },
            });
            // send geterr for missing file
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.Geterr,
                arguments: { files: ["/home/src/projects/myproject/missing"], delay: 0 },
            });
            // Queued files
            host.runQueuedTimeoutCallbacks();
            // Completed event since file is missing
        }
        {
            const getErrId = session.getNextSeq();
            // send geterr for a valid file
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.Geterr,
                arguments: { files: [f1.path], delay: 0 },
            });
            // run new request
            (0, tsserver_js_1.projectInfoForSession)(session, f1);
            // cancel previously issued Geterr
            session.serverCancellationToken.setRequestToCancel(getErrId);
            host.runQueuedTimeoutCallbacks();
            session.serverCancellationToken.resetToken();
        }
        {
            const getErrId = session.getNextSeq();
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.Geterr,
                arguments: { files: [f1.path], delay: 0 },
            });
            // run first step
            host.runQueuedTimeoutCallbacks();
            session.serverCancellationToken.setRequestToCancel(getErrId);
            host.runQueuedImmediateCallbacks();
            session.serverCancellationToken.resetToken();
        }
        {
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.Geterr,
                arguments: { files: [f1.path], delay: 0 },
            });
            // run first step
            host.runQueuedTimeoutCallbacks();
            // the semanticDiag message
            host.runQueuedImmediateCallbacks();
            host.runQueuedImmediateCallbacks();
            session.serverCancellationToken.resetToken();
        }
        {
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.Geterr,
                arguments: { files: [f1.path], delay: 0 },
            });
            // run first step
            host.runQueuedTimeoutCallbacks();
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.Geterr,
                arguments: { files: [f1.path], delay: 0 },
            });
            // make sure that getErr1 is completed
        }
        (0, tsserver_js_1.baselineTsserverLogs)("cancellationT", "Geterr is cancellable", session);
    });
    it("Lower priority tasks are cancellable", () => {
        const f1 = {
            path: "/home/src/projects/myproject/app.ts",
            content: `{ let x = 1; } var foo = "foo"; var bar = "bar"; var fooBar = "fooBar";`,
        };
        const config = {
            path: "/home/src/projects/myproject/tsconfig.json",
            content: (0, helpers_js_1.jsonToReadableText)({
                compilerOptions: {},
            }),
        };
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost([f1, config]);
        const session = new tsserver_js_1.TestSession({
            host,
            throttleWaitMilliseconds: 0,
            useCancellationToken: 3,
        });
        {
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.Open,
                arguments: { file: f1.path },
            });
            // send navbar request (normal priority)
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.NavBar,
                arguments: { file: f1.path },
            });
            // ensure the nav bar request can be canceled
            verifyExecuteCommandSeqIsCancellable({
                command: ts.server.protocol.CommandTypes.NavBar,
                arguments: { file: f1.path },
            });
            // send outlining spans request (normal priority)
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.GetOutliningSpansFull,
                arguments: { file: f1.path },
            });
            // ensure the outlining spans request can be canceled
            verifyExecuteCommandSeqIsCancellable({
                command: ts.server.protocol.CommandTypes.GetOutliningSpansFull,
                arguments: { file: f1.path },
            });
        }
        (0, tsserver_js_1.baselineTsserverLogs)("cancellationT", "Lower priority tasks are cancellable", session);
        function verifyExecuteCommandSeqIsCancellable(request) {
            // Set the next request to be cancellable
            // The cancellation token will cancel the request the third time
            // isCancellationRequested() is called.
            session.serverCancellationToken.setRequestToCancel(session.getNextSeq());
            let operationCanceledExceptionThrown = false;
            try {
                session.executeCommandSeq(request);
            }
            catch (e) {
                session.logger.log(`Exception is OperationCanceledException: ${e instanceof ts.OperationCanceledException}`);
                operationCanceledExceptionThrown = true;
            }
            if (!operationCanceledExceptionThrown)
                session.logger.log("Operation Canceled Exception not thrown for request: " + (0, helpers_js_1.jsonToReadableText)(request));
        }
    });
});
