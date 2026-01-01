// @strict: true
// @allowUnreachableCode: false
let a;
o?.[a = 1];
a.toString();
let b;
o?.x[b = 1];
b.toString();
let c;
o?.(c = 1);
c.toString();
let d;
o?.x(d = 1);
d.toString();
if (f?.(x)) {
    x; // number
    f; // (x: any) => x is number
    f(x);
}
else {
    x;
    f;
    f(x);
}
x;
f;
f(x);
if (o2?.f(x)) {
    x; // number
    o2.f; // (x: any) => x is number
    o2?.f;
    o2?.f(x);
}
else {
    x;
    o2;
    o2?.f;
    o2.f;
}
x;
o2;
o2?.f;
o2.f;
if (o3?.x === 1) {
    o3;
    o3.x;
    o3?.x;
}
else {
    o3;
    o3?.x;
    o3.x;
}
o3;
o3?.x;
o3.x;
if (o4.x?.y) {
    o4.x; // { y: boolean }
    o4.x.y; // true
    o4.x?.y; // true
}
else {
    o4.x;
    o4.x?.y;
    o4.x.y;
}
o4.x;
o4.x?.y;
o4.x.y;
if (o5.x?.y.z?.w) {
    o5.x;
    o5.x.y;
    o5.x.y.z;
    o5.x.y.z.w; // true
    o5.x.y.z?.w; // true
    o5.x?.y.z.w; // true
    o5.x?.y.z?.w; // true
}
else {
    o5.x;
    o5.x?.y;
    o5.x?.y.z;
    o5.x?.y.z?.w;
    o5.x.y;
    o5.x.y.z.w;
}
o5.x;
o5.x?.y;
o5.x?.y.z;
o5.x?.y.z?.w;
o5.x.y;
o5.x.y.z.w;
if (o6?.f()) {
    o6; // Derived
    o6.f;
}
else {
    o6;
    o6?.f;
    o6.f;
}
o6;
o6?.f;
o6.f;
function f01(x) {
    if (!!true) {
        isString?.(x);
        x;
    }
    if (!!true) {
        maybeIsString?.(x);
        x;
    }
    if (!!true) {
        isDefined(maybeIsString);
        maybeIsString?.(x);
        x;
    }
    if (!!true) {
        maybeNever?.();
        x;
    }
}
function f10(o, value) {
    if (o?.foo === value) {
        o.foo;
    }
    if (o?.["foo"] === value) {
        o["foo"];
    }
    if (o?.bar() === value) {
        o.bar;
    }
    if (o?.foo == value) {
        o.foo;
    }
    if (o?.["foo"] == value) {
        o["foo"];
    }
    if (o?.bar() == value) {
        o.bar;
    }
}
function f11(o, value) {
    if (o?.foo === value) {
        o.foo;
    }
    if (o?.["foo"] === value) {
        o["foo"];
    }
    if (o?.bar() === value) {
        o.bar;
    }
    if (o?.foo == value) {
        o.foo;
    }
    if (o?.["foo"] == value) {
        o["foo"];
    }
    if (o?.bar() == value) {
        o.bar;
    }
}
function f12(o, value) {
    if (o?.foo === value) {
        o.foo; // Error
    }
    if (o?.["foo"] === value) {
        o["foo"]; // Error
    }
    if (o?.bar() === value) {
        o.bar; // Error
    }
    if (o?.foo == value) {
        o.foo; // Error
    }
    if (o?.["foo"] == value) {
        o["foo"]; // Error
    }
    if (o?.bar() == value) {
        o.bar; // Error
    }
}
function f12a(o, value) {
    if (o?.foo === value) {
        o.foo;
    }
    if (o?.["foo"] === value) {
        o["foo"];
    }
    if (o?.bar() === value) {
        o.bar;
    }
    if (o?.foo == value) {
        o.foo; // Error
    }
    if (o?.["foo"] == value) {
        o["foo"]; // Error
    }
    if (o?.bar() == value) {
        o.bar; // Error
    }
}
function f13(o) {
    if (o?.foo !== undefined) {
        o.foo;
    }
    if (o?.["foo"] !== undefined) {
        o["foo"];
    }
    if (o?.bar() !== undefined) {
        o.bar;
    }
    if (o?.foo != undefined) {
        o.foo;
    }
    if (o?.["foo"] != undefined) {
        o["foo"];
    }
    if (o?.bar() != undefined) {
        o.bar;
    }
}
function f13a(o) {
    if (o?.foo !== null) {
        o.foo; // Error
    }
    if (o?.["foo"] !== null) {
        o["foo"]; // Error
    }
    if (o?.bar() !== null) {
        o.bar; // Error
    }
    if (o?.foo != null) {
        o.foo;
    }
    if (o?.["foo"] != null) {
        o["foo"];
    }
    if (o?.bar() != null) {
        o.bar;
    }
}
function f14(o) {
    if (o?.foo !== undefined) {
        o.foo;
    }
    if (o?.["foo"] !== undefined) {
        o["foo"];
    }
    if (o?.bar() !== undefined) {
        o.bar;
    }
}
function f15(o, value) {
    if (o?.foo === value) {
        o.foo;
    }
    else {
        o.foo; // Error
    }
    if (o?.foo !== value) {
        o.foo; // Error
    }
    else {
        o.foo;
    }
    if (o?.foo == value) {
        o.foo;
    }
    else {
        o.foo; // Error
    }
    if (o?.foo != value) {
        o.foo; // Error
    }
    else {
        o.foo;
    }
}
function f15a(o, value) {
    if (o?.foo === value) {
        o.foo; // Error
    }
    else {
        o.foo; // Error
    }
    if (o?.foo !== value) {
        o.foo; // Error
    }
    else {
        o.foo; // Error
    }
    if (o?.foo == value) {
        o.foo; // Error
    }
    else {
        o.foo; // Error
    }
    if (o?.foo != value) {
        o.foo; // Error
    }
    else {
        o.foo; // Error
    }
}
function f16(o) {
    if (o?.foo === undefined) {
        o.foo; // Error
    }
    else {
        o.foo;
    }
    if (o?.foo !== undefined) {
        o.foo;
    }
    else {
        o.foo; // Error
    }
    if (o?.foo == undefined) {
        o.foo; // Error
    }
    else {
        o.foo;
    }
    if (o?.foo != undefined) {
        o.foo;
    }
    else {
        o.foo; // Error
    }
}
function f20(o) {
    if (typeof o?.foo === "number") {
        o.foo;
    }
    if (typeof o?.["foo"] === "number") {
        o["foo"];
    }
    if (typeof o?.bar() === "number") {
        o.bar;
    }
    if (o?.baz instanceof Error) {
        o.baz;
    }
}
function f21(o) {
    if (typeof o?.foo === "number") {
        o.foo;
    }
    if (typeof o?.["foo"] === "number") {
        o["foo"];
    }
    if (typeof o?.bar() === "number") {
        o.bar;
    }
    if (o?.baz instanceof Error) {
        o.baz;
    }
}
function f22(o) {
    if (typeof o?.foo === "number") {
        o.foo;
    }
    else {
        o.foo; // Error
    }
    if (typeof o?.foo !== "number") {
        o.foo; // Error
    }
    else {
        o.foo;
    }
    if (typeof o?.foo == "number") {
        o.foo;
    }
    else {
        o.foo; // Error
    }
    if (typeof o?.foo != "number") {
        o.foo; // Error
    }
    else {
        o.foo;
    }
}
function f23(o) {
    if (typeof o?.foo === "undefined") {
        o.foo; // Error
    }
    else {
        o.foo;
    }
    if (typeof o?.foo !== "undefined") {
        o.foo;
    }
    else {
        o.foo; // Error
    }
    if (typeof o?.foo == "undefined") {
        o.foo; // Error
    }
    else {
        o.foo;
    }
    if (typeof o?.foo != "undefined") {
        o.foo;
    }
    else {
        o.foo; // Error
    }
}
function f30(o) {
    if (!!true) {
        assert(o?.foo);
        o.foo;
    }
    if (!!true) {
        assert(o?.foo === 42);
        o.foo;
    }
    if (!!true) {
        assert(typeof o?.foo === "number");
        o.foo;
    }
    if (!!true) {
        assertNonNull(o?.foo);
        o.foo;
    }
}
function f40(o) {
    switch (o?.foo) {
        case "abc":
            o.foo;
            break;
        case 42:
            o.foo;
            break;
        case undefined:
            o.foo; // Error
            break;
        default:
            o.foo; // Error
            break;
    }
}
function f41(o) {
    switch (typeof o?.foo) {
        case "string":
            o.foo;
            break;
        case "number":
            o.foo;
            break;
        case "undefined":
            o.foo; // Error
            break;
        default:
            o.foo; // Error
            break;
    }
}
function getArea(shape) {
    switch (shape?.type) {
        case 'circle':
            return Math.PI * shape.radius ** 2;
        case 'rectangle':
            return shape.width * shape.height;
        default:
            return 0;
    }
}
function extractCoordinates(f) {
    if (f.geometry?.type !== 'test') {
        return [];
    }
    return f.geometry.coordinates;
}
let lastSomeProperty;
function someFunction(someOptionalObject) {
    if (someOptionalObject?.someProperty !== lastSomeProperty) {
        console.log(someOptionalObject);
        console.log(someOptionalObject.someProperty); // Error
        lastSomeProperty = someOptionalObject?.someProperty;
    }
}
const someObject = {
    someProperty: 42
};
someFunction(someObject);
someFunction(undefined);
// Repro from #35970
let i = 0;
while (arr[i]?.tag === "left") {
    i += 1;
    if (arr[i]?.tag === "right") {
        console.log("I should ALSO be reachable");
    }
}
function f50(obj) {
    for (const key in obj.main?.childs) {
        if (obj.main.childs[key] === obj) {
            return obj;
        }
    }
    return null;
}
