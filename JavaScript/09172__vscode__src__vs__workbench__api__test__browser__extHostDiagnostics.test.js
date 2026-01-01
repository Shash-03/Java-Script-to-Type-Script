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
const extHostDiagnostics_js_1 = require("../../common/extHostDiagnostics.js");
const extHostTypes_js_1 = require("../../common/extHostTypes.js");
const markers_js_1 = require("../../../../platform/markers/common/markers.js");
const mock_js_1 = require("../../../../base/test/common/mock.js");
const event_js_1 = require("../../../../base/common/event.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const extensions_js_1 = require("../../../services/extensions/common/extensions.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const timeTravelScheduler_js_1 = require("../../../../base/test/common/timeTravelScheduler.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
suite('ExtHostDiagnostics', () => {
    class DiagnosticsShape extends (0, mock_js_1.mock)() {
        $changeMany(owner, entries) {
            //
        }
        $clear(owner) {
            //
        }
    }
    const fileSystemInfoService = new class extends (0, mock_js_1.mock)() {
        constructor() {
            super(...arguments);
            this.extUri = resources_js_1.extUri;
        }
    };
    const versionProvider = (uri) => {
        return undefined;
    };
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('disposeCheck', () => {
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 100, 100, versionProvider, resources_js_1.extUri, new DiagnosticsShape(), new event_js_1.Emitter());
        collection.dispose();
        collection.dispose(); // that's OK
        assert_1.default.throws(() => collection.name);
        assert_1.default.throws(() => collection.clear());
        assert_1.default.throws(() => collection.delete(uri_js_1.URI.parse('aa:bb')));
        assert_1.default.throws(() => collection.forEach(() => { }));
        assert_1.default.throws(() => collection.get(uri_js_1.URI.parse('aa:bb')));
        assert_1.default.throws(() => collection.has(uri_js_1.URI.parse('aa:bb')));
        assert_1.default.throws(() => collection.set(uri_js_1.URI.parse('aa:bb'), []));
        assert_1.default.throws(() => collection.set(uri_js_1.URI.parse('aa:bb'), undefined));
    });
    test('diagnostic collection, forEach, clear, has', function () {
        let collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 100, 100, versionProvider, resources_js_1.extUri, new DiagnosticsShape(), new event_js_1.Emitter());
        assert_1.default.strictEqual(collection.name, 'test');
        collection.dispose();
        assert_1.default.throws(() => collection.name);
        let c = 0;
        collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 100, 100, versionProvider, resources_js_1.extUri, new DiagnosticsShape(), new event_js_1.Emitter());
        collection.forEach(() => c++);
        assert_1.default.strictEqual(c, 0);
        collection.set(uri_js_1.URI.parse('foo:bar'), [
            new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'message-1'),
            new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'message-2')
        ]);
        collection.forEach(() => c++);
        assert_1.default.strictEqual(c, 1);
        c = 0;
        collection.clear();
        collection.forEach(() => c++);
        assert_1.default.strictEqual(c, 0);
        collection.set(uri_js_1.URI.parse('foo:bar1'), [
            new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'message-1'),
            new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'message-2')
        ]);
        collection.set(uri_js_1.URI.parse('foo:bar2'), [
            new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'message-1'),
            new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'message-2')
        ]);
        collection.forEach(() => c++);
        assert_1.default.strictEqual(c, 2);
        assert_1.default.ok(collection.has(uri_js_1.URI.parse('foo:bar1')));
        assert_1.default.ok(collection.has(uri_js_1.URI.parse('foo:bar2')));
        assert_1.default.ok(!collection.has(uri_js_1.URI.parse('foo:bar3')));
        collection.delete(uri_js_1.URI.parse('foo:bar1'));
        assert_1.default.ok(!collection.has(uri_js_1.URI.parse('foo:bar1')));
        collection.dispose();
    });
    test('diagnostic collection, immutable read', function () {
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 100, 100, versionProvider, resources_js_1.extUri, new DiagnosticsShape(), new event_js_1.Emitter());
        collection.set(uri_js_1.URI.parse('foo:bar'), [
            new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'message-1'),
            new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'message-2')
        ]);
        let array = collection.get(uri_js_1.URI.parse('foo:bar'));
        assert_1.default.throws(() => array.length = 0);
        assert_1.default.throws(() => array.pop());
        assert_1.default.throws(() => array[0] = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 0), 'evil'));
        collection.forEach((uri, array) => {
            assert_1.default.throws(() => array.length = 0);
            assert_1.default.throws(() => array.pop());
            assert_1.default.throws(() => array[0] = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 0), 'evil'));
        });
        array = collection.get(uri_js_1.URI.parse('foo:bar'));
        assert_1.default.strictEqual(array.length, 2);
        collection.dispose();
    });
    test('diagnostics collection, set with dupliclated tuples', function () {
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 100, 100, versionProvider, resources_js_1.extUri, new DiagnosticsShape(), new event_js_1.Emitter());
        const uri = uri_js_1.URI.parse('sc:hightower');
        collection.set([
            [uri, [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 1), 'message-1')]],
            [uri_js_1.URI.parse('some:thing'), [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'something')]],
            [uri, [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 1), 'message-2')]],
        ]);
        let array = collection.get(uri);
        assert_1.default.strictEqual(array.length, 2);
        let [first, second] = array;
        assert_1.default.strictEqual(first.message, 'message-1');
        assert_1.default.strictEqual(second.message, 'message-2');
        // clear
        collection.delete(uri);
        assert_1.default.ok(!collection.has(uri));
        // bad tuple clears 1/2
        collection.set([
            [uri, [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 1), 'message-1')]],
            [uri_js_1.URI.parse('some:thing'), [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'something')]],
            [uri, undefined]
        ]);
        assert_1.default.ok(!collection.has(uri));
        // clear
        collection.delete(uri);
        assert_1.default.ok(!collection.has(uri));
        // bad tuple clears 2/2
        collection.set([
            [uri, [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 1), 'message-1')]],
            [uri_js_1.URI.parse('some:thing'), [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'something')]],
            [uri, undefined],
            [uri, [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 1), 'message-2')]],
            [uri, [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 1), 'message-3')]],
        ]);
        array = collection.get(uri);
        assert_1.default.strictEqual(array.length, 2);
        [first, second] = array;
        assert_1.default.strictEqual(first.message, 'message-2');
        assert_1.default.strictEqual(second.message, 'message-3');
        collection.dispose();
    });
    test('diagnostics collection, set tuple overrides, #11547', function () {
        let lastEntries;
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 100, 100, versionProvider, resources_js_1.extUri, new class extends DiagnosticsShape {
            $changeMany(owner, entries) {
                lastEntries = entries;
                return super.$changeMany(owner, entries);
            }
        }, new event_js_1.Emitter());
        const uri = uri_js_1.URI.parse('sc:hightower');
        collection.set([[uri, [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'error')]]]);
        assert_1.default.strictEqual(collection.get(uri).length, 1);
        assert_1.default.strictEqual(collection.get(uri)[0].message, 'error');
        assert_1.default.strictEqual(lastEntries.length, 1);
        const [[, data1]] = lastEntries;
        assert_1.default.strictEqual(data1.length, 1);
        assert_1.default.strictEqual(data1[0].message, 'error');
        lastEntries = undefined;
        collection.set([[uri, [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'warning')]]]);
        assert_1.default.strictEqual(collection.get(uri).length, 1);
        assert_1.default.strictEqual(collection.get(uri)[0].message, 'warning');
        assert_1.default.strictEqual(lastEntries.length, 1);
        const [[, data2]] = lastEntries;
        assert_1.default.strictEqual(data2.length, 1);
        assert_1.default.strictEqual(data2[0].message, 'warning');
        lastEntries = undefined;
    });
    test('do send message when not making a change', function () {
        let changeCount = 0;
        let eventCount = 0;
        const emitter = new event_js_1.Emitter();
        store.add(emitter.event(_ => eventCount += 1));
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 100, 100, versionProvider, resources_js_1.extUri, new class extends DiagnosticsShape {
            $changeMany() {
                changeCount += 1;
            }
        }, emitter);
        const uri = uri_js_1.URI.parse('sc:hightower');
        const diag = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 1), 'ffff');
        collection.set(uri, [diag]);
        assert_1.default.strictEqual(changeCount, 1);
        assert_1.default.strictEqual(eventCount, 1);
        collection.set(uri, [diag]);
        assert_1.default.strictEqual(changeCount, 2);
        assert_1.default.strictEqual(eventCount, 2);
    });
    test('diagnostics collection, tuples and undefined (small array), #15585', function () {
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 100, 100, versionProvider, resources_js_1.extUri, new DiagnosticsShape(), new event_js_1.Emitter());
        const uri = uri_js_1.URI.parse('sc:hightower');
        const uri2 = uri_js_1.URI.parse('sc:nomad');
        const diag = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 1), 'ffff');
        collection.set([
            [uri, [diag, diag, diag]],
            [uri, undefined],
            [uri, [diag]],
            [uri2, [diag, diag]],
            [uri2, undefined],
            [uri2, [diag]],
        ]);
        assert_1.default.strictEqual(collection.get(uri).length, 1);
        assert_1.default.strictEqual(collection.get(uri2).length, 1);
    });
    test('diagnostics collection, tuples and undefined (large array), #15585', function () {
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 100, 100, versionProvider, resources_js_1.extUri, new DiagnosticsShape(), new event_js_1.Emitter());
        const tuples = [];
        for (let i = 0; i < 500; i++) {
            const uri = uri_js_1.URI.parse('sc:hightower#' + i);
            const diag = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 1), i.toString());
            tuples.push([uri, [diag, diag, diag]]);
            tuples.push([uri, undefined]);
            tuples.push([uri, [diag]]);
        }
        collection.set(tuples);
        for (let i = 0; i < 500; i++) {
            const uri = uri_js_1.URI.parse('sc:hightower#' + i);
            assert_1.default.strictEqual(collection.has(uri), true);
            assert_1.default.strictEqual(collection.get(uri).length, 1);
        }
    });
    test('diagnostic capping (max per file)', function () {
        let lastEntries;
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 100, 250, versionProvider, resources_js_1.extUri, new class extends DiagnosticsShape {
            $changeMany(owner, entries) {
                lastEntries = entries;
                return super.$changeMany(owner, entries);
            }
        }, new event_js_1.Emitter());
        const uri = uri_js_1.URI.parse('aa:bb');
        const diagnostics = [];
        for (let i = 0; i < 500; i++) {
            diagnostics.push(new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(i, 0, i + 1, 0), `error#${i}`, i < 300
                ? extHostTypes_js_1.DiagnosticSeverity.Warning
                : extHostTypes_js_1.DiagnosticSeverity.Error));
        }
        collection.set(uri, diagnostics);
        assert_1.default.strictEqual(collection.get(uri).length, 500);
        assert_1.default.strictEqual(lastEntries.length, 1);
        assert_1.default.strictEqual(lastEntries[0][1].length, 251);
        assert_1.default.strictEqual(lastEntries[0][1][0].severity, markers_js_1.MarkerSeverity.Error);
        assert_1.default.strictEqual(lastEntries[0][1][200].severity, markers_js_1.MarkerSeverity.Warning);
        assert_1.default.strictEqual(lastEntries[0][1][250].severity, markers_js_1.MarkerSeverity.Info);
    });
    test('diagnostic capping (max files)', function () {
        let lastEntries;
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('test', 'test', 2, 1, versionProvider, resources_js_1.extUri, new class extends DiagnosticsShape {
            $changeMany(owner, entries) {
                lastEntries = entries;
                return super.$changeMany(owner, entries);
            }
        }, new event_js_1.Emitter());
        const diag = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'Hello');
        collection.set([
            [uri_js_1.URI.parse('aa:bb1'), [diag]],
            [uri_js_1.URI.parse('aa:bb2'), [diag]],
            [uri_js_1.URI.parse('aa:bb3'), [diag]],
            [uri_js_1.URI.parse('aa:bb4'), [diag]],
        ]);
        assert_1.default.strictEqual(lastEntries.length, 3); // goes above the limit and then stops
    });
    test('diagnostic eventing', async function () {
        const emitter = new event_js_1.Emitter();
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('ddd', 'test', 100, 100, versionProvider, resources_js_1.extUri, new DiagnosticsShape(), emitter);
        const diag1 = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(1, 1, 2, 3), 'diag1');
        const diag2 = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(1, 1, 2, 3), 'diag2');
        const diag3 = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(1, 1, 2, 3), 'diag3');
        let p = event_js_1.Event.toPromise(emitter.event).then(a => {
            assert_1.default.strictEqual(a.length, 1);
            assert_1.default.strictEqual(a[0].toString(), 'aa:bb');
            assert_1.default.ok(uri_js_1.URI.isUri(a[0]));
        });
        collection.set(uri_js_1.URI.parse('aa:bb'), []);
        await p;
        p = event_js_1.Event.toPromise(emitter.event).then(e => {
            assert_1.default.strictEqual(e.length, 2);
            assert_1.default.ok(uri_js_1.URI.isUri(e[0]));
            assert_1.default.ok(uri_js_1.URI.isUri(e[1]));
            assert_1.default.strictEqual(e[0].toString(), 'aa:bb');
            assert_1.default.strictEqual(e[1].toString(), 'aa:cc');
        });
        collection.set([
            [uri_js_1.URI.parse('aa:bb'), [diag1]],
            [uri_js_1.URI.parse('aa:cc'), [diag2, diag3]],
        ]);
        await p;
        p = event_js_1.Event.toPromise(emitter.event).then(e => {
            assert_1.default.strictEqual(e.length, 2);
            assert_1.default.ok(uri_js_1.URI.isUri(e[0]));
            assert_1.default.ok(uri_js_1.URI.isUri(e[1]));
        });
        collection.clear();
        await p;
    });
    test('vscode.languages.onDidChangeDiagnostics Does Not Provide Document URI #49582', async function () {
        const emitter = new event_js_1.Emitter();
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('ddd', 'test', 100, 100, versionProvider, resources_js_1.extUri, new DiagnosticsShape(), emitter);
        const diag1 = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(1, 1, 2, 3), 'diag1');
        // delete
        collection.set(uri_js_1.URI.parse('aa:bb'), [diag1]);
        let p = event_js_1.Event.toPromise(emitter.event).then(e => {
            assert_1.default.strictEqual(e[0].toString(), 'aa:bb');
        });
        collection.delete(uri_js_1.URI.parse('aa:bb'));
        await p;
        // set->undefined (as delete)
        collection.set(uri_js_1.URI.parse('aa:bb'), [diag1]);
        p = event_js_1.Event.toPromise(emitter.event).then(e => {
            assert_1.default.strictEqual(e[0].toString(), 'aa:bb');
        });
        collection.set(uri_js_1.URI.parse('aa:bb'), undefined);
        await p;
    });
    test('diagnostics with related information', function (done) {
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('ddd', 'test', 100, 100, versionProvider, resources_js_1.extUri, new class extends DiagnosticsShape {
            $changeMany(owner, entries) {
                const [[, data]] = entries;
                assert_1.default.strictEqual(entries.length, 1);
                assert_1.default.strictEqual(data.length, 1);
                const [diag] = data;
                assert_1.default.strictEqual(diag.relatedInformation.length, 2);
                assert_1.default.strictEqual(diag.relatedInformation[0].message, 'more1');
                assert_1.default.strictEqual(diag.relatedInformation[1].message, 'more2');
                done();
            }
        }, new event_js_1.Emitter());
        const diag = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'Foo');
        diag.relatedInformation = [
            new extHostTypes_js_1.DiagnosticRelatedInformation(new extHostTypes_js_1.Location(uri_js_1.URI.parse('cc:dd'), new extHostTypes_js_1.Range(0, 0, 0, 0)), 'more1'),
            new extHostTypes_js_1.DiagnosticRelatedInformation(new extHostTypes_js_1.Location(uri_js_1.URI.parse('cc:ee'), new extHostTypes_js_1.Range(0, 0, 0, 0)), 'more2')
        ];
        collection.set(uri_js_1.URI.parse('aa:bb'), [diag]);
    });
    test('vscode.languages.getDiagnostics appears to return old diagnostics in some circumstances #54359', function () {
        const ownerHistory = [];
        const diags = new extHostDiagnostics_js_1.ExtHostDiagnostics(new class {
            getProxy(id) {
                return new class DiagnosticsShape {
                    $clear(owner) {
                        ownerHistory.push(owner);
                    }
                };
            }
            set() {
                return null;
            }
            dispose() { }
            assertRegistered() {
            }
            drain() {
                return undefined;
            }
        }, new log_js_1.NullLogService(), fileSystemInfoService, new class extends (0, mock_js_1.mock)() {
            getDocument() {
                return undefined;
            }
        });
        const collection1 = diags.createDiagnosticCollection(extensions_js_1.nullExtensionDescription.identifier, 'foo');
        const collection2 = diags.createDiagnosticCollection(extensions_js_1.nullExtensionDescription.identifier, 'foo'); // warns, uses a different owner
        collection1.clear();
        collection2.clear();
        assert_1.default.strictEqual(ownerHistory.length, 2);
        assert_1.default.strictEqual(ownerHistory[0], 'foo');
        assert_1.default.strictEqual(ownerHistory[1], 'foo0');
    });
    test('Error updating diagnostics from extension #60394', function () {
        let callCount = 0;
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('ddd', 'test', 100, 100, versionProvider, resources_js_1.extUri, new class extends DiagnosticsShape {
            $changeMany(owner, entries) {
                callCount += 1;
            }
        }, new event_js_1.Emitter());
        const array = [];
        const diag1 = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'Foo');
        const diag2 = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'Bar');
        array.push(diag1, diag2);
        collection.set(uri_js_1.URI.parse('test:me'), array);
        assert_1.default.strictEqual(callCount, 1);
        collection.set(uri_js_1.URI.parse('test:me'), array);
        assert_1.default.strictEqual(callCount, 2); // equal array
        array.push(diag2);
        collection.set(uri_js_1.URI.parse('test:me'), array);
        assert_1.default.strictEqual(callCount, 3); // same but un-equal array
    });
    test('getDiagnostics does not tolerate sparse diagnostic arrays', function () {
        const diags = new extHostDiagnostics_js_1.ExtHostDiagnostics(new class {
            getProxy() {
                return new DiagnosticsShape();
            }
            set() {
                return null;
            }
            dispose() { }
            assertRegistered() { }
            drain() {
                return undefined;
            }
        }, new log_js_1.NullLogService(), fileSystemInfoService, new class extends (0, mock_js_1.mock)() {
            getDocument() {
                return undefined;
            }
        });
        const collection = diags.createDiagnosticCollection(extensions_js_1.nullExtensionDescription.identifier, 'sparse');
        const uri = uri_js_1.URI.parse('sparse:uri');
        const diag = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 0), 'holey');
        const sparseDiagnostics = new Array(3);
        sparseDiagnostics[1] = diag;
        collection.set(uri, sparseDiagnostics);
        const result = diags.getDiagnostics(uri);
        assert_1.default.strictEqual(result.length, 1);
        const resultWithPossibleHoles = [...result];
        assert_1.default.strictEqual(resultWithPossibleHoles.some(item => item === undefined), false);
    });
    test('Version id is set whenever possible', function () {
        const all = [];
        const collection = new extHostDiagnostics_js_1.DiagnosticCollection('ddd', 'test', 100, 100, uri => {
            return 7;
        }, resources_js_1.extUri, new class extends DiagnosticsShape {
            $changeMany(_owner, entries) {
                all.push(...entries);
            }
        }, new event_js_1.Emitter());
        const array = [];
        const diag1 = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'Foo');
        const diag2 = new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 1, 1), 'Bar');
        array.push(diag1, diag2);
        collection.set(uri_js_1.URI.parse('test:one'), array);
        collection.set(uri_js_1.URI.parse('test:two'), [diag1]);
        collection.set(uri_js_1.URI.parse('test:three'), [diag2]);
        const allVersions = all.map(tuple => tuple[1].map(t => t.modelVersionId)).flat();
        assert_1.default.deepStrictEqual(allVersions, [7, 7, 7, 7]);
    });
    test('Diagnostics created by tasks aren\'t accessible to extensions #47292', async function () {
        return (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async function () {
            const diags = new extHostDiagnostics_js_1.ExtHostDiagnostics(new class {
                getProxy(id) {
                    return {};
                }
                set() {
                    return null;
                }
                dispose() { }
                assertRegistered() {
                }
                drain() {
                    return undefined;
                }
            }, new log_js_1.NullLogService(), fileSystemInfoService, new class extends (0, mock_js_1.mock)() {
                getDocument() {
                    return undefined;
                }
            });
            //
            const uri = uri_js_1.URI.parse('foo:bar');
            const data = [{
                    message: 'message',
                    startLineNumber: 1,
                    startColumn: 1,
                    endLineNumber: 1,
                    endColumn: 1,
                    severity: markers_js_1.MarkerSeverity.Info
                }];
            const p1 = event_js_1.Event.toPromise(diags.onDidChangeDiagnostics);
            diags.$acceptMarkersChange([[uri, data]]);
            await p1;
            assert_1.default.strictEqual(diags.getDiagnostics(uri).length, 1);
            const p2 = event_js_1.Event.toPromise(diags.onDidChangeDiagnostics);
            diags.$acceptMarkersChange([[uri, []]]);
            await p2;
            assert_1.default.strictEqual(diags.getDiagnostics(uri).length, 0);
        });
    });
    test('languages.getDiagnostics doesn\'t handle case insensitivity correctly #128198', function () {
        const diags = new extHostDiagnostics_js_1.ExtHostDiagnostics(new class {
            getProxy(id) {
                return new DiagnosticsShape();
            }
            set() {
                return null;
            }
            dispose() { }
            assertRegistered() {
            }
            drain() {
                return undefined;
            }
        }, new log_js_1.NullLogService(), new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.extUri = new resources_js_1.ExtUri(uri => uri.scheme === 'insensitive');
            }
        }, new class extends (0, mock_js_1.mock)() {
            getDocument() {
                return undefined;
            }
        });
        const col = diags.createDiagnosticCollection(extensions_js_1.nullExtensionDescription.identifier);
        const uriSensitive = uri_js_1.URI.from({ scheme: 'foo', path: '/SOME/path' });
        const uriSensitiveCaseB = uriSensitive.with({ path: uriSensitive.path.toUpperCase() });
        const uriInSensitive = uri_js_1.URI.from({ scheme: 'insensitive', path: '/SOME/path' });
        const uriInSensitiveUpper = uriInSensitive.with({ path: uriInSensitive.path.toUpperCase() });
        col.set(uriSensitive, [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 0), 'sensitive')]);
        col.set(uriInSensitive, [new extHostTypes_js_1.Diagnostic(new extHostTypes_js_1.Range(0, 0, 0, 0), 'insensitive')]);
        // collection itself honours casing
        assert_1.default.strictEqual(col.get(uriSensitive)?.length, 1);
        assert_1.default.strictEqual(col.get(uriSensitiveCaseB)?.length, 0);
        assert_1.default.strictEqual(col.get(uriInSensitive)?.length, 1);
        assert_1.default.strictEqual(col.get(uriInSensitiveUpper)?.length, 1);
        // languages.getDiagnostics honours casing
        assert_1.default.strictEqual(diags.getDiagnostics(uriSensitive)?.length, 1);
        assert_1.default.strictEqual(diags.getDiagnostics(uriSensitiveCaseB)?.length, 0);
        assert_1.default.strictEqual(diags.getDiagnostics(uriInSensitive)?.length, 1);
        assert_1.default.strictEqual(diags.getDiagnostics(uriInSensitiveUpper)?.length, 1);
        const fromForEach = [];
        col.forEach(uri => fromForEach.push(uri));
        assert_1.default.strictEqual(fromForEach.length, 2);
        assert_1.default.strictEqual(fromForEach[0].toString(), uriSensitive.toString());
        assert_1.default.strictEqual(fromForEach[1].toString(), uriInSensitive.toString());
    });
});
