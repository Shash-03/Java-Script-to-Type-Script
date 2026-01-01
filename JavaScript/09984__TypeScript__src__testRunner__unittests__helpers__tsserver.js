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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestServerCancellationToken = exports.TestSession = void 0;
exports.baselineTsserverLogs = baselineTsserverLogs;
exports.toExternalFile = toExternalFile;
exports.toExternalFiles = toExternalFiles;
exports.patchHostTimeouts = patchHostTimeouts;
exports.createSessionWithCustomEventHandler = createSessionWithCustomEventHandler;
exports.protocolLocationFromSubstring = protocolLocationFromSubstring;
exports.protocolToLocation = protocolToLocation;
exports.protocolTextSpanFromSubstring = protocolTextSpanFromSubstring;
exports.textSpanFromSubstring = textSpanFromSubstring;
exports.protocolTextSpanToFileRange = protocolTextSpanToFileRange;
exports.protocolFileLocationFromSubstring = protocolFileLocationFromSubstring;
exports.openFilesForSession = openFilesForSession;
exports.projectInfoForSession = projectInfoForSession;
exports.closeFilesForSession = closeFilesForSession;
exports.openExternalProjectForSession = openExternalProjectForSession;
exports.openExternalProjectsForSession = openExternalProjectsForSession;
exports.setCompilerOptionsForInferredProjectsRequestForSession = setCompilerOptionsForInferredProjectsRequestForSession;
exports.logDiagnostics = logDiagnostics;
exports.verifyGetErrRequest = verifyGetErrRequest;
exports.verifyGetErrScenario = verifyGetErrScenario;
exports.createHostWithSolutionBuild = createHostWithSolutionBuild;
exports.forEachTscWatchEdit = forEachTscWatchEdit;
const path_1 = __importDefault(require("path"));
const incrementalUtils_js_1 = require("../../../harness/incrementalUtils.js");
const projectServiceStateLogger_js_1 = require("../../../harness/projectServiceStateLogger.js");
const tsserverLogger_js_1 = require("../../../harness/tsserverLogger.js");
const Harness_js_1 = require("../../_namespaces/Harness.js");
const ts = __importStar(require("../../_namespaces/ts.js"));
const baseline_js_1 = require("./baseline.js");
const solutionBuilder_js_1 = require("./solutionBuilder.js");
const typingsInstaller_js_1 = require("./typingsInstaller.js");
const virtualFileSystemWithWatch_js_1 = require("./virtualFileSystemWithWatch.js");
function baselineTsserverLogs(scenario, subScenario, sessionOrService) {
    Harness_js_1.Baseline.runBaseline(`tsserver/${scenario}/${subScenario.split(" ").join("-")}.js`, sessionOrService.logger.logs.join("\r\n"));
}
function toExternalFile(fileName) {
    return { fileName };
}
function toExternalFiles(fileNames) {
    return ts.map(fileNames, toExternalFile);
}
function patchHostTimeouts(inputHost, session, logger) {
    const host = inputHost;
    host.service = session?.getProjectService();
    if (session)
        (0, projectServiceStateLogger_js_1.patchServiceForStateBaseline)(session.getProjectService());
    if (host.patched)
        return host;
    host.patched = true;
    if (!logger.hasLevel(ts.server.LogLevel.verbose)) {
        host.baselineHost = ts.notImplemented;
        return host;
    }
    host.switchToBaseliningInvoke(logger, virtualFileSystemWithWatch_js_1.SerializeOutputOrder.None);
    host.baselineHost = baselineHost;
    host.patched = true;
    return host;
    function baselineHost(title) {
        logger.log(title);
        host.serializeState(logger.logs, virtualFileSystemWithWatch_js_1.SerializeOutputOrder.None);
    }
}
function patchSessionToHandleWatchEvents(session) {
    const event = session.event;
    const idToClose = new Map();
    session.event = (data, eventName) => {
        event.call(session, data, eventName);
        switch (eventName) {
            case ts.server.CreateFileWatcherEvent:
                watchFile(data);
                break;
            case ts.server.CreateDirectoryWatcherEvent:
                watchDirectory(data);
                break;
            case ts.server.CloseFileWatcherEvent:
                closeWatcher(data);
                break;
            default:
                break;
        }
    };
    function watchFile(event) {
        createWatcher("watchFile", event, recordChange => session.host.watchUtils.pollingWatch(session.host.toNormalizedAbsolutePath(event.path), {
            cb: (fileName, eventKind) => recordChange(event.id, session.host.windowsStyleRoot ?
                path_1.default.win32.resolve(fileName) :
                path_1.default.posix.resolve(fileName), eventKind === ts.FileWatcherEventKind.Created ?
                "created" :
                eventKind === ts.FileWatcherEventKind.Deleted ? "deleted" : "updated", 
            /*ignoreUpdate*/ false),
            pollingInterval: undefined,
            event,
        }));
    }
    function watchDirectory(event) {
        createWatcher("watchDirectory", event, recordChange => session.host.watchUtils.fsWatch(session.host.toNormalizedAbsolutePath(event.path), event.recursive, {
            cb: (eventName, relativeFileName) => {
                if (!relativeFileName)
                    return;
                const fileName = session.host.windowsStyleRoot ?
                    path_1.default.win32.join(event.path, relativeFileName) :
                    path_1.default.posix.join(event.path, relativeFileName);
                if (eventName === "change") {
                    recordChange(event.id, fileName, "updated", !!event.ignoreUpdate);
                }
                else {
                    recordChange(event.id, fileName, session.host.fileExists(fileName) || session.host.directoryExists(fileName) ?
                        "created" :
                        "deleted", !!event.ignoreUpdate);
                }
            },
            inode: undefined,
            event,
        }));
    }
    function createWatcher(watchType, event, create) {
        session.logger.log(`Custom ${watchType}:: Added:: ${JSON.stringify(event)}`);
        ts.Debug.assert(!idToClose.has(event.id));
        const result = create((id, file, eventType, ignoreUpdate) => {
            const ignored = eventType === "updated" && ignoreUpdate;
            session.logger.log(`Custom ${watchType}:: Triggered${ignoreUpdate ? " Ignored" : ""}:: ${JSON.stringify(event)}:: ${file} ${eventType}`);
            if (!ignored) {
                let watchChange = session.watchChanges.get(id);
                if (!watchChange)
                    session.watchChanges.set(id, watchChange = { id });
                (watchChange[eventType] ?? (watchChange[eventType] = [])).push(file);
            }
        });
        idToClose.set(event.id, () => {
            session.logger.log(`Custom ${watchType}:: Close:: ${JSON.stringify(event)}`);
            result.close();
        });
    }
    function closeWatcher(data) {
        const close = idToClose.get(data.id);
        if (close) {
            idToClose.delete(data.id);
            close();
        }
    }
}
function getTestSessionPartialOptionsAndHost(optsOrHost) {
    // eslint-disable-next-line local/no-in-operator
    return "host" in optsOrHost ?
        optsOrHost :
        { host: optsOrHost };
}
class TestSession extends ts.server.Session {
    constructor(optsOrHost) {
        const opts = getTestSessionPartialOptionsAndHost(optsOrHost);
        opts.logger = opts.logger || (0, tsserverLogger_js_1.createLoggerWithInMemoryLogs)(opts.host);
        const typingsInstaller = !opts.disableAutomaticTypingAcquisition ? new typingsInstaller_js_1.TestTypingsInstallerAdapter(opts) : undefined;
        const cancellationToken = opts.useCancellationToken ?
            new TestServerCancellationToken(opts.logger, ts.isNumber(opts.useCancellationToken) ? opts.useCancellationToken : undefined) :
            ts.server.nullCancellationToken;
        super({
            cancellationToken,
            useSingleInferredProject: false,
            useInferredProjectPerProjectRoot: false,
            noGetErrOnBackgroundUpdate: true,
            byteLength: Buffer.byteLength,
            hrtime: process.hrtime,
            logger: opts.logger,
            canUseEvents: true,
            incrementalVerifier: incrementalUtils_js_1.incrementalVerifier,
            typesMapLocation: typingsInstaller_js_1.customTypesMap.path,
            typingsInstaller,
            ...opts,
        });
        this.seq = 0;
        this.watchChanges = new Map();
        if (typingsInstaller)
            typingsInstaller.session = this;
        this.serverCancellationToken = cancellationToken;
        patchHostTimeouts((0, virtualFileSystemWithWatch_js_1.changeToHostTrackingWrittenFiles)((0, baseline_js_1.patchHostForBuildInfoReadWrite)(this.host)), this, this.logger);
        if (opts.regionDiagLineCountThreshold !== undefined) {
            this.regionDiagLineCountThreshold = opts.regionDiagLineCountThreshold;
        }
        if (opts.canUseWatchEvents)
            patchSessionToHandleWatchEvents(this);
    }
    getProjectService() {
        return this.projectService;
    }
    getSeq() {
        return this.seq;
    }
    getNextSeq() {
        return this.seq + 1;
    }
    executeCommand(request) {
        if (this.logger.hasLevel(ts.server.LogLevel.verbose)) {
            this.host.baselineHost("Before request");
            this.logger.info(`request:${ts.server.stringifyIndented(request)}`);
        }
        const response = super.executeCommand(request);
        if (this.logger.hasLevel(ts.server.LogLevel.verbose)) {
            if (response.responseRequired)
                this.logger.info(`response:${ts.server.stringifyIndented(response.response === ts.getSupportedCodeFixes() ? { ...response, response: "ts.getSupportedCodeFixes()" } : response)}`);
            this.host.baselineHost("After request");
        }
        return response;
    }
    executeCommandSeq(inputRequest) {
        this.seq++;
        const request = inputRequest;
        request.seq = this.seq;
        request.type = "request";
        return this.executeCommand(request);
    }
    invokeWatchChanges() {
        const changes = ts.singleOrMany(ts.arrayFrom(this.watchChanges.values()));
        this.watchChanges.clear();
        this.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.WatchChange,
            arguments: changes,
        });
    }
}
exports.TestSession = TestSession;
function createSessionWithCustomEventHandler(optsOrHost, customAction) {
    const opts = getTestSessionPartialOptionsAndHost(optsOrHost);
    opts.eventHandler = eventHandler;
    const session = new TestSession(opts);
    return session;
    function eventHandler(event) {
        let data = event.data;
        switch (event.eventName) {
            // No change to data
            case ts.server.ProjectsUpdatedInBackgroundEvent:
            case ts.server.LargeFileReferencedEvent:
            case ts.server.ProjectInfoTelemetryEvent:
            case ts.server.OpenFileInfoTelemetryEvent:
            case ts.server.CreateFileWatcherEvent:
            case ts.server.CreateDirectoryWatcherEvent:
            case ts.server.CloseFileWatcherEvent:
                break;
            // Convert project to project name
            case ts.server.ProjectLoadingStartEvent:
            case ts.server.ProjectLoadingFinishEvent:
            case ts.server.ProjectLanguageServiceStateEvent:
                data = { ...data, project: event.data.project.getProjectName() };
                break;
            // Map diagnostics
            case ts.server.ConfigFileDiagEvent:
                data = { ...data, diagnostics: ts.map(event.data.diagnostics, diagnostic => ts.server.formatDiagnosticToProtocol(diagnostic, /*includeFileName*/ true)) };
                break;
            default:
                ts.Debug.assertNever(event);
        }
        session.event(data, `CustomHandler::${event.eventName}`);
        customAction?.(event);
    }
}
function protocolLocationFromSubstring(str, substring, options) {
    const start = nthIndexOf(str, substring, options ? options.index : 0);
    ts.Debug.assert(start !== -1);
    return protocolToLocation(str)(start);
}
function protocolToLocation(text) {
    const lineStarts = ts.computeLineStarts(text);
    return pos => {
        const x = ts.computeLineAndCharacterOfPosition(lineStarts, pos);
        return { line: x.line + 1, offset: x.character + 1 };
    };
}
function protocolTextSpanFromSubstring(str, substring, options) {
    const span = textSpanFromSubstring(str, substring, options);
    const toLocation = protocolToLocation(str);
    return { start: toLocation(span.start), end: toLocation(ts.textSpanEnd(span)) };
}
function textSpanFromSubstring(str, substring, options) {
    const start = nthIndexOf(str, substring, options ? options.index : 0);
    ts.Debug.assert(start !== -1);
    return ts.createTextSpan(start, substring.length);
}
function protocolTextSpanToFileRange(span) {
    return {
        startLine: span.start.line,
        startOffset: span.start.offset,
        endLine: span.end.line,
        endOffset: span.end.offset,
    };
}
function protocolFileLocationFromSubstring(file, substring, options) {
    return { file: file.path, ...protocolLocationFromSubstring(file.content, substring, options) };
}
function nthIndexOf(str, substr, n) {
    let index = -1;
    for (; n >= 0; n--) {
        index = str.indexOf(substr, index + 1);
        if (index === -1)
            return -1;
    }
    return index;
}
/**
 * Test server cancellation token used to mock host token cancellation requests.
 * The cancelAfterRequest constructor param specifies how many isCancellationRequested() calls
 * should be made before canceling the token. The id of the request to cancel should be set with
 * setRequestToCancel();
 */
class TestServerCancellationToken {
    constructor(logger, cancelAfterRequest = 0) {
        this.logger = logger;
        this.cancelAfterRequest = cancelAfterRequest;
        this.currentId = -1;
        this.requestToCancel = -1;
        this.isCancellationRequestedCount = 0;
    }
    setRequest(requestId) {
        this.currentId = requestId;
        this.logger.log(`TestServerCancellationToken:: Cancellation Request id:: ${requestId}`);
    }
    setRequestToCancel(requestId) {
        this.logger.log(`TestServerCancellationToken:: Setting request to cancel:: ${requestId}`);
        this.resetToken();
        this.requestToCancel = requestId;
    }
    resetRequest(requestId) {
        this.logger.log(`TestServerCancellationToken:: resetRequest:: ${requestId} is ${requestId === this.currentId ? "as expected" : `expected to be ${this.currentId}`}`);
        assert.equal(requestId, this.currentId, "unexpected request id in cancellation");
        this.currentId = undefined;
    }
    isCancellationRequested() {
        this.isCancellationRequestedCount++;
        // If the request id is the request to cancel and isCancellationRequestedCount
        // has been met then cancel the request. Ex: cancel the request if it is a
        // nav bar request & isCancellationRequested() has already been called three times.
        const result = this.requestToCancel === this.currentId && this.isCancellationRequestedCount >= this.cancelAfterRequest;
        if (result)
            this.logger.log(`TestServerCancellationToken:: Cancellation is requested`);
        return result;
    }
    resetToken() {
        this.currentId = -1;
        this.isCancellationRequestedCount = 0;
        this.requestToCancel = -1;
    }
}
exports.TestServerCancellationToken = TestServerCancellationToken;
function openFilesForSession(files, session) {
    for (const file of files) {
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Open,
            arguments: ts.isString(file) ?
                { file } :
                "file" in file ? // eslint-disable-line local/no-in-operator
                    {
                        file: typeof file.file === "string" ? file.file : file.file.path,
                        projectRootPath: file.projectRootPath,
                        fileContent: file.content,
                        scriptKindName: file.scriptKindName,
                    } :
                    { file: file.path },
        });
    }
}
function projectInfoForSession(session, file) {
    return session.executeCommandSeq({
        command: ts.server.protocol.CommandTypes.ProjectInfo,
        arguments: {
            file: ts.isString(file) ? file : file.path,
            needFileNameList: false,
            needDefaultConfiguredProjectInfo: true,
        },
    }).response;
}
function closeFilesForSession(files, session) {
    for (const file of files) {
        session.executeCommandSeq({
            command: ts.server.protocol.CommandTypes.Close,
            arguments: { file: ts.isString(file) ? file : file.path },
        });
    }
}
function openExternalProjectForSession(project, session) {
    session.executeCommandSeq({
        command: ts.server.protocol.CommandTypes.OpenExternalProject,
        arguments: project,
    });
}
function openExternalProjectsForSession(projects, session) {
    session.executeCommandSeq({
        command: ts.server.protocol.CommandTypes.OpenExternalProjects,
        arguments: { projects },
    });
}
function setCompilerOptionsForInferredProjectsRequestForSession(options, session) {
    session.executeCommandSeq({
        command: ts.server.protocol.CommandTypes.CompilerOptionsForInferredProjects,
        arguments: "options" in options ? // eslint-disable-line local/no-in-operator
            options :
            { options },
    });
}
function logDiagnostics(sessionOrService, diagnosticsType, project, diagnostics) {
    sessionOrService.logger.info(`${diagnosticsType}:: ${diagnostics.length}`);
    diagnostics.forEach(d => sessionOrService.logger.info(ts.formatDiagnostic(d, project)));
}
function verifyGetErrRequest(request) {
    const { session, files } = request;
    session.executeCommandSeq({
        command: ts.server.protocol.CommandTypes.Geterr,
        arguments: {
            delay: 0,
            files: files.map(file => {
                if (typeof file !== "string" && !file.ranges) {
                    return filePath(file);
                }
                return file;
            }),
        },
    });
    checkAllErrors(request);
}
function checkAllErrors({ session, existingTimeouts, files, skip }) {
    for (let i = 0; i < files.length; i++) {
        session.host.runQueuedTimeoutCallbacks(existingTimeouts ? session.host.getNextTimeoutId() - 1 : undefined);
        if (skip?.[i]?.regionSemantic === false)
            session.host.runQueuedImmediateCallbacks();
        if (!skip?.[i]?.semantic)
            session.host.runQueuedImmediateCallbacks();
        if (!skip?.[i]?.suggestion)
            session.host.runQueuedImmediateCallbacks();
    }
}
function filePath(file) {
    return ts.isString(file) ? file : file.path;
}
function verifyErrorsUsingGeterr({ scenario, subScenario, allFiles, openFiles, getErrRequest }) {
    it("verifies the errors in open file", () => {
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost(allFiles());
        const session = new TestSession(host);
        openFilesForSession(openFiles(), session);
        verifyGetErrRequest({ session, files: getErrRequest() });
        baselineTsserverLogs(scenario, `${subScenario} getErr`, session);
    });
}
function verifyErrorsUsingGeterrForProject({ scenario, subScenario, allFiles, openFiles, getErrForProjectRequest }) {
    it("verifies the errors in projects", () => {
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost(allFiles());
        const session = new TestSession(host);
        openFilesForSession(openFiles(), session);
        for (const expected of getErrForProjectRequest()) {
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.GeterrForProject,
                arguments: { delay: 0, file: filePath(expected.project) },
            });
            checkAllErrors({ session, files: expected.files });
        }
        baselineTsserverLogs(scenario, `${subScenario} geterrForProject`, session);
    });
}
function verifyErrorsUsingSyncMethods({ scenario, subScenario, allFiles, openFiles, syncDiagnostics }) {
    it("verifies the errors using sync commands", () => {
        const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost(allFiles());
        const session = new TestSession(host);
        openFilesForSession(openFiles(), session);
        for (const { file, project } of syncDiagnostics()) {
            const reqArgs = { file: filePath(file), projectFileName: project && filePath(project) };
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.SyntacticDiagnosticsSync,
                arguments: reqArgs,
            });
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.SemanticDiagnosticsSync,
                arguments: reqArgs,
            });
            session.executeCommandSeq({
                command: ts.server.protocol.CommandTypes.SuggestionDiagnosticsSync,
                arguments: reqArgs,
            });
        }
        baselineTsserverLogs(scenario, `${subScenario} gerErr with sync commands`, session);
    });
}
function verifyGetErrScenario(scenario) {
    verifyErrorsUsingGeterr(scenario);
    verifyErrorsUsingGeterrForProject(scenario);
    verifyErrorsUsingSyncMethods(scenario);
}
function createHostWithSolutionBuild(files, rootNames) {
    const host = virtualFileSystemWithWatch_js_1.TestServerHost.createServerHost(files);
    // ts build should succeed
    (0, solutionBuilder_js_1.ensureErrorFreeBuild)(host, rootNames);
    return host;
}
function forEachTscWatchEdit(session, edits, action) {
    edits.forEach(edit => {
        session.logger.log(edit.caption);
        edit.edit(session.host);
        if (session.watchChanges.size)
            session.invokeWatchChanges();
        edit.timeouts(session.host, undefined, undefined);
        action();
    });
}
