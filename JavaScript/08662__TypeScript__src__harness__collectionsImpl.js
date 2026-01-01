"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Metadata = exports.SortedMap = void 0;
const ts = __importStar(require("./_namespaces/ts.js"));
class SortedMap {
    constructor(comparer, iterable) {
        this._keys = [];
        this._values = [];
        this._version = 0;
        this._copyOnWrite = false;
        this._comparer = typeof comparer === "object" ? comparer.comparer : comparer;
        this._order = typeof comparer === "object" && comparer.sort === "insertion" ? [] : undefined;
        if (iterable) {
            for (const [key, value] of iterable) {
                this.set(key, value);
            }
        }
    }
    get size() {
        return this._keys.length;
    }
    get comparer() {
        return this._comparer;
    }
    get [Symbol.toStringTag]() {
        return "SortedMap";
    }
    has(key) {
        return ts.binarySearch(this._keys, key, ts.identity, this._comparer) >= 0;
    }
    get(key) {
        const index = ts.binarySearch(this._keys, key, ts.identity, this._comparer);
        return index >= 0 ? this._values[index] : undefined;
    }
    getEntry(key) {
        const index = ts.binarySearch(this._keys, key, ts.identity, this._comparer);
        return index >= 0 ? [this._keys[index], this._values[index]] : undefined;
    }
    set(key, value) {
        const index = ts.binarySearch(this._keys, key, ts.identity, this._comparer);
        if (index >= 0) {
            this._values[index] = value;
        }
        else {
            this.writePreamble();
            insertAt(this._keys, ~index, key);
            insertAt(this._values, ~index, value);
            if (this._order)
                insertAt(this._order, ~index, this._version);
            this.writePostScript();
        }
        return this;
    }
    delete(key) {
        const index = ts.binarySearch(this._keys, key, ts.identity, this._comparer);
        if (index >= 0) {
            this.writePreamble();
            ts.orderedRemoveItemAt(this._keys, index);
            ts.orderedRemoveItemAt(this._values, index);
            if (this._order)
                ts.orderedRemoveItemAt(this._order, index);
            this.writePostScript();
            return true;
        }
        return false;
    }
    clear() {
        if (this.size > 0) {
            this.writePreamble();
            this._keys.length = 0;
            this._values.length = 0;
            if (this._order)
                this._order.length = 0;
            this.writePostScript();
        }
    }
    forEach(callback, thisArg) {
        const keys = this._keys;
        const values = this._values;
        const indices = this.getIterationOrder();
        const version = this._version;
        this._copyOnWrite = true;
        try {
            if (indices) {
                for (const i of indices) {
                    callback.call(thisArg, values[i], keys[i], this);
                }
            }
            else {
                for (let i = 0; i < keys.length; i++) {
                    callback.call(thisArg, values[i], keys[i], this);
                }
            }
        }
        finally {
            if (version === this._version) {
                this._copyOnWrite = false;
            }
        }
    }
    *keys() {
        const keys = this._keys;
        const indices = this.getIterationOrder();
        const version = this._version;
        this._copyOnWrite = true;
        try {
            if (indices) {
                for (const i of indices) {
                    yield keys[i];
                }
            }
            else {
                yield* keys;
            }
        }
        finally {
            if (version === this._version) {
                this._copyOnWrite = false;
            }
        }
        return undefined;
    }
    *values() {
        const values = this._values;
        const indices = this.getIterationOrder();
        const version = this._version;
        this._copyOnWrite = true;
        try {
            if (indices) {
                for (const i of indices) {
                    yield values[i];
                }
            }
            else {
                yield* values;
            }
        }
        finally {
            if (version === this._version) {
                this._copyOnWrite = false;
            }
        }
        return undefined;
    }
    *entries() {
        const keys = this._keys;
        const values = this._values;
        const indices = this.getIterationOrder();
        const version = this._version;
        this._copyOnWrite = true;
        try {
            if (indices) {
                for (const i of indices) {
                    yield [keys[i], values[i]];
                }
            }
            else {
                for (let i = 0; i < keys.length; i++) {
                    yield [keys[i], values[i]];
                }
            }
        }
        finally {
            if (version === this._version) {
                this._copyOnWrite = false;
            }
        }
        return undefined;
    }
    [Symbol.iterator]() {
        return this.entries();
    }
    writePreamble() {
        if (this._copyOnWrite) {
            this._keys = this._keys.slice();
            this._values = this._values.slice();
            if (this._order)
                this._order = this._order.slice();
            this._copyOnWrite = false;
        }
    }
    writePostScript() {
        this._version++;
    }
    getIterationOrder() {
        if (this._order) {
            const order = this._order;
            return this._order
                .map((_, i) => i)
                .sort((x, y) => order[x] - order[y]);
        }
        return undefined;
    }
}
exports.SortedMap = SortedMap;
function insertAt(array, index, value) {
    if (index === 0) {
        array.unshift(value);
    }
    else if (index === array.length) {
        array.push(value);
    }
    else {
        for (let i = array.length; i > index; i--) {
            array[i] = array[i - 1];
        }
        array[index] = value;
    }
}
/**
 * A collection of metadata that supports inheritance.
 */
class Metadata {
    constructor(parent) {
        this._version = 0;
        this._size = -1;
        this._parent = parent;
        this._map = Object.create(parent ? parent._map : null); // eslint-disable-line no-restricted-syntax
    }
    get size() {
        if (this._size === -1 || (this._parent && this._parent._version !== this._parentVersion)) {
            let size = 0;
            for (const _ in this._map)
                size++;
            this._size = size;
            if (this._parent) {
                this._parentVersion = this._parent._version;
            }
        }
        return this._size;
    }
    get parent() {
        return this._parent;
    }
    has(key) {
        return this._map[Metadata._escapeKey(key)] !== undefined;
    }
    get(key) {
        const value = this._map[Metadata._escapeKey(key)];
        return value === Metadata._undefinedValue ? undefined : value;
    }
    set(key, value) {
        this._map[Metadata._escapeKey(key)] = value === undefined ? Metadata._undefinedValue : value;
        this._size = -1;
        this._version++;
        return this;
    }
    delete(key) {
        const escapedKey = Metadata._escapeKey(key);
        if (this._map[escapedKey] !== undefined) {
            delete this._map[escapedKey];
            this._size = -1;
            this._version++;
            return true;
        }
        return false;
    }
    clear() {
        this._map = Object.create(this._parent ? this._parent._map : null); // eslint-disable-line no-restricted-syntax
        this._size = -1;
        this._version++;
    }
    forEach(callback) {
        for (const key in this._map) {
            callback(this._map[key], Metadata._unescapeKey(key), this);
        }
    }
    static _escapeKey(text) {
        return (text.length >= 2 && text.charAt(0) === "_" && text.charAt(1) === "_" ? "_" + text : text);
    }
    static _unescapeKey(text) {
        return (text.length >= 3 && text.charAt(0) === "_" && text.charAt(1) === "_" && text.charAt(2) === "_" ? text.slice(1) : text);
    }
}
exports.Metadata = Metadata;
Metadata._undefinedValue = {};
