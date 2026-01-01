// @target: es6
// @noEmit: true
// @allowJs: true
// @checkJs: true
// @strictNullChecks: true
// @Filename: controlFlowInstanceof.ts
// Repros from #10167
function f1(s) {
    s = new Set();
    s; // Set<number>
    if (s instanceof Set) {
        s; // Set<number>
    }
    s; // Set<number>
    s.add(42);
}
function f2(s) {
    s = new Set();
    s; // Set<number>
    if (s instanceof Promise) {
        s; // Set<number> & Promise<any>
    }
    s; // Set<number>
    s.add(42);
}
function f3(s) {
    s; // Set<string> | Set<number>
    if (s instanceof Set) {
        s; // Set<string> | Set<number>
    }
    else {
        s; // never
    }
}
function f4(s) {
    s = new Set();
    s; // Set<number>
    if (s instanceof Set) {
        s; // Set<number>
    }
    else {
        s; // never
    }
}
// More tests
class A {
}
class B extends A {
}
class C extends A {
}
function foo(x) {
    x; // A | undefined
    if (x instanceof B || x instanceof C) {
        x; // B | C
    }
    x; // A | undefined
    if (x instanceof B && x instanceof C) {
        x; // B & C
    }
    x; // A | undefined
    if (!x) {
        return;
    }
    x; // A
    if (x instanceof B) {
        x; // B
        if (x instanceof C) {
            x; // B & C
        }
        else {
            x; // B
        }
        x; // B
    }
    else {
        x; // A
    }
    x; // A
}
class Y {
}
function goo(x) {
    x;
    if (x instanceof Y) {
        x.y;
    }
    x;
}
if (x instanceof ctor) {
    x();
}
// Repro from #27550 (based on uglify code)
// @Filename: uglify.js
/** @constructor */
function AtTop(val) { this.val = val; }
/** @type {*} */
var v = 1;
if (v instanceof AtTop) {
    v.val;
}
