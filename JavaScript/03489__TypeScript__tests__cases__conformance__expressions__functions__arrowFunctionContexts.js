// Arrow function used in with statement
with (window) {
    var p = () => this;
}
// Arrow function as argument to super call
class Base {
    constructor(n) { }
}
class Derived extends Base {
    constructor() {
        super(() => this);
    }
}
// Arrow function as function argument
window.setTimeout(() => null, 100);
// Arrow function as value in array literal
var obj = (n) => '';
var obj; // OK
var arr = [(n) => ''];
var arr; // Incorrect error here (bug 829597)
// Arrow function as enum value
var E;
(function (E) {
    E[E["x"] = () => 4] = "x";
    E[E["y"] = (() => this).length] = "y"; // error, can't use this in enum
})(E || (E = {}));
// Arrow function as module variable initializer
var M;
(function (M) {
    M.a = (s) => '';
    var b = (s) => s;
})(M || (M = {}));
// Repeat above for module members that are functions? (necessary to redo all of them?)
var M2;
(function (M2) {
    // Arrow function used in with statement
    with (window) {
        var p = () => this;
    }
    // Arrow function as argument to super call
    class Base {
        constructor(n) { }
    }
    class Derived extends Base {
        constructor() {
            super(() => this);
        }
    }
    // Arrow function as function argument
    window.setTimeout(() => null, 100);
    // Arrow function as value in array literal
    var obj = (n) => '';
    var obj; // OK
    var arr = [(n) => ''];
    var arr; // Incorrect error here (bug 829597)
    // Arrow function as enum value
    let E;
    (function (E) {
        E[E["x"] = () => 4] = "x";
        E[E["y"] = (() => this).length] = "y";
    })(E || (E = {}));
    // Arrow function as module variable initializer
    let M;
    (function (M) {
        M.a = (s) => '';
        var b = (s) => s;
    })(M || (M = {}));
})(M2 || (M2 = {}));
// <Identifier>(ParamList) => { ... } is a generic arrow function
var generic1 = (n) => [n];
var generic1; // Incorrect error, Bug 829597
var generic2 = (n) => { return [n]; };
var generic2;
// <Identifier> ((ParamList) => { ... } ) is a type assertion to an arrow function
var asserted1 = ((n) => [n]);
var asserted1;
var asserted2 = ((n) => { return n; });
var asserted2;
