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
exports.TcbUnclaimedOutputsOp = exports.TcbDirectiveOutputsOp = void 0;
exports.tcbEventHandlerExpression = tcbEventHandlerExpression;
const compiler_1 = require("@angular/compiler");
const typescript_1 = __importDefault(require("typescript"));
const base_1 = require("./base");
const diagnostics_1 = require("../diagnostics");
const expression_1 = require("./expression");
const ts_util_1 = require("../ts_util");
const comments_1 = require("../comments");
const bindings_1 = require("./bindings");
const EVENT_PARAMETER = '$event';
/**
 * Similar to `tcbExpression`, this function converts the provided `AST` expression into a
 * `ts.Expression`, with special handling of the `$event` variable that can be used within event
 * bindings.
 */
function tcbEventHandlerExpression(ast, tcb, scope) {
    const translator = new TcbEventHandlerTranslator(tcb, scope);
    return translator.translate(ast);
}
/**
 * A `TcbOp` which generates code to check event bindings on an element that correspond with the
 * outputs of a directive.
 *
 * Executing this operation returns nothing.
 */
class TcbDirectiveOutputsOp extends base_1.TcbOp {
    constructor(tcb, scope, node, inputs, outputs, dir) {
        super();
        this.tcb = tcb;
        this.scope = scope;
        this.node = node;
        this.inputs = inputs;
        this.outputs = outputs;
        this.dir = dir;
    }
    get optional() {
        return false;
    }
    execute() {
        let dirId = null;
        const outputs = this.dir.outputs;
        for (const output of this.outputs) {
            if (output.type === compiler_1.ParsedEventType.LegacyAnimation ||
                !outputs.hasBindingPropertyName(output.name)) {
                continue;
            }
            if (this.tcb.env.config.checkTypeOfOutputEvents &&
                this.inputs !== null &&
                output.name.endsWith('Change')) {
                const inputName = output.name.slice(0, -6);
                (0, bindings_1.checkSplitTwoWayBinding)(inputName, output, this.inputs, this.tcb);
            }
            // TODO(alxhub): consider supporting multiple fields with the same property name for outputs.
            const field = outputs.getByBindingPropertyName(output.name)[0].classPropertyName;
            if (dirId === null) {
                dirId = this.scope.resolve(this.node, this.dir);
            }
            const outputField = typescript_1.default.factory.createElementAccessExpression(dirId, typescript_1.default.factory.createStringLiteral(field));
            (0, diagnostics_1.addParseSpanInfo)(outputField, output.keySpan);
            if (this.tcb.env.config.checkTypeOfOutputEvents) {
                // For strict checking of directive events, generate a call to the `subscribe` method
                // on the directive's output field to let type information flow into the handler function's
                // `$event` parameter.
                const handler = tcbCreateEventHandler(output, this.tcb, this.scope, 0 /* EventParamType.Infer */);
                const subscribeFn = typescript_1.default.factory.createPropertyAccessExpression(outputField, 'subscribe');
                const call = typescript_1.default.factory.createCallExpression(subscribeFn, /* typeArguments */ undefined, [
                    handler,
                ]);
                (0, diagnostics_1.addParseSpanInfo)(call, output.sourceSpan);
                this.scope.addStatement(typescript_1.default.factory.createExpressionStatement(call));
            }
            else {
                // If strict checking of directive events is disabled:
                //
                // * We still generate the access to the output field as a statement in the TCB so consumers
                //   of the `TemplateTypeChecker` can still find the node for the class member for the
                //   output.
                // * Emit a handler function where the `$event` parameter has an explicit `any` type.
                this.scope.addStatement(typescript_1.default.factory.createExpressionStatement(outputField));
                const handler = tcbCreateEventHandler(output, this.tcb, this.scope, 1 /* EventParamType.Any */);
                this.scope.addStatement(typescript_1.default.factory.createExpressionStatement(handler));
            }
        }
        return null;
    }
}
exports.TcbDirectiveOutputsOp = TcbDirectiveOutputsOp;
/**
 * A `TcbOp` which generates code to check "unclaimed outputs" - event bindings on an element which
 * were not attributed to any directive or component, and are instead processed against the HTML
 * element itself.
 *
 * Executing this operation returns nothing.
 */
class TcbUnclaimedOutputsOp extends base_1.TcbOp {
    constructor(tcb, scope, target, outputs, inputs, claimedOutputs) {
        super();
        this.tcb = tcb;
        this.scope = scope;
        this.target = target;
        this.outputs = outputs;
        this.inputs = inputs;
        this.claimedOutputs = claimedOutputs;
    }
    get optional() {
        return false;
    }
    execute() {
        let elId = null;
        // TODO(alxhub): this could be more efficient.
        for (const output of this.outputs) {
            if (this.claimedOutputs?.has(output.name)) {
                // Skip this event handler as it was claimed by a directive.
                continue;
            }
            if (this.tcb.env.config.checkTypeOfOutputEvents &&
                this.inputs !== null &&
                output.name.endsWith('Change')) {
                const inputName = output.name.slice(0, -6);
                if ((0, bindings_1.checkSplitTwoWayBinding)(inputName, output, this.inputs, this.tcb)) {
                    // Skip this event handler as the error was already handled.
                    continue;
                }
            }
            if (output.type === compiler_1.ParsedEventType.LegacyAnimation) {
                // Animation output bindings always have an `$event` parameter of type `AnimationEvent`.
                const eventType = this.tcb.env.config.checkTypeOfAnimationEvents
                    ? this.tcb.env.referenceExternalType('@angular/animations', 'AnimationEvent')
                    : 1 /* EventParamType.Any */;
                const handler = tcbCreateEventHandler(output, this.tcb, this.scope, eventType);
                this.scope.addStatement(typescript_1.default.factory.createExpressionStatement(handler));
            }
            else if (output.type === compiler_1.ParsedEventType.Animation) {
                const eventType = this.tcb.env.referenceExternalType('@angular/core', 'AnimationCallbackEvent');
                const handler = tcbCreateEventHandler(output, this.tcb, this.scope, eventType);
                this.scope.addStatement(typescript_1.default.factory.createExpressionStatement(handler));
            }
            else if (this.tcb.env.config.checkTypeOfDomEvents) {
                // If strict checking of DOM events is enabled, generate a call to `addEventListener` on
                // the element instance so that TypeScript's type inference for
                // `HTMLElement.addEventListener` using `HTMLElementEventMap` to infer an accurate type for
                // `$event` depending on the event name. For unknown event names, TypeScript resorts to the
                // base `Event` type.
                let target;
                let domEventAssertion;
                // Only check for `window` and `document` since in theory any target can be passed.
                if (output.target === 'window' || output.target === 'document') {
                    target = typescript_1.default.factory.createIdentifier(output.target);
                }
                else if (elId === null) {
                    target = elId = this.scope.resolve(this.target);
                }
                else {
                    target = elId;
                }
                // By default the target of an event is `EventTarget | null`, because of bubbling
                // and custom events. This can be inconvenient in some common cases like `input` elements
                // since we don't have the ability to type cast in templates. We can improve the type
                // checking for some of these cases by inferring the target based on the element it was
                // bound to. We can only do this safely if the element is a void element (e.g. `input` or
                // `img`), because we know that it couldn't have bubbled from a child. The event handler
                // with the assertion would look as follows:
                //
                // ```
                // const _t1 = document.createElement('input');
                //
                // _t1.addEventListener('input', ($event) => {
                //   ɵassertType<typeof _t1>($event.target);
                //   handler($event.target);
                // });
                // ```
                if (this.target instanceof compiler_1.TmplAstElement &&
                    this.target.isVoid &&
                    typescript_1.default.isIdentifier(target) &&
                    this.tcb.env.config.allowDomEventAssertion) {
                    domEventAssertion = typescript_1.default.factory.createCallExpression(this.tcb.env.referenceExternalSymbol('@angular/core', 'ɵassertType'), [typescript_1.default.factory.createTypeQueryNode(target)], [
                        typescript_1.default.factory.createPropertyAccessExpression(typescript_1.default.factory.createIdentifier(EVENT_PARAMETER), 'target'),
                    ]);
                }
                const propertyAccess = typescript_1.default.factory.createPropertyAccessExpression(target, 'addEventListener');
                (0, diagnostics_1.addParseSpanInfo)(propertyAccess, output.keySpan);
                const handler = tcbCreateEventHandler(output, this.tcb, this.scope, 0 /* EventParamType.Infer */, domEventAssertion);
                const call = typescript_1.default.factory.createCallExpression(
                /* expression */ propertyAccess, 
                /* typeArguments */ undefined, 
                /* arguments */ [typescript_1.default.factory.createStringLiteral(output.name), handler]);
                (0, diagnostics_1.addParseSpanInfo)(call, output.sourceSpan);
                this.scope.addStatement(typescript_1.default.factory.createExpressionStatement(call));
            }
            else {
                // If strict checking of DOM inputs is disabled, emit a handler function where the `$event`
                // parameter has an explicit `any` type.
                const handler = tcbCreateEventHandler(output, this.tcb, this.scope, 1 /* EventParamType.Any */);
                this.scope.addStatement(typescript_1.default.factory.createExpressionStatement(handler));
            }
        }
        return null;
    }
}
exports.TcbUnclaimedOutputsOp = TcbUnclaimedOutputsOp;
class TcbEventHandlerTranslator extends expression_1.TcbExpressionTranslator {
    resolve(ast) {
        // Recognize a property read on the implicit receiver corresponding with the event parameter
        // that is available in event bindings. Since this variable is a parameter of the handler
        // function that the converted expression becomes a child of, just create a reference to the
        // parameter by its name.
        if (ast instanceof compiler_1.PropertyRead &&
            ast.receiver instanceof compiler_1.ImplicitReceiver &&
            !(ast.receiver instanceof compiler_1.ThisReceiver) &&
            ast.name === EVENT_PARAMETER) {
            const event = typescript_1.default.factory.createIdentifier(EVENT_PARAMETER);
            (0, diagnostics_1.addParseSpanInfo)(event, ast.nameSpan);
            return event;
        }
        return super.resolve(ast);
    }
    isValidLetDeclarationAccess() {
        // Event listeners are allowed to read `@let` declarations before
        // they're declared since the callback won't be executed immediately.
        return true;
    }
}
/**
 * Creates an arrow function to be used as handler function for event bindings. The handler
 * function has a single parameter `$event` and the bound event's handler `AST` represented as a
 * TypeScript expression as its body.
 *
 * When `eventType` is set to `Infer`, the `$event` parameter will not have an explicit type. This
 * allows for the created handler function to have its `$event` parameter's type inferred based on
 * how it's used, to enable strict type checking of event bindings. When set to `Any`, the `$event`
 * parameter will have an explicit `any` type, effectively disabling strict type checking of event
 * bindings. Alternatively, an explicit type can be passed for the `$event` parameter.
 */
function tcbCreateEventHandler(event, tcb, scope, eventType, assertionExpression) {
    const handler = tcbEventHandlerExpression(event.handler, tcb, scope);
    const statements = [];
    if (assertionExpression !== undefined) {
        statements.push(typescript_1.default.factory.createExpressionStatement(assertionExpression));
    }
    // TODO(crisbeto): remove the `checkTwoWayBoundEvents` check in v20.
    if (event.type === compiler_1.ParsedEventType.TwoWay && tcb.env.config.checkTwoWayBoundEvents) {
        // If we're dealing with a two-way event, we create a variable initialized to the unwrapped
        // signal value of the expression and then we assign `$event` to it. Note that in most cases
        // this will already be covered by the corresponding input binding, however it allows us to
        // handle the case where the input has a wider type than the output (see #58971).
        const target = tcb.allocateId();
        const assignment = typescript_1.default.factory.createBinaryExpression(target, typescript_1.default.SyntaxKind.EqualsToken, typescript_1.default.factory.createIdentifier(EVENT_PARAMETER));
        statements.push((0, ts_util_1.tsCreateVariable)(target, tcb.env.config.allowSignalsInTwoWayBindings ? (0, expression_1.unwrapWritableSignal)(handler, tcb) : handler), typescript_1.default.factory.createExpressionStatement(assignment));
    }
    else {
        statements.push(typescript_1.default.factory.createExpressionStatement(handler));
    }
    let eventParamType;
    if (eventType === 0 /* EventParamType.Infer */) {
        eventParamType = undefined;
    }
    else if (eventType === 1 /* EventParamType.Any */) {
        eventParamType = typescript_1.default.factory.createKeywordTypeNode(typescript_1.default.SyntaxKind.AnyKeyword);
    }
    else {
        eventParamType = eventType;
    }
    // Obtain all guards that have been applied to the scope and its parents, as they have to be
    // repeated within the handler function for their narrowing to be in effect within the handler.
    const guards = scope.guards();
    let body = typescript_1.default.factory.createBlock(statements);
    if (guards !== null) {
        // Wrap the body in an `if` statement containing all guards that have to be applied.
        body = typescript_1.default.factory.createBlock([typescript_1.default.factory.createIfStatement(guards, body)]);
    }
    const eventParam = typescript_1.default.factory.createParameterDeclaration(
    /* modifiers */ undefined, 
    /* dotDotDotToken */ undefined, 
    /* name */ EVENT_PARAMETER, 
    /* questionToken */ undefined, 
    /* type */ eventParamType);
    (0, comments_1.addExpressionIdentifier)(eventParam, comments_1.ExpressionIdentifier.EVENT_PARAMETER);
    // Return an arrow function instead of a function expression to preserve the `this` context.
    return typescript_1.default.factory.createArrowFunction(
    /* modifiers */ undefined, 
    /* typeParameters */ undefined, 
    /* parameters */ [eventParam], 
    /* type */ typescript_1.default.factory.createKeywordTypeNode(typescript_1.default.SyntaxKind.AnyKeyword), 
    /* equalsGreaterThanToken */ undefined, 
    /* body */ body);
}
