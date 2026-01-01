"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
Object.defineProperty(exports, "__esModule", { value: true });
const contributions_js_1 = require("../../../../../common/contributions.js");
const markerNavigationService_js_1 = require("../../../../../../editor/contrib/gotoError/browser/markerNavigationService.js");
const notebookCommon_js_1 = require("../../../common/notebookCommon.js");
const markers_js_1 = require("../../../../../../platform/markers/common/markers.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const notebookBrowser_js_1 = require("../../notebookBrowser.js");
const notebookEditorExtensions_js_1 = require("../../notebookEditorExtensions.js");
const decorators_js_1 = require("../../../../../../base/common/decorators.js");
const colorRegistry_js_1 = require("../../../../../../platform/theme/common/colorRegistry.js");
const resources_js_1 = require("../../../../../../base/common/resources.js");
class MarkerListProvider {
    constructor(_markerService, markerNavigation, _configService) {
        this._markerService = _markerService;
        this._configService = _configService;
        this._dispoables = markerNavigation.registerProvider(this);
    }
    dispose() {
        this._dispoables.dispose();
    }
    getMarkerList(resource) {
        if (!resource) {
            return undefined;
        }
        const data = notebookCommon_js_1.CellUri.parse(resource);
        if (!data) {
            return undefined;
        }
        return new markerNavigationService_js_1.MarkerList(uri => {
            const otherData = notebookCommon_js_1.CellUri.parse(uri);
            return otherData?.notebook.toString() === data.notebook.toString();
        }, this._markerService, this._configService);
    }
}
MarkerListProvider.ID = 'workbench.contrib.markerListProvider';
let NotebookMarkerDecorationContribution = (() => {
    var _a;
    let _classSuper = lifecycle_js_1.Disposable;
    let _instanceExtraInitializers = [];
    let __update_decorators;
    return _a = class NotebookMarkerDecorationContribution extends _classSuper {
            constructor(_notebookEditor, _markerService) {
                super();
                this._notebookEditor = (__runInitializers(this, _instanceExtraInitializers), _notebookEditor);
                this._markerService = _markerService;
                this._markersOverviewRulerDecorations = [];
                this._update();
                this._register(this._notebookEditor.onDidChangeModel(() => this._update()));
                this._register(this._markerService.onMarkerChanged(e => {
                    if (e.some(uri => this._notebookEditor.getCellsInRange().some(cell => (0, resources_js_1.isEqual)(cell.uri, uri)))) {
                        this._update();
                    }
                }));
            }
            _update() {
                if (!this._notebookEditor.hasModel()) {
                    return;
                }
                const cellDecorations = [];
                this._notebookEditor.getCellsInRange().forEach(cell => {
                    const marker = this._markerService.read({ resource: cell.uri, severities: markers_js_1.MarkerSeverity.Error | markers_js_1.MarkerSeverity.Warning });
                    marker.forEach(m => {
                        const color = m.severity === markers_js_1.MarkerSeverity.Error ? colorRegistry_js_1.editorErrorForeground : colorRegistry_js_1.editorWarningForeground;
                        const range = { startLineNumber: m.startLineNumber, startColumn: m.startColumn, endLineNumber: m.endLineNumber, endColumn: m.endColumn };
                        cellDecorations.push({
                            handle: cell.handle,
                            options: {
                                overviewRuler: {
                                    color: color,
                                    modelRanges: [range],
                                    includeOutput: false,
                                    position: notebookBrowser_js_1.NotebookOverviewRulerLane.Right
                                }
                            }
                        });
                    });
                });
                this._markersOverviewRulerDecorations = this._notebookEditor.deltaCellDecorations(this._markersOverviewRulerDecorations, cellDecorations);
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            __update_decorators = [(0, decorators_js_1.throttle)(100)];
            __esDecorate(_a, null, __update_decorators, { kind: "method", name: "_update", static: false, private: false, access: { has: obj => "_update" in obj, get: obj => obj._update }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a.id = 'workbench.notebook.markerDecoration',
        _a;
})();
(0, contributions_js_1.registerWorkbenchContribution2)(MarkerListProvider.ID, MarkerListProvider, contributions_js_1.WorkbenchPhase.BlockRestore);
(0, notebookEditorExtensions_js_1.registerNotebookContribution)(NotebookMarkerDecorationContribution.id, NotebookMarkerDecorationContribution);
