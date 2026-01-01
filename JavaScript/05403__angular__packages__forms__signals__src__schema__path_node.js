"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FIELD_PATH_PROXY_HANDLER = exports.FieldPathNode = void 0;
const logic_node_1 = require("./logic_node");
/**
 * Special key which is used to retrieve the `FieldPathNode` instance from its `FieldPath` proxy wrapper.
 */
const PATH = Symbol('PATH');
/**
 * A path in the schema on which logic is stored so that it can be added to the corresponding field
 * when the field is created.
 */
class FieldPathNode {
    constructor(
    /** The property keys used to navigate from the root path to this path. */
    keys, root, 
    /** The parent of this path node. */
    parent, 
    /** The key of this node in its parent. */
    keyInParent) {
        this.keys = keys;
        this.parent = parent;
        this.keyInParent = keyInParent;
        /**
         * A map containing all child path nodes that have been created on this path.
         * Child path nodes are created automatically on first access if they do not exist already.
         */
        this.children = new Map();
        /**
         * A proxy that wraps the path node, allowing navigation to its child paths via property access.
         */
        this.fieldPathProxy = new Proxy(this, exports.FIELD_PATH_PROXY_HANDLER);
        this.root = root ?? this;
        if (!parent) {
            this.logicBuilder = logic_node_1.LogicNodeBuilder.newRoot();
        }
    }
    /** The logic builder used to accumulate logic on this path node. */
    get builder() {
        if (this.logicBuilder) {
            return this.logicBuilder;
        }
        return this.parent.builder.getChild(this.keyInParent);
    }
    /**
     * Gets the path node for the given child property key.
     * Child paths are created automatically on first access if they do not exist already.
     */
    getChild(key) {
        if (!this.children.has(key)) {
            this.children.set(key, new FieldPathNode([...this.keys, key], this.root, this, key));
        }
        return this.children.get(key);
    }
    /**
     * Merges in logic from another schema to this one.
     * @param other The other schema to merge in the logic from
     * @param predicate A predicate indicating when the merged in logic should be active.
     */
    mergeIn(other, predicate) {
        const path = other.compile();
        this.builder.mergeIn(path.builder, predicate);
    }
    /** Extracts the underlying path node from the given path proxy. */
    static unwrapFieldPath(formPath) {
        return formPath[PATH];
    }
    /** Creates a new root path node to be passed in to a schema function. */
    static newRoot() {
        return new FieldPathNode([], undefined, undefined, undefined);
    }
}
exports.FieldPathNode = FieldPathNode;
/** Proxy handler which implements `FieldPath` on top of a `FieldPathNode`. */
exports.FIELD_PATH_PROXY_HANDLER = {
    get(node, property) {
        if (property === PATH) {
            return node;
        }
        return node.getChild(property).fieldPathProxy;
    },
};
