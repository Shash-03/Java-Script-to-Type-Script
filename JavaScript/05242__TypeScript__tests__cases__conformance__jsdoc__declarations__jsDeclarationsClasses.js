"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtendsStatics = exports.HasStatics = exports.VariableBase = exports.O = exports.N = exports.M = exports.L = exports.K = exports.J = exports.JJ = exports.II = exports.I = exports.H = exports.G = exports.F = exports.E = exports.D = exports.C = exports.B = exports.A = void 0;
// @allowJs: true
// @checkJs: true
// @target: es5
// @outDir: ./out
// @declaration: true
// @filename: index.js
class A {
}
exports.A = A;
class B {
}
exports.B = B;
B.cat = "cat";
class C {
}
exports.C = C;
C.Cls = class {
};
class D {
    /**
     * @param {number} a
     * @param {number} b
     */
    constructor(a, b) { }
}
exports.D = D;
/**
 * @template T,U
 */
class E {
    /**
     * @return {U}
     */
    get f1() { return /** @type {*} */ (null); }
    /**
     * @param {U} _p
     */
    set f1(_p) { }
    /**
     * @return {U}
     */
    get f2() { return /** @type {*} */ (null); }
    /**
     * @param {U} _p
     */
    set f3(_p) { }
    /**
     * @param {T} a
     * @param {U} b
     */
    constructor(a, b) {
        this.initializedField = 12;
    }
    /**
     * @return {string}
     */
    static get s1() { return ""; }
    /**
     * @param {string} _p
     */
    static set s1(_p) { }
    /**
     * @return {string}
     */
    static get s2() { return ""; }
    /**
     * @param {string} _p
     */
    static set s3(_p) { }
}
exports.E = E;
E.staticInitializedField = 12;
/**
 * @template T,U
 */
class F {
    /**
     * @param {T} a
     * @param {U} b
     */
    constructor(a, b) { }
    /**
     * @template A,B
     * @param {A} a
     * @param {B} b
     */
    static create(a, b) { return new F(a, b); }
}
exports.F = F;
class G {
}
exports.G = G;
class HH {
}
exports.H = HH;
class I {
}
exports.I = I;
exports.II = I;
class J {
}
exports.J = J;
exports.JJ = J;
class K {
    constructor() {
        this.p1 = 12;
        this.p2 = "ok";
    }
    method() {
        return this.p1;
    }
}
exports.K = K;
class L extends K {
}
exports.L = L;
class M extends null {
    constructor() {
        this.prop = 12;
    }
}
exports.M = M;
/**
 * @template T
 */
class N extends L {
    /**
     * @param {T} param
     */
    constructor(param) {
        super();
        this.another = param;
    }
}
exports.N = N;
/**
 * @template U
 * @extends {N<U>}
 */
class O extends N {
    /**
     * @param {U} param
     */
    constructor(param) {
        super(param);
        this.another2 = param;
    }
}
exports.O = O;
var x = /** @type {*} */ (null);
class VariableBase extends x {
}
exports.VariableBase = VariableBase;
class HasStatics {
    static staticMethod() { }
}
exports.HasStatics = HasStatics;
class ExtendsStatics extends HasStatics {
    static also() { }
}
exports.ExtendsStatics = ExtendsStatics;
