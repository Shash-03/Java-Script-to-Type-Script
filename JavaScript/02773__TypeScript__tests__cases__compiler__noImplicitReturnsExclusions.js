"use strict";
// @strict: true
// @noImplicitReturns: true
// @noEmit: true
Object.defineProperty(exports, "__esModule", { value: true });
// Functions with a return type of any, undefined, or a type that includes void are excluded
// from --noImplicitReturns checks.
function f1(b) {
    if (b)
        return undefined;
}
function f2(b) {
    if (b)
        return undefined;
}
function f3(b) {
    if (b)
        return undefined;
}
function f4(b) {
    if (b)
        return undefined;
}
function f5(b) {
    if (b)
        return undefined;
}
function f6(b) {
    if (b)
        return undefined;
}
function f10(b) {
    if (b)
        return;
}
function f11(b) {
    if (b)
        return undefined;
}
function f12(b) {
    if (b)
        return undefined;
}
function f13(b) {
    if (b)
        return undefined;
}
function f14(b) {
    if (b)
        return 42;
}
function f15(b) {
    if (b)
        return 42;
    if (b)
        return undefined;
}
function f16(b) {
    if (b)
        return 42;
    if (b)
        return;
}
registerCommand("_references-view.showHistoryItem", async (item) => {
    if (item instanceof HistoryItem) {
        return executeCommand("vscode.open", item.input.location.uri);
    }
});
