"use strict";
// @declaration: true
// @isolatedDeclarations: true
// @declarationMap: false
// @strict: true
// @target: ESNext
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
exports.b = exports.a = exports.Exported = exports.arrWithSpread = exports.arrConst = exports.arr = exports.templateLetOk4AsConst = exports.templateLetOk3AsConst = exports.templateLetOk2AsConst = exports.templateLetOk1AsConst = exports.stringLetAsConst = exports.bigIntLetAsConst = exports.numberLetAsConst = exports.templateLetOk4 = exports.templateLetOk3 = exports.templateLetOk2 = exports.templateLetOk1 = exports.stringLetBad = exports.stringLet = exports.bigIntLetBad3 = exports.bigIntLetBad2 = exports.bigIntLetBad1 = exports.bigIntLet = exports.numberLetBad3 = exports.numberLetBad2 = exports.numberLetBad1 = exports.numberLet = exports.templateConstNotOk5 = exports.templateConstNotOk4 = exports.templateConstNotOk3 = exports.templateConstNotOk2 = exports.templateConstOk1 = exports.stringConstBad = exports.stringConst = exports.bigIntConstBad3 = exports.bigIntConstBad2 = exports.bigIntConstBad1 = exports.bigIntConst = exports.numberConstBad3 = exports.numberConstBad2 = exports.numberConstBad1 = exports.numberConst = void 0;
exports.numberParam = numberParam;
exports.numberParamBad1 = numberParamBad1;
exports.numberParamBad2 = numberParamBad2;
exports.numberParamBad3 = numberParamBad3;
exports.bigIntParam = bigIntParam;
exports.bigIntParamBad1 = bigIntParamBad1;
exports.bigIntParamBad2 = bigIntParamBad2;
exports.bigIntParamBad3 = bigIntParamBad3;
exports.stringParam = stringParam;
exports.stringParamBad = stringParamBad;
exports.templateParamOk1 = templateParamOk1;
exports.templateParamOk2 = templateParamOk2;
exports.templateParamOk3 = templateParamOk3;
exports.templateParamOk4 = templateParamOk4;
exports.foo = foo;
exports.numberConst = 1;
exports.numberConstBad1 = 1 + 1;
exports.numberConstBad2 = Math.random();
exports.numberConstBad3 = exports.numberConst;
exports.bigIntConst = 1n;
exports.bigIntConstBad1 = 1n + 1n;
exports.bigIntConstBad2 = time();
exports.bigIntConstBad3 = exports.bigIntConst;
exports.stringConst = "s";
exports.stringConstBad = "s" + "s";
// These are just strings
exports.templateConstOk1 = `s`;
exports.templateConstNotOk2 = `s${1n}`;
exports.templateConstNotOk3 = `s${1} - ${"S"}`;
exports.templateConstNotOk4 = `s${1} - ${"S"} - ${false}`;
exports.templateConstNotOk5 = `s${1 + 1} - ${"S"} - ${!false}`;
exports.numberLet = 1;
exports.numberLetBad1 = 1 + 1;
exports.numberLetBad2 = Math.random();
exports.numberLetBad3 = exports.numberLet;
exports.bigIntLet = 1n;
exports.bigIntLetBad1 = 1n + 1n;
exports.bigIntLetBad2 = time();
exports.bigIntLetBad3 = exports.bigIntLet;
exports.stringLet = "s";
exports.stringLetBad = "s" + "s";
exports.templateLetOk1 = `s`;
exports.templateLetOk2 = `s${1} - ${"S"}`;
exports.templateLetOk3 = `s${1} - ${"S"} - ${false}`;
exports.templateLetOk4 = `s${1 + 1} - ${"S"} - ${!false}`;
// As const
exports.numberLetAsConst = 1;
exports.bigIntLetAsConst = 1n;
exports.stringLetAsConst = "s";
exports.templateLetOk1AsConst = `s`;
exports.templateLetOk2AsConst = `s${1} - ${"S"}`;
exports.templateLetOk3AsConst = `s${1} - ${"S"} - ${false}`;
exports.templateLetOk4AsConst = `s${1 + 1} - ${"S"} - ${!false}`;
exports.arr = [1, 2, 3];
exports.arrConst = [1, 2, 3];
exports.arrWithSpread = [1, 2, 3, ...exports.arr];
class Exported {
    constructor() {
        this.numberLet = 1;
        this.numberLetBad1 = 1 + 1;
        this.numberLetBad2 = Math.random();
        this.numberLetBad3 = exports.numberLet;
        this.bigIntLet = 1n;
        this.bigIntLetBad1 = 1n + 1n;
        this.bigIntLetBad2 = time();
        this.bigIntLetBad3 = exports.bigIntLet;
        this.stringLet = "s";
        this.stringLetBad = "s" + "s";
        this.templateLetOk1 = `s`;
        this.templateLetOk2 = `s${1} - ${"S"}`;
        this.templateLetOk3 = `s${1} - ${"S"} - ${false}`;
        this.templateLetOk4 = `s${1 + 1} - ${"S"} - ${!false}`;
        this.numberConst = 1;
        this.numberConstBad1 = 1 + 1;
        this.numberConstBad2 = Math.random();
        this.numberConstBad3 = exports.numberConst;
        this.bigIntConst = 1n;
        this.bigIntConstBad1 = 1n + 1n;
        this.bigIntConstBad2 = time();
        this.bigIntConstBad3 = exports.bigIntConst;
        this.stringConst = "s";
        this.stringConstBad = "s" + "s";
        this.templateConstOk1 = `s`;
        this.templateConstNotOk2 = `s${1} - ${"S"}`;
        this.templateConstNotOk3 = `s${1} - ${"S"} - ${false}`;
        this.templateConstNotOk4 = `s${1 + 1} - ${"S"} - ${!false}`;
        this.numberLetAsConst = 1;
        this.bigIntLetAsConst = 1n;
        this.stringLetAsConst = "s";
        this.templateLetOk1AsConst = `s`;
        this.templateLetOk2AsConst = `s${1} - ${"S"}`;
        this.templateLetOk3AsConst = `s${1} - ${"S"} - ${false}`;
        this.templateLetOk4AsConst = `s${1 + 1} - ${"S"} - ${!false}`;
    }
}
exports.Exported = Exported;
function numberParam(p = 1) { }
function numberParamBad1(p = 1 + 1) { }
function numberParamBad2(p = Math.random()) { }
function numberParamBad3(p = numberParam) { }
function bigIntParam(p = 1n) { }
function bigIntParamBad1(p = 1n + 1n) { }
function bigIntParamBad2(p = time()) { }
function bigIntParamBad3(p = bigIntParam) { }
function stringParam(p = "s") { }
function stringParamBad(p = "s" + "s") { }
function templateParamOk1(p = `s`) { }
function templateParamOk2(p = `s${1} - ${"S"}`) { }
function templateParamOk3(p = `s${1} - ${"S"} - ${false}`) { }
function templateParamOk4(p = `s${1 + 1} - ${"S"} - ${!false}`) { }
exports.a = { a: 1 }.a;
_a = [0, 1, 2], _b = _a[2], exports.b = _b === void 0 ? 1 : _b;
function foo([, , b] = [0, 1, 2]) {
}
