var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
var OpNamespace;
(function (OpNamespace) {
})(OpNamespace || (OpNamespace = {}));
const uniqueSymbol0 = Symbol.for("");
const uniqueSymbol1 = Symbol.for("");
function getUniqueSymbol0() {
    return uniqueSymbol0;
}
function getUniqueSymbol1() {
    return uniqueSymbol1;
}
const Op = {
    equal: Symbol.for("equal"),
};
const t0 = {
    equal: "first",
    equal: "second",
    ["equal"]: "last",
};
const t1 = {
    [Op.equal]: "first",
    [Op.equal]: "last",
};
const t2 = {
    [OpNamespace.equal]: "first",
    [OpNamespace.equal]: "last",
};
const t3 = {
    [getUniqueSymbol0()]: "first",
    [getUniqueSymbol0()]: "last",
    [getUniqueSymbol1()]: "first",
    [getUniqueSymbol1()]: "last",
};
class Cls1 {
    constructor() {
        this[_a] = "first";
        this[_b] = "last";
        this[_c] = "first";
        this[_d] = "last";
    }
}
_a = uniqueSymbol0, _b = uniqueSymbol0, _c = uniqueSymbol1, _d = uniqueSymbol1;
class Cls2 {
    constructor() {
        this[_e] = "first";
        this[_f] = "last";
    }
}
_e = OpNamespace.equal, _f = OpNamespace.equal;
class Cls3 {
    constructor() {
        this[_g] = "first";
        this[_h] = "last";
        this[_j] = "first";
        this[_k] = "last";
    }
}
_g = getUniqueSymbol0(), _h = getUniqueSymbol0(), _j = getUniqueSymbol1(), _k = getUniqueSymbol1();
