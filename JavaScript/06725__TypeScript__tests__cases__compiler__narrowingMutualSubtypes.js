// @strict: true
const a1a = [ru1, ra1]; // { [x: string]: any }[]
const a1b = [ra1, ru1]; // { [x: string]: any }[]
const a2a = [ru2, ra2]; // { [x: string]: any }[]
const a2b = [ra2, ru2]; // { [x: string]: any }[]
// Check that `{}` is strict supertype of any non-empty object
const c3 = {};
const a3a = [c3, r3]; // {}[]
const a3b = [r3, c3]; // {}[]
const c4 = {};
const a4a = [c4, r4]; // {}[]
const a4b = [r4, c4]; // {}[]
function gg1(x) {
    if (isObject1(x)) {
        x; // Record<string, unknown>
    }
    else {
        x; // {}
    }
    x; // {}
}
function gg2(x) {
    if (isObject2(x)) {
        x; // Record<string, unknown>
    }
    else {
        x; // never
    }
    x; // Record<string, unknown>
}
function gg3(x) {
    if (isObject3(x)) {
        x; // Record<string, any>
    }
    else {
        x; // {}
    }
    x; // {}
}
function gg4(x) {
    if (isObject4(x)) {
        x; // Record<string, any>
    }
    else {
        x; // never
    }
    x; // Record<string, any>
}
function is(value) {
    return true;
}
function example(x) {
    if (is(x)) { }
    if (is(x)) { }
    if (is(x)) { }
    if (is(x)) { }
    if (is(x)) { }
    if (is(x)) { }
    if (is(x)) { }
    if (is(x)) { }
    x; // Union
}
function checksArrayOrObject1(obj) {
    // "accidentally" guards the first branch on the length
    if (Array.isArray(obj) && obj.length) {
        for (let key in obj) {
            if (obj[key] !== undefined) {
                console.log(obj[key]);
            }
        }
    }
    else {
        // 'obj' should probably not include an array type here.
        for (let key in obj) {
            if (obj[key] !== undefined) {
                console.log(obj[key]);
            }
        }
    }
}
function checksArrayOrObject2(obj) {
    if (Array.isArray(obj)) {
        // obj should only be an array type here
        for (let key in obj) {
            if (obj[key] !== undefined) {
                console.log(obj[key]);
            }
        }
    }
    else {
        // 'obj' should probably not include an array type here.
        for (let key in obj) {
            if (obj[key] !== undefined) {
                console.log(obj[key]);
            }
        }
    }
}
