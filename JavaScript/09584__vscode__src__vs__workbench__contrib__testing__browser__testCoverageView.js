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
exports.TestCoverageView = void 0;
const dom = __importStar(require("../../../../base/browser/dom.js"));
const actionbar_js_1 = require("../../../../base/browser/ui/actionbar/actionbar.js");
const arraysFind_js_1 = require("../../../../base/common/arraysFind.js");
const assert_js_1 = require("../../../../base/common/assert.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const decorators_js_1 = require("../../../../base/common/decorators.js");
const filters_js_1 = require("../../../../base/common/filters.js");
const iterator_js_1 = require("../../../../base/common/iterator.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const position_js_1 = require("../../../../editor/common/core/position.js");
const range_js_1 = require("../../../../editor/common/core/range.js");
const nls_js_1 = require("../../../../nls.js");
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
const menuEntryActionViewItem_js_1 = require("../../../../platform/actions/browser/menuEntryActionViewItem.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const editor_js_1 = require("../../../../platform/editor/common/editor.js");
const files_js_1 = require("../../../../platform/files/common/files.js");
const listService_js_1 = require("../../../../platform/list/browser/listService.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const labels_js_1 = require("../../../browser/labels.js");
const viewPane_js_1 = require("../../../browser/parts/views/viewPane.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const constants_js_1 = require("../common/constants.js");
const observableUtils_js_1 = require("../common/observableUtils.js");
const testCoverage_js_1 = require("../common/testCoverage.js");
const testCoverageService_js_1 = require("../common/testCoverageService.js");
const testId_js_1 = require("../common/testId.js");
const testingContextKeys_js_1 = require("../common/testingContextKeys.js");
const testTypes_js_1 = require("../common/testTypes.js");
const coverUtils = __importStar(require("./codeCoverageDisplayUtils.js"));
const icons_js_1 = require("./icons.js");
const testCoverageBars_js_1 = require("./testCoverageBars.js");
class TestCoverageView extends viewPane_js_1.ViewPane {
    constructor(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService, coverageService) {
        super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);
        this.coverageService = coverageService;
        this.tree = new lifecycle_js_1.MutableDisposable();
        this.sortOrder = (0, observable_js_1.observableValue)('sortOrder', 1 /* CoverageSortOrder.Location */);
    }
    renderBody(container) {
        super.renderBody(container);
        const labels = this._register(this.instantiationService.createInstance(labels_js_1.ResourceLabels, { onDidChangeVisibility: this.onDidChangeBodyVisibility }));
        this._register((0, observable_js_1.autorun)(reader => {
            var _a;
            const coverage = this.coverageService.selected.read(reader);
            if (coverage) {
                const t = ((_a = this.tree).value ?? (_a.value = this.instantiationService.createInstance(TestCoverageTree, container, labels, this.sortOrder)));
                t.setInput(coverage, this.coverageService.filterToTest.read(reader));
            }
            else {
                this.tree.clear();
            }
        }));
    }
    layoutBody(height, width) {
        super.layoutBody(height, width);
        this.tree.value?.layout(height, width);
    }
    collapseAll() {
        this.tree.value?.collapseAll();
    }
}
exports.TestCoverageView = TestCoverageView;
let fnNodeId = 0;
let DeclarationCoverageNode = (() => {
    var _a;
    let _instanceExtraInitializers = [];
    let _attributableCoverage_decorators;
    return _a = class DeclarationCoverageNode {
            get hits() {
                return this.data.count;
            }
            get label() {
                return this.data.name;
            }
            get location() {
                return this.data.location;
            }
            get tpc() {
                const attr = this.attributableCoverage();
                return attr && (0, testCoverage_js_1.getTotalCoveragePercent)(attr.statement, attr.branch, undefined);
            }
            constructor(uri, data, details) {
                this.uri = (__runInitializers(this, _instanceExtraInitializers), uri);
                this.data = data;
                this.id = String(fnNodeId++);
                this.containedDetails = new Set();
                this.children = [];
                if (data.location instanceof range_js_1.Range) {
                    for (const detail of details) {
                        if (this.contains(detail.location)) {
                            this.containedDetails.add(detail);
                        }
                    }
                }
            }
            /** Gets whether this function has a defined range and contains the given range. */
            contains(location) {
                const own = this.data.location;
                return own instanceof range_js_1.Range && (location instanceof range_js_1.Range ? own.containsRange(location) : own.containsPosition(location));
            }
            /**
             * If the function defines a range, we can look at statements within the
             * function to get total coverage for the function, rather than a boolean
             * yes/no.
             */
            attributableCoverage() {
                const { location, count } = this.data;
                if (!(location instanceof range_js_1.Range) || !count) {
                    return;
                }
                const statement = { covered: 0, total: 0 };
                const branch = { covered: 0, total: 0 };
                for (const detail of this.containedDetails) {
                    if (detail.type !== testTypes_js_1.DetailType.Statement) {
                        continue;
                    }
                    statement.covered += detail.count ? 1 : 0;
                    statement.total++;
                    if (detail.branches) {
                        for (const { count } of detail.branches) {
                            branch.covered += count ? 1 : 0;
                            branch.total++;
                        }
                    }
                }
                return { statement, branch };
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _attributableCoverage_decorators = [decorators_js_1.memoize];
            __esDecorate(_a, null, _attributableCoverage_decorators, { kind: "method", name: "attributableCoverage", static: false, private: false, access: { has: obj => "attributableCoverage" in obj, get: obj => obj.attributableCoverage }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
class RevealUncoveredDeclarations {
    get label() {
        return (0, nls_js_1.localize)('functionsWithoutCoverage', "{0} declarations without coverage...", this.n);
    }
    constructor(n) {
        this.n = n;
        this.id = String(fnNodeId++);
    }
}
class CurrentlyFilteredTo {
    get label() {
        return (0, nls_js_1.localize)('filteredToTest', "Showing coverage for \"{0}\"", this.testItem.label);
    }
    constructor(testItem) {
        this.testItem = testItem;
        this.id = String(fnNodeId++);
    }
}
class LoadingDetails {
    constructor() {
        this.id = String(fnNodeId++);
        this.label = (0, nls_js_1.localize)('loadingCoverageDetails', "Loading Coverage Details...");
    }
}
const isFileCoverage = (c) => typeof c === 'object' && 'value' in c;
const isDeclarationCoverage = (c) => c instanceof DeclarationCoverageNode;
const shouldShowDeclDetailsOnExpand = (c) => isFileCoverage(c) && c.value instanceof testCoverage_js_1.FileCoverage && !!c.value.declaration?.total;
class TestCoverageTree extends lifecycle_js_1.Disposable {
    constructor(container, labels, sortOrder, instantiationService, editorService, commandService) {
        super();
        this.inputDisposables = this._register(new lifecycle_js_1.DisposableStore());
        container.classList.add('testing-stdtree');
        this.tree = instantiationService.createInstance((listService_js_1.WorkbenchCompressibleObjectTree), 'TestCoverageView', container, new TestCoverageTreeListDelegate(), [
            instantiationService.createInstance(FileCoverageRenderer, labels),
            instantiationService.createInstance(DeclarationCoverageRenderer),
            instantiationService.createInstance(BasicRenderer),
            instantiationService.createInstance(CurrentlyFilteredToRenderer),
        ], {
            expandOnlyOnTwistieClick: true,
            sorter: new Sorter(sortOrder),
            keyboardNavigationLabelProvider: {
                getCompressedNodeKeyboardNavigationLabel(elements) {
                    return elements.map(e => this.getKeyboardNavigationLabel(e)).join('/');
                },
                getKeyboardNavigationLabel(e) {
                    return isFileCoverage(e)
                        ? (0, resources_js_1.basenameOrAuthority)(e.value.uri)
                        : e.label;
                },
            },
            accessibilityProvider: {
                getAriaLabel(element) {
                    if (isFileCoverage(element)) {
                        const name = (0, resources_js_1.basenameOrAuthority)(element.value.uri);
                        return (0, nls_js_1.localize)('testCoverageItemLabel', "{0} coverage: {0}%", name, (element.value.tpc * 100).toFixed(2));
                    }
                    else {
                        return element.label;
                    }
                },
                getWidgetAriaLabel() {
                    return (0, nls_js_1.localize)('testCoverageTreeLabel', "Test Coverage Explorer");
                }
            },
            identityProvider: new TestCoverageIdentityProvider(),
        });
        this._register((0, observable_js_1.autorun)(reader => {
            sortOrder.read(reader);
            this.tree.resort(null, true);
        }));
        this._register(this.tree);
        this._register(this.tree.onDidChangeCollapseState(e => {
            const el = e.node.element;
            if (!e.node.collapsed && !e.node.children.length && el && shouldShowDeclDetailsOnExpand(el)) {
                if (el.value.hasSynchronousDetails) {
                    this.tree.setChildren(el, [{ element: new LoadingDetails(), incompressible: true }]);
                }
                el.value.details().then(details => this.updateWithDetails(el, details));
            }
        }));
        this._register(this.tree.onDidOpen(e => {
            let resource;
            let selection;
            if (e.element) {
                if (isFileCoverage(e.element) && !e.element.children?.size) {
                    resource = e.element.value.uri;
                }
                else if (isDeclarationCoverage(e.element)) {
                    resource = e.element.uri;
                    selection = e.element.location;
                }
                else if (e.element instanceof CurrentlyFilteredTo) {
                    commandService.executeCommand(constants_js_1.TestCommandId.CoverageFilterToTest);
                    return;
                }
            }
            if (!resource) {
                return;
            }
            editorService.openEditor({
                resource,
                options: {
                    selection: selection instanceof position_js_1.Position ? range_js_1.Range.fromPositions(selection, selection) : selection,
                    revealIfOpened: true,
                    selectionRevealType: editor_js_1.TextEditorSelectionRevealType.NearTopIfOutsideViewport,
                    preserveFocus: e.editorOptions.preserveFocus,
                    pinned: e.editorOptions.pinned,
                    source: editor_js_1.EditorOpenSource.USER,
                },
            }, e.sideBySide ? editorService_js_1.SIDE_GROUP : editorService_js_1.ACTIVE_GROUP);
        }));
    }
    setInput(coverage, showOnlyTest) {
        this.inputDisposables.clear();
        let tree = coverage.tree;
        // Filter to only a test, generate a new tree with only those items selected
        if (showOnlyTest) {
            tree = coverage.filterTreeForTest(showOnlyTest);
        }
        const files = [];
        for (let node of tree.nodes) {
            // when showing initial children, only show from the first file or tee
            while (!(node.value instanceof testCoverage_js_1.FileCoverage) && node.children?.size === 1) {
                node = iterator_js_1.Iterable.first(node.children.values());
            }
            files.push(node);
        }
        const toChild = (value) => {
            const isFile = !value.children?.size;
            return {
                element: value,
                incompressible: isFile,
                collapsed: isFile,
                // directories can be expanded, and items with function info can be expanded
                collapsible: !isFile || !!value.value?.declaration?.total,
                children: value.children && iterator_js_1.Iterable.map(value.children?.values(), toChild)
            };
        };
        this.inputDisposables.add((0, observableUtils_js_1.onObservableChange)(coverage.didAddCoverage, nodes => {
            const toRender = (0, arraysFind_js_1.findLast)(nodes, n => this.tree.hasElement(n));
            if (toRender) {
                this.tree.setChildren(toRender, iterator_js_1.Iterable.map(toRender.children?.values() || [], toChild), { diffIdentityProvider: { getId: el => el.value.id } });
            }
        }));
        let children = iterator_js_1.Iterable.map(files, toChild);
        const filteredTo = showOnlyTest && coverage.result.getTestById(showOnlyTest.toString());
        if (filteredTo) {
            children = iterator_js_1.Iterable.concat(iterator_js_1.Iterable.single({
                element: new CurrentlyFilteredTo(filteredTo),
                incompressible: true,
            }), children);
        }
        this.tree.setChildren(null, children);
    }
    layout(height, width) {
        this.tree.layout(height, width);
    }
    collapseAll() {
        this.tree.collapseAll();
    }
    updateWithDetails(el, details) {
        if (!this.tree.hasElement(el)) {
            return; // avoid any issues if the tree changes in the meanwhile
        }
        const decl = [];
        for (const fn of details) {
            if (fn.type !== testTypes_js_1.DetailType.Declaration) {
                continue;
            }
            let arr = decl;
            while (true) {
                const parent = arr.find(p => p.containedDetails.has(fn));
                if (parent) {
                    arr = parent.children;
                }
                else {
                    break;
                }
            }
            arr.push(new DeclarationCoverageNode(el.value.uri, fn, details));
        }
        const makeChild = (fn) => ({
            element: fn,
            incompressible: true,
            collapsed: true,
            collapsible: fn.children.length > 0,
            children: fn.children.map(makeChild)
        });
        this.tree.setChildren(el, decl.map(makeChild));
    }
}
class TestCoverageTreeListDelegate {
    getHeight(element) {
        return 22;
    }
    getTemplateId(element) {
        if (isFileCoverage(element)) {
            return FileCoverageRenderer.ID;
        }
        if (isDeclarationCoverage(element)) {
            return DeclarationCoverageRenderer.ID;
        }
        if (element instanceof LoadingDetails || element instanceof RevealUncoveredDeclarations) {
            return BasicRenderer.ID;
        }
        if (element instanceof CurrentlyFilteredTo) {
            return CurrentlyFilteredToRenderer.ID;
        }
        (0, assert_js_1.assertNever)(element);
    }
}
class Sorter {
    constructor(order) {
        this.order = order;
    }
    compare(a, b) {
        const order = this.order.get();
        if (isFileCoverage(a) && isFileCoverage(b)) {
            switch (order) {
                case 1 /* CoverageSortOrder.Location */:
                case 2 /* CoverageSortOrder.Name */:
                    return a.value.uri.toString().localeCompare(b.value.uri.toString());
                case 0 /* CoverageSortOrder.Coverage */:
                    return b.value.tpc - a.value.tpc;
            }
        }
        else if (isDeclarationCoverage(a) && isDeclarationCoverage(b)) {
            switch (order) {
                case 1 /* CoverageSortOrder.Location */:
                    return position_js_1.Position.compare(a.location instanceof range_js_1.Range ? a.location.getStartPosition() : a.location, b.location instanceof range_js_1.Range ? b.location.getStartPosition() : b.location);
                case 2 /* CoverageSortOrder.Name */:
                    return a.label.localeCompare(b.label);
                case 0 /* CoverageSortOrder.Coverage */: {
                    const attrA = a.tpc;
                    const attrB = b.tpc;
                    return (attrA !== undefined && attrB !== undefined && attrB - attrA)
                        || (+b.hits - +a.hits)
                        || a.label.localeCompare(b.label);
                }
            }
        }
        else {
            return 0;
        }
    }
}
class CurrentlyFilteredToRenderer {
    constructor(menuService, contextKeyService) {
        this.menuService = menuService;
        this.contextKeyService = contextKeyService;
        this.templateId = CurrentlyFilteredToRenderer.ID;
    }
    renderCompressedElements(node, index, templateData) {
        this.renderInner(node.element.elements[node.element.elements.length - 1], templateData);
    }
    renderTemplate(container) {
        container.classList.add('testing-stdtree-container');
        const label = dom.append(container, dom.$('.label'));
        const menu = this.menuService.getMenuActions(actions_js_1.MenuId.TestCoverageFilterItem, this.contextKeyService, {
            shouldForwardArgs: true,
        });
        const actions = new actionbar_js_1.ActionBar(container);
        actions.push((0, menuEntryActionViewItem_js_1.getActionBarActions)(menu, 'inline').primary, { icon: true, label: false });
        actions.domNode.style.display = 'block';
        return { label, actions };
    }
    renderElement(element, index, templateData) {
        this.renderInner(element.element, templateData);
    }
    disposeTemplate(templateData) {
        templateData.actions.dispose();
    }
    renderInner(element, container) {
        container.label.innerText = element.label;
    }
}
CurrentlyFilteredToRenderer.ID = 'C';
class FileCoverageRenderer {
    constructor(labels, labelService, instantiationService) {
        this.labels = labels;
        this.labelService = labelService;
        this.instantiationService = instantiationService;
        this.templateId = FileCoverageRenderer.ID;
    }
    /** @inheritdoc */
    renderTemplate(container) {
        const templateDisposables = new lifecycle_js_1.DisposableStore();
        container.classList.add('testing-stdtree-container', 'test-coverage-list-item');
        return {
            container,
            bars: templateDisposables.add(this.instantiationService.createInstance(testCoverageBars_js_1.ManagedTestCoverageBars, { compact: false, container })),
            label: templateDisposables.add(this.labels.create(container, {
                supportHighlights: true,
            })),
            elementsDisposables: templateDisposables.add(new lifecycle_js_1.DisposableStore()),
            templateDisposables,
        };
    }
    /** @inheritdoc */
    renderElement(node, _index, templateData) {
        this.doRender(node.element, templateData, node.filterData);
    }
    /** @inheritdoc */
    renderCompressedElements(node, _index, templateData) {
        this.doRender(node.element.elements, templateData, node.filterData);
    }
    disposeTemplate(templateData) {
        templateData.templateDisposables.dispose();
    }
    /** @inheritdoc */
    doRender(element, templateData, filterData) {
        templateData.elementsDisposables.clear();
        const stat = (element instanceof Array ? element[element.length - 1] : element);
        const file = stat.value;
        const name = element instanceof Array ? element.map(e => (0, resources_js_1.basenameOrAuthority)(e.value.uri)) : (0, resources_js_1.basenameOrAuthority)(file.uri);
        if (file instanceof testCoverage_js_1.BypassedFileCoverage) {
            templateData.bars.setCoverageInfo(undefined);
        }
        else {
            templateData.elementsDisposables.add((0, observable_js_1.autorun)(reader => {
                stat.value?.didChange.read(reader);
                templateData.bars.setCoverageInfo(file);
            }));
            templateData.bars.setCoverageInfo(file);
        }
        templateData.label.setResource({ resource: file.uri, name }, {
            fileKind: stat.children?.size ? files_js_1.FileKind.FOLDER : files_js_1.FileKind.FILE,
            matches: (0, filters_js_1.createMatches)(filterData),
            separator: this.labelService.getSeparator(file.uri.scheme, file.uri.authority),
            extraClasses: ['label'],
        });
    }
}
FileCoverageRenderer.ID = 'F';
class DeclarationCoverageRenderer {
    constructor(instantiationService) {
        this.instantiationService = instantiationService;
        this.templateId = DeclarationCoverageRenderer.ID;
    }
    /** @inheritdoc */
    renderTemplate(container) {
        const templateDisposables = new lifecycle_js_1.DisposableStore();
        container.classList.add('test-coverage-list-item', 'testing-stdtree-container');
        const icon = dom.append(container, dom.$('.state'));
        const label = dom.append(container, dom.$('.label'));
        return {
            container,
            bars: templateDisposables.add(this.instantiationService.createInstance(testCoverageBars_js_1.ManagedTestCoverageBars, { compact: false, container })),
            templateDisposables,
            icon,
            label,
        };
    }
    /** @inheritdoc */
    renderElement(node, _index, templateData) {
        this.doRender(node.element, templateData, node.filterData);
    }
    /** @inheritdoc */
    renderCompressedElements(node, _index, templateData) {
        this.doRender(node.element.elements[node.element.elements.length - 1], templateData, node.filterData);
    }
    disposeTemplate(templateData) {
        templateData.templateDisposables.dispose();
    }
    /** @inheritdoc */
    doRender(element, templateData, _filterData) {
        const covered = !!element.hits;
        const icon = covered ? icons_js_1.testingWasCovered : icons_js_1.testingStatesToIcons.get(testTypes_js_1.TestResultState.Unset);
        templateData.container.classList.toggle('not-covered', !covered);
        templateData.icon.className = `computed-state ${themables_js_1.ThemeIcon.asClassName(icon)}`;
        templateData.label.innerText = element.label;
        templateData.bars.setCoverageInfo(element.attributableCoverage());
    }
}
DeclarationCoverageRenderer.ID = 'N';
class BasicRenderer {
    constructor() {
        this.templateId = BasicRenderer.ID;
    }
    renderCompressedElements(node, _index, container) {
        this.renderInner(node.element.elements[node.element.elements.length - 1], container);
    }
    renderTemplate(container) {
        return container;
    }
    renderElement(node, index, container) {
        this.renderInner(node.element, container);
    }
    disposeTemplate() {
        // no-op
    }
    renderInner(element, container) {
        container.innerText = element.label;
    }
}
BasicRenderer.ID = 'B';
class TestCoverageIdentityProvider {
    getId(element) {
        return isFileCoverage(element)
            ? element.value.uri.toString()
            : element.id;
    }
}
(0, actions_js_1.registerAction2)(class TestCoverageChangePerTestFilterAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: constants_js_1.TestCommandId.CoverageFilterToTest,
            category: actionCommonCategories_js_1.Categories.Test,
            title: (0, nls_js_1.localize2)('testing.changeCoverageFilter', 'Filter Coverage by Test'),
            icon: codicons_js_1.Codicon.filter,
            toggled: {
                icon: codicons_js_1.Codicon.filterFilled,
                condition: testingContextKeys_js_1.TestingContextKeys.isCoverageFilteredToTest,
            },
            menu: [
                { id: actions_js_1.MenuId.CommandPalette, when: testingContextKeys_js_1.TestingContextKeys.hasPerTestCoverage },
                { id: actions_js_1.MenuId.TestCoverageFilterItem, group: 'inline' },
                {
                    id: actions_js_1.MenuId.ViewTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(testingContextKeys_js_1.TestingContextKeys.hasPerTestCoverage, contextkey_js_1.ContextKeyExpr.equals('view', constants_js_1.Testing.CoverageViewId)),
                    group: 'navigation',
                },
            ]
        });
    }
    run(accessor) {
        const coverageService = accessor.get(testCoverageService_js_1.ITestCoverageService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const coverage = coverageService.selected.get();
        if (!coverage) {
            return;
        }
        const tests = [...coverage.allPerTestIDs()].map(testId_js_1.TestId.fromString);
        const commonPrefix = testId_js_1.TestId.getLengthOfCommonPrefix(tests.length, i => tests[i]);
        const result = coverage.result;
        const previousSelection = coverageService.filterToTest.get();
        const previousSelectionStr = previousSelection?.toString();
        const items = [
            { label: coverUtils.labels.allTests, id: undefined },
            { type: 'separator' },
            ...tests.map(testId => ({ label: coverUtils.getLabelForItem(result, testId, commonPrefix), testId })),
        ];
        quickInputService.pick(items, {
            activeItem: items.find((item) => 'testId' in item && item.testId?.toString() === previousSelectionStr),
            placeHolder: coverUtils.labels.pickShowCoverage,
            onDidFocus: (entry) => {
                coverageService.filterToTest.set(entry.testId, undefined);
            },
        }).then(selected => {
            coverageService.filterToTest.set(selected ? selected.testId : previousSelection, undefined);
        });
    }
});
(0, actions_js_1.registerAction2)(class TestCoverageChangeSortingAction extends viewPane_js_1.ViewAction {
    constructor() {
        super({
            id: constants_js_1.TestCommandId.CoverageViewChangeSorting,
            viewId: constants_js_1.Testing.CoverageViewId,
            title: (0, nls_js_1.localize2)('testing.changeCoverageSort', 'Change Sort Order'),
            icon: codicons_js_1.Codicon.sortPrecedence,
            menu: {
                id: actions_js_1.MenuId.ViewTitle,
                when: contextkey_js_1.ContextKeyExpr.equals('view', constants_js_1.Testing.CoverageViewId),
                group: 'navigation',
                order: 1,
            }
        });
    }
    runInView(accessor, view) {
        const disposables = new lifecycle_js_1.DisposableStore();
        const quickInput = disposables.add(accessor.get(quickInput_js_1.IQuickInputService).createQuickPick());
        const items = [
            { label: (0, nls_js_1.localize)('testing.coverageSortByLocation', 'Sort by Location'), value: 1 /* CoverageSortOrder.Location */, description: (0, nls_js_1.localize)('testing.coverageSortByLocationDescription', 'Files are sorted alphabetically, declarations are sorted by position') },
            { label: (0, nls_js_1.localize)('testing.coverageSortByCoverage', 'Sort by Coverage'), value: 0 /* CoverageSortOrder.Coverage */, description: (0, nls_js_1.localize)('testing.coverageSortByCoverageDescription', 'Files and declarations are sorted by total coverage') },
            { label: (0, nls_js_1.localize)('testing.coverageSortByName', 'Sort by Name'), value: 2 /* CoverageSortOrder.Name */, description: (0, nls_js_1.localize)('testing.coverageSortByNameDescription', 'Files and declarations are sorted alphabetically') },
        ];
        quickInput.placeholder = (0, nls_js_1.localize)('testing.coverageSortPlaceholder', 'Sort the Test Coverage view...');
        quickInput.items = items;
        quickInput.show();
        disposables.add(quickInput.onDidHide(() => disposables.dispose()));
        disposables.add(quickInput.onDidAccept(() => {
            const picked = quickInput.selectedItems[0]?.value;
            if (picked !== undefined) {
                view.sortOrder.set(picked, undefined);
                quickInput.dispose();
            }
        }));
    }
});
(0, actions_js_1.registerAction2)(class TestCoverageCollapseAllAction extends viewPane_js_1.ViewAction {
    constructor() {
        super({
            id: constants_js_1.TestCommandId.CoverageViewCollapseAll,
            viewId: constants_js_1.Testing.CoverageViewId,
            title: (0, nls_js_1.localize2)('testing.coverageCollapseAll', 'Collapse All Coverage'),
            icon: codicons_js_1.Codicon.collapseAll,
            menu: {
                id: actions_js_1.MenuId.ViewTitle,
                when: contextkey_js_1.ContextKeyExpr.equals('view', constants_js_1.Testing.CoverageViewId),
                group: 'navigation',
                order: 2,
            }
        });
    }
    runInView(_accessor, view) {
        view.collapseAll();
    }
});
