"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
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
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ObjectTreeExplorerComponent = void 0;
const core_1 = require("@angular/core");
const common_1 = require("@angular/common");
const icon_1 = require("@angular/material/icon");
const tree_1 = require("@angular/material/tree");
const property_preview_component_1 = require("./property-preview/property-preview.component");
const property_editor_component_1 = require("./property-editor/property-editor.component");
const CHILDREN_INDENT = 14; // px
/**
 * Renders an expandable object tree.
 * Accepts mat-tree `treeControl` or `childrenAccessor`,
 * along with a mandatory `dataSource`.
 *
 * Usage:
 *
 * ```
 * <ng-object-tree-explorer
 *   [dataSource]="dataSource()"
 *   [treeControl]="treeControl()"
 * >
 *   <ng-template let-node>
 *     <!-- Action buttons rendered on each prop row with `node` access -->
 *     <button (click)="doSomething(node)">Action</button>
 *   </ng-template>
 * </ng-object-tree-explorer>
 *
 * Styling:
 * - --ote-padding (CSS var) - container padding in `rem` (default: 0.5rem)
 * - --ote-row-indent (CSS var) - row indent/left margin in `rem` (default: 0rem)
 * - childrenIndent (input) - children indent in `px` (default: 14px)
 *
 */
let ObjectTreeExplorerComponent = (() => {
    let _classDecorators = [(0, core_1.Component)({
            selector: 'ng-object-tree-explorer',
            templateUrl: './object-tree-explorer.component.html',
            styleUrl: './object-tree-explorer.component.scss',
            changeDetection: core_1.ChangeDetectionStrategy.OnPush,
            imports: [
                common_1.NgTemplateOutlet,
                tree_1.MatTree,
                tree_1.MatTreeNode,
                tree_1.MatTreeNodeDef,
                tree_1.MatTreeNodePadding,
                tree_1.MatTreeNodeToggle,
                icon_1.MatIcon,
                property_preview_component_1.PropertyPreviewComponent,
                property_editor_component_1.PropertyEditorComponent,
            ],
        })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ObjectTreeExplorerComponent = _classThis = class {
        constructor() {
            this.contentTemplateRef = (0, core_1.contentChild)(core_1.TemplateRef);
            this.dataSource = core_1.input.required();
            this.treeControl = (0, core_1.input)();
            this.childrenAccessor = (0, core_1.input)();
            this.editingEnabled = (0, core_1.input)(false);
            this.omitRootNodesNames = (0, core_1.input)(false);
            this.childrenIndent = (0, core_1.input)(CHILDREN_INDENT);
            this.propInspect = (0, core_1.output)();
            this.propValueUpdate = (0, core_1.output)();
            this.hasChild = (_, node) => node.expandable;
            (0, core_1.effect)(() => {
                if (!this.treeControl() && !this.childrenAccessor()) {
                    throw new Error('The object tree explorer requires a "treeControl" or "childrenAccessor"');
                }
            });
        }
    };
    __setFunctionName(_classThis, "ObjectTreeExplorerComponent");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        ObjectTreeExplorerComponent = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return ObjectTreeExplorerComponent = _classThis;
})();
exports.ObjectTreeExplorerComponent = ObjectTreeExplorerComponent;
