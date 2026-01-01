"use strict";
// @target: ES5
// @declaration: true
// @removeComments: false
// @module: commonjs
Object.defineProperty(exports, "__esModule", { value: true });
exports.foo = foo;
exports.fooWithParameters = fooWithParameters;
exports.fooWithRestParameters = fooWithRestParameters;
exports.fooWithOverloads = fooWithOverloads;
exports.fooWithSingleOverload = fooWithSingleOverload;
exports.fooWithTypePredicate = fooWithTypePredicate;
exports.fooWithTypePredicateAndMulitpleParams = fooWithTypePredicateAndMulitpleParams;
exports.fooWithTypeTypePredicateAndGeneric = fooWithTypeTypePredicateAndGeneric;
exports.fooWithTypeTypePredicateAndRestParam = fooWithTypeTypePredicateAndRestParam;
// @Filename: declFileFunctions_0.ts
/** This comment should appear for foo*/
function foo() {
}
/** This is comment for function signature*/
function fooWithParameters(/** this is comment about a*/ a, 
/** this is comment for b*/
b) {
    var d = a;
}
function fooWithRestParameters(a, ...rests) {
    return a + rests.join("");
}
function fooWithOverloads(a) {
    return a;
}
function fooWithSingleOverload(a) {
    return a;
}
function fooWithTypePredicate(a) {
    return true;
}
function fooWithTypePredicateAndMulitpleParams(a, b, c) {
    return true;
}
function fooWithTypeTypePredicateAndGeneric(a) {
    return true;
}
function fooWithTypeTypePredicateAndRestParam(a, ...rest) {
    return true;
}
/** This comment should appear for nonExportedFoo*/
function nonExportedFoo() {
}
/** This is comment for function signature*/
function nonExportedFooWithParameters(/** this is comment about a*/ a, 
/** this is comment for b*/
b) {
    var d = a;
}
function nonExportedFooWithRestParameters(a, ...rests) {
    return a + rests.join("");
}
function nonExportedFooWithOverloads(a) {
    return a;
}
// @Filename: declFileFunctions_1.ts
/** This comment should appear for foo*/
function globalfoo() {
}
/** This is comment for function signature*/
function globalfooWithParameters(/** this is comment about a*/ a, 
/** this is comment for b*/
b) {
    var d = a;
}
function globalfooWithRestParameters(a, ...rests) {
    return a + rests.join("");
}
function globalfooWithOverloads(a) {
    return a;
}
