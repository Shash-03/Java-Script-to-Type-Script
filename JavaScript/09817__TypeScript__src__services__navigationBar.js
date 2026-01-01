"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNavigationBarItems = getNavigationBarItems;
exports.getNavigationTree = getNavigationTree;
const ts_js_1 = require("./_namespaces/ts.js");
/**
 * Matches all whitespace characters in a string. Eg:
 *
 * "app.
 *
 * onactivated"
 *
 * matches because of the newline, whereas
 *
 * "app.onactivated"
 *
 * does not match.
 */
const whiteSpaceRegex = /\s+/g;
/**
 * Maximum amount of characters to return
 * The amount was chosen arbitrarily.
 */
const maxLength = 150;
// Keep sourceFile handy so we don't have to search for it every time we need to call `getText`.
let curCancellationToken;
let curSourceFile;
/**
 * For performance, we keep navigation bar parents on a stack rather than passing them through each recursion.
 * `parent` is the current parent and is *not* stored in parentsStack.
 * `startNode` sets a new parent and `endNode` returns to the previous parent.
 */
let parentsStack = [];
let parent;
const trackedEs5ClassesStack = [];
let trackedEs5Classes;
// NavigationBarItem requires an array, but will not mutate it, so just give it this for performance.
let emptyChildItemArray = [];
/** @internal */
function getNavigationBarItems(sourceFile, cancellationToken) {
    curCancellationToken = cancellationToken;
    curSourceFile = sourceFile;
    try {
        return (0, ts_js_1.map)(primaryNavBarMenuItems(rootNavigationBarNode(sourceFile)), convertToPrimaryNavBarMenuItem);
    }
    finally {
        reset();
    }
}
/** @internal */
function getNavigationTree(sourceFile, cancellationToken) {
    curCancellationToken = cancellationToken;
    curSourceFile = sourceFile;
    try {
        return convertToTree(rootNavigationBarNode(sourceFile));
    }
    finally {
        reset();
    }
}
function reset() {
    curSourceFile = undefined;
    curCancellationToken = undefined;
    parentsStack = [];
    parent = undefined;
    emptyChildItemArray = [];
}
function nodeText(node) {
    return cleanText(node.getText(curSourceFile));
}
function navigationBarNodeKind(n) {
    return n.node.kind;
}
function pushChild(parent, child) {
    if (parent.children) {
        parent.children.push(child);
    }
    else {
        parent.children = [child];
    }
}
function rootNavigationBarNode(sourceFile) {
    ts_js_1.Debug.assert(!parentsStack.length);
    const root = { node: sourceFile, name: undefined, additionalNodes: undefined, parent: undefined, children: undefined, indent: 0 };
    parent = root;
    for (const statement of sourceFile.statements) {
        addChildrenRecursively(statement);
    }
    endNode();
    ts_js_1.Debug.assert(!parent && !parentsStack.length);
    return root;
}
function addLeafNode(node, name) {
    pushChild(parent, emptyNavigationBarNode(node, name));
}
function emptyNavigationBarNode(node, name) {
    return {
        node,
        name: name || ((0, ts_js_1.isDeclaration)(node) || (0, ts_js_1.isExpression)(node) ? (0, ts_js_1.getNameOfDeclaration)(node) : undefined),
        additionalNodes: undefined,
        parent,
        children: undefined,
        indent: parent.indent + 1,
    };
}
function addTrackedEs5Class(name) {
    if (!trackedEs5Classes) {
        trackedEs5Classes = new Map();
    }
    trackedEs5Classes.set(name, true);
}
function endNestedNodes(depth) {
    for (let i = 0; i < depth; i++)
        endNode();
}
function startNestedNodes(targetNode, entityName) {
    const names = [];
    while (!(0, ts_js_1.isPropertyNameLiteral)(entityName)) {
        const name = (0, ts_js_1.getNameOrArgument)(entityName);
        const nameText = (0, ts_js_1.getElementOrPropertyAccessName)(entityName);
        entityName = entityName.expression;
        if (nameText === "prototype" || (0, ts_js_1.isPrivateIdentifier)(name))
            continue;
        names.push(name);
    }
    names.push(entityName);
    for (let i = names.length - 1; i > 0; i--) {
        const name = names[i];
        startNode(targetNode, name);
    }
    return [names.length - 1, names[0]];
}
/**
 * Add a new level of NavigationBarNodes.
 * This pushes to the stack, so you must call `endNode` when you are done adding to this node.
 */
function startNode(node, name) {
    const navNode = emptyNavigationBarNode(node, name);
    pushChild(parent, navNode);
    // Save the old parent
    parentsStack.push(parent);
    trackedEs5ClassesStack.push(trackedEs5Classes);
    trackedEs5Classes = undefined;
    parent = navNode;
}
/** Call after calling `startNode` and adding children to it. */
function endNode() {
    if (parent.children) {
        mergeChildren(parent.children, parent);
        sortChildren(parent.children);
    }
    parent = parentsStack.pop();
    trackedEs5Classes = trackedEs5ClassesStack.pop();
}
function addNodeWithRecursiveChild(node, child, name) {
    startNode(node, name);
    addChildrenRecursively(child);
    endNode();
}
function addNodeWithRecursiveInitializer(node) {
    if (node.initializer && isFunctionOrClassExpression(node.initializer)) {
        startNode(node);
        (0, ts_js_1.forEachChild)(node.initializer, addChildrenRecursively);
        endNode();
    }
    else {
        addNodeWithRecursiveChild(node, node.initializer);
    }
}
function hasNavigationBarName(node) {
    const name = (0, ts_js_1.getNameOfDeclaration)(node);
    if (name === undefined)
        return false;
    if ((0, ts_js_1.isComputedPropertyName)(name)) {
        const expression = name.expression;
        return (0, ts_js_1.isEntityNameExpression)(expression) || (0, ts_js_1.isNumericLiteral)(expression) || (0, ts_js_1.isStringOrNumericLiteralLike)(expression);
    }
    return !!name;
}
/** Look for navigation bar items in node's subtree, adding them to the current `parent`. */
function addChildrenRecursively(node) {
    curCancellationToken.throwIfCancellationRequested();
    if (!node || (0, ts_js_1.isToken)(node)) {
        return;
    }
    switch (node.kind) {
        case ts_js_1.SyntaxKind.Constructor:
            // Get parameter properties, and treat them as being on the *same* level as the constructor, not under it.
            const ctr = node;
            addNodeWithRecursiveChild(ctr, ctr.body);
            // Parameter properties are children of the class, not the constructor.
            for (const param of ctr.parameters) {
                if ((0, ts_js_1.isParameterPropertyDeclaration)(param, ctr)) {
                    addLeafNode(param);
                }
            }
            break;
        case ts_js_1.SyntaxKind.MethodDeclaration:
        case ts_js_1.SyntaxKind.GetAccessor:
        case ts_js_1.SyntaxKind.SetAccessor:
        case ts_js_1.SyntaxKind.MethodSignature:
            if (hasNavigationBarName(node)) {
                addNodeWithRecursiveChild(node, node.body);
            }
            break;
        case ts_js_1.SyntaxKind.PropertyDeclaration:
            if (hasNavigationBarName(node)) {
                addNodeWithRecursiveInitializer(node);
            }
            break;
        case ts_js_1.SyntaxKind.PropertySignature:
            if (hasNavigationBarName(node)) {
                addLeafNode(node);
            }
            break;
        case ts_js_1.SyntaxKind.ImportClause:
            const importClause = node;
            // Handle default import case e.g.:
            //    import d from "mod";
            if (importClause.name) {
                addLeafNode(importClause.name);
            }
            // Handle named bindings in imports e.g.:
            //    import * as NS from "mod";
            //    import {a, b as B} from "mod";
            const { namedBindings } = importClause;
            if (namedBindings) {
                if (namedBindings.kind === ts_js_1.SyntaxKind.NamespaceImport) {
                    addLeafNode(namedBindings);
                }
                else {
                    for (const element of namedBindings.elements) {
                        addLeafNode(element);
                    }
                }
            }
            break;
        case ts_js_1.SyntaxKind.ShorthandPropertyAssignment:
            addNodeWithRecursiveChild(node, node.name);
            break;
        case ts_js_1.SyntaxKind.SpreadAssignment:
            const { expression } = node;
            // Use the expression as the name of the SpreadAssignment, otherwise show as <unknown>.
            (0, ts_js_1.isIdentifier)(expression) ? addLeafNode(node, expression) : addLeafNode(node);
            break;
        case ts_js_1.SyntaxKind.BindingElement:
        case ts_js_1.SyntaxKind.PropertyAssignment:
        case ts_js_1.SyntaxKind.VariableDeclaration: {
            const child = node;
            if ((0, ts_js_1.isBindingPattern)(child.name)) {
                addChildrenRecursively(child.name);
            }
            else {
                addNodeWithRecursiveInitializer(child);
            }
            break;
        }
        case ts_js_1.SyntaxKind.FunctionDeclaration:
            const nameNode = node.name;
            // If we see a function declaration track as a possible ES5 class
            if (nameNode && (0, ts_js_1.isIdentifier)(nameNode)) {
                addTrackedEs5Class(nameNode.text);
            }
            addNodeWithRecursiveChild(node, node.body);
            break;
        case ts_js_1.SyntaxKind.ArrowFunction:
        case ts_js_1.SyntaxKind.FunctionExpression:
            addNodeWithRecursiveChild(node, node.body);
            break;
        case ts_js_1.SyntaxKind.EnumDeclaration:
            startNode(node);
            for (const member of node.members) {
                if (!isComputedProperty(member)) {
                    addLeafNode(member);
                }
            }
            endNode();
            break;
        case ts_js_1.SyntaxKind.ClassDeclaration:
        case ts_js_1.SyntaxKind.ClassExpression:
        case ts_js_1.SyntaxKind.InterfaceDeclaration:
            startNode(node);
            for (const member of node.members) {
                addChildrenRecursively(member);
            }
            endNode();
            break;
        case ts_js_1.SyntaxKind.ModuleDeclaration:
            addNodeWithRecursiveChild(node, getInteriorModule(node).body);
            break;
        case ts_js_1.SyntaxKind.ExportAssignment: {
            const expression = (0, ts_js_1.skipOuterExpressions)(node.expression);
            const child = (0, ts_js_1.isObjectLiteralExpression)(expression) || (0, ts_js_1.isCallExpression)(expression) || (0, ts_js_1.isClassExpression)(expression) ? expression :
                (0, ts_js_1.isArrowFunction)(expression) || (0, ts_js_1.isFunctionExpression)(expression) ? expression.body : undefined;
            if (child) {
                startNode(node);
                addChildrenRecursively(child);
                endNode();
            }
            else {
                addLeafNode(node);
            }
            break;
        }
        case ts_js_1.SyntaxKind.ExportSpecifier:
        case ts_js_1.SyntaxKind.ImportEqualsDeclaration:
        case ts_js_1.SyntaxKind.IndexSignature:
        case ts_js_1.SyntaxKind.CallSignature:
        case ts_js_1.SyntaxKind.ConstructSignature:
        case ts_js_1.SyntaxKind.TypeAliasDeclaration:
            addLeafNode(node);
            break;
        case ts_js_1.SyntaxKind.CallExpression:
        case ts_js_1.SyntaxKind.BinaryExpression: {
            const special = (0, ts_js_1.getAssignmentDeclarationKind)(node);
            switch (special) {
                case ts_js_1.AssignmentDeclarationKind.ExportsProperty:
                case ts_js_1.AssignmentDeclarationKind.ModuleExports:
                    addNodeWithRecursiveChild(node, node.right);
                    return;
                case ts_js_1.AssignmentDeclarationKind.Prototype:
                case ts_js_1.AssignmentDeclarationKind.PrototypeProperty: {
                    const binaryExpression = node;
                    const assignmentTarget = binaryExpression.left;
                    const prototypeAccess = special === ts_js_1.AssignmentDeclarationKind.PrototypeProperty ?
                        assignmentTarget.expression :
                        assignmentTarget;
                    let depth = 0;
                    let className;
                    // If we see a prototype assignment, start tracking the target as a class
                    // This is only done for simple classes not nested assignments.
                    if ((0, ts_js_1.isIdentifier)(prototypeAccess.expression)) {
                        addTrackedEs5Class(prototypeAccess.expression.text);
                        className = prototypeAccess.expression;
                    }
                    else {
                        [depth, className] = startNestedNodes(binaryExpression, prototypeAccess.expression);
                    }
                    if (special === ts_js_1.AssignmentDeclarationKind.Prototype) {
                        if ((0, ts_js_1.isObjectLiteralExpression)(binaryExpression.right)) {
                            if (binaryExpression.right.properties.length > 0) {
                                startNode(binaryExpression, className);
                                (0, ts_js_1.forEachChild)(binaryExpression.right, addChildrenRecursively);
                                endNode();
                            }
                        }
                    }
                    else if ((0, ts_js_1.isFunctionExpression)(binaryExpression.right) || (0, ts_js_1.isArrowFunction)(binaryExpression.right)) {
                        addNodeWithRecursiveChild(node, binaryExpression.right, className);
                    }
                    else {
                        startNode(binaryExpression, className);
                        addNodeWithRecursiveChild(node, binaryExpression.right, assignmentTarget.name);
                        endNode();
                    }
                    endNestedNodes(depth);
                    return;
                }
                case ts_js_1.AssignmentDeclarationKind.ObjectDefinePropertyValue:
                case ts_js_1.AssignmentDeclarationKind.ObjectDefinePrototypeProperty: {
                    const defineCall = node;
                    const className = special === ts_js_1.AssignmentDeclarationKind.ObjectDefinePropertyValue ?
                        defineCall.arguments[0] :
                        defineCall.arguments[0].expression;
                    const memberName = defineCall.arguments[1];
                    const [depth, classNameIdentifier] = startNestedNodes(node, className);
                    startNode(node, classNameIdentifier);
                    startNode(node, (0, ts_js_1.setTextRange)(ts_js_1.factory.createIdentifier(memberName.text), memberName));
                    addChildrenRecursively(node.arguments[2]);
                    endNode();
                    endNode();
                    endNestedNodes(depth);
                    return;
                }
                case ts_js_1.AssignmentDeclarationKind.Property: {
                    const binaryExpression = node;
                    const assignmentTarget = binaryExpression.left;
                    const targetFunction = assignmentTarget.expression;
                    if ((0, ts_js_1.isIdentifier)(targetFunction) && (0, ts_js_1.getElementOrPropertyAccessName)(assignmentTarget) !== "prototype" &&
                        trackedEs5Classes && trackedEs5Classes.has(targetFunction.text)) {
                        if ((0, ts_js_1.isFunctionExpression)(binaryExpression.right) || (0, ts_js_1.isArrowFunction)(binaryExpression.right)) {
                            addNodeWithRecursiveChild(node, binaryExpression.right, targetFunction);
                        }
                        else if ((0, ts_js_1.isBindableStaticAccessExpression)(assignmentTarget)) {
                            startNode(binaryExpression, targetFunction);
                            addNodeWithRecursiveChild(binaryExpression.left, binaryExpression.right, (0, ts_js_1.getNameOrArgument)(assignmentTarget));
                            endNode();
                        }
                        return;
                    }
                    break;
                }
                case ts_js_1.AssignmentDeclarationKind.ThisProperty:
                case ts_js_1.AssignmentDeclarationKind.None:
                case ts_js_1.AssignmentDeclarationKind.ObjectDefinePropertyExports:
                    break;
                default:
                    ts_js_1.Debug.assertNever(special);
            }
        }
        // falls through
        default:
            if ((0, ts_js_1.hasJSDocNodes)(node)) {
                (0, ts_js_1.forEach)(node.jsDoc, jsDoc => {
                    (0, ts_js_1.forEach)(jsDoc.tags, tag => {
                        if ((0, ts_js_1.isJSDocTypeAlias)(tag)) {
                            addLeafNode(tag);
                        }
                    });
                });
            }
            (0, ts_js_1.forEachChild)(node, addChildrenRecursively);
    }
}
/** Merge declarations of the same kind. */
function mergeChildren(children, node) {
    const nameToItems = new Map();
    (0, ts_js_1.filterMutate)(children, (child, index) => {
        const declName = child.name || (0, ts_js_1.getNameOfDeclaration)(child.node);
        const name = declName && nodeText(declName);
        if (!name) {
            // Anonymous items are never merged.
            return true;
        }
        const itemsWithSameName = nameToItems.get(name);
        if (!itemsWithSameName) {
            nameToItems.set(name, child);
            return true;
        }
        if (itemsWithSameName instanceof Array) {
            for (const itemWithSameName of itemsWithSameName) {
                if (tryMerge(itemWithSameName, child, index, node)) {
                    return false;
                }
            }
            itemsWithSameName.push(child);
            return true;
        }
        else {
            const itemWithSameName = itemsWithSameName;
            if (tryMerge(itemWithSameName, child, index, node)) {
                return false;
            }
            nameToItems.set(name, [itemWithSameName, child]);
            return true;
        }
    });
}
const isEs5ClassMember = {
    [ts_js_1.AssignmentDeclarationKind.Property]: true,
    [ts_js_1.AssignmentDeclarationKind.PrototypeProperty]: true,
    [ts_js_1.AssignmentDeclarationKind.ObjectDefinePropertyValue]: true,
    [ts_js_1.AssignmentDeclarationKind.ObjectDefinePrototypeProperty]: true,
    [ts_js_1.AssignmentDeclarationKind.None]: false,
    [ts_js_1.AssignmentDeclarationKind.ExportsProperty]: false,
    [ts_js_1.AssignmentDeclarationKind.ModuleExports]: false,
    [ts_js_1.AssignmentDeclarationKind.ObjectDefinePropertyExports]: false,
    [ts_js_1.AssignmentDeclarationKind.Prototype]: true,
    [ts_js_1.AssignmentDeclarationKind.ThisProperty]: false,
};
function tryMergeEs5Class(a, b, bIndex, parent) {
    function isPossibleConstructor(node) {
        return (0, ts_js_1.isFunctionExpression)(node) || (0, ts_js_1.isFunctionDeclaration)(node) || (0, ts_js_1.isVariableDeclaration)(node);
    }
    const bAssignmentDeclarationKind = (0, ts_js_1.isBinaryExpression)(b.node) || (0, ts_js_1.isCallExpression)(b.node) ?
        (0, ts_js_1.getAssignmentDeclarationKind)(b.node) :
        ts_js_1.AssignmentDeclarationKind.None;
    const aAssignmentDeclarationKind = (0, ts_js_1.isBinaryExpression)(a.node) || (0, ts_js_1.isCallExpression)(a.node) ?
        (0, ts_js_1.getAssignmentDeclarationKind)(a.node) :
        ts_js_1.AssignmentDeclarationKind.None;
    // We treat this as an es5 class and merge the nodes in in one of several cases
    if ((isEs5ClassMember[bAssignmentDeclarationKind] && isEs5ClassMember[aAssignmentDeclarationKind]) // merge two class elements
        || (isPossibleConstructor(a.node) && isEs5ClassMember[bAssignmentDeclarationKind]) // ctor function & member
        || (isPossibleConstructor(b.node) && isEs5ClassMember[aAssignmentDeclarationKind]) // member & ctor function
        || ((0, ts_js_1.isClassDeclaration)(a.node) && isSynthesized(a.node) && isEs5ClassMember[bAssignmentDeclarationKind]) // class (generated) & member
        || ((0, ts_js_1.isClassDeclaration)(b.node) && isEs5ClassMember[aAssignmentDeclarationKind]) // member & class (generated)
        || ((0, ts_js_1.isClassDeclaration)(a.node) && isSynthesized(a.node) && isPossibleConstructor(b.node)) // class (generated) & ctor
        || ((0, ts_js_1.isClassDeclaration)(b.node) && isPossibleConstructor(a.node) && isSynthesized(a.node)) // ctor & class (generated)
    ) {
        let lastANode = a.additionalNodes && (0, ts_js_1.lastOrUndefined)(a.additionalNodes) || a.node;
        if ((!(0, ts_js_1.isClassDeclaration)(a.node) && !(0, ts_js_1.isClassDeclaration)(b.node)) // If neither outline node is a class
            || isPossibleConstructor(a.node) || isPossibleConstructor(b.node) // If either function is a constructor function
        ) {
            const ctorFunction = isPossibleConstructor(a.node) ? a.node :
                isPossibleConstructor(b.node) ? b.node :
                    undefined;
            if (ctorFunction !== undefined) {
                const ctorNode = (0, ts_js_1.setTextRange)(ts_js_1.factory.createConstructorDeclaration(/*modifiers*/ undefined, [], /*body*/ undefined), ctorFunction);
                const ctor = emptyNavigationBarNode(ctorNode);
                ctor.indent = a.indent + 1;
                ctor.children = a.node === ctorFunction ? a.children : b.children;
                a.children = a.node === ctorFunction ? (0, ts_js_1.concatenate)([ctor], b.children || [b]) : (0, ts_js_1.concatenate)(a.children || [{ ...a }], [ctor]);
            }
            else {
                if (a.children || b.children) {
                    a.children = (0, ts_js_1.concatenate)(a.children || [{ ...a }], b.children || [b]);
                    if (a.children) {
                        mergeChildren(a.children, a);
                        sortChildren(a.children);
                    }
                }
            }
            lastANode = a.node = (0, ts_js_1.setTextRange)(ts_js_1.factory.createClassDeclaration(
            /*modifiers*/ undefined, a.name || ts_js_1.factory.createIdentifier("__class__"), 
            /*typeParameters*/ undefined, 
            /*heritageClauses*/ undefined, []), a.node);
        }
        else {
            a.children = (0, ts_js_1.concatenate)(a.children, b.children);
            if (a.children) {
                mergeChildren(a.children, a);
            }
        }
        const bNode = b.node;
        // We merge if the outline node previous to b (bIndex - 1) is already part of the current class
        // We do this so that statements between class members that do not generate outline nodes do not split up the class outline:
        // Ex This should produce one outline node C:
        //    function C() {}; a = 1; C.prototype.m = function () {}
        // Ex This will produce 3 outline nodes: C, a, C
        //    function C() {}; let a = 1; C.prototype.m = function () {}
        if (parent.children[bIndex - 1].node.end === lastANode.end) {
            (0, ts_js_1.setTextRange)(lastANode, { pos: lastANode.pos, end: bNode.end });
        }
        else {
            if (!a.additionalNodes)
                a.additionalNodes = [];
            a.additionalNodes.push((0, ts_js_1.setTextRange)(ts_js_1.factory.createClassDeclaration(
            /*modifiers*/ undefined, a.name || ts_js_1.factory.createIdentifier("__class__"), 
            /*typeParameters*/ undefined, 
            /*heritageClauses*/ undefined, []), b.node));
        }
        return true;
    }
    return bAssignmentDeclarationKind === ts_js_1.AssignmentDeclarationKind.None ? false : true;
}
function tryMerge(a, b, bIndex, parent) {
    // const v = false as boolean;
    if (tryMergeEs5Class(a, b, bIndex, parent)) {
        return true;
    }
    if (shouldReallyMerge(a.node, b.node, parent)) {
        merge(a, b);
        return true;
    }
    return false;
}
/** a and b have the same name, but they may not be mergeable. */
function shouldReallyMerge(a, b, parent) {
    if (a.kind !== b.kind || a.parent !== b.parent && !(isOwnChild(a, parent) && isOwnChild(b, parent))) {
        return false;
    }
    switch (a.kind) {
        case ts_js_1.SyntaxKind.PropertyDeclaration:
        case ts_js_1.SyntaxKind.MethodDeclaration:
        case ts_js_1.SyntaxKind.GetAccessor:
        case ts_js_1.SyntaxKind.SetAccessor:
            return (0, ts_js_1.isStatic)(a) === (0, ts_js_1.isStatic)(b);
        case ts_js_1.SyntaxKind.ModuleDeclaration:
            return areSameModule(a, b)
                && getFullyQualifiedModuleName(a) === getFullyQualifiedModuleName(b);
        default:
            return true;
    }
}
function isSynthesized(node) {
    return !!(node.flags & ts_js_1.NodeFlags.Synthesized);
}
// We want to merge own children like `I` in in `module A { interface I {} } module A { interface I {} }`
// We don't want to merge unrelated children like `m` in `const o = { a: { m() {} }, b: { m() {} } };`
function isOwnChild(n, parent) {
    if (n.parent === undefined)
        return false;
    const par = (0, ts_js_1.isModuleBlock)(n.parent) ? n.parent.parent : n.parent;
    return par === parent.node || (0, ts_js_1.contains)(parent.additionalNodes, par);
}
// We use 1 NavNode to represent 'A.B.C', but there are multiple source nodes.
// Only merge module nodes that have the same chain. Don't merge 'A.B.C' with 'A'!
function areSameModule(a, b) {
    if (!a.body || !b.body) {
        return a.body === b.body;
    }
    return a.body.kind === b.body.kind && (a.body.kind !== ts_js_1.SyntaxKind.ModuleDeclaration || areSameModule(a.body, b.body));
}
/** Merge source into target. Source should be thrown away after this is called. */
function merge(target, source) {
    target.additionalNodes = target.additionalNodes || [];
    target.additionalNodes.push(source.node);
    if (source.additionalNodes) {
        target.additionalNodes.push(...source.additionalNodes);
    }
    target.children = (0, ts_js_1.concatenate)(target.children, source.children);
    if (target.children) {
        mergeChildren(target.children, target);
        sortChildren(target.children);
    }
}
/** Recursively ensure that each NavNode's children are in sorted order. */
function sortChildren(children) {
    children.sort(compareChildren);
}
function compareChildren(child1, child2) {
    return (0, ts_js_1.compareStringsCaseSensitiveUI)(tryGetName(child1.node), tryGetName(child2.node)) // TODO: GH#18217
        || (0, ts_js_1.compareValues)(navigationBarNodeKind(child1), navigationBarNodeKind(child2));
}
/**
 * This differs from getItemName because this is just used for sorting.
 * We only sort nodes by name that have a more-or-less "direct" name, as opposed to `new()` and the like.
 * So `new()` can still come before an `aardvark` method.
 */
function tryGetName(node) {
    if (node.kind === ts_js_1.SyntaxKind.ModuleDeclaration) {
        return getModuleName(node);
    }
    const declName = (0, ts_js_1.getNameOfDeclaration)(node);
    if (declName && (0, ts_js_1.isPropertyName)(declName)) {
        const propertyName = (0, ts_js_1.getPropertyNameForPropertyNameNode)(declName);
        return propertyName && (0, ts_js_1.unescapeLeadingUnderscores)(propertyName);
    }
    switch (node.kind) {
        case ts_js_1.SyntaxKind.FunctionExpression:
        case ts_js_1.SyntaxKind.ArrowFunction:
        case ts_js_1.SyntaxKind.ClassExpression:
            return getFunctionOrClassName(node);
        default:
            return undefined;
    }
}
function getItemName(node, name) {
    if (node.kind === ts_js_1.SyntaxKind.ModuleDeclaration) {
        return cleanText(getModuleName(node));
    }
    if (name) {
        const text = (0, ts_js_1.isIdentifier)(name) ? name.text
            : (0, ts_js_1.isElementAccessExpression)(name) ? `[${nodeText(name.argumentExpression)}]`
                : nodeText(name);
        if (text.length > 0) {
            return cleanText(text);
        }
    }
    switch (node.kind) {
        case ts_js_1.SyntaxKind.SourceFile:
            const sourceFile = node;
            return (0, ts_js_1.isExternalModule)(sourceFile)
                ? `"${(0, ts_js_1.escapeString)((0, ts_js_1.getBaseFileName)((0, ts_js_1.removeFileExtension)((0, ts_js_1.normalizePath)(sourceFile.fileName))))}"`
                : "<global>";
        case ts_js_1.SyntaxKind.ExportAssignment:
            return (0, ts_js_1.isExportAssignment)(node) && node.isExportEquals ? ts_js_1.InternalSymbolName.ExportEquals : ts_js_1.InternalSymbolName.Default;
        case ts_js_1.SyntaxKind.ArrowFunction:
        case ts_js_1.SyntaxKind.FunctionDeclaration:
        case ts_js_1.SyntaxKind.FunctionExpression:
        case ts_js_1.SyntaxKind.ClassDeclaration:
        case ts_js_1.SyntaxKind.ClassExpression:
            if ((0, ts_js_1.getSyntacticModifierFlags)(node) & ts_js_1.ModifierFlags.Default) {
                return "default";
            }
            // We may get a string with newlines or other whitespace in the case of an object dereference
            // (eg: "app\n.onactivated"), so we should remove the whitespace for readability in the
            // navigation bar.
            return getFunctionOrClassName(node);
        case ts_js_1.SyntaxKind.Constructor:
            return "constructor";
        case ts_js_1.SyntaxKind.ConstructSignature:
            return "new()";
        case ts_js_1.SyntaxKind.CallSignature:
            return "()";
        case ts_js_1.SyntaxKind.IndexSignature:
            return "[]";
        default:
            return "<unknown>";
    }
}
/** Flattens the NavNode tree to a list of items to appear in the primary navbar menu. */
function primaryNavBarMenuItems(root) {
    // The primary (middle) navbar menu displays the general code navigation hierarchy, similar to the navtree.
    // The secondary (right) navbar menu displays the child items of whichever primary item is selected.
    // Some less interesting items without their own child navigation items (e.g. a local variable declaration) only show up in the secondary menu.
    const primaryNavBarMenuItems = [];
    function recur(item) {
        if (shouldAppearInPrimaryNavBarMenu(item)) {
            primaryNavBarMenuItems.push(item);
            if (item.children) {
                for (const child of item.children) {
                    recur(child);
                }
            }
        }
    }
    recur(root);
    return primaryNavBarMenuItems;
    /** Determines if a node should appear in the primary navbar menu. */
    function shouldAppearInPrimaryNavBarMenu(item) {
        // Items with children should always appear in the primary navbar menu.
        if (item.children) {
            return true;
        }
        // Some nodes are otherwise important enough to always include in the primary navigation menu.
        switch (navigationBarNodeKind(item)) {
            case ts_js_1.SyntaxKind.ClassDeclaration:
            case ts_js_1.SyntaxKind.ClassExpression:
            case ts_js_1.SyntaxKind.EnumDeclaration:
            case ts_js_1.SyntaxKind.InterfaceDeclaration:
            case ts_js_1.SyntaxKind.ModuleDeclaration:
            case ts_js_1.SyntaxKind.SourceFile:
            case ts_js_1.SyntaxKind.TypeAliasDeclaration:
            case ts_js_1.SyntaxKind.JSDocTypedefTag:
            case ts_js_1.SyntaxKind.JSDocCallbackTag:
                return true;
            case ts_js_1.SyntaxKind.ArrowFunction:
            case ts_js_1.SyntaxKind.FunctionDeclaration:
            case ts_js_1.SyntaxKind.FunctionExpression:
                return isTopLevelFunctionDeclaration(item);
            default:
                return false;
        }
        function isTopLevelFunctionDeclaration(item) {
            if (!item.node.body) {
                return false;
            }
            switch (navigationBarNodeKind(item.parent)) {
                case ts_js_1.SyntaxKind.ModuleBlock:
                case ts_js_1.SyntaxKind.SourceFile:
                case ts_js_1.SyntaxKind.MethodDeclaration:
                case ts_js_1.SyntaxKind.Constructor:
                    return true;
                default:
                    return false;
            }
        }
    }
}
function convertToTree(n) {
    return {
        text: getItemName(n.node, n.name),
        kind: (0, ts_js_1.getNodeKind)(n.node),
        kindModifiers: getModifiers(n.node),
        spans: getSpans(n),
        nameSpan: n.name && getNodeSpan(n.name),
        childItems: (0, ts_js_1.map)(n.children, convertToTree),
    };
}
function convertToPrimaryNavBarMenuItem(n) {
    return {
        text: getItemName(n.node, n.name),
        kind: (0, ts_js_1.getNodeKind)(n.node),
        kindModifiers: getModifiers(n.node),
        spans: getSpans(n),
        childItems: (0, ts_js_1.map)(n.children, convertToSecondaryNavBarMenuItem) || emptyChildItemArray,
        indent: n.indent,
        bolded: false,
        grayed: false,
    };
    function convertToSecondaryNavBarMenuItem(n) {
        return {
            text: getItemName(n.node, n.name),
            kind: (0, ts_js_1.getNodeKind)(n.node),
            kindModifiers: (0, ts_js_1.getNodeModifiers)(n.node),
            spans: getSpans(n),
            childItems: emptyChildItemArray,
            indent: 0,
            bolded: false,
            grayed: false,
        };
    }
}
function getSpans(n) {
    const spans = [getNodeSpan(n.node)];
    if (n.additionalNodes) {
        for (const node of n.additionalNodes) {
            spans.push(getNodeSpan(node));
        }
    }
    return spans;
}
function getModuleName(moduleDeclaration) {
    // We want to maintain quotation marks.
    if ((0, ts_js_1.isAmbientModule)(moduleDeclaration)) {
        return (0, ts_js_1.getTextOfNode)(moduleDeclaration.name);
    }
    return getFullyQualifiedModuleName(moduleDeclaration);
}
function getFullyQualifiedModuleName(moduleDeclaration) {
    // Otherwise, we need to aggregate each identifier to build up the qualified name.
    const result = [(0, ts_js_1.getTextOfIdentifierOrLiteral)(moduleDeclaration.name)];
    while (moduleDeclaration.body && moduleDeclaration.body.kind === ts_js_1.SyntaxKind.ModuleDeclaration) {
        moduleDeclaration = moduleDeclaration.body;
        result.push((0, ts_js_1.getTextOfIdentifierOrLiteral)(moduleDeclaration.name));
    }
    return result.join(".");
}
/**
 * For 'module A.B.C', we want to get the node for 'C'.
 * We store 'A' as associated with a NavNode, and use getModuleName to traverse down again.
 */
function getInteriorModule(decl) {
    return decl.body && (0, ts_js_1.isModuleDeclaration)(decl.body) ? getInteriorModule(decl.body) : decl;
}
function isComputedProperty(member) {
    return !member.name || member.name.kind === ts_js_1.SyntaxKind.ComputedPropertyName;
}
function getNodeSpan(node) {
    return node.kind === ts_js_1.SyntaxKind.SourceFile ? (0, ts_js_1.createTextSpanFromRange)(node) : (0, ts_js_1.createTextSpanFromNode)(node, curSourceFile);
}
function getModifiers(node) {
    if (node.parent && node.parent.kind === ts_js_1.SyntaxKind.VariableDeclaration) {
        node = node.parent;
    }
    return (0, ts_js_1.getNodeModifiers)(node);
}
function getFunctionOrClassName(node) {
    const { parent } = node;
    if (node.name && (0, ts_js_1.getFullWidth)(node.name) > 0) {
        return cleanText((0, ts_js_1.declarationNameToString)(node.name));
    }
    // See if it is a var initializer. If so, use the var name.
    else if ((0, ts_js_1.isVariableDeclaration)(parent)) {
        return cleanText((0, ts_js_1.declarationNameToString)(parent.name));
    }
    // See if it is of the form "<expr> = function(){...}". If so, use the text from the left-hand side.
    else if ((0, ts_js_1.isBinaryExpression)(parent) && parent.operatorToken.kind === ts_js_1.SyntaxKind.EqualsToken) {
        return nodeText(parent.left).replace(whiteSpaceRegex, "");
    }
    // See if it is a property assignment, and if so use the property name
    else if ((0, ts_js_1.isPropertyAssignment)(parent)) {
        return nodeText(parent.name);
    }
    // Default exports are named "default"
    else if ((0, ts_js_1.getSyntacticModifierFlags)(node) & ts_js_1.ModifierFlags.Default) {
        return "default";
    }
    else if ((0, ts_js_1.isClassLike)(node)) {
        return "<class>";
    }
    else if ((0, ts_js_1.isCallExpression)(parent)) {
        let name = getCalledExpressionName(parent.expression);
        if (name !== undefined) {
            name = cleanText(name);
            if (name.length > maxLength) {
                return `${name} callback`;
            }
            const args = cleanText((0, ts_js_1.mapDefined)(parent.arguments, a => (0, ts_js_1.isStringLiteralLike)(a) || (0, ts_js_1.isTemplateLiteral)(a) ? a.getText(curSourceFile) : undefined).join(", "));
            return `${name}(${args}) callback`;
        }
    }
    return "<function>";
}
// See also 'tryGetPropertyAccessOrIdentifierToString'
function getCalledExpressionName(expr) {
    if ((0, ts_js_1.isIdentifier)(expr)) {
        return expr.text;
    }
    else if ((0, ts_js_1.isPropertyAccessExpression)(expr)) {
        const left = getCalledExpressionName(expr.expression);
        const right = expr.name.text;
        return left === undefined ? right : `${left}.${right}`;
    }
    else {
        return undefined;
    }
}
function isFunctionOrClassExpression(node) {
    switch (node.kind) {
        case ts_js_1.SyntaxKind.ArrowFunction:
        case ts_js_1.SyntaxKind.FunctionExpression:
        case ts_js_1.SyntaxKind.ClassExpression:
            return true;
        default:
            return false;
    }
}
function cleanText(text) {
    // Truncate to maximum amount of characters as we don't want to do a big replace operation.
    text = text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
    // Replaces ECMAScript line terminators and removes the trailing `\` from each line:
    // \n - Line Feed
    // \r - Carriage Return
    // \u2028 - Line separator
    // \u2029 - Paragraph separator
    return text.replace(/\\?(?:\r?\n|[\r\u2028\u2029])/g, "");
}
