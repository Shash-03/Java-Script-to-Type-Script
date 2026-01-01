"use strict";
// @strict: true
// @declaration: true
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeSomething = executeSomething;
const f10 = function ({ foo = 42 }) { return foo; };
const f11 = id1(function ({ foo = 42 }) { return foo; });
const f12 = id2(function ({ foo = 42 }) { return foo; });
const f13 = id3(function ({ foo = 42 }) { return foo; });
const f14 = id4(function ({ foo = 42 }) { return foo; });
const f20 = function (foo = 42) { return foo; };
const f21 = id1(function (foo = 42) { return foo; });
const f22 = id2(function (foo = 42) { return foo; });
const f25 = id5(function (foo = 42) { return foo; });
const f1 = (x = 1) => 0; // number
const f2 = (x = 1) => 0; // number
const f3 = (x = 1) => 0; // number
const f4 = (x = 1) => 0; // number
const f5 = (x = 1) => 0; // any
const f6 = (x = 1) => 0; // number
const f7 = (x) => 0; // Implicit any error
const f8 = (...x) => 0; // []
g1((x = 1) => 0); // number
g2((x = 1) => 0); // number
g3((x = 1) => 0); // number
g4((x = 1) => 0); // number
g5((x = 1) => 0); // any
g6((x = 1) => 0); // number
g6((x) => 0); // Implicit any error
g6((...x) => 0); // []
// Repro from #28816
function id(input) { return input; }
function getFoo({ foo = 42 }) {
    return foo;
}
const newGetFoo = id(getFoo);
const newGetFoo2 = id(function getFoo({ foo = 42 }) {
    return foo;
});
function add(x, y = 0) {
    return x + y;
}
const memoizedAdd = memoize(add);
const add2 = (x, y = 0) => x + y;
const memoizedAdd2 = memoize(add2);
const memoizedAdd3 = memoize((x, y = 0) => x + y);
function executeSomething() {
    return execute((root, debug = true) => {
        if (debug) {
            root.innerHTML = '';
        }
    });
}
const fz1 = (debug = true) => false;
const fz2 = (debug = true) => false;
