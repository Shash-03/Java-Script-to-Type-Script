"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.x = exports.DiagnosticCategory = void 0;
// @filename: a.ts
var numerics;
(function (numerics) {
    let DiagnosticCategory;
    (function (DiagnosticCategory) {
        DiagnosticCategory[DiagnosticCategory["Warning"] = 0] = "Warning";
        DiagnosticCategory[DiagnosticCategory["Error"] = 1] = "Error";
        DiagnosticCategory[DiagnosticCategory["Suggestion"] = 2] = "Suggestion";
        DiagnosticCategory[DiagnosticCategory["Message"] = 3] = "Message";
    })(DiagnosticCategory = numerics.DiagnosticCategory || (numerics.DiagnosticCategory = {}));
    let DiagnosticCategory2;
    (function (DiagnosticCategory2) {
        DiagnosticCategory2[DiagnosticCategory2["Warning"] = 0] = "Warning";
        DiagnosticCategory2[DiagnosticCategory2["Error"] = 1] = "Error";
        DiagnosticCategory2[DiagnosticCategory2["Suggestion"] = 2] = "Suggestion";
        DiagnosticCategory2[DiagnosticCategory2["Message"] = 3] = "Message";
    })(DiagnosticCategory2 = numerics.DiagnosticCategory2 || (numerics.DiagnosticCategory2 = {}));
})(numerics || (numerics = {}));
var strings;
(function (strings) {
    let DiagnosticCategory;
    (function (DiagnosticCategory) {
        DiagnosticCategory["Warning"] = "Warning";
        DiagnosticCategory["Error"] = "Error";
        DiagnosticCategory["Suggestion"] = "Suggestion";
        DiagnosticCategory["Message"] = "Message";
    })(DiagnosticCategory = strings.DiagnosticCategory || (strings.DiagnosticCategory = {}));
})(strings || (strings = {}));
function f(x, y) {
    x = y;
    y = x;
}
function g(x, y) {
    x = y;
    y = x;
}
function h(x, y) {
    x = y;
    y = x;
}
function i(x, y) {
    x = y;
    y = x;
}
// @filename: f.ts
var DiagnosticCategory;
(function (DiagnosticCategory) {
    DiagnosticCategory[DiagnosticCategory["Warning"] = 0] = "Warning";
    DiagnosticCategory[DiagnosticCategory["Error"] = 1] = "Error";
    DiagnosticCategory[DiagnosticCategory["Suggestion"] = 2] = "Suggestion";
    DiagnosticCategory[DiagnosticCategory["Message"] = 3] = "Message";
})(DiagnosticCategory || (exports.DiagnosticCategory = DiagnosticCategory = {}));
(() => {
    let DiagnosticCategory;
    (function (DiagnosticCategory) {
        DiagnosticCategory["Warning"] = "Warning";
        DiagnosticCategory["Error"] = "Error";
        DiagnosticCategory["Suggestion"] = "Suggestion";
        DiagnosticCategory["Message"] = "Message";
    })(DiagnosticCategory || (DiagnosticCategory = {}));
    function f(y) {
        exports.x = y;
        y = exports.x;
    }
})();
