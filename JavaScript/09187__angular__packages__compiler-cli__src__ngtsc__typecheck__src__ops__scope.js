"use strict";
/*!
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Scope = void 0;
const compiler_1 = require("@angular/compiler");
const typescript_1 = __importDefault(require("typescript"));
const base_1 = require("./base");
const template_1 = require("./template");
const element_1 = require("./element");
const diagnostics_1 = require("../diagnostics");
const expression_1 = require("./expression");
const variables_1 = require("./variables");
const completions_1 = require("./completions");
const references_1 = require("./references");
const if_block_1 = require("./if_block");
const switch_block_1 = require("./switch_block");
const for_block_1 = require("./for_block");
const let_1 = require("./let");
const inputs_1 = require("./inputs");
const schema_1 = require("./schema");
const events_1 = require("./events");
const signal_forms_1 = require("./signal_forms");
const directive_type_1 = require("./directive_type");
const type_constructor_1 = require("../type_constructor");
const directive_constructor_1 = require("./directive_constructor");
const content_projection_1 = require("./content_projection");
const selectorless_1 = require("./selectorless");
const intersection_observer_1 = require("./intersection_observer");
const host_1 = require("./host");
/**
 * Local scope within the type check block for a particular template.
 *
 * The top-level template and each nested `<ng-template>` have their own `Scope`, which exist in a
 * hierarchy. The structure of this hierarchy mirrors the syntactic scopes in the generated type
 * check block, where each nested template is encased in an `if` structure.
 *
 * As a template's `TcbOp`s are executed in a given `Scope`, statements are added via
 * `addStatement()`. When this processing is complete, the `Scope` can be turned into a `ts.Block`
 * via `renderToBlock()`.
 *
 * If a `TcbOp` requires the output of another, it can call `resolve()`.
 */
class Scope {
    /**
     * Gets names of the for loop context variables and their types.
     */
    static getForLoopContextVariableTypes() {
        return new Map([
            ['$first', typescript_1.default.SyntaxKind.BooleanKeyword],
            ['$last', typescript_1.default.SyntaxKind.BooleanKeyword],
            ['$even', typescript_1.default.SyntaxKind.BooleanKeyword],
            ['$odd', typescript_1.default.SyntaxKind.BooleanKeyword],
            ['$index', typescript_1.default.SyntaxKind.NumberKeyword],
            ['$count', typescript_1.default.SyntaxKind.NumberKeyword],
        ]);
    }
    constructor(tcb, parent = null, guard = null) {
        this.tcb = tcb;
        this.parent = parent;
        this.guard = guard;
        /**
         * A queue of operations which need to be performed to generate the TCB code for this scope.
         *
         * This array can contain either a `TcbOp` which has yet to be executed, or a `ts.Expression|null`
         * representing the memoized result of executing the operation. As operations are executed, their
         * results are written into the `opQueue`, overwriting the original operation.
         *
         * If an operation is in the process of being executed, it is temporarily overwritten here with
         * `INFER_TYPE_FOR_CIRCULAR_OP_EXPR`. This way, if a cycle is encountered where an operation
         * depends transitively on its own result, the inner operation will infer the least narrow type
         * that fits instead. This has the same semantics as TypeScript itself when types are referenced
         * circularly.
         */
        this.opQueue = [];
        /**
         * A map of `TmplAstElement`s to the index of their `TcbElementOp` in the `opQueue`
         */
        this.elementOpMap = new Map();
        /**
         * A map of `TmplAstHostElement`s to the index of their `TcbHostElementOp` in the `opQueue`
         */
        this.hostElementOpMap = new Map();
        /**
         * A map of `TmplAstComponent`s to the index of their `TcbComponentNodeOp` in the `opQueue`
         */
        this.componentNodeOpMap = new Map();
        /**
         * A map of maps which tracks the index of `TcbDirectiveCtorOp`s in the `opQueue` for each
         * directive on a `TmplAstElement` or `TmplAstTemplate` node.
         */
        this.directiveOpMap = new Map();
        /**
         * A map of `TmplAstReference`s to the index of their `TcbReferenceOp` in the `opQueue`
         */
        this.referenceOpMap = new Map();
        /**
         * Map of immediately nested <ng-template>s (within this `Scope`) represented by `TmplAstTemplate`
         * nodes to the index of their `TcbTemplateContextOp`s in the `opQueue`.
         */
        this.templateCtxOpMap = new Map();
        /**
         * Map of variables declared on the template that created this `Scope` (represented by
         * `TmplAstVariable` nodes) to the index of their `TcbVariableOp`s in the `opQueue`, or to
         * pre-resolved variable identifiers.
         */
        this.varMap = new Map();
        /**
         * A map of the names of `TmplAstLetDeclaration`s to the index of their op in the `opQueue`.
         *
         * Assumes that there won't be duplicated `@let` declarations within the same scope.
         */
        this.letDeclOpMap = new Map();
        /**
         * Statements for this template.
         *
         * Executing the `TcbOp`s in the `opQueue` populates this array.
         */
        this.statements = [];
    }
    /**
     * Constructs a `Scope` given either a `TmplAstTemplate` or a list of `TmplAstNode`s.
     *
     * @param tcb the overall context of TCB generation.
     * @param parentScope the `Scope` of the parent template (if any) or `null` if this is the root
     * `Scope`.
     * @param scopedNode Node that provides the scope around the child nodes (e.g. a
     * `TmplAstTemplate` node exposing variables to its children).
     * @param children Child nodes that should be appended to the TCB.
     * @param guard an expression that is applied to this scope for type narrowing purposes.
     */
    static forNodes(tcb, parentScope, scopedNode, children, guard) {
        const scope = new Scope(tcb, parentScope, guard);
        if (parentScope === null && tcb.env.config.enableTemplateTypeChecker) {
            // Add an autocompletion point for the component context.
            scope.opQueue.push(new completions_1.TcbComponentContextCompletionOp(scope));
        }
        // If given an actual `TmplAstTemplate` instance, then process any additional information it
        // has.
        if (scopedNode instanceof compiler_1.TmplAstTemplate) {
            // The template's variable declarations need to be added as `TcbVariableOp`s.
            const varMap = new Map();
            for (const v of scopedNode.variables) {
                // Validate that variables on the `TmplAstTemplate` are only declared once.
                if (!varMap.has(v.name)) {
                    varMap.set(v.name, v);
                }
                else {
                    const firstDecl = varMap.get(v.name);
                    tcb.oobRecorder.duplicateTemplateVar(tcb.id, v, firstDecl);
                }
                Scope.registerVariable(scope, v, new variables_1.TcbTemplateVariableOp(tcb, scope, scopedNode, v));
            }
        }
        else if (scopedNode instanceof compiler_1.TmplAstIfBlockBranch) {
            const { expression, expressionAlias } = scopedNode;
            if (expression !== null && expressionAlias !== null) {
                Scope.registerVariable(scope, expressionAlias, new variables_1.TcbBlockVariableOp(tcb, scope, (0, expression_1.tcbExpression)(expression, tcb, scope), expressionAlias));
            }
        }
        else if (scopedNode instanceof compiler_1.TmplAstForLoopBlock) {
            // Register the variable for the loop so it can be resolved by
            // children. It'll be declared once the loop is created.
            const loopInitializer = tcb.allocateId();
            (0, diagnostics_1.addParseSpanInfo)(loopInitializer, scopedNode.item.sourceSpan);
            scope.varMap.set(scopedNode.item, loopInitializer);
            const forLoopContextVariableTypes = Scope.getForLoopContextVariableTypes();
            for (const variable of scopedNode.contextVariables) {
                if (!forLoopContextVariableTypes.has(variable.value)) {
                    throw new Error(`Unrecognized for loop context variable ${variable.name}`);
                }
                const type = typescript_1.default.factory.createKeywordTypeNode(forLoopContextVariableTypes.get(variable.value));
                Scope.registerVariable(scope, variable, new variables_1.TcbBlockImplicitVariableOp(tcb, scope, type, variable));
            }
        }
        else if (scopedNode instanceof compiler_1.TmplAstHostElement) {
            scope.appendNode(scopedNode);
        }
        if (children !== null) {
            for (const node of children) {
                scope.appendNode(node);
            }
        }
        // Once everything is registered, we need to check if there are `@let`
        // declarations that conflict with other local symbols defined after them.
        for (const variable of scope.varMap.keys()) {
            Scope.checkConflictingLet(scope, variable);
        }
        for (const ref of scope.referenceOpMap.keys()) {
            Scope.checkConflictingLet(scope, ref);
        }
        return scope;
    }
    /** Registers a local variable with a scope. */
    static registerVariable(scope, variable, op) {
        const opIndex = scope.opQueue.push(op) - 1;
        scope.varMap.set(variable, opIndex);
    }
    /**
     * Look up a `ts.Expression` representing the value of some operation in the current `Scope`,
     * including any parent scope(s). This method always returns a mutable clone of the
     * `ts.Expression` with the comments cleared.
     *
     * @param node a `TmplAstNode` of the operation in question. The lookup performed will depend on
     * the type of this node:
     *
     * Assuming `directive` is not present, then `resolve` will return:
     *
     * * `TmplAstElement` - retrieve the expression for the element DOM node
     * * `TmplAstTemplate` - retrieve the template context variable
     * * `TmplAstVariable` - retrieve a template let- variable
     * * `TmplAstLetDeclaration` - retrieve a template `@let` declaration
     * * `TmplAstReference` - retrieve variable created for the local ref
     *
     * @param directive if present, a directive type on a `TmplAstElement` or `TmplAstTemplate` to
     * look up instead of the default for an element or template node.
     */
    resolve(node, directive) {
        // Attempt to resolve the operation locally.
        const res = this.resolveLocal(node, directive);
        if (res !== null) {
            // We want to get a clone of the resolved expression and clear the trailing comments
            // so they don't continue to appear in every place the expression is used.
            // As an example, this would otherwise produce:
            // var _t1 /**T:DIR*/ /*1,2*/ = _ctor1();
            // _t1 /**T:DIR*/ /*1,2*/.input = 'value';
            //
            // In addition, returning a clone prevents the consumer of `Scope#resolve` from
            // attaching comments at the declaration site.
            let clone;
            if (typescript_1.default.isIdentifier(res)) {
                clone = typescript_1.default.factory.createIdentifier(res.text);
            }
            else if (typescript_1.default.isNonNullExpression(res)) {
                clone = typescript_1.default.factory.createNonNullExpression(res.expression);
            }
            else {
                throw new Error(`Could not resolve ${node} to an Identifier or a NonNullExpression`);
            }
            typescript_1.default.setOriginalNode(clone, res);
            clone.parent = clone.parent;
            return typescript_1.default.setSyntheticTrailingComments(clone, []);
        }
        else if (this.parent !== null) {
            // Check with the parent.
            return this.parent.resolve(node, directive);
        }
        else {
            throw new Error(`Could not resolve ${node} / ${directive}`);
        }
    }
    /**
     * Add a statement to this scope.
     */
    addStatement(stmt) {
        this.statements.push(stmt);
    }
    /**
     * Get the statements.
     */
    render() {
        for (let i = 0; i < this.opQueue.length; i++) {
            // Optional statements cannot be skipped when we are generating the TCB for use
            // by the TemplateTypeChecker.
            const skipOptional = !this.tcb.env.config.enableTemplateTypeChecker;
            this.executeOp(i, skipOptional);
        }
        return this.statements;
    }
    /**
     * Returns an expression of all template guards that apply to this scope, including those of
     * parent scopes. If no guards have been applied, null is returned.
     */
    guards() {
        let parentGuards = null;
        if (this.parent !== null) {
            // Start with the guards from the parent scope, if present.
            parentGuards = this.parent.guards();
        }
        if (this.guard === null) {
            // This scope does not have a guard, so return the parent's guards as is.
            return parentGuards;
        }
        else if (parentGuards === null) {
            // There's no guards from the parent scope, so this scope's guard represents all available
            // guards.
            return this.guard;
        }
        else {
            // Both the parent scope and this scope provide a guard, so create a combination of the two.
            // It is important that the parent guard is used as left operand, given that it may provide
            // narrowing that is required for this scope's guard to be valid.
            return typescript_1.default.factory.createBinaryExpression(parentGuards, typescript_1.default.SyntaxKind.AmpersandAmpersandToken, this.guard);
        }
    }
    /** Returns whether a template symbol is defined locally within the current scope. */
    isLocal(node) {
        if (node instanceof compiler_1.TmplAstVariable) {
            return this.varMap.has(node);
        }
        if (node instanceof compiler_1.TmplAstLetDeclaration) {
            return this.letDeclOpMap.has(node.name);
        }
        return this.referenceOpMap.has(node);
    }
    /**
     * Constructs a `Scope` given either a `TmplAstTemplate` or a list of `TmplAstNode`s.
     * This is identical to `Scope.forNodes` which we can't reference in some ops due to
     * circular dependencies.
     *.
     * @param parentScope the `Scope` of the parent template.
     * @param scopedNode Node that provides the scope around the child nodes (e.g. a
     * `TmplAstTemplate` node exposing variables to its children).
     * @param children Child nodes that should be appended to the TCB.
     * @param guard an expression that is applied to this scope for type narrowing purposes.
     */
    createChildScope(parentScope, scopedNode, children, guard) {
        return Scope.forNodes(this.tcb, parentScope, scopedNode, children, guard);
    }
    resolveLocal(ref, directive) {
        if (ref instanceof compiler_1.TmplAstReference && this.referenceOpMap.has(ref)) {
            return this.resolveOp(this.referenceOpMap.get(ref));
        }
        else if (ref instanceof compiler_1.TmplAstLetDeclaration && this.letDeclOpMap.has(ref.name)) {
            return this.resolveOp(this.letDeclOpMap.get(ref.name).opIndex);
        }
        else if (ref instanceof compiler_1.TmplAstVariable && this.varMap.has(ref)) {
            // Resolving a context variable for this template.
            // Execute the `TcbVariableOp` associated with the `TmplAstVariable`.
            const opIndexOrNode = this.varMap.get(ref);
            return typeof opIndexOrNode === 'number' ? this.resolveOp(opIndexOrNode) : opIndexOrNode;
        }
        else if (ref instanceof compiler_1.TmplAstTemplate &&
            directive === undefined &&
            this.templateCtxOpMap.has(ref)) {
            // Resolving the context of the given sub-template.
            // Execute the `TcbTemplateContextOp` for the template.
            return this.resolveOp(this.templateCtxOpMap.get(ref));
        }
        else if ((ref instanceof compiler_1.TmplAstElement ||
            ref instanceof compiler_1.TmplAstTemplate ||
            ref instanceof compiler_1.TmplAstComponent ||
            ref instanceof compiler_1.TmplAstDirective ||
            ref instanceof compiler_1.TmplAstHostElement) &&
            directive !== undefined &&
            this.directiveOpMap.has(ref)) {
            // Resolving a directive on an element or sub-template.
            const dirMap = this.directiveOpMap.get(ref);
            return dirMap.has(directive) ? this.resolveOp(dirMap.get(directive)) : null;
        }
        else if (ref instanceof compiler_1.TmplAstElement && this.elementOpMap.has(ref)) {
            // Resolving the DOM node of an element in this template.
            return this.resolveOp(this.elementOpMap.get(ref));
        }
        else if (ref instanceof compiler_1.TmplAstComponent && this.componentNodeOpMap.has(ref)) {
            return this.resolveOp(this.componentNodeOpMap.get(ref));
        }
        else if (ref instanceof compiler_1.TmplAstHostElement && this.hostElementOpMap.has(ref)) {
            return this.resolveOp(this.hostElementOpMap.get(ref));
        }
        else {
            return null;
        }
    }
    /**
     * Like `executeOp`, but assert that the operation actually returned `ts.Expression`.
     */
    resolveOp(opIndex) {
        const res = this.executeOp(opIndex, /* skipOptional */ false);
        if (res === null) {
            throw new Error(`Error resolving operation, got null`);
        }
        return res;
    }
    /**
     * Execute a particular `TcbOp` in the `opQueue`.
     *
     * This method replaces the operation in the `opQueue` with the result of execution (once done)
     * and also protects against a circular dependency from the operation to itself by temporarily
     * setting the operation's result to a special expression.
     */
    executeOp(opIndex, skipOptional) {
        const op = this.opQueue[opIndex];
        if (!(op instanceof base_1.TcbOp)) {
            return op;
        }
        if (skipOptional && op.optional) {
            return null;
        }
        // Set the result of the operation in the queue to its circular fallback. If executing this
        // operation results in a circular dependency, this will prevent an infinite loop and allow for
        // the resolution of such cycles.
        this.opQueue[opIndex] = op.circularFallback();
        const res = op.execute();
        // Once the operation has finished executing, it's safe to cache the real result.
        this.opQueue[opIndex] = res;
        return res;
    }
    appendNode(node) {
        if (node instanceof compiler_1.TmplAstElement) {
            const opIndex = this.opQueue.push(new element_1.TcbElementOp(this.tcb, this, node)) - 1;
            this.elementOpMap.set(node, opIndex);
            if (this.tcb.env.config.controlFlowPreventingContentProjection !== 'suppress') {
                this.appendContentProjectionCheckOp(node);
            }
            this.appendDirectivesAndInputsOfElementLikeNode(node);
            this.appendOutputsOfElementLikeNode(node, node.inputs, node.outputs);
            this.appendSelectorlessDirectives(node);
            this.appendChildren(node);
            this.checkAndAppendReferencesOfNode(node);
        }
        else if (node instanceof compiler_1.TmplAstTemplate) {
            // Template children are rendered in a child scope.
            this.appendDirectivesAndInputsOfElementLikeNode(node);
            this.appendOutputsOfElementLikeNode(node, node.inputs, node.outputs);
            this.appendSelectorlessDirectives(node);
            const ctxIndex = this.opQueue.push(new template_1.TcbTemplateContextOp(this.tcb, this)) - 1;
            this.templateCtxOpMap.set(node, ctxIndex);
            if (this.tcb.env.config.checkTemplateBodies) {
                this.opQueue.push(new template_1.TcbTemplateBodyOp(this.tcb, this, node));
            }
            else if (this.tcb.env.config.alwaysCheckSchemaInTemplateBodies) {
                this.appendDeepSchemaChecks(node.children);
            }
            this.checkAndAppendReferencesOfNode(node);
        }
        else if (node instanceof compiler_1.TmplAstComponent) {
            this.appendComponentNode(node);
        }
        else if (node instanceof compiler_1.TmplAstDeferredBlock) {
            this.appendDeferredBlock(node);
        }
        else if (node instanceof compiler_1.TmplAstIfBlock) {
            this.opQueue.push(new if_block_1.TcbIfOp(this.tcb, this, node));
        }
        else if (node instanceof compiler_1.TmplAstSwitchBlock) {
            this.opQueue.push(new switch_block_1.TcbSwitchOp(this.tcb, this, node));
        }
        else if (node instanceof compiler_1.TmplAstForLoopBlock) {
            this.opQueue.push(new for_block_1.TcbForOfOp(this.tcb, this, node));
            node.empty && this.tcb.env.config.checkControlFlowBodies && this.appendChildren(node.empty);
        }
        else if (node instanceof compiler_1.TmplAstBoundText) {
            this.opQueue.push(new expression_1.TcbExpressionOp(this.tcb, this, node.value));
        }
        else if (node instanceof compiler_1.TmplAstIcu) {
            this.appendIcuExpressions(node);
        }
        else if (node instanceof compiler_1.TmplAstContent) {
            this.appendChildren(node);
        }
        else if (node instanceof compiler_1.TmplAstLetDeclaration) {
            const opIndex = this.opQueue.push(new let_1.TcbLetDeclarationOp(this.tcb, this, node)) - 1;
            if (this.isLocal(node)) {
                this.tcb.oobRecorder.conflictingDeclaration(this.tcb.id, node);
            }
            else {
                this.letDeclOpMap.set(node.name, { opIndex, node });
            }
        }
        else if (node instanceof compiler_1.TmplAstHostElement) {
            this.appendHostElement(node);
        }
    }
    appendChildren(node) {
        for (const child of node.children) {
            this.appendNode(child);
        }
    }
    checkAndAppendReferencesOfNode(node) {
        for (const ref of node.references) {
            const target = this.tcb.boundTarget.getReferenceTarget(ref);
            let ctxIndex;
            if (target === null) {
                // The reference is invalid if it doesn't have a target, so report it as an error.
                this.tcb.oobRecorder.missingReferenceTarget(this.tcb.id, ref);
                // Any usages of the invalid reference will be resolved to a variable of type any.
                ctxIndex = this.opQueue.push(new references_1.TcbInvalidReferenceOp(this.tcb, this)) - 1;
            }
            else if (target instanceof compiler_1.TmplAstTemplate || target instanceof compiler_1.TmplAstElement) {
                ctxIndex = this.opQueue.push(new references_1.TcbReferenceOp(this.tcb, this, ref, node, target)) - 1;
            }
            else {
                ctxIndex =
                    this.opQueue.push(new references_1.TcbReferenceOp(this.tcb, this, ref, node, target.directive)) - 1;
            }
            this.referenceOpMap.set(ref, ctxIndex);
        }
    }
    appendDirectivesAndInputsOfElementLikeNode(node) {
        // Collect all the inputs on the element.
        const claimedInputs = new Set();
        // Don't resolve directives when selectorless is enabled and treat all the inputs on the element
        // as unclaimed. In selectorless the inputs are defined either in component or directive nodes.
        const directives = this.tcb.boundTarget.getDirectivesOfNode(node);
        if (directives === null || directives.length === 0) {
            // If there are no directives, then all inputs are unclaimed inputs, so queue an operation
            // to add them if needed.
            if (node instanceof compiler_1.TmplAstElement) {
                this.opQueue.push(new inputs_1.TcbUnclaimedInputsOp(this.tcb, this, node.inputs, node, claimedInputs), new schema_1.TcbDomSchemaCheckerOp(this.tcb, node, /* checkElement */ true, claimedInputs));
            }
            return;
        }
        if (node instanceof compiler_1.TmplAstElement) {
            const isDeferred = this.tcb.boundTarget.isDeferred(node);
            if (!isDeferred && directives.some((dirMeta) => dirMeta.isExplicitlyDeferred)) {
                // This node has directives/components that were defer-loaded (included into
                // `@Component.deferredImports`), but the node itself was used outside of a
                // `@defer` block, which is the error.
                this.tcb.oobRecorder.deferredComponentUsedEagerly(this.tcb.id, node);
            }
        }
        const dirMap = new Map();
        for (const dir of directives) {
            this.appendDirectiveInputs(dir, node, dirMap, directives);
        }
        this.directiveOpMap.set(node, dirMap);
        // After expanding the directives, we might need to queue an operation to check any unclaimed
        // inputs.
        if (node instanceof compiler_1.TmplAstElement) {
            // Go through the directives and remove any inputs that it claims from `elementInputs`.
            for (const dir of directives) {
                for (const propertyName of dir.inputs.propertyNames) {
                    claimedInputs.add(propertyName);
                }
            }
            this.opQueue.push(new inputs_1.TcbUnclaimedInputsOp(this.tcb, this, node.inputs, node, claimedInputs));
            // If there are no directives which match this element, then it's a "plain" DOM element (or a
            // web component), and should be checked against the DOM schema. If any directives match,
            // we must assume that the element could be custom (either a component, or a directive like
            // <router-outlet>) and shouldn't validate the element name itself.
            const checkElement = directives.length === 0;
            this.opQueue.push(new schema_1.TcbDomSchemaCheckerOp(this.tcb, node, checkElement, claimedInputs));
        }
    }
    appendOutputsOfElementLikeNode(node, bindings, events) {
        // Collect all the outputs on the element.
        const claimedOutputs = new Set();
        // Don't resolve directives when selectorless is enabled and treat all the outputs on the
        // element as unclaimed. In selectorless the outputs are defined either in component or
        // directive nodes.
        const directives = this.tcb.boundTarget.getDirectivesOfNode(node);
        if (directives === null || directives.length === 0) {
            // If there are no directives, then all outputs are unclaimed outputs, so queue an operation
            // to add them if needed.
            if (node instanceof compiler_1.TmplAstElement) {
                this.opQueue.push(new events_1.TcbUnclaimedOutputsOp(this.tcb, this, node, events, bindings, claimedOutputs));
            }
            return;
        }
        // Queue operations for all directives to check the relevant outputs for a directive.
        for (const dir of directives) {
            this.opQueue.push(new events_1.TcbDirectiveOutputsOp(this.tcb, this, node, bindings, events, dir));
        }
        // After expanding the directives, we might need to queue an operation to check any unclaimed
        // outputs.
        if (node instanceof compiler_1.TmplAstElement || node instanceof compiler_1.TmplAstHostElement) {
            // Go through the directives and register any outputs that it claims in `claimedOutputs`.
            for (const dir of directives) {
                for (const outputProperty of dir.outputs.propertyNames) {
                    claimedOutputs.add(outputProperty);
                }
            }
            this.opQueue.push(new events_1.TcbUnclaimedOutputsOp(this.tcb, this, node, events, bindings, claimedOutputs));
        }
    }
    appendInputsOfSelectorlessNode(node) {
        // Only resolve the directives that were brought in by this specific directive.
        const directives = this.tcb.boundTarget.getDirectivesOfNode(node);
        const claimedInputs = new Set();
        if (directives !== null && directives.length > 0) {
            const dirMap = new Map();
            for (const dir of directives) {
                this.appendDirectiveInputs(dir, node, dirMap, directives);
                for (const propertyName of dir.inputs.propertyNames) {
                    claimedInputs.add(propertyName);
                }
            }
            this.directiveOpMap.set(node, dirMap);
        }
        // In selectorless all directive inputs have to be claimed.
        if (node instanceof compiler_1.TmplAstDirective) {
            for (const input of node.inputs) {
                if (!claimedInputs.has(input.name)) {
                    this.tcb.oobRecorder.unclaimedDirectiveBinding(this.tcb.id, node, input);
                }
            }
            for (const attr of node.attributes) {
                if (!claimedInputs.has(attr.name)) {
                    this.tcb.oobRecorder.unclaimedDirectiveBinding(this.tcb.id, node, attr);
                }
            }
        }
        else {
            const checkElement = node.tagName !== null;
            this.opQueue.push(new inputs_1.TcbUnclaimedInputsOp(this.tcb, this, node.inputs, node, claimedInputs), new schema_1.TcbDomSchemaCheckerOp(this.tcb, node, checkElement, claimedInputs));
        }
    }
    appendOutputsOfSelectorlessNode(node) {
        // Only resolve the directives that were brought in by this specific directive.
        const directives = this.tcb.boundTarget.getDirectivesOfNode(node);
        const claimedOutputs = new Set();
        if (directives !== null && directives.length > 0) {
            for (const dir of directives) {
                this.opQueue.push(new events_1.TcbDirectiveOutputsOp(this.tcb, this, node, node.inputs, node.outputs, dir));
                for (const outputProperty of dir.outputs.propertyNames) {
                    claimedOutputs.add(outputProperty);
                }
            }
        }
        // In selectorless all directive outputs have to be claimed.
        if (node instanceof compiler_1.TmplAstDirective) {
            for (const output of node.outputs) {
                if (!claimedOutputs.has(output.name)) {
                    this.tcb.oobRecorder.unclaimedDirectiveBinding(this.tcb.id, node, output);
                }
            }
        }
        else {
            this.opQueue.push(new events_1.TcbUnclaimedOutputsOp(this.tcb, this, node, node.outputs, node.inputs, claimedOutputs));
        }
    }
    appendDirectiveInputs(dir, node, dirMap, allDirectiveMatches) {
        const customFieldType = allDirectiveMatches.some(signal_forms_1.isFieldDirective)
            ? (0, signal_forms_1.getCustomFieldDirectiveType)(dir)
            : null;
        const directiveOp = this.getDirectiveOp(dir, node, customFieldType);
        const dirIndex = this.opQueue.push(directiveOp) - 1;
        dirMap.set(dir, dirIndex);
        if ((0, signal_forms_1.isNativeField)(dir, node, allDirectiveMatches)) {
            const inputType = (node.name === 'input' && node.attributes.find((attr) => attr.name === 'type')?.value) ||
                null;
            this.opQueue.push(inputType === 'radio'
                ? new signal_forms_1.TcbNativeRadioButtonFieldOp(this.tcb, this, node)
                : new signal_forms_1.TcbNativeFieldOp(this.tcb, this, node, inputType));
        }
        this.opQueue.push(new inputs_1.TcbDirectiveInputsOp(this.tcb, this, node, dir, customFieldType));
    }
    getDirectiveOp(dir, node, customFieldType) {
        const dirRef = dir.ref;
        if (!dir.isGeneric) {
            // The most common case is that when a directive is not generic, we use the normal
            // `TcbNonDirectiveTypeOp`.
            return new directive_type_1.TcbNonGenericDirectiveTypeOp(this.tcb, this, node, dir);
        }
        else if (!(0, type_constructor_1.requiresInlineTypeCtor)(dirRef.node, this.tcb.env.reflector, this.tcb.env) ||
            this.tcb.env.config.useInlineTypeConstructors) {
            // For generic directives, we use a type constructor to infer types. If a directive requires
            // an inline type constructor, then inlining must be available to use the
            // `TcbDirectiveCtorOp`. If not we, we fallback to using `any` – see below.
            return new directive_constructor_1.TcbDirectiveCtorOp(this.tcb, this, node, dir, customFieldType);
        }
        // If inlining is not available, then we give up on inferring the generic params, and use
        // `any` type for the directive's generic parameters.
        return new directive_type_1.TcbGenericDirectiveTypeWithAnyParamsOp(this.tcb, this, node, dir);
    }
    appendSelectorlessDirectives(node) {
        for (const directive of node.directives) {
            // Check that the directive exists.
            if (!this.tcb.boundTarget.referencedDirectiveExists(directive.name)) {
                this.tcb.oobRecorder.missingNamedTemplateDependency(this.tcb.id, directive);
                continue;
            }
            // Check that the class is a directive class.
            const directives = this.tcb.boundTarget.getDirectivesOfNode(directive);
            if (directives === null ||
                directives.length === 0 ||
                directives.some((dir) => dir.isComponent || !dir.isStandalone)) {
                this.tcb.oobRecorder.incorrectTemplateDependencyType(this.tcb.id, directive);
                continue;
            }
            this.appendInputsOfSelectorlessNode(directive);
            this.appendOutputsOfSelectorlessNode(directive);
            this.checkAndAppendReferencesOfNode(directive);
        }
    }
    appendDeepSchemaChecks(nodes) {
        for (const node of nodes) {
            if (!(node instanceof compiler_1.TmplAstElement || node instanceof compiler_1.TmplAstTemplate)) {
                continue;
            }
            if (node instanceof compiler_1.TmplAstElement) {
                const claimedInputs = new Set();
                let directives = this.tcb.boundTarget.getDirectivesOfNode(node);
                for (const dirNode of node.directives) {
                    const directiveResults = this.tcb.boundTarget.getDirectivesOfNode(dirNode);
                    if (directiveResults !== null && directiveResults.length > 0) {
                        directives ?? (directives = []);
                        directives.push(...directiveResults);
                    }
                }
                let hasDirectives;
                if (directives === null || directives.length === 0) {
                    hasDirectives = false;
                }
                else {
                    hasDirectives = true;
                    for (const dir of directives) {
                        for (const propertyName of dir.inputs.propertyNames) {
                            claimedInputs.add(propertyName);
                        }
                    }
                }
                this.opQueue.push(new schema_1.TcbDomSchemaCheckerOp(this.tcb, node, !hasDirectives, claimedInputs));
            }
            this.appendDeepSchemaChecks(node.children);
        }
    }
    appendIcuExpressions(node) {
        for (const variable of Object.values(node.vars)) {
            this.opQueue.push(new expression_1.TcbExpressionOp(this.tcb, this, variable.value));
        }
        for (const placeholder of Object.values(node.placeholders)) {
            if (placeholder instanceof compiler_1.TmplAstBoundText) {
                this.opQueue.push(new expression_1.TcbExpressionOp(this.tcb, this, placeholder.value));
            }
        }
    }
    appendContentProjectionCheckOp(root) {
        const meta = this.tcb.boundTarget.getDirectivesOfNode(root)?.find((meta) => meta.isComponent) || null;
        if (meta !== null && meta.ngContentSelectors !== null && meta.ngContentSelectors.length > 0) {
            const selectors = meta.ngContentSelectors;
            // We don't need to generate anything for components that don't have projection
            // slots, or they only have one catch-all slot (represented by `*`).
            if (selectors.length > 1 || (selectors.length === 1 && selectors[0] !== '*')) {
                this.opQueue.push(new content_projection_1.TcbControlFlowContentProjectionOp(this.tcb, root, selectors, meta.name));
            }
        }
    }
    appendComponentNode(node) {
        // TODO(crisbeto): should we still append the children if the component is invalid?
        // Check that the referenced class exists.
        if (!this.tcb.boundTarget.referencedDirectiveExists(node.componentName)) {
            this.tcb.oobRecorder.missingNamedTemplateDependency(this.tcb.id, node);
            return;
        }
        // Check that the class is a component.
        const directives = this.tcb.boundTarget.getDirectivesOfNode(node);
        if (directives === null ||
            directives.length === 0 ||
            directives.every((dir) => !dir.isComponent || !dir.isStandalone)) {
            this.tcb.oobRecorder.incorrectTemplateDependencyType(this.tcb.id, node);
            return;
        }
        const opIndex = this.opQueue.push(new selectorless_1.TcbComponentNodeOp(this.tcb, this, node)) - 1;
        this.componentNodeOpMap.set(node, opIndex);
        if (this.tcb.env.config.controlFlowPreventingContentProjection !== 'suppress') {
            this.appendContentProjectionCheckOp(node);
        }
        this.appendInputsOfSelectorlessNode(node);
        this.appendOutputsOfSelectorlessNode(node);
        this.appendSelectorlessDirectives(node);
        this.appendChildren(node);
        this.checkAndAppendReferencesOfNode(node);
    }
    appendDeferredBlock(block) {
        this.appendDeferredTriggers(block, block.triggers);
        this.appendDeferredTriggers(block, block.prefetchTriggers);
        // Only the `when` hydration trigger needs to be checked.
        if (block.hydrateTriggers.when) {
            this.opQueue.push(new expression_1.TcbExpressionOp(this.tcb, this, block.hydrateTriggers.when.value));
        }
        this.appendChildren(block);
        if (block.placeholder !== null) {
            this.appendChildren(block.placeholder);
        }
        if (block.loading !== null) {
            this.appendChildren(block.loading);
        }
        if (block.error !== null) {
            this.appendChildren(block.error);
        }
    }
    appendDeferredTriggers(block, triggers) {
        if (triggers.when !== undefined) {
            this.opQueue.push(new expression_1.TcbExpressionOp(this.tcb, this, triggers.when.value));
        }
        if (triggers.viewport !== undefined && triggers.viewport.options !== null) {
            this.opQueue.push(new intersection_observer_1.TcbIntersectionObserverOp(this.tcb, this, triggers.viewport.options));
        }
        if (triggers.hover !== undefined) {
            this.validateReferenceBasedDeferredTrigger(block, triggers.hover);
        }
        if (triggers.interaction !== undefined) {
            this.validateReferenceBasedDeferredTrigger(block, triggers.interaction);
        }
        if (triggers.viewport !== undefined) {
            this.validateReferenceBasedDeferredTrigger(block, triggers.viewport);
        }
    }
    appendHostElement(node) {
        const opIndex = this.opQueue.push(new host_1.TcbHostElementOp(this.tcb, this, node)) - 1;
        const directives = this.tcb.boundTarget.getDirectivesOfNode(node);
        if (directives !== null && directives.length > 0) {
            const directiveOpMap = new Map();
            for (const directive of directives) {
                const directiveOp = this.getDirectiveOp(directive, node, null);
                directiveOpMap.set(directive, this.opQueue.push(directiveOp) - 1);
            }
            this.directiveOpMap.set(node, directiveOpMap);
        }
        this.hostElementOpMap.set(node, opIndex);
        this.opQueue.push(new inputs_1.TcbUnclaimedInputsOp(this.tcb, this, node.bindings, node, null), new schema_1.TcbDomSchemaCheckerOp(this.tcb, node, false, null));
        this.appendOutputsOfElementLikeNode(node, null, node.listeners);
    }
    validateReferenceBasedDeferredTrigger(block, trigger) {
        if (trigger.reference === null) {
            if (block.placeholder === null) {
                this.tcb.oobRecorder.deferImplicitTriggerMissingPlaceholder(this.tcb.id, trigger);
                return;
            }
            let rootNode = null;
            for (const child of block.placeholder.children) {
                // Skip over empty text nodes if the host doesn't preserve whitespaces.
                if (!this.tcb.hostPreserveWhitespaces &&
                    child instanceof compiler_1.TmplAstText &&
                    child.value.trim().length === 0) {
                    continue;
                }
                // Capture the first root node.
                if (rootNode === null) {
                    rootNode = child;
                }
                else {
                    // More than one root node is invalid. Reset it and break
                    // the loop so the assertion below can flag it.
                    rootNode = null;
                    break;
                }
            }
            if (rootNode === null || !(rootNode instanceof compiler_1.TmplAstElement)) {
                this.tcb.oobRecorder.deferImplicitTriggerInvalidPlaceholder(this.tcb.id, trigger);
            }
            return;
        }
        if (this.tcb.boundTarget.getDeferredTriggerTarget(block, trigger) === null) {
            this.tcb.oobRecorder.inaccessibleDeferredTriggerElement(this.tcb.id, trigger);
        }
    }
    /** Reports a diagnostic if there are any `@let` declarations that conflict with a node. */
    static checkConflictingLet(scope, node) {
        if (scope.letDeclOpMap.has(node.name)) {
            scope.tcb.oobRecorder.conflictingDeclaration(scope.tcb.id, scope.letDeclOpMap.get(node.name).node);
        }
    }
}
exports.Scope = Scope;
