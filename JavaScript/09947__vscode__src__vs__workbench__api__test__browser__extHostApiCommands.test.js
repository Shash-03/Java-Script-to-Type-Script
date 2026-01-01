"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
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
require("../../../../editor/contrib/codeAction/browser/codeAction.js");
require("../../../../editor/contrib/codelens/browser/codelens.js");
require("../../../../editor/contrib/colorPicker/browser/colorPickerContribution.js");
require("../../../../editor/contrib/format/browser/format.js");
require("../../../../editor/contrib/gotoSymbol/browser/goToCommands.js");
require("../../../../editor/contrib/documentSymbols/browser/documentSymbols.js");
require("../../../../editor/contrib/hover/browser/getHover.js");
require("../../../../editor/contrib/links/browser/getLinks.js");
require("../../../../editor/contrib/parameterHints/browser/provideSignatureHelp.js");
require("../../../../editor/contrib/smartSelect/browser/smartSelect.js");
require("../../../../editor/contrib/suggest/browser/suggest.js");
require("../../../../editor/contrib/rename/browser/rename.js");
require("../../../../editor/contrib/inlayHints/browser/inlayHintsController.js");
const assert_1 = __importDefault(require("assert"));
const errors_js_1 = require("../../../../base/common/errors.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const event_js_1 = require("../../../../base/common/event.js");
const types = __importStar(require("../../common/extHostTypes.js"));
const testTextModel_js_1 = require("../../../../editor/test/common/testTextModel.js");
const testRPCProtocol_js_1 = require("../common/testRPCProtocol.js");
const markerService_js_1 = require("../../../../platform/markers/common/markerService.js");
const markers_js_1 = require("../../../../platform/markers/common/markers.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const model_js_1 = require("../../../../editor/common/services/model.js");
const extHostLanguageFeatures_js_1 = require("../../common/extHostLanguageFeatures.js");
const mainThreadLanguageFeatures_js_1 = require("../../browser/mainThreadLanguageFeatures.js");
const extHostApiCommands_js_1 = require("../../common/extHostApiCommands.js");
const extHostCommands_js_1 = require("../../common/extHostCommands.js");
const mainThreadCommands_js_1 = require("../../browser/mainThreadCommands.js");
const extHostDocuments_js_1 = require("../../common/extHostDocuments.js");
const extHostDocumentsAndEditors_js_1 = require("../../common/extHostDocumentsAndEditors.js");
const extHost_protocol_js_1 = require("../../common/extHost.protocol.js");
const extHostDiagnostics_js_1 = require("../../common/extHostDiagnostics.js");
require("../../../contrib/search/browser/search.contribution.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const extensions_js_1 = require("../../../services/extensions/common/extensions.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const editorWorker_js_1 = require("../../../../editor/common/services/editorWorker.js");
const mock_js_1 = require("../../../../base/test/common/mock.js");
const extHostApiDeprecationService_js_1 = require("../../common/extHostApiDeprecationService.js");
const serviceCollection_js_1 = require("../../../../platform/instantiation/common/serviceCollection.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
const resolverService_js_1 = require("../../../../editor/common/services/resolverService.js");
const extHostUriTransformerService_js_1 = require("../../common/extHostUriTransformerService.js");
const outlineModel_js_1 = require("../../../../editor/contrib/documentSymbols/browser/outlineModel.js");
const languageFeatureDebounce_js_1 = require("../../../../editor/common/services/languageFeatureDebounce.js");
const languageFeatures_js_1 = require("../../../../editor/common/services/languageFeatures.js");
const languageFeaturesService_js_1 = require("../../../../editor/common/services/languageFeaturesService.js");
const types_js_1 = require("../../../../base/common/types.js");
const uriIdentity_js_1 = require("../../../../platform/uriIdentity/common/uriIdentity.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../platform/configuration/test/common/testConfigurationService.js");
const environment_js_1 = require("../../../../platform/environment/common/environment.js");
const instantiationServiceMock_js_1 = require("../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const timeTravelScheduler_js_1 = require("../../../../base/test/common/timeTravelScheduler.js");
const async_js_1 = require("../../../../base/common/async.js");
function assertRejects(fn, message = 'Expected rejection') {
    return fn().then(() => assert_1.default.ok(false, message), _err => assert_1.default.ok(true));
}
function isLocation(value) {
    const candidate = value;
    return candidate && candidate.uri instanceof uri_js_1.URI && candidate.range instanceof types.Range;
}
suite('ExtHostLanguageFeatureCommands', function () {
    const defaultSelector = { scheme: 'far' };
    let model;
    let insta;
    let rpcProtocol;
    let extHost;
    let mainThread;
    let commands;
    let disposables = [];
    let originalErrorHandler;
    suiteSetup(() => {
        model = (0, testTextModel_js_1.createTextModel)([
            'This is the first line',
            'This is the second line',
            'This is the third line',
        ].join('\n'), undefined, undefined, uri_js_1.URI.parse('far://testing/file.b'));
        originalErrorHandler = errors_js_1.errorHandler.getUnexpectedErrorHandler();
        (0, errors_js_1.setUnexpectedErrorHandler)(() => { });
        // Use IInstantiationService to get typechecking when instantiating
        rpcProtocol = new testRPCProtocol_js_1.TestRPCProtocol();
        const services = new serviceCollection_js_1.ServiceCollection();
        services.set(uriIdentity_js_1.IUriIdentityService, new class extends (0, mock_js_1.mock)() {
            asCanonicalUri(uri) {
                return uri;
            }
        });
        services.set(languageFeatures_js_1.ILanguageFeaturesService, new descriptors_js_1.SyncDescriptor(languageFeaturesService_js_1.LanguageFeaturesService));
        services.set(extensions_js_1.IExtensionService, new class extends (0, mock_js_1.mock)() {
            async activateByEvent() {
            }
            activationEventIsDone(activationEvent) {
                return true;
            }
        });
        services.set(commands_js_1.ICommandService, new descriptors_js_1.SyncDescriptor(class extends (0, mock_js_1.mock)() {
            executeCommand(id, ...args) {
                const command = commands_js_1.CommandsRegistry.getCommands().get(id);
                if (!command) {
                    return Promise.reject(new Error(id + ' NOT known'));
                }
                const { handler } = command;
                return Promise.resolve(insta.invokeFunction(handler, ...args));
            }
        }));
        services.set(environment_js_1.IEnvironmentService, new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.isBuilt = true;
                this.isExtensionDevelopment = false;
            }
        });
        services.set(markers_js_1.IMarkerService, new markerService_js_1.MarkerService());
        services.set(log_js_1.ILogService, new descriptors_js_1.SyncDescriptor(log_js_1.NullLogService));
        services.set(languageFeatureDebounce_js_1.ILanguageFeatureDebounceService, new descriptors_js_1.SyncDescriptor(languageFeatureDebounce_js_1.LanguageFeatureDebounceService));
        services.set(model_js_1.IModelService, new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.onModelRemoved = event_js_1.Event.None;
            }
            getModel() { return model; }
        });
        services.set(resolverService_js_1.ITextModelService, new class extends (0, mock_js_1.mock)() {
            async createModelReference() {
                return new lifecycle_js_1.ImmortalReference(new class extends (0, mock_js_1.mock)() {
                    constructor() {
                        super(...arguments);
                        this.textEditorModel = model;
                    }
                });
            }
        });
        services.set(editorWorker_js_1.IEditorWorkerService, new class extends (0, mock_js_1.mock)() {
            async computeMoreMinimalEdits(_uri, edits) {
                return edits || undefined;
            }
        });
        services.set(languageFeatureDebounce_js_1.ILanguageFeatureDebounceService, new descriptors_js_1.SyncDescriptor(languageFeatureDebounce_js_1.LanguageFeatureDebounceService));
        services.set(outlineModel_js_1.IOutlineModelService, new descriptors_js_1.SyncDescriptor(outlineModel_js_1.OutlineModelService));
        services.set(configuration_js_1.IConfigurationService, new testConfigurationService_js_1.TestConfigurationService());
        insta = new instantiationServiceMock_js_1.TestInstantiationService(services);
        const extHostDocumentsAndEditors = new extHostDocumentsAndEditors_js_1.ExtHostDocumentsAndEditors(rpcProtocol, new log_js_1.NullLogService());
        extHostDocumentsAndEditors.$acceptDocumentsAndEditorsDelta({
            addedDocuments: [{
                    isDirty: false,
                    versionId: model.getVersionId(),
                    languageId: model.getLanguageId(),
                    uri: model.uri,
                    lines: model.getValue().split(model.getEOL()),
                    EOL: model.getEOL(),
                    encoding: 'utf8'
                }]
        });
        const extHostDocuments = new extHostDocuments_js_1.ExtHostDocuments(rpcProtocol, extHostDocumentsAndEditors);
        rpcProtocol.set(extHost_protocol_js_1.ExtHostContext.ExtHostDocuments, extHostDocuments);
        commands = new extHostCommands_js_1.ExtHostCommands(rpcProtocol, new log_js_1.NullLogService(), new class extends (0, mock_js_1.mock)() {
            onExtensionError() {
                return true;
            }
        });
        rpcProtocol.set(extHost_protocol_js_1.ExtHostContext.ExtHostCommands, commands);
        rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadCommands, insta.createInstance(mainThreadCommands_js_1.MainThreadCommands, rpcProtocol));
        extHostApiCommands_js_1.ExtHostApiCommands.register(commands);
        const diagnostics = new extHostDiagnostics_js_1.ExtHostDiagnostics(rpcProtocol, new log_js_1.NullLogService(), new class extends (0, mock_js_1.mock)() {
        }, extHostDocumentsAndEditors);
        rpcProtocol.set(extHost_protocol_js_1.ExtHostContext.ExtHostDiagnostics, diagnostics);
        extHost = new extHostLanguageFeatures_js_1.ExtHostLanguageFeatures(rpcProtocol, new extHostUriTransformerService_js_1.URITransformerService(null), extHostDocuments, commands, diagnostics, new log_js_1.NullLogService(), extHostApiDeprecationService_js_1.NullApiDeprecationService, new class extends (0, mock_js_1.mock)() {
            onExtensionError() {
                return true;
            }
        });
        rpcProtocol.set(extHost_protocol_js_1.ExtHostContext.ExtHostLanguageFeatures, extHost);
        mainThread = rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadLanguageFeatures, insta.createInstance(mainThreadLanguageFeatures_js_1.MainThreadLanguageFeatures, rpcProtocol));
        // forcefully create the outline service so that `ensureNoDisposablesAreLeakedInTestSuite` doesn't bark
        insta.get(outlineModel_js_1.IOutlineModelService);
        return rpcProtocol.sync();
    });
    suiteTeardown(() => {
        (0, errors_js_1.setUnexpectedErrorHandler)(originalErrorHandler);
        model.dispose();
        mainThread.dispose();
        insta.get(outlineModel_js_1.IOutlineModelService).dispose();
        insta.dispose();
    });
    teardown(() => {
        disposables = (0, lifecycle_js_1.dispose)(disposables);
        return rpcProtocol.sync();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    // --- workspace symbols
    function testApiCmd(name, fn) {
        test(name, async function () {
            await (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
                await fn();
                await (0, async_js_1.timeout)(10000); // API commands for things that allow commands dispose their result delay. This is to be nice
                // because otherwise properties like command are disposed too early
            });
        });
    }
    test('WorkspaceSymbols, invalid arguments', function () {
        const promises = [
            assertRejects(() => commands.executeCommand('vscode.executeWorkspaceSymbolProvider')),
            assertRejects(() => commands.executeCommand('vscode.executeWorkspaceSymbolProvider', null)),
            assertRejects(() => commands.executeCommand('vscode.executeWorkspaceSymbolProvider', undefined)),
            assertRejects(() => commands.executeCommand('vscode.executeWorkspaceSymbolProvider', true))
        ];
        return Promise.all(promises);
    });
    test('WorkspaceSymbols, back and forth', function () {
        disposables.push(extHost.registerWorkspaceSymbolProvider(extensions_js_1.nullExtensionDescription, {
            provideWorkspaceSymbols(query) {
                return [
                    new types.SymbolInformation(query, types.SymbolKind.Array, new types.Range(0, 0, 1, 1), uri_js_1.URI.parse('far://testing/first')),
                    new types.SymbolInformation(query, types.SymbolKind.Array, new types.Range(0, 0, 1, 1), uri_js_1.URI.parse('far://testing/second'))
                ];
            }
        }));
        disposables.push(extHost.registerWorkspaceSymbolProvider(extensions_js_1.nullExtensionDescription, {
            provideWorkspaceSymbols(query) {
                return [
                    new types.SymbolInformation(query, types.SymbolKind.Array, new types.Range(0, 0, 1, 1), uri_js_1.URI.parse('far://testing/first'))
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeWorkspaceSymbolProvider', 'testing').then(value => {
                assert_1.default.strictEqual(value.length, 2); // de-duped
                for (const info of value) {
                    assert_1.default.strictEqual(info instanceof types.SymbolInformation, true);
                    assert_1.default.strictEqual(info.name, 'testing');
                    assert_1.default.strictEqual(info.kind, types.SymbolKind.Array);
                }
            });
        });
    });
    test('executeWorkspaceSymbolProvider should accept empty string, #39522', async function () {
        disposables.push(extHost.registerWorkspaceSymbolProvider(extensions_js_1.nullExtensionDescription, {
            provideWorkspaceSymbols() {
                return [new types.SymbolInformation('hello', types.SymbolKind.Array, new types.Range(0, 0, 0, 0), uri_js_1.URI.parse('foo:bar'))];
            }
        }));
        await rpcProtocol.sync();
        let symbols = await commands.executeCommand('vscode.executeWorkspaceSymbolProvider', '');
        assert_1.default.strictEqual(symbols.length, 1);
        await rpcProtocol.sync();
        symbols = await commands.executeCommand('vscode.executeWorkspaceSymbolProvider', '*');
        assert_1.default.strictEqual(symbols.length, 1);
    });
    // --- formatting
    test('executeFormatDocumentProvider, back and forth', async function () {
        disposables.push(extHost.registerDocumentFormattingEditProvider(extensions_js_1.nullExtensionDescription, defaultSelector, new class {
            provideDocumentFormattingEdits() {
                return [types.TextEdit.insert(new types.Position(0, 0), '42')];
            }
        }));
        await rpcProtocol.sync();
        const edits = await commands.executeCommand('vscode.executeFormatDocumentProvider', model.uri, {
            insertSpaces: false,
            tabSize: 4,
        });
        assert_1.default.strictEqual(edits.length, 1);
    });
    // --- rename
    test('vscode.prepareRename', async function () {
        disposables.push(extHost.registerRenameProvider(extensions_js_1.nullExtensionDescription, defaultSelector, new class {
            prepareRename(document, position) {
                return {
                    range: new types.Range(0, 12, 0, 24),
                    placeholder: 'foooPlaceholder'
                };
            }
            provideRenameEdits(document, position, newName) {
                const edit = new types.WorkspaceEdit();
                edit.insert(document.uri, position, newName);
                return edit;
            }
        }));
        await rpcProtocol.sync();
        const data = await commands.executeCommand('vscode.prepareRename', model.uri, new types.Position(0, 12));
        assert_1.default.ok(data);
        assert_1.default.strictEqual(data.placeholder, 'foooPlaceholder');
        assert_1.default.strictEqual(data.range.start.line, 0);
        assert_1.default.strictEqual(data.range.start.character, 12);
        assert_1.default.strictEqual(data.range.end.line, 0);
        assert_1.default.strictEqual(data.range.end.character, 24);
    });
    test('vscode.executeDocumentRenameProvider', async function () {
        disposables.push(extHost.registerRenameProvider(extensions_js_1.nullExtensionDescription, defaultSelector, new class {
            provideRenameEdits(document, position, newName) {
                const edit = new types.WorkspaceEdit();
                edit.insert(document.uri, position, newName);
                return edit;
            }
        }));
        await rpcProtocol.sync();
        const edit = await commands.executeCommand('vscode.executeDocumentRenameProvider', model.uri, new types.Position(0, 12), 'newNameOfThis');
        assert_1.default.ok(edit);
        assert_1.default.strictEqual(edit.has(model.uri), true);
        const textEdits = edit.get(model.uri);
        assert_1.default.strictEqual(textEdits.length, 1);
        assert_1.default.strictEqual(textEdits[0].newText, 'newNameOfThis');
    });
    // --- definition
    test('Definition, invalid arguments', function () {
        const promises = [
            assertRejects(() => commands.executeCommand('vscode.executeDefinitionProvider')),
            assertRejects(() => commands.executeCommand('vscode.executeDefinitionProvider', null)),
            assertRejects(() => commands.executeCommand('vscode.executeDefinitionProvider', undefined)),
            assertRejects(() => commands.executeCommand('vscode.executeDefinitionProvider', true, false))
        ];
        return Promise.all(promises);
    });
    test('Definition, back and forth', function () {
        disposables.push(extHost.registerDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDefinition(doc) {
                return new types.Location(doc.uri, new types.Range(1, 0, 0, 0));
            }
        }));
        disposables.push(extHost.registerDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDefinition(doc) {
                // duplicate result will get removed
                return new types.Location(doc.uri, new types.Range(1, 0, 0, 0));
            }
        }));
        disposables.push(extHost.registerDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDefinition(doc) {
                return [
                    new types.Location(doc.uri, new types.Range(2, 0, 0, 0)),
                    new types.Location(doc.uri, new types.Range(3, 0, 0, 0)),
                    new types.Location(doc.uri, new types.Range(4, 0, 0, 0)),
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeDefinitionProvider', model.uri, new types.Position(0, 0)).then(values => {
                assert_1.default.strictEqual(values.length, 4);
                for (const v of values) {
                    assert_1.default.ok(v.uri instanceof uri_js_1.URI);
                    assert_1.default.ok(v.range instanceof types.Range);
                }
            });
        });
    });
    test('Definition, back and forth (sorting & de-deduping)', function () {
        disposables.push(extHost.registerDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDefinition(doc) {
                return new types.Location(uri_js_1.URI.parse('file:///b'), new types.Range(1, 0, 0, 0));
            }
        }));
        disposables.push(extHost.registerDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDefinition(doc) {
                // duplicate result will get removed
                return new types.Location(uri_js_1.URI.parse('file:///b'), new types.Range(1, 0, 0, 0));
            }
        }));
        disposables.push(extHost.registerDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDefinition(doc) {
                return [
                    new types.Location(uri_js_1.URI.parse('file:///a'), new types.Range(2, 0, 0, 0)),
                    new types.Location(uri_js_1.URI.parse('file:///c'), new types.Range(3, 0, 0, 0)),
                    new types.Location(uri_js_1.URI.parse('file:///d'), new types.Range(4, 0, 0, 0)),
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeDefinitionProvider', model.uri, new types.Position(0, 0)).then(values => {
                assert_1.default.strictEqual(values.length, 4);
                assert_1.default.strictEqual(values[0].uri.path, '/a');
                assert_1.default.strictEqual(values[1].uri.path, '/b');
                assert_1.default.strictEqual(values[2].uri.path, '/c');
                assert_1.default.strictEqual(values[3].uri.path, '/d');
            });
        });
    });
    test('Definition Link', () => {
        disposables.push(extHost.registerDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDefinition(doc) {
                return [
                    new types.Location(doc.uri, new types.Range(0, 0, 0, 0)),
                    { targetUri: doc.uri, targetRange: new types.Range(1, 0, 0, 0), targetSelectionRange: new types.Range(1, 1, 1, 1), originSelectionRange: new types.Range(2, 2, 2, 2) }
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeDefinitionProvider', model.uri, new types.Position(0, 0)).then(values => {
                assert_1.default.strictEqual(values.length, 2);
                for (const v of values) {
                    if (isLocation(v)) {
                        assert_1.default.ok(v.uri instanceof uri_js_1.URI);
                        assert_1.default.ok(v.range instanceof types.Range);
                    }
                    else {
                        assert_1.default.ok(v.targetUri instanceof uri_js_1.URI);
                        assert_1.default.ok(v.targetRange instanceof types.Range);
                        assert_1.default.ok(v.targetSelectionRange instanceof types.Range);
                        assert_1.default.ok(v.originSelectionRange instanceof types.Range);
                    }
                }
            });
        });
    });
    // --- declaration
    test('Declaration, back and forth', function () {
        disposables.push(extHost.registerDeclarationProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDeclaration(doc) {
                return new types.Location(doc.uri, new types.Range(1, 0, 0, 0));
            }
        }));
        disposables.push(extHost.registerDeclarationProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDeclaration(doc) {
                // duplicate result will get removed
                return new types.Location(doc.uri, new types.Range(1, 0, 0, 0));
            }
        }));
        disposables.push(extHost.registerDeclarationProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDeclaration(doc) {
                return [
                    new types.Location(doc.uri, new types.Range(2, 0, 0, 0)),
                    new types.Location(doc.uri, new types.Range(3, 0, 0, 0)),
                    new types.Location(doc.uri, new types.Range(4, 0, 0, 0)),
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeDeclarationProvider', model.uri, new types.Position(0, 0)).then(values => {
                assert_1.default.strictEqual(values.length, 4);
                for (const v of values) {
                    assert_1.default.ok(v.uri instanceof uri_js_1.URI);
                    assert_1.default.ok(v.range instanceof types.Range);
                }
            });
        });
    });
    test('Declaration Link', () => {
        disposables.push(extHost.registerDeclarationProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDeclaration(doc) {
                return [
                    new types.Location(doc.uri, new types.Range(0, 0, 0, 0)),
                    { targetUri: doc.uri, targetRange: new types.Range(1, 0, 0, 0), targetSelectionRange: new types.Range(1, 1, 1, 1), originSelectionRange: new types.Range(2, 2, 2, 2) }
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeDeclarationProvider', model.uri, new types.Position(0, 0)).then(values => {
                assert_1.default.strictEqual(values.length, 2);
                for (const v of values) {
                    if (isLocation(v)) {
                        assert_1.default.ok(v.uri instanceof uri_js_1.URI);
                        assert_1.default.ok(v.range instanceof types.Range);
                    }
                    else {
                        assert_1.default.ok(v.targetUri instanceof uri_js_1.URI);
                        assert_1.default.ok(v.targetRange instanceof types.Range);
                        assert_1.default.ok(v.targetSelectionRange instanceof types.Range);
                        assert_1.default.ok(v.originSelectionRange instanceof types.Range);
                    }
                }
            });
        });
    });
    // --- type definition
    test('Type Definition, invalid arguments', function () {
        const promises = [
            assertRejects(() => commands.executeCommand('vscode.executeTypeDefinitionProvider')),
            assertRejects(() => commands.executeCommand('vscode.executeTypeDefinitionProvider', null)),
            assertRejects(() => commands.executeCommand('vscode.executeTypeDefinitionProvider', undefined)),
            assertRejects(() => commands.executeCommand('vscode.executeTypeDefinitionProvider', true, false))
        ];
        return Promise.all(promises);
    });
    test('Type Definition, back and forth', function () {
        disposables.push(extHost.registerTypeDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideTypeDefinition(doc) {
                return new types.Location(doc.uri, new types.Range(1, 0, 0, 0));
            }
        }));
        disposables.push(extHost.registerTypeDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideTypeDefinition(doc) {
                // duplicate result will get removed
                return new types.Location(doc.uri, new types.Range(1, 0, 0, 0));
            }
        }));
        disposables.push(extHost.registerTypeDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideTypeDefinition(doc) {
                return [
                    new types.Location(doc.uri, new types.Range(2, 0, 0, 0)),
                    new types.Location(doc.uri, new types.Range(3, 0, 0, 0)),
                    new types.Location(doc.uri, new types.Range(4, 0, 0, 0)),
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeTypeDefinitionProvider', model.uri, new types.Position(0, 0)).then(values => {
                assert_1.default.strictEqual(values.length, 4);
                for (const v of values) {
                    assert_1.default.ok(v.uri instanceof uri_js_1.URI);
                    assert_1.default.ok(v.range instanceof types.Range);
                }
            });
        });
    });
    test('Type Definition Link', () => {
        disposables.push(extHost.registerTypeDefinitionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideTypeDefinition(doc) {
                return [
                    new types.Location(doc.uri, new types.Range(0, 0, 0, 0)),
                    { targetUri: doc.uri, targetRange: new types.Range(1, 0, 0, 0), targetSelectionRange: new types.Range(1, 1, 1, 1), originSelectionRange: new types.Range(2, 2, 2, 2) }
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeTypeDefinitionProvider', model.uri, new types.Position(0, 0)).then(values => {
                assert_1.default.strictEqual(values.length, 2);
                for (const v of values) {
                    if (isLocation(v)) {
                        assert_1.default.ok(v.uri instanceof uri_js_1.URI);
                        assert_1.default.ok(v.range instanceof types.Range);
                    }
                    else {
                        assert_1.default.ok(v.targetUri instanceof uri_js_1.URI);
                        assert_1.default.ok(v.targetRange instanceof types.Range);
                        assert_1.default.ok(v.targetSelectionRange instanceof types.Range);
                        assert_1.default.ok(v.originSelectionRange instanceof types.Range);
                    }
                }
            });
        });
    });
    // --- implementation
    test('Implementation, invalid arguments', function () {
        const promises = [
            assertRejects(() => commands.executeCommand('vscode.executeImplementationProvider')),
            assertRejects(() => commands.executeCommand('vscode.executeImplementationProvider', null)),
            assertRejects(() => commands.executeCommand('vscode.executeImplementationProvider', undefined)),
            assertRejects(() => commands.executeCommand('vscode.executeImplementationProvider', true, false))
        ];
        return Promise.all(promises);
    });
    test('Implementation, back and forth', function () {
        disposables.push(extHost.registerImplementationProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideImplementation(doc) {
                return new types.Location(doc.uri, new types.Range(1, 0, 0, 0));
            }
        }));
        disposables.push(extHost.registerImplementationProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideImplementation(doc) {
                // duplicate result will get removed
                return new types.Location(doc.uri, new types.Range(1, 0, 0, 0));
            }
        }));
        disposables.push(extHost.registerImplementationProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideImplementation(doc) {
                return [
                    new types.Location(doc.uri, new types.Range(2, 0, 0, 0)),
                    new types.Location(doc.uri, new types.Range(3, 0, 0, 0)),
                    new types.Location(doc.uri, new types.Range(4, 0, 0, 0)),
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeImplementationProvider', model.uri, new types.Position(0, 0)).then(values => {
                assert_1.default.strictEqual(values.length, 4);
                for (const v of values) {
                    assert_1.default.ok(v.uri instanceof uri_js_1.URI);
                    assert_1.default.ok(v.range instanceof types.Range);
                }
            });
        });
    });
    test('Implementation Definition Link', () => {
        disposables.push(extHost.registerImplementationProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideImplementation(doc) {
                return [
                    new types.Location(doc.uri, new types.Range(0, 0, 0, 0)),
                    { targetUri: doc.uri, targetRange: new types.Range(1, 0, 0, 0), targetSelectionRange: new types.Range(1, 1, 1, 1), originSelectionRange: new types.Range(2, 2, 2, 2) }
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeImplementationProvider', model.uri, new types.Position(0, 0)).then(values => {
                assert_1.default.strictEqual(values.length, 2);
                for (const v of values) {
                    if (isLocation(v)) {
                        assert_1.default.ok(v.uri instanceof uri_js_1.URI);
                        assert_1.default.ok(v.range instanceof types.Range);
                    }
                    else {
                        assert_1.default.ok(v.targetUri instanceof uri_js_1.URI);
                        assert_1.default.ok(v.targetRange instanceof types.Range);
                        assert_1.default.ok(v.targetSelectionRange instanceof types.Range);
                        assert_1.default.ok(v.originSelectionRange instanceof types.Range);
                    }
                }
            });
        });
    });
    // --- references
    test('reference search, back and forth', function () {
        disposables.push(extHost.registerReferenceProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideReferences() {
                return [
                    new types.Location(uri_js_1.URI.parse('some:uri/path'), new types.Range(0, 1, 0, 5))
                ];
            }
        }));
        return commands.executeCommand('vscode.executeReferenceProvider', model.uri, new types.Position(0, 0)).then(values => {
            assert_1.default.strictEqual(values.length, 1);
            const [first] = values;
            assert_1.default.strictEqual(first.uri.toString(), 'some:uri/path');
            assert_1.default.strictEqual(first.range.start.line, 0);
            assert_1.default.strictEqual(first.range.start.character, 1);
            assert_1.default.strictEqual(first.range.end.line, 0);
            assert_1.default.strictEqual(first.range.end.character, 5);
        });
    });
    // --- document highlights
    test('"vscode.executeDocumentHighlights" API has stopped returning DocumentHighlight[]#200056', async function () {
        disposables.push(extHost.registerDocumentHighlightProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDocumentHighlights() {
                return [
                    new types.DocumentHighlight(new types.Range(0, 17, 0, 25), types.DocumentHighlightKind.Read)
                ];
            }
        }));
        await rpcProtocol.sync();
        return commands.executeCommand('vscode.executeDocumentHighlights', model.uri, new types.Position(0, 0)).then(values => {
            assert_1.default.ok(Array.isArray(values));
            assert_1.default.strictEqual(values.length, 1);
            const [first] = values;
            assert_1.default.strictEqual(first.range.start.line, 0);
            assert_1.default.strictEqual(first.range.start.character, 17);
            assert_1.default.strictEqual(first.range.end.line, 0);
            assert_1.default.strictEqual(first.range.end.character, 25);
        });
    });
    // --- outline
    test('Outline, back and forth', function () {
        disposables.push(extHost.registerDocumentSymbolProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDocumentSymbols() {
                return [
                    new types.SymbolInformation('testing1', types.SymbolKind.Enum, new types.Range(1, 0, 1, 0)),
                    new types.SymbolInformation('testing2', types.SymbolKind.Enum, new types.Range(0, 1, 0, 3)),
                ];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeDocumentSymbolProvider', model.uri).then(values => {
                assert_1.default.strictEqual(values.length, 2);
                const [first, second] = values;
                assert_1.default.strictEqual(first instanceof types.SymbolInformation, true);
                assert_1.default.strictEqual(second instanceof types.SymbolInformation, true);
                assert_1.default.strictEqual(first.name, 'testing2');
                assert_1.default.strictEqual(second.name, 'testing1');
            });
        });
    });
    test('vscode.executeDocumentSymbolProvider command only returns SymbolInformation[] rather than DocumentSymbol[] #57984', function () {
        disposables.push(extHost.registerDocumentSymbolProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDocumentSymbols() {
                return [
                    new types.SymbolInformation('SymbolInformation', types.SymbolKind.Enum, new types.Range(1, 0, 1, 0))
                ];
            }
        }));
        disposables.push(extHost.registerDocumentSymbolProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDocumentSymbols() {
                const root = new types.DocumentSymbol('DocumentSymbol', 'DocumentSymbol#detail', types.SymbolKind.Enum, new types.Range(1, 0, 1, 0), new types.Range(1, 0, 1, 0));
                root.children = [new types.DocumentSymbol('DocumentSymbol#child', 'DocumentSymbol#detail#child', types.SymbolKind.Enum, new types.Range(1, 0, 1, 0), new types.Range(1, 0, 1, 0))];
                return [root];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeDocumentSymbolProvider', model.uri).then(values => {
                assert_1.default.strictEqual(values.length, 2);
                const [first, second] = values;
                assert_1.default.strictEqual(first instanceof types.SymbolInformation, true);
                assert_1.default.strictEqual(first instanceof types.DocumentSymbol, false);
                assert_1.default.strictEqual(second instanceof types.SymbolInformation, true);
                assert_1.default.strictEqual(first.name, 'DocumentSymbol');
                assert_1.default.strictEqual(first.children.length, 1);
                assert_1.default.strictEqual(second.name, 'SymbolInformation');
            });
        });
    });
    // --- suggest
    testApiCmd('triggerCharacter is null when completion provider is called programmatically #159914', async function () {
        let actualContext;
        disposables.push(extHost.registerCompletionItemProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCompletionItems(_doc, _pos, _tok, context) {
                actualContext = context;
                return [];
            }
        }, []));
        await rpcProtocol.sync();
        await commands.executeCommand('vscode.executeCompletionItemProvider', model.uri, new types.Position(0, 4));
        assert_1.default.ok(actualContext);
        assert_1.default.deepStrictEqual(actualContext, { triggerKind: types.CompletionTriggerKind.Invoke, triggerCharacter: undefined });
    });
    testApiCmd('Suggest, back and forth', async function () {
        disposables.push(extHost.registerCompletionItemProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCompletionItems() {
                const a = new types.CompletionItem('item1');
                a.documentation = new types.MarkdownString('hello_md_string');
                const b = new types.CompletionItem('item2');
                b.textEdit = types.TextEdit.replace(new types.Range(0, 4, 0, 8), 'foo'); // overwite after
                const c = new types.CompletionItem('item3');
                c.textEdit = types.TextEdit.replace(new types.Range(0, 1, 0, 6), 'foobar'); // overwite before & after
                // snippet string!
                const d = new types.CompletionItem('item4');
                d.range = new types.Range(0, 1, 0, 4); // overwite before
                d.insertText = new types.SnippetString('foo$0bar');
                return [a, b, c, d];
            }
        }, []));
        await rpcProtocol.sync();
        const list = await commands.executeCommand('vscode.executeCompletionItemProvider', model.uri, new types.Position(0, 4));
        assert_1.default.ok(list instanceof types.CompletionList);
        const values = list.items;
        assert_1.default.ok(Array.isArray(values));
        assert_1.default.strictEqual(values.length, 4);
        const [first, second, third, fourth] = values;
        assert_1.default.strictEqual(first.label, 'item1');
        assert_1.default.strictEqual(first.textEdit, undefined); // no text edit, default ranges
        assert_1.default.ok(!types.Range.isRange(first.range));
        assert_1.default.strictEqual(first.documentation.value, 'hello_md_string');
        assert_1.default.strictEqual(second.label, 'item2');
        assert_1.default.strictEqual(second.textEdit.newText, 'foo');
        assert_1.default.strictEqual(second.textEdit.range.start.line, 0);
        assert_1.default.strictEqual(second.textEdit.range.start.character, 4);
        assert_1.default.strictEqual(second.textEdit.range.end.line, 0);
        assert_1.default.strictEqual(second.textEdit.range.end.character, 8);
        assert_1.default.strictEqual(third.label, 'item3');
        assert_1.default.strictEqual(third.textEdit.newText, 'foobar');
        assert_1.default.strictEqual(third.textEdit.range.start.line, 0);
        assert_1.default.strictEqual(third.textEdit.range.start.character, 1);
        assert_1.default.strictEqual(third.textEdit.range.end.line, 0);
        assert_1.default.strictEqual(third.textEdit.range.end.character, 6);
        assert_1.default.strictEqual(fourth.label, 'item4');
        assert_1.default.strictEqual(fourth.textEdit, undefined);
        const range = fourth.range;
        assert_1.default.ok(types.Range.isRange(range));
        assert_1.default.strictEqual(range.start.line, 0);
        assert_1.default.strictEqual(range.start.character, 1);
        assert_1.default.strictEqual(range.end.line, 0);
        assert_1.default.strictEqual(range.end.character, 4);
        assert_1.default.ok(fourth.insertText instanceof types.SnippetString);
        assert_1.default.strictEqual(fourth.insertText.value, 'foo$0bar');
    });
    testApiCmd('Suggest, return CompletionList !array', async function () {
        disposables.push(extHost.registerCompletionItemProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCompletionItems() {
                const a = new types.CompletionItem('item1');
                const b = new types.CompletionItem('item2');
                // eslint-disable-next-line local/code-no-any-casts
                return new types.CompletionList([a, b], true);
            }
        }, []));
        await rpcProtocol.sync();
        const list = await commands.executeCommand('vscode.executeCompletionItemProvider', model.uri, new types.Position(0, 4));
        assert_1.default.ok(list instanceof types.CompletionList);
        assert_1.default.strictEqual(list.isIncomplete, true);
    });
    testApiCmd('Suggest, resolve completion items', async function () {
        let resolveCount = 0;
        disposables.push(extHost.registerCompletionItemProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCompletionItems() {
                const a = new types.CompletionItem('item1');
                const b = new types.CompletionItem('item2');
                const c = new types.CompletionItem('item3');
                const d = new types.CompletionItem('item4');
                return new types.CompletionList([a, b, c, d], false);
            },
            resolveCompletionItem(item) {
                resolveCount += 1;
                return item;
            }
        }, []));
        await rpcProtocol.sync();
        const list = await commands.executeCommand('vscode.executeCompletionItemProvider', model.uri, new types.Position(0, 4), undefined, 2 // maxItemsToResolve
        );
        assert_1.default.ok(list instanceof types.CompletionList);
        assert_1.default.strictEqual(resolveCount, 2);
    });
    testApiCmd('"vscode.executeCompletionItemProvider" doesnot return a preselect field #53749', async function () {
        disposables.push(extHost.registerCompletionItemProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCompletionItems() {
                const a = new types.CompletionItem('item1');
                a.preselect = true;
                const b = new types.CompletionItem('item2');
                const c = new types.CompletionItem('item3');
                c.preselect = true;
                const d = new types.CompletionItem('item4');
                return new types.CompletionList([a, b, c, d], false);
            }
        }, []));
        await rpcProtocol.sync();
        const list = await commands.executeCommand('vscode.executeCompletionItemProvider', model.uri, new types.Position(0, 4), undefined);
        assert_1.default.ok(list instanceof types.CompletionList);
        assert_1.default.strictEqual(list.items.length, 4);
        const [a, b, c, d] = list.items;
        assert_1.default.strictEqual(a.preselect, true);
        assert_1.default.strictEqual(b.preselect, undefined);
        assert_1.default.strictEqual(c.preselect, true);
        assert_1.default.strictEqual(d.preselect, undefined);
    });
    testApiCmd('executeCompletionItemProvider doesn\'t capture commitCharacters #58228', async function () {
        disposables.push(extHost.registerCompletionItemProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCompletionItems() {
                const a = new types.CompletionItem('item1');
                a.commitCharacters = ['a', 'b'];
                const b = new types.CompletionItem('item2');
                return new types.CompletionList([a, b], false);
            }
        }, []));
        await rpcProtocol.sync();
        const list = await commands.executeCommand('vscode.executeCompletionItemProvider', model.uri, new types.Position(0, 4), undefined);
        assert_1.default.ok(list instanceof types.CompletionList);
        assert_1.default.strictEqual(list.items.length, 2);
        const [a, b] = list.items;
        assert_1.default.deepStrictEqual(a.commitCharacters, ['a', 'b']);
        assert_1.default.strictEqual(b.commitCharacters, undefined);
    });
    testApiCmd('vscode.executeCompletionItemProvider returns the wrong CompletionItemKinds in insiders #95715', async function () {
        disposables.push(extHost.registerCompletionItemProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCompletionItems() {
                return [
                    new types.CompletionItem('My Method', types.CompletionItemKind.Method),
                    new types.CompletionItem('My Property', types.CompletionItemKind.Property),
                ];
            }
        }, []));
        await rpcProtocol.sync();
        const list = await commands.executeCommand('vscode.executeCompletionItemProvider', model.uri, new types.Position(0, 4), undefined);
        assert_1.default.ok(list instanceof types.CompletionList);
        assert_1.default.strictEqual(list.items.length, 2);
        const [a, b] = list.items;
        assert_1.default.strictEqual(a.kind, types.CompletionItemKind.Method);
        assert_1.default.strictEqual(b.kind, types.CompletionItemKind.Property);
    });
    // --- signatureHelp
    test('Parameter Hints, back and forth', async () => {
        disposables.push(extHost.registerSignatureHelpProvider(extensions_js_1.nullExtensionDescription, defaultSelector, new class {
            provideSignatureHelp(_document, _position, _token, context) {
                return {
                    activeSignature: 0,
                    activeParameter: 1,
                    signatures: [
                        {
                            label: 'abc',
                            documentation: `${context.triggerKind === 1 /* vscode.SignatureHelpTriggerKind.Invoke */ ? 'invoked' : 'unknown'} ${context.triggerCharacter}`,
                            parameters: []
                        }
                    ]
                };
            }
        }, []));
        await rpcProtocol.sync();
        const firstValue = await commands.executeCommand('vscode.executeSignatureHelpProvider', model.uri, new types.Position(0, 1), ',');
        assert_1.default.strictEqual(firstValue.activeSignature, 0);
        assert_1.default.strictEqual(firstValue.activeParameter, 1);
        assert_1.default.strictEqual(firstValue.signatures.length, 1);
        assert_1.default.strictEqual(firstValue.signatures[0].label, 'abc');
        assert_1.default.strictEqual(firstValue.signatures[0].documentation, 'invoked ,');
    });
    // --- quickfix
    testApiCmd('QuickFix, back and forth', function () {
        disposables.push(extHost.registerCodeActionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCodeActions() {
                return [{ command: 'testing', title: 'Title', arguments: [1, 2, true] }];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeCodeActionProvider', model.uri, new types.Range(0, 0, 1, 1)).then(value => {
                assert_1.default.strictEqual(value.length, 1);
                const [first] = value;
                assert_1.default.strictEqual(first.title, 'Title');
                assert_1.default.strictEqual(first.command, 'testing');
                assert_1.default.deepStrictEqual(first.arguments, [1, 2, true]);
            });
        });
    });
    testApiCmd('vscode.executeCodeActionProvider results seem to be missing their `command` property #45124', function () {
        disposables.push(extHost.registerCodeActionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCodeActions(document, range) {
                return [{
                        command: {
                            arguments: [document, range],
                            command: 'command',
                            title: 'command_title',
                        },
                        kind: types.CodeActionKind.Empty.append('foo'),
                        title: 'title',
                    }];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeCodeActionProvider', model.uri, new types.Range(0, 0, 1, 1)).then(value => {
                assert_1.default.strictEqual(value.length, 1);
                const [first] = value;
                assert_1.default.ok(first.command);
                assert_1.default.strictEqual(first.command.command, 'command');
                assert_1.default.strictEqual(first.command.title, 'command_title');
                assert_1.default.strictEqual(first.kind.value, 'foo');
                assert_1.default.strictEqual(first.title, 'title');
            });
        });
    });
    testApiCmd('vscode.executeCodeActionProvider passes Range to provider although Selection is passed in #77997', function () {
        disposables.push(extHost.registerCodeActionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCodeActions(document, rangeOrSelection) {
                return [{
                        command: {
                            arguments: [document, rangeOrSelection],
                            command: 'command',
                            title: 'command_title',
                        },
                        kind: types.CodeActionKind.Empty.append('foo'),
                        title: 'title',
                    }];
            }
        }));
        const selection = new types.Selection(0, 0, 1, 1);
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeCodeActionProvider', model.uri, selection).then(value => {
                assert_1.default.strictEqual(value.length, 1);
                const [first] = value;
                assert_1.default.ok(first.command);
                assert_1.default.ok(first.command.arguments[1] instanceof types.Selection);
                assert_1.default.ok(first.command.arguments[1].isEqual(selection));
            });
        });
    });
    testApiCmd('vscode.executeCodeActionProvider results seem to be missing their `isPreferred` property #78098', function () {
        disposables.push(extHost.registerCodeActionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCodeActions(document, rangeOrSelection) {
                return [{
                        command: {
                            arguments: [document, rangeOrSelection],
                            command: 'command',
                            title: 'command_title',
                        },
                        kind: types.CodeActionKind.Empty.append('foo'),
                        title: 'title',
                        isPreferred: true
                    }];
            }
        }));
        const selection = new types.Selection(0, 0, 1, 1);
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeCodeActionProvider', model.uri, selection).then(value => {
                assert_1.default.strictEqual(value.length, 1);
                const [first] = value;
                assert_1.default.strictEqual(first.isPreferred, true);
            });
        });
    });
    testApiCmd('resolving code action', async function () {
        let didCallResolve = 0;
        class MyAction extends types.CodeAction {
        }
        disposables.push(extHost.registerCodeActionProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCodeActions(document, rangeOrSelection) {
                return [new MyAction('title', types.CodeActionKind.Empty.append('foo'))];
            },
            resolveCodeAction(action) {
                assert_1.default.ok(action instanceof MyAction);
                didCallResolve += 1;
                action.title = 'resolved title';
                action.edit = new types.WorkspaceEdit();
                return action;
            }
        }));
        const selection = new types.Selection(0, 0, 1, 1);
        await rpcProtocol.sync();
        const value = await commands.executeCommand('vscode.executeCodeActionProvider', model.uri, selection, undefined, 1000);
        assert_1.default.strictEqual(didCallResolve, 1);
        assert_1.default.strictEqual(value.length, 1);
        const [first] = value;
        assert_1.default.strictEqual(first.title, 'title'); // does NOT change
        assert_1.default.ok(first.edit); // is set
    });
    // --- code lens
    testApiCmd('CodeLens, back and forth', function () {
        const complexArg = {
            foo() { },
            bar() { },
            big: extHost
        };
        disposables.push(extHost.registerCodeLensProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCodeLenses() {
                return [new types.CodeLens(new types.Range(0, 0, 1, 1), { title: 'Title', command: 'cmd', arguments: [1, true, complexArg] })];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeCodeLensProvider', model.uri).then(value => {
                assert_1.default.strictEqual(value.length, 1);
                const [first] = value;
                assert_1.default.strictEqual(first.command.title, 'Title');
                assert_1.default.strictEqual(first.command.command, 'cmd');
                assert_1.default.strictEqual(first.command.arguments[0], 1);
                assert_1.default.strictEqual(first.command.arguments[1], true);
                assert_1.default.strictEqual(first.command.arguments[2], complexArg);
            });
        });
    });
    testApiCmd('CodeLens, resolve', async function () {
        let resolveCount = 0;
        disposables.push(extHost.registerCodeLensProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideCodeLenses() {
                return [
                    new types.CodeLens(new types.Range(0, 0, 1, 1)),
                    new types.CodeLens(new types.Range(0, 0, 1, 1)),
                    new types.CodeLens(new types.Range(0, 0, 1, 1)),
                    new types.CodeLens(new types.Range(0, 0, 1, 1), { title: 'Already resolved', command: 'fff' })
                ];
            },
            resolveCodeLens(codeLens) {
                codeLens.command = { title: resolveCount.toString(), command: 'resolved' };
                resolveCount += 1;
                return codeLens;
            }
        }));
        await rpcProtocol.sync();
        let value = await commands.executeCommand('vscode.executeCodeLensProvider', model.uri, 2);
        assert_1.default.strictEqual(value.length, 3); // the resolve argument defines the number of results being returned
        assert_1.default.strictEqual(resolveCount, 2);
        resolveCount = 0;
        value = await commands.executeCommand('vscode.executeCodeLensProvider', model.uri);
        assert_1.default.strictEqual(value.length, 4);
        assert_1.default.strictEqual(resolveCount, 0);
    });
    testApiCmd('Links, back and forth', function () {
        disposables.push(extHost.registerDocumentLinkProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDocumentLinks() {
                return [new types.DocumentLink(new types.Range(0, 0, 0, 20), uri_js_1.URI.parse('foo:bar'))];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeLinkProvider', model.uri).then(value => {
                assert_1.default.strictEqual(value.length, 1);
                const [first] = value;
                assert_1.default.strictEqual(first.target + '', 'foo:bar');
                assert_1.default.strictEqual(first.range.start.line, 0);
                assert_1.default.strictEqual(first.range.start.character, 0);
                assert_1.default.strictEqual(first.range.end.line, 0);
                assert_1.default.strictEqual(first.range.end.character, 20);
            });
        });
    });
    testApiCmd('What\'s the condition for DocumentLink target to be undefined? #106308', async function () {
        disposables.push(extHost.registerDocumentLinkProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDocumentLinks() {
                return [new types.DocumentLink(new types.Range(0, 0, 0, 20), undefined)];
            },
            resolveDocumentLink(link) {
                link.target = uri_js_1.URI.parse('foo:bar');
                return link;
            }
        }));
        await rpcProtocol.sync();
        const links1 = await commands.executeCommand('vscode.executeLinkProvider', model.uri);
        assert_1.default.strictEqual(links1.length, 1);
        assert_1.default.strictEqual(links1[0].target, undefined);
        const links2 = await commands.executeCommand('vscode.executeLinkProvider', model.uri, 1000);
        assert_1.default.strictEqual(links2.length, 1);
        assert_1.default.strictEqual(links2[0].target.toString(), uri_js_1.URI.parse('foo:bar').toString());
    });
    testApiCmd('DocumentLink[] vscode.executeLinkProvider returns lack tooltip #213970', async function () {
        disposables.push(extHost.registerDocumentLinkProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDocumentLinks() {
                const link = new types.DocumentLink(new types.Range(0, 0, 0, 20), uri_js_1.URI.parse('foo:bar'));
                link.tooltip = 'Link Tooltip';
                return [link];
            }
        }));
        await rpcProtocol.sync();
        const links1 = await commands.executeCommand('vscode.executeLinkProvider', model.uri);
        assert_1.default.strictEqual(links1.length, 1);
        assert_1.default.strictEqual(links1[0].tooltip, 'Link Tooltip');
    });
    test('Color provider', function () {
        disposables.push(extHost.registerColorProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideDocumentColors() {
                return [new types.ColorInformation(new types.Range(0, 0, 0, 20), new types.Color(0.1, 0.2, 0.3, 0.4))];
            },
            provideColorPresentations() {
                const cp = new types.ColorPresentation('#ABC');
                cp.textEdit = types.TextEdit.replace(new types.Range(1, 0, 1, 20), '#ABC');
                cp.additionalTextEdits = [types.TextEdit.insert(new types.Position(2, 20), '*')];
                return [cp];
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeDocumentColorProvider', model.uri).then(value => {
                assert_1.default.strictEqual(value.length, 1);
                const [first] = value;
                assert_1.default.strictEqual(first.color.red, 0.1);
                assert_1.default.strictEqual(first.color.green, 0.2);
                assert_1.default.strictEqual(first.color.blue, 0.3);
                assert_1.default.strictEqual(first.color.alpha, 0.4);
                assert_1.default.strictEqual(first.range.start.line, 0);
                assert_1.default.strictEqual(first.range.start.character, 0);
                assert_1.default.strictEqual(first.range.end.line, 0);
                assert_1.default.strictEqual(first.range.end.character, 20);
            });
        }).then(() => {
            const color = new types.Color(0.5, 0.6, 0.7, 0.8);
            const range = new types.Range(0, 0, 0, 20);
            return commands.executeCommand('vscode.executeColorPresentationProvider', color, { uri: model.uri, range }).then(value => {
                assert_1.default.strictEqual(value.length, 1);
                const [first] = value;
                assert_1.default.strictEqual(first.label, '#ABC');
                assert_1.default.strictEqual(first.textEdit.newText, '#ABC');
                assert_1.default.strictEqual(first.textEdit.range.start.line, 1);
                assert_1.default.strictEqual(first.textEdit.range.start.character, 0);
                assert_1.default.strictEqual(first.textEdit.range.end.line, 1);
                assert_1.default.strictEqual(first.textEdit.range.end.character, 20);
                assert_1.default.strictEqual(first.additionalTextEdits.length, 1);
                assert_1.default.strictEqual(first.additionalTextEdits[0].range.start.line, 2);
                assert_1.default.strictEqual(first.additionalTextEdits[0].range.start.character, 20);
                assert_1.default.strictEqual(first.additionalTextEdits[0].range.end.line, 2);
                assert_1.default.strictEqual(first.additionalTextEdits[0].range.end.character, 20);
            });
        });
    });
    test('"TypeError: e.onCancellationRequested is not a function" calling hover provider in Insiders #54174', function () {
        disposables.push(extHost.registerHoverProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideHover() {
                return new types.Hover('fofofofo');
            }
        }));
        return rpcProtocol.sync().then(() => {
            return commands.executeCommand('vscode.executeHoverProvider', model.uri, new types.Position(1, 1)).then(value => {
                assert_1.default.strictEqual(value.length, 1);
                assert_1.default.strictEqual(value[0].contents.length, 1);
            });
        });
    });
    // --- inline hints
    testApiCmd('Inlay Hints, back and forth', async function () {
        disposables.push(extHost.registerInlayHintsProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideInlayHints() {
                return [new types.InlayHint(new types.Position(0, 1), 'Foo')];
            }
        }));
        await rpcProtocol.sync();
        const value = await commands.executeCommand('vscode.executeInlayHintProvider', model.uri, new types.Range(0, 0, 20, 20));
        assert_1.default.strictEqual(value.length, 1);
        const [first] = value;
        assert_1.default.strictEqual(first.label, 'Foo');
        assert_1.default.strictEqual(first.position.line, 0);
        assert_1.default.strictEqual(first.position.character, 1);
    });
    testApiCmd('Inline Hints, merge', async function () {
        disposables.push(extHost.registerInlayHintsProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideInlayHints() {
                const part = new types.InlayHintLabelPart('Bar');
                part.tooltip = 'part_tooltip';
                part.command = { command: 'cmd', title: 'part' };
                const hint = new types.InlayHint(new types.Position(10, 11), [part]);
                hint.tooltip = 'hint_tooltip';
                hint.paddingLeft = true;
                hint.paddingRight = false;
                return [hint];
            }
        }));
        disposables.push(extHost.registerInlayHintsProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideInlayHints() {
                const hint = new types.InlayHint(new types.Position(0, 1), 'Foo', types.InlayHintKind.Parameter);
                hint.textEdits = [types.TextEdit.insert(new types.Position(0, 0), 'Hello')];
                return [hint];
            }
        }));
        await rpcProtocol.sync();
        const value = await commands.executeCommand('vscode.executeInlayHintProvider', model.uri, new types.Range(0, 0, 20, 20));
        assert_1.default.strictEqual(value.length, 2);
        const [first, second] = value;
        assert_1.default.strictEqual(first.label, 'Foo');
        assert_1.default.strictEqual(first.position.line, 0);
        assert_1.default.strictEqual(first.position.character, 1);
        assert_1.default.strictEqual(first.textEdits?.length, 1);
        assert_1.default.strictEqual(first.textEdits[0].newText, 'Hello');
        assert_1.default.strictEqual(second.position.line, 10);
        assert_1.default.strictEqual(second.position.character, 11);
        assert_1.default.strictEqual(second.paddingLeft, true);
        assert_1.default.strictEqual(second.paddingRight, false);
        assert_1.default.strictEqual(second.tooltip, 'hint_tooltip');
        const label = second.label[0];
        (0, types_js_1.assertType)(label instanceof types.InlayHintLabelPart);
        assert_1.default.strictEqual(label.value, 'Bar');
        assert_1.default.strictEqual(label.tooltip, 'part_tooltip');
        assert_1.default.strictEqual(label.command?.command, 'cmd');
        assert_1.default.strictEqual(label.command?.title, 'part');
    });
    testApiCmd('Inline Hints, bad provider', async function () {
        disposables.push(extHost.registerInlayHintsProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideInlayHints() {
                return [new types.InlayHint(new types.Position(0, 1), 'Foo')];
            }
        }));
        disposables.push(extHost.registerInlayHintsProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideInlayHints() {
                throw new Error();
            }
        }));
        await rpcProtocol.sync();
        const value = await commands.executeCommand('vscode.executeInlayHintProvider', model.uri, new types.Range(0, 0, 20, 20));
        assert_1.default.strictEqual(value.length, 1);
        const [first] = value;
        assert_1.default.strictEqual(first.label, 'Foo');
        assert_1.default.strictEqual(first.position.line, 0);
        assert_1.default.strictEqual(first.position.character, 1);
    });
    // --- selection ranges
    test('Selection Range, back and forth', async function () {
        disposables.push(extHost.registerSelectionRangeProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideSelectionRanges() {
                return [
                    new types.SelectionRange(new types.Range(0, 10, 0, 18), new types.SelectionRange(new types.Range(0, 2, 0, 20))),
                ];
            }
        }));
        await rpcProtocol.sync();
        const value = await commands.executeCommand('vscode.executeSelectionRangeProvider', model.uri, [new types.Position(0, 10)]);
        assert_1.default.strictEqual(value.length, 1);
        assert_1.default.ok(value[0].parent);
    });
    // --- call hierarchy
    test('CallHierarchy, back and forth', async function () {
        disposables.push(extHost.registerCallHierarchyProvider(extensions_js_1.nullExtensionDescription, defaultSelector, new class {
            prepareCallHierarchy(document, position) {
                return new types.CallHierarchyItem(types.SymbolKind.Constant, 'ROOT', 'ROOT', document.uri, new types.Range(0, 0, 0, 0), new types.Range(0, 0, 0, 0));
            }
            provideCallHierarchyIncomingCalls(item, token) {
                return [new types.CallHierarchyIncomingCall(new types.CallHierarchyItem(types.SymbolKind.Constant, 'INCOMING', 'INCOMING', item.uri, new types.Range(0, 0, 0, 0), new types.Range(0, 0, 0, 0)), [new types.Range(0, 0, 0, 0)])];
            }
            provideCallHierarchyOutgoingCalls(item, token) {
                return [new types.CallHierarchyOutgoingCall(new types.CallHierarchyItem(types.SymbolKind.Constant, 'OUTGOING', 'OUTGOING', item.uri, new types.Range(0, 0, 0, 0), new types.Range(0, 0, 0, 0)), [new types.Range(0, 0, 0, 0)])];
            }
        }));
        await rpcProtocol.sync();
        const root = await commands.executeCommand('vscode.prepareCallHierarchy', model.uri, new types.Position(0, 0));
        assert_1.default.ok(Array.isArray(root));
        assert_1.default.strictEqual(root.length, 1);
        assert_1.default.strictEqual(root[0].name, 'ROOT');
        const incoming = await commands.executeCommand('vscode.provideIncomingCalls', root[0]);
        assert_1.default.strictEqual(incoming.length, 1);
        assert_1.default.strictEqual(incoming[0].from.name, 'INCOMING');
        const outgoing = await commands.executeCommand('vscode.provideOutgoingCalls', root[0]);
        assert_1.default.strictEqual(outgoing.length, 1);
        assert_1.default.strictEqual(outgoing[0].to.name, 'OUTGOING');
    });
    test('prepareCallHierarchy throws TypeError if clangd returns empty result #137415', async function () {
        disposables.push(extHost.registerCallHierarchyProvider(extensions_js_1.nullExtensionDescription, defaultSelector, new class {
            prepareCallHierarchy(document, position) {
                return [];
            }
            provideCallHierarchyIncomingCalls(item, token) {
                return [];
            }
            provideCallHierarchyOutgoingCalls(item, token) {
                return [];
            }
        }));
        await rpcProtocol.sync();
        const root = await commands.executeCommand('vscode.prepareCallHierarchy', model.uri, new types.Position(0, 0));
        assert_1.default.ok(Array.isArray(root));
        assert_1.default.strictEqual(root.length, 0);
    });
    // --- type hierarchy
    test('TypeHierarchy, back and forth', async function () {
        disposables.push(extHost.registerTypeHierarchyProvider(extensions_js_1.nullExtensionDescription, defaultSelector, new class {
            prepareTypeHierarchy(document, position, token) {
                return [new types.TypeHierarchyItem(types.SymbolKind.Constant, 'ROOT', 'ROOT', document.uri, new types.Range(0, 0, 0, 0), new types.Range(0, 0, 0, 0))];
            }
            provideTypeHierarchySupertypes(item, token) {
                return [new types.TypeHierarchyItem(types.SymbolKind.Constant, 'SUPER', 'SUPER', item.uri, new types.Range(0, 0, 0, 0), new types.Range(0, 0, 0, 0))];
            }
            provideTypeHierarchySubtypes(item, token) {
                return [new types.TypeHierarchyItem(types.SymbolKind.Constant, 'SUB', 'SUB', item.uri, new types.Range(0, 0, 0, 0), new types.Range(0, 0, 0, 0))];
            }
        }));
        await rpcProtocol.sync();
        const root = await commands.executeCommand('vscode.prepareTypeHierarchy', model.uri, new types.Position(0, 0));
        assert_1.default.ok(Array.isArray(root));
        assert_1.default.strictEqual(root.length, 1);
        assert_1.default.strictEqual(root[0].name, 'ROOT');
        const incoming = await commands.executeCommand('vscode.provideSupertypes', root[0]);
        assert_1.default.strictEqual(incoming.length, 1);
        assert_1.default.strictEqual(incoming[0].name, 'SUPER');
        const outgoing = await commands.executeCommand('vscode.provideSubtypes', root[0]);
        assert_1.default.strictEqual(outgoing.length, 1);
        assert_1.default.strictEqual(outgoing[0].name, 'SUB');
    });
    test('selectionRangeProvider on inner array always returns outer array #91852', async function () {
        disposables.push(extHost.registerSelectionRangeProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideSelectionRanges(_doc, positions) {
                const [first] = positions;
                return [
                    new types.SelectionRange(new types.Range(first.line, first.character, first.line, first.character)),
                ];
            }
        }));
        await rpcProtocol.sync();
        const value = await commands.executeCommand('vscode.executeSelectionRangeProvider', model.uri, [new types.Position(0, 10)]);
        assert_1.default.strictEqual(value.length, 1);
        assert_1.default.strictEqual(value[0].range.start.line, 0);
        assert_1.default.strictEqual(value[0].range.start.character, 10);
        assert_1.default.strictEqual(value[0].range.end.line, 0);
        assert_1.default.strictEqual(value[0].range.end.character, 10);
    });
    test('more element test of selectionRangeProvider on inner array always returns outer array #91852', async function () {
        disposables.push(extHost.registerSelectionRangeProvider(extensions_js_1.nullExtensionDescription, defaultSelector, {
            provideSelectionRanges(_doc, positions) {
                const [first, second] = positions;
                return [
                    new types.SelectionRange(new types.Range(first.line, first.character, first.line, first.character)),
                    new types.SelectionRange(new types.Range(second.line, second.character, second.line, second.character)),
                ];
            }
        }));
        await rpcProtocol.sync();
        const value = await commands.executeCommand('vscode.executeSelectionRangeProvider', model.uri, [new types.Position(0, 0), new types.Position(0, 10)]);
        assert_1.default.strictEqual(value.length, 2);
        assert_1.default.strictEqual(value[0].range.start.line, 0);
        assert_1.default.strictEqual(value[0].range.start.character, 0);
        assert_1.default.strictEqual(value[0].range.end.line, 0);
        assert_1.default.strictEqual(value[0].range.end.character, 0);
        assert_1.default.strictEqual(value[1].range.start.line, 0);
        assert_1.default.strictEqual(value[1].range.start.character, 10);
        assert_1.default.strictEqual(value[1].range.end.line, 0);
        assert_1.default.strictEqual(value[1].range.end.character, 10);
    });
});
