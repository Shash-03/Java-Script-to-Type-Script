"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionClient = void 0;
const ts_js_1 = require("./_namespaces/ts.js");
const ts_server_js_1 = require("./_namespaces/ts.server.js");
function extractMessage(message) {
    // Read the content length
    const contentLengthPrefix = "Content-Length: ";
    const lines = message.split(/\r?\n/);
    ts_js_1.Debug.assert(lines.length >= 2, "Malformed response: Expected 3 lines in the response.");
    const contentLengthText = lines[0];
    ts_js_1.Debug.assert(contentLengthText.indexOf(contentLengthPrefix) === 0, "Malformed response: Response text did not contain content-length header.");
    const contentLength = parseInt(contentLengthText.substring(contentLengthPrefix.length));
    // Read the body
    const responseBody = lines[2];
    // Verify content length
    ts_js_1.Debug.assert(responseBody.length + 1 === contentLength, "Malformed response: Content length did not match the response's body length.");
    return responseBody;
}
class SessionClient {
    constructor(host) {
        this.host = host;
        this.sequence = 0;
        this.lineMaps = new Map();
        this.messages = (0, ts_js_1.createQueue)();
        this.getCombinedCodeFix = ts_js_1.notImplemented;
        this.applyCodeActionCommand = ts_js_1.notImplemented;
        this.mapCode = ts_js_1.notImplemented;
    }
    onMessage(message) {
        this.messages.enqueue(message);
    }
    writeMessage(message) {
        this.host.writeMessage(message);
    }
    getLineMap(fileName) {
        let lineMap = this.lineMaps.get(fileName);
        if (!lineMap) {
            lineMap = (0, ts_js_1.computeLineStarts)((0, ts_js_1.getSnapshotText)(this.host.getScriptSnapshot(fileName)));
            this.lineMaps.set(fileName, lineMap);
        }
        return lineMap;
    }
    lineOffsetToPosition(fileName, lineOffset, lineMap) {
        lineMap = lineMap || this.getLineMap(fileName);
        return (0, ts_js_1.computePositionOfLineAndCharacter)(lineMap, lineOffset.line - 1, lineOffset.offset - 1);
    }
    positionToOneBasedLineOffset(fileName, position) {
        const lineOffset = (0, ts_js_1.computeLineAndCharacterOfPosition)(this.getLineMap(fileName), position);
        return {
            line: lineOffset.line + 1,
            offset: lineOffset.character + 1,
        };
    }
    convertCodeEditsToTextChange(fileName, codeEdit) {
        return { span: this.decodeSpan(codeEdit, fileName), newText: codeEdit.newText };
    }
    processRequest(command, args) {
        const request = {
            seq: this.sequence,
            type: "request",
            arguments: args,
            command,
        };
        this.sequence++;
        this.writeMessage(JSON.stringify(request));
        return request;
    }
    processResponse(request, expectEmptyBody = false) {
        let foundResponseMessage = false;
        let response;
        while (!foundResponseMessage) {
            const lastMessage = this.messages.dequeue();
            ts_js_1.Debug.assert(!!lastMessage, "Did not receive any responses.");
            const responseBody = extractMessage(lastMessage);
            try {
                response = JSON.parse(responseBody);
                // the server may emit events before emitting the response. We
                // want to ignore these events for testing purpose.
                if (response.type === "response") {
                    foundResponseMessage = true;
                }
            }
            catch (e) {
                throw new Error("Malformed response: Failed to parse server response: " + lastMessage + ". \r\n  Error details: " + e.message);
            }
        }
        // unmarshal errors
        if (!response.success) {
            throw new Error("Error " + response.message);
        }
        ts_js_1.Debug.assert(response.request_seq === request.seq, "Malformed response: response sequence number did not match request sequence number.");
        ts_js_1.Debug.assert(expectEmptyBody || !!response.body, "Malformed response: Unexpected empty response body.");
        ts_js_1.Debug.assert(!expectEmptyBody || !response.body, "Malformed response: Unexpected non-empty response body.");
        return response;
    }
    /** @internal */
    configure(preferences) {
        this.preferences = preferences;
        const args = { preferences };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Configure, args);
        this.processResponse(request, /*expectEmptyBody*/ true);
    }
    /** @internal */
    setFormattingOptions(formatOptions) {
        const args = { formatOptions };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Configure, args);
        this.processResponse(request, /*expectEmptyBody*/ true);
    }
    /** @internal */
    setCompilerOptionsForInferredProjects(options) {
        const args = { options };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.CompilerOptionsForInferredProjects, args);
        this.processResponse(request, /*expectEmptyBody*/ false);
    }
    openFile(file, fileContent, scriptKindName) {
        const args = { file, fileContent, scriptKindName };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Open, args);
        this.processResponse(request, /*expectEmptyBody*/ true);
    }
    closeFile(file) {
        const args = { file };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Close, args);
        this.processResponse(request, /*expectEmptyBody*/ true);
    }
    createChangeFileRequestArgs(fileName, start, end, insertString) {
        return { ...this.createFileLocationRequestArgsWithEndLineAndOffset(fileName, start, end), insertString };
    }
    changeFile(fileName, args) {
        // clear the line map after an edit
        this.lineMaps.set(fileName, undefined); // TODO: GH#18217
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Change, args);
        this.processResponse(request, /*expectEmptyBody*/ true);
    }
    toLineColumnOffset(fileName, position) {
        const { line, offset } = this.positionToOneBasedLineOffset(fileName, position);
        return { line, character: offset };
    }
    getQuickInfoAtPosition(fileName, position, maximumLength, verbosityLevel) {
        const args = { ...this.createFileLocationRequestArgs(fileName, position), verbosityLevel };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Quickinfo, args);
        const response = this.processResponse(request);
        const body = response.body; // TODO: GH#18217
        return {
            kind: body.kind,
            kindModifiers: body.kindModifiers,
            textSpan: this.decodeSpan(body, fileName),
            displayParts: [{ kind: "text", text: body.displayString }],
            documentation: typeof body.documentation === "string" ? [{ kind: "text", text: body.documentation }] : body.documentation,
            tags: this.decodeLinkDisplayParts(body.tags),
            canIncreaseVerbosityLevel: body.canIncreaseVerbosityLevel,
        };
    }
    getProjectInfo(file, needFileNameList) {
        const args = { file, needFileNameList };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.ProjectInfo, args);
        const response = this.processResponse(request);
        return {
            configFileName: response.body.configFileName, // TODO: GH#18217
            fileNames: response.body.fileNames,
        };
    }
    getCompletionsAtPosition(fileName, position, _preferences) {
        // Not passing along 'preferences' because server should already have those from the 'configure' command
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.CompletionInfo, args);
        const response = this.processResponse(request);
        return {
            isGlobalCompletion: response.body.isGlobalCompletion,
            isMemberCompletion: response.body.isMemberCompletion,
            isNewIdentifierLocation: response.body.isNewIdentifierLocation,
            entries: response.body.entries.map(entry => {
                if (entry.replacementSpan !== undefined) {
                    const res = { ...entry, data: entry.data, replacementSpan: this.decodeSpan(entry.replacementSpan, fileName) };
                    return res;
                }
                return entry; // TODO: GH#18217
            }),
            defaultCommitCharacters: response.body.defaultCommitCharacters,
        };
    }
    getCompletionEntryDetails(fileName, position, entryName, _options, source, _preferences, data) {
        const args = { ...this.createFileLocationRequestArgs(fileName, position), entryNames: [{ name: entryName, source, data }] };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.CompletionDetailsFull, args);
        const response = this.processResponse(request);
        ts_js_1.Debug.assert(response.body.length === 1, "Unexpected length of completion details response body.");
        return response.body[0];
    }
    getCompletionEntrySymbol(_fileName, _position, _entryName) {
        return (0, ts_js_1.notImplemented)();
    }
    getNavigateToItems(searchValue, maxResultCount, file, _excludeDtsFiles, excludeLibFiles) {
        const args = {
            searchValue,
            file,
            currentFileOnly: !!file,
            maxResultCount,
        };
        const oldPreferences = this.preferences;
        if (excludeLibFiles) {
            this.configure({ excludeLibrarySymbolsInNavTo: true });
        }
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Navto, args);
        const response = this.processResponse(request);
        if (excludeLibFiles) {
            this.configure(oldPreferences || {});
        }
        return response.body.map(entry => ({
            name: entry.name,
            containerName: entry.containerName || "",
            containerKind: entry.containerKind || ts_js_1.ScriptElementKind.unknown,
            kind: entry.kind,
            kindModifiers: entry.kindModifiers || "",
            matchKind: entry.matchKind,
            isCaseSensitive: entry.isCaseSensitive,
            fileName: entry.file,
            textSpan: this.decodeSpan(entry),
        }));
    }
    getFormattingEditsForRange(file, start, end, _options) {
        const args = this.createFileLocationRequestArgsWithEndLineAndOffset(file, start, end);
        // TODO: handle FormatCodeOptions
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Format, args);
        const response = this.processResponse(request);
        return response.body.map(entry => this.convertCodeEditsToTextChange(file, entry)); // TODO: GH#18217
    }
    getFormattingEditsForDocument(fileName, options) {
        return this.getFormattingEditsForRange(fileName, 0, this.host.getScriptSnapshot(fileName).getLength(), options);
    }
    getFormattingEditsAfterKeystroke(fileName, position, key, _options) {
        const args = { ...this.createFileLocationRequestArgs(fileName, position), key };
        // TODO: handle FormatCodeOptions
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Formatonkey, args);
        const response = this.processResponse(request);
        return response.body.map(entry => this.convertCodeEditsToTextChange(fileName, entry)); // TODO: GH#18217
    }
    getDefinitionAtPosition(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Definition, args);
        const response = this.processResponse(request);
        return response.body.map(entry => ({
            containerKind: ts_js_1.ScriptElementKind.unknown,
            containerName: "",
            fileName: entry.file,
            textSpan: this.decodeSpan(entry),
            kind: ts_js_1.ScriptElementKind.unknown,
            name: "",
        }));
    }
    getDefinitionAndBoundSpan(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.DefinitionAndBoundSpan, args);
        const response = this.processResponse(request);
        const body = ts_js_1.Debug.checkDefined(response.body); // TODO: GH#18217
        return {
            definitions: body.definitions.map(entry => ({
                containerKind: ts_js_1.ScriptElementKind.unknown,
                containerName: "",
                fileName: entry.file,
                textSpan: this.decodeSpan(entry),
                kind: ts_js_1.ScriptElementKind.unknown,
                name: "",
                unverified: entry.unverified,
            })),
            textSpan: this.decodeSpan(body.textSpan, request.arguments.file),
        };
    }
    getTypeDefinitionAtPosition(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.TypeDefinition, args);
        const response = this.processResponse(request);
        return response.body.map(entry => ({
            containerKind: ts_js_1.ScriptElementKind.unknown,
            containerName: "",
            fileName: entry.file,
            textSpan: this.decodeSpan(entry),
            kind: ts_js_1.ScriptElementKind.unknown,
            name: "",
        }));
    }
    getSourceDefinitionAndBoundSpan(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.FindSourceDefinition, args);
        const response = this.processResponse(request);
        const body = ts_js_1.Debug.checkDefined(response.body); // TODO: GH#18217
        return body.map(entry => ({
            containerKind: ts_js_1.ScriptElementKind.unknown,
            containerName: "",
            fileName: entry.file,
            textSpan: this.decodeSpan(entry),
            kind: ts_js_1.ScriptElementKind.unknown,
            name: "",
            unverified: entry.unverified,
        }));
    }
    getImplementationAtPosition(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Implementation, args);
        const response = this.processResponse(request);
        return response.body.map(entry => ({
            fileName: entry.file,
            textSpan: this.decodeSpan(entry),
            kind: ts_js_1.ScriptElementKind.unknown,
            displayParts: [],
        }));
    }
    findReferences(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.ReferencesFull, args);
        const response = this.processResponse(request);
        return response.body;
    }
    getReferencesAtPosition(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.References, args);
        const response = this.processResponse(request);
        return response.body.refs.map(entry => ({
            fileName: entry.file,
            textSpan: this.decodeSpan(entry),
            isWriteAccess: entry.isWriteAccess,
            isDefinition: entry.isDefinition,
        }));
    }
    getFileReferences(fileName) {
        this.host.openFile(fileName);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.FileReferences, { file: fileName });
        const response = this.processResponse(request);
        return response.body.refs.map(entry => ({
            fileName: entry.file,
            textSpan: this.decodeSpan(entry),
            isWriteAccess: entry.isWriteAccess,
            isDefinition: entry.isDefinition,
        }));
    }
    getEmitOutput(file) {
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.EmitOutput, { file });
        const response = this.processResponse(request);
        return response.body;
    }
    getSyntacticDiagnostics(file) {
        return this.getDiagnostics(file, ts_server_js_1.protocol.CommandTypes.SyntacticDiagnosticsSync);
    }
    getSemanticDiagnostics(file) {
        return this.getDiagnostics(file, ts_server_js_1.protocol.CommandTypes.SemanticDiagnosticsSync);
    }
    getSuggestionDiagnostics(file) {
        return this.getDiagnostics(file, ts_server_js_1.protocol.CommandTypes.SuggestionDiagnosticsSync);
    }
    getRegionSemanticDiagnostics(_file, _ranges) {
        throw new Error("Method not implemented.");
    }
    getDiagnostics(file, command) {
        const request = this.processRequest(command, { file, includeLinePosition: true });
        const response = this.processResponse(request);
        const sourceText = (0, ts_js_1.getSnapshotText)(this.host.getScriptSnapshot(file));
        const fakeSourceFile = { fileName: file, text: sourceText }; // Warning! This is a huge lie!
        return response.body.map((entry) => {
            const category = (0, ts_js_1.firstDefined)(Object.keys(ts_js_1.DiagnosticCategory), id => (0, ts_js_1.isString)(id) && entry.category === id.toLowerCase() ? ts_js_1.DiagnosticCategory[id] : undefined);
            return {
                file: fakeSourceFile,
                start: entry.start,
                length: entry.length,
                messageText: entry.message,
                category: ts_js_1.Debug.checkDefined(category, "convertDiagnostic: category should not be undefined"),
                code: entry.code,
                reportsUnnecessary: entry.reportsUnnecessary,
                reportsDeprecated: entry.reportsDeprecated,
            };
        });
    }
    getCompilerOptionsDiagnostics() {
        return (0, ts_js_1.notImplemented)();
    }
    getRenameInfo(fileName, position, _preferences, findInStrings, findInComments) {
        // Not passing along 'options' because server should already have those from the 'configure' command
        const args = { ...this.createFileLocationRequestArgs(fileName, position), findInStrings, findInComments };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Rename, args);
        const response = this.processResponse(request);
        const body = response.body; // TODO: GH#18217
        const locations = [];
        for (const entry of body.locs) {
            const fileName = entry.file;
            for (const { start, end, contextStart, contextEnd, ...prefixSuffixText } of entry.locs) {
                locations.push({
                    textSpan: this.decodeSpan({ start, end }, fileName),
                    fileName,
                    ...(contextStart !== undefined ?
                        { contextSpan: this.decodeSpan({ start: contextStart, end: contextEnd }, fileName) } :
                        undefined),
                    ...prefixSuffixText,
                });
            }
        }
        const renameInfo = body.info.canRename
            ? (0, ts_js_1.identity)({
                canRename: body.info.canRename,
                fileToRename: body.info.fileToRename,
                displayName: body.info.displayName,
                fullDisplayName: body.info.fullDisplayName,
                kind: body.info.kind,
                kindModifiers: body.info.kindModifiers,
                triggerSpan: (0, ts_js_1.createTextSpanFromBounds)(position, position),
            })
            : (0, ts_js_1.identity)({ canRename: false, localizedErrorMessage: body.info.localizedErrorMessage });
        this.lastRenameEntry = {
            renameInfo,
            inputs: {
                fileName,
                position,
                findInStrings: !!findInStrings,
                findInComments: !!findInComments,
            },
            locations,
        };
        return renameInfo;
    }
    getSmartSelectionRange() {
        return (0, ts_js_1.notImplemented)();
    }
    findRenameLocations(fileName, position, findInStrings, findInComments, preferences) {
        if (!this.lastRenameEntry ||
            this.lastRenameEntry.inputs.fileName !== fileName ||
            this.lastRenameEntry.inputs.position !== position ||
            this.lastRenameEntry.inputs.findInStrings !== findInStrings ||
            this.lastRenameEntry.inputs.findInComments !== findInComments) {
            const providePrefixAndSuffixTextForRename = typeof preferences === "boolean" ? preferences : preferences?.providePrefixAndSuffixTextForRename;
            const quotePreference = typeof preferences === "boolean" ? undefined : preferences?.quotePreference;
            if (providePrefixAndSuffixTextForRename !== undefined || quotePreference !== undefined) {
                const oldPreferences = this.preferences;
                // User preferences have to be set through the `Configure` command
                this.configure({ providePrefixAndSuffixTextForRename, quotePreference });
                // Options argument is not used, so don't pass in options
                this.getRenameInfo(fileName, position, /*preferences*/ {}, findInStrings, findInComments);
                // Restore previous user preferences
                this.configure(oldPreferences || {});
            }
            else {
                this.getRenameInfo(fileName, position, /*preferences*/ {}, findInStrings, findInComments);
            }
        }
        return this.lastRenameEntry.locations;
    }
    decodeNavigationBarItems(items, fileName, lineMap) {
        if (!items) {
            return [];
        }
        return items.map(item => ({
            text: item.text,
            kind: item.kind,
            kindModifiers: item.kindModifiers || "",
            spans: item.spans.map(span => this.decodeSpan(span, fileName, lineMap)),
            childItems: this.decodeNavigationBarItems(item.childItems, fileName, lineMap),
            indent: item.indent,
            bolded: false,
            grayed: false,
        }));
    }
    getNavigationBarItems(file) {
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.NavBar, { file });
        const response = this.processResponse(request);
        const lineMap = this.getLineMap(file);
        return this.decodeNavigationBarItems(response.body, file, lineMap);
    }
    decodeNavigationTree(tree, fileName, lineMap) {
        return {
            text: tree.text,
            kind: tree.kind,
            kindModifiers: tree.kindModifiers,
            spans: tree.spans.map(span => this.decodeSpan(span, fileName, lineMap)),
            nameSpan: tree.nameSpan && this.decodeSpan(tree.nameSpan, fileName, lineMap),
            childItems: (0, ts_js_1.map)(tree.childItems, item => this.decodeNavigationTree(item, fileName, lineMap)),
        };
    }
    getNavigationTree(file) {
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.NavTree, { file });
        const response = this.processResponse(request);
        const lineMap = this.getLineMap(file);
        return this.decodeNavigationTree(response.body, file, lineMap); // TODO: GH#18217
    }
    decodeSpan(span, fileName, lineMap) {
        if (span.start.line === 1 && span.start.offset === 1 && span.end.line === 1 && span.end.offset === 1) {
            return { start: 0, length: 0 };
        }
        fileName = fileName || span.file;
        lineMap = lineMap || this.getLineMap(fileName);
        return (0, ts_js_1.createTextSpanFromBounds)(this.lineOffsetToPosition(fileName, span.start, lineMap), this.lineOffsetToPosition(fileName, span.end, lineMap));
    }
    decodeLinkDisplayParts(tags) {
        return tags.map(tag => typeof tag.text === "string" ? {
            ...tag,
            text: [(0, ts_js_1.textPart)(tag.text)],
        } : tag);
    }
    getNameOrDottedNameSpan(_fileName, _startPos, _endPos) {
        return (0, ts_js_1.notImplemented)();
    }
    getBreakpointStatementAtPosition(_fileName, _position) {
        return (0, ts_js_1.notImplemented)();
    }
    getSignatureHelpItems(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.SignatureHelp, args);
        const response = this.processResponse(request);
        if (!response.body) {
            return undefined;
        }
        const { items: encodedItems, applicableSpan: encodedApplicableSpan, selectedItemIndex, argumentIndex, argumentCount } = response.body;
        const applicableSpan = encodedApplicableSpan;
        const items = encodedItems.map(item => ({ ...item, tags: this.decodeLinkDisplayParts(item.tags) }));
        return { items, applicableSpan, selectedItemIndex, argumentIndex, argumentCount };
    }
    getDocumentHighlights(fileName, position, filesToSearch) {
        const args = { ...this.createFileLocationRequestArgs(fileName, position), filesToSearch };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.DocumentHighlights, args);
        const response = this.processResponse(request);
        return response.body.map(item => ({
            fileName: item.file,
            highlightSpans: item.highlightSpans.map(span => ({
                textSpan: this.decodeSpan(span, item.file),
                kind: span.kind,
            })),
        }));
    }
    getOutliningSpans(file) {
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.GetOutliningSpans, { file });
        const response = this.processResponse(request);
        return response.body.map(item => ({
            textSpan: this.decodeSpan(item.textSpan, file),
            hintSpan: this.decodeSpan(item.hintSpan, file),
            bannerText: item.bannerText,
            autoCollapse: item.autoCollapse,
            kind: item.kind,
        }));
    }
    getTodoComments(_fileName, _descriptors) {
        return (0, ts_js_1.notImplemented)();
    }
    getDocCommentTemplateAtPosition(_fileName, _position, _options, _formatOptions) {
        return (0, ts_js_1.notImplemented)();
    }
    isValidBraceCompletionAtPosition(_fileName, _position, _openingBrace) {
        return (0, ts_js_1.notImplemented)();
    }
    getJsxClosingTagAtPosition(_fileName, _position) {
        return (0, ts_js_1.notImplemented)();
    }
    getLinkedEditingRangeAtPosition(_fileName, _position) {
        return (0, ts_js_1.notImplemented)();
    }
    getSpanOfEnclosingComment(_fileName, _position, _onlyMultiLine) {
        return (0, ts_js_1.notImplemented)();
    }
    getCodeFixesAtPosition(file, start, end, errorCodes) {
        const args = { ...this.createFileRangeRequestArgs(file, start, end), errorCodes };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.GetCodeFixes, args);
        const response = this.processResponse(request);
        return response.body.map(({ fixName, description, changes, commands, fixId, fixAllDescription }) => // TODO: GH#18217
         ({ fixName, description, changes: this.convertChanges(changes, file), commands: commands, fixId, fixAllDescription }));
    }
    provideInlayHints(file, span) {
        const { start, length } = span;
        const args = { file, start, length };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.ProvideInlayHints, args);
        const response = this.processResponse(request);
        return response.body.map(item => {
            const { position, displayParts } = item;
            return ({
                ...item,
                position: this.lineOffsetToPosition(file, position),
                kind: item.kind,
                displayParts: displayParts?.map(({ text, span }) => ({
                    text,
                    span: span && {
                        start: this.lineOffsetToPosition(span.file, span.start),
                        length: this.lineOffsetToPosition(span.file, span.end) - this.lineOffsetToPosition(span.file, span.start),
                    },
                    file: span && span.file,
                })),
            });
        });
    }
    createFileLocationOrRangeRequestArgs(positionOrRange, fileName) {
        return typeof positionOrRange === "number"
            ? this.createFileLocationRequestArgs(fileName, positionOrRange)
            : this.createFileRangeRequestArgs(fileName, positionOrRange.pos, positionOrRange.end);
    }
    createFileLocationRequestArgs(file, position) {
        const { line, offset } = this.positionToOneBasedLineOffset(file, position);
        return { file, line, offset };
    }
    createFileRangeRequestArgs(file, start, end) {
        const { line: startLine, offset: startOffset } = this.positionToOneBasedLineOffset(file, start);
        const { line: endLine, offset: endOffset } = this.positionToOneBasedLineOffset(file, end);
        return { file, startLine, startOffset, endLine, endOffset };
    }
    createFileLocationRequestArgsWithEndLineAndOffset(file, start, end) {
        const { line, offset } = this.positionToOneBasedLineOffset(file, start);
        const { line: endLine, offset: endOffset } = this.positionToOneBasedLineOffset(file, end);
        return { file, line, offset, endLine, endOffset };
    }
    getApplicableRefactors(fileName, positionOrRange, preferences, triggerReason, kind, includeInteractiveActions) {
        const oldPreferences = this.preferences;
        if (preferences) { // Temporarily set preferences
            this.configure(preferences);
        }
        const args = this.createFileLocationOrRangeRequestArgs(positionOrRange, fileName);
        args.triggerReason = triggerReason;
        args.kind = kind;
        args.includeInteractiveActions = includeInteractiveActions;
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.GetApplicableRefactors, args);
        const response = this.processResponse(request);
        if (preferences) { // Restore preferences
            this.configure(oldPreferences || {});
        }
        return response.body; // TODO: GH#18217
    }
    getMoveToRefactoringFileSuggestions(fileName, positionOrRange) {
        const args = this.createFileLocationOrRangeRequestArgs(positionOrRange, fileName);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.GetMoveToRefactoringFileSuggestions, args);
        const response = this.processResponse(request);
        return { newFileName: response.body?.newFileName, files: response.body?.files };
    }
    getEditsForRefactor(fileName, _formatOptions, positionOrRange, refactorName, actionName, preferences, interactiveRefactorArguments) {
        const oldPreferences = this.preferences;
        if (preferences) { // Temporarily set preferences
            this.configure(preferences);
        }
        const args = this.createFileLocationOrRangeRequestArgs(positionOrRange, fileName);
        args.refactor = refactorName;
        args.action = actionName;
        args.interactiveRefactorArguments = interactiveRefactorArguments;
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.GetEditsForRefactor, args);
        const response = this.processResponse(request);
        if (!response.body) {
            return { edits: [], renameFilename: undefined, renameLocation: undefined, notApplicableReason: undefined };
        }
        const edits = this.convertCodeEditsToTextChanges(response.body.edits);
        const renameFilename = response.body.renameFilename;
        let renameLocation;
        if (renameFilename !== undefined) {
            renameLocation = this.lineOffsetToPosition(renameFilename, response.body.renameLocation);
        }
        if (preferences) { // Restore preferences
            this.configure(oldPreferences || {});
        }
        return {
            edits,
            renameFilename,
            renameLocation,
            notApplicableReason: response.body.notApplicableReason,
        };
    }
    organizeImports(_args, _formatOptions) {
        return (0, ts_js_1.notImplemented)();
    }
    getEditsForFileRename() {
        return (0, ts_js_1.notImplemented)();
    }
    convertCodeEditsToTextChanges(edits) {
        return edits.map(edit => {
            const fileName = edit.fileName;
            return {
                fileName,
                textChanges: edit.textChanges.map(t => this.convertTextChangeToCodeEdit(t, fileName)),
            };
        });
    }
    convertChanges(changes, fileName) {
        return changes.map(change => ({
            fileName: change.fileName,
            textChanges: change.textChanges.map(textChange => this.convertTextChangeToCodeEdit(textChange, fileName)),
        }));
    }
    convertTextChangeToCodeEdit(change, fileName) {
        return {
            span: this.decodeSpan(change, fileName),
            newText: change.newText ? change.newText : "",
        };
    }
    getBraceMatchingAtPosition(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.Brace, args);
        const response = this.processResponse(request);
        return response.body.map(entry => this.decodeSpan(entry, fileName)); // TODO: GH#18217
    }
    configurePlugin(pluginName, configuration) {
        const request = this.processRequest("configurePlugin", { pluginName, configuration });
        this.processResponse(request, /*expectEmptyBody*/ true);
    }
    getIndentationAtPosition(_fileName, _position, _options) {
        return (0, ts_js_1.notImplemented)();
    }
    getSyntacticClassifications(_fileName, _span) {
        return (0, ts_js_1.notImplemented)();
    }
    getSemanticClassifications(_fileName, _span) {
        return (0, ts_js_1.notImplemented)();
    }
    getEncodedSyntacticClassifications(_fileName, _span) {
        return (0, ts_js_1.notImplemented)();
    }
    getEncodedSemanticClassifications(file, span, format) {
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.EncodedSemanticClassificationsFull, { file, start: span.start, length: span.length, format });
        const r = this.processResponse(request);
        return r.body;
    }
    convertCallHierarchyItem(item) {
        return {
            file: item.file,
            name: item.name,
            kind: item.kind,
            kindModifiers: item.kindModifiers,
            containerName: item.containerName,
            span: this.decodeSpan(item.span, item.file),
            selectionSpan: this.decodeSpan(item.selectionSpan, item.file),
        };
    }
    prepareCallHierarchy(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.PrepareCallHierarchy, args);
        const response = this.processResponse(request);
        return response.body && (0, ts_js_1.mapOneOrMany)(response.body, item => this.convertCallHierarchyItem(item));
    }
    convertCallHierarchyIncomingCall(item) {
        return {
            from: this.convertCallHierarchyItem(item.from),
            fromSpans: item.fromSpans.map(span => this.decodeSpan(span, item.from.file)),
        };
    }
    provideCallHierarchyIncomingCalls(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.ProvideCallHierarchyIncomingCalls, args);
        const response = this.processResponse(request);
        return response.body.map(item => this.convertCallHierarchyIncomingCall(item));
    }
    convertCallHierarchyOutgoingCall(file, item) {
        return {
            to: this.convertCallHierarchyItem(item.to),
            fromSpans: item.fromSpans.map(span => this.decodeSpan(span, file)),
        };
    }
    provideCallHierarchyOutgoingCalls(fileName, position) {
        const args = this.createFileLocationRequestArgs(fileName, position);
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.ProvideCallHierarchyOutgoingCalls, args);
        const response = this.processResponse(request);
        return response.body.map(item => this.convertCallHierarchyOutgoingCall(fileName, item));
    }
    getSupportedCodeFixes() {
        return (0, ts_js_1.getSupportedCodeFixes)();
    }
    preparePasteEditsForFile(copiedFromFile, copiedTextSpan) {
        const args = {
            file: copiedFromFile,
            copiedTextSpan: copiedTextSpan.map(span => ({ start: this.positionToOneBasedLineOffset(copiedFromFile, span.pos), end: this.positionToOneBasedLineOffset(copiedFromFile, span.end) })),
        };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.PreparePasteEdits, args);
        const response = this.processResponse(request);
        return response.body;
    }
    getPasteEdits({ targetFile, pastedText, pasteLocations, copiedFrom }, formatOptions) {
        this.setFormattingOptions(formatOptions);
        const args = {
            file: targetFile,
            pastedText,
            pasteLocations: pasteLocations.map(range => ({ start: this.positionToOneBasedLineOffset(targetFile, range.pos), end: this.positionToOneBasedLineOffset(targetFile, range.end) })),
            copiedFrom: copiedFrom ? { file: copiedFrom.file, spans: copiedFrom.range.map(range => ({ start: this.positionToOneBasedLineOffset(copiedFrom.file, range.pos), end: this.positionToOneBasedLineOffset(copiedFrom.file, range.end) })) } : undefined,
        };
        const request = this.processRequest(ts_server_js_1.protocol.CommandTypes.GetPasteEdits, args);
        const response = this.processResponse(request);
        if (response.body.edits.length === 0) {
            return { edits: [] };
        }
        const edits = this.convertCodeEditsToTextChanges(response.body.edits);
        return { edits, fixId: response.body.fixId };
    }
    getProgram() {
        throw new Error("Program objects are not serializable through the server protocol.");
    }
    getCurrentProgram() {
        throw new Error("Program objects are not serializable through the server protocol.");
    }
    getAutoImportProvider() {
        throw new Error("Program objects are not serializable through the server protocol.");
    }
    updateIsDefinitionOfReferencedSymbols(_referencedSymbols, _knownSymbolSpans) {
        return (0, ts_js_1.notImplemented)();
    }
    getNonBoundSourceFile(_fileName) {
        throw new Error("SourceFile objects are not serializable through the server protocol.");
    }
    getSourceFile(_fileName) {
        throw new Error("SourceFile objects are not serializable through the server protocol.");
    }
    cleanupSemanticCache() {
        throw new Error("cleanupSemanticCache is not available through the server layer.");
    }
    getSourceMapper() {
        return (0, ts_js_1.notImplemented)();
    }
    clearSourceMapperCache() {
        return (0, ts_js_1.notImplemented)();
    }
    toggleLineComment() {
        return (0, ts_js_1.notImplemented)();
    }
    toggleMultilineComment() {
        return (0, ts_js_1.notImplemented)();
    }
    commentSelection() {
        return (0, ts_js_1.notImplemented)();
    }
    uncommentSelection() {
        return (0, ts_js_1.notImplemented)();
    }
    dispose() {
        throw new Error("dispose is not available through the server layer.");
    }
}
exports.SessionClient = SessionClient;
