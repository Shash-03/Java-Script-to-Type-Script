"use strict";
// @target: es5,es2015,esnext
// @sourcemap: true
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var _PrivateIdentifierWithEscape1_x, _PrivateIdentifierWithEscape2_xx, _PrivateIdentifierWithExtendedEscape1_x, _PrivateIdentifierWithExtendedEscape2_xx;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrivateIdentifierWithExtendedEscape2 = exports.PrivateIdentifierWithExtendedEscape1 = exports.PrivateIdentifierWithEscape2 = exports.PrivateIdentifierWithEscape1 = exports.IdentifierNameWithExtendedEscape2 = exports.IdentifierNameWithExtendedEscape1 = exports.IdentifierNameWithEscape2 = exports.IdentifierNameWithEscape1 = exports.xx = exports.x = void 0;
// @filename: identifierVariableWithEscape1.ts
exports.\u0078 = 10;
exports.x++;
// @filename: identifierVariableWithEscape2.ts
exports.x\u0078 = 10;
exports.xx++;
// @filename: identifierVariableWithExtendedEscape1.ts
exports.\u{78} = 10;
exports.x++;
// @filename: identifierVariableWithExtendedEscape2.ts
exports.x\u{78} = 10;
exports.xx++;
// @filename: IdentifierNameWithEscape1.ts
class IdentifierNameWithEscape1 {
    constructor() {
        this.\u0078 = 0;
    }
    doThing() {
        this.x = 42;
    }
}
exports.IdentifierNameWithEscape1 = IdentifierNameWithEscape1;
// @filename: IdentifierNameWithEscape2.ts
class IdentifierNameWithEscape2 {
    constructor() {
        this.x\u0078 = 0;
    }
    doThing() {
        this.xx = 42;
    }
}
exports.IdentifierNameWithEscape2 = IdentifierNameWithEscape2;
// @filename: IdentifierNameWithExtendedEscape1.ts
class IdentifierNameWithExtendedEscape1 {
    constructor() {
        this.\u{78} = 0;
    }
    doThing() {
        this.x = 42;
    }
}
exports.IdentifierNameWithExtendedEscape1 = IdentifierNameWithExtendedEscape1;
// @filename: IdentifierNameWithExtendedEscape2.ts
class IdentifierNameWithExtendedEscape2 {
    constructor() {
        this.x\u{78} = 0;
    }
    doThing() {
        this.xx = 42;
    }
}
exports.IdentifierNameWithExtendedEscape2 = IdentifierNameWithExtendedEscape2;
// @filename: PrivateIdentifierNameWithEscape1.ts
class PrivateIdentifierWithEscape1 {
    constructor() {
        _PrivateIdentifierWithEscape1_x.set(this, void 0);
        __classPrivateFieldSet(this, _PrivateIdentifierWithEscape1_x, 0, "f");
    }
    doThing() {
        __classPrivateFieldSet(this, _PrivateIdentifierWithEscape1_x, 42, "f");
    }
}
exports.PrivateIdentifierWithEscape1 = PrivateIdentifierWithEscape1;
_PrivateIdentifierWithEscape1_x = new WeakMap();
// @filename: PrivateIdentifierNameWithEscape2.ts
class PrivateIdentifierWithEscape2 {
    constructor() {
        _PrivateIdentifierWithEscape2_xx.set(this, void 0);
        __classPrivateFieldSet(this, _PrivateIdentifierWithEscape2_xx, 0, "f");
    }
    doThing() {
        __classPrivateFieldSet(this, _PrivateIdentifierWithEscape2_xx, 42, "f");
    }
}
exports.PrivateIdentifierWithEscape2 = PrivateIdentifierWithEscape2;
_PrivateIdentifierWithEscape2_xx = new WeakMap();
// @filename: PrivateIdentifierNameWithExtendedEscape1.ts
class PrivateIdentifierWithExtendedEscape1 {
    constructor() {
        _PrivateIdentifierWithExtendedEscape1_x.set(this, void 0);
        __classPrivateFieldSet(this, _PrivateIdentifierWithExtendedEscape1_x, 0, "f");
    }
    doThing() {
        __classPrivateFieldSet(this, _PrivateIdentifierWithExtendedEscape1_x, 42, "f");
    }
}
exports.PrivateIdentifierWithExtendedEscape1 = PrivateIdentifierWithExtendedEscape1;
_PrivateIdentifierWithExtendedEscape1_x = new WeakMap();
// @filename: PrivateIdentifierNameWithExtendedEscape2.ts
class PrivateIdentifierWithExtendedEscape2 {
    constructor() {
        _PrivateIdentifierWithExtendedEscape2_xx.set(this, void 0);
        __classPrivateFieldSet(this, _PrivateIdentifierWithExtendedEscape2_xx, 0, "f");
    }
    doThing() {
        __classPrivateFieldSet(this, _PrivateIdentifierWithExtendedEscape2_xx, 42, "f");
    }
}
exports.PrivateIdentifierWithExtendedEscape2 = PrivateIdentifierWithExtendedEscape2;
_PrivateIdentifierWithExtendedEscape2_xx = new WeakMap();
