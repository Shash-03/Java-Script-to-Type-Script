// @strict: true
// @noEmit: true
// @lib: esnext
let cond;
async function len(s) {
    return s.length;
}
async function f1() {
    let x;
    x = "";
    while (cond) {
        x = await len(x);
        x;
    }
    x;
}
async function f2() {
    let x;
    x = "";
    while (cond) {
        x;
        x = await len(x);
    }
    x;
}
async function g1() {
    let x;
    x = "";
    while (cond) {
        x = await foo(x);
        x;
    }
    x;
}
async function g2() {
    let x;
    x = "";
    while (cond) {
        x;
        x = await foo(x);
    }
    x;
}
async function asNumber(x) {
    return +x;
}
async function h1() {
    let x;
    x = "0";
    while (cond) {
        x = +x + 1;
        x;
    }
}
async function h2() {
    let x;
    x = "0";
    while (cond) {
        x = await asNumber(x) + 1;
        x;
    }
}
async function h3() {
    let x;
    x = "0";
    while (cond) {
        let y = await asNumber(x);
        x = y + 1;
        x;
    }
}
async function h4() {
    let x;
    x = "0";
    while (cond) {
        x;
        let y = await asNumber(x);
        x = y + 1;
        x;
    }
}
// repro #51115
async function get_things(_) {
    return [0];
}
async function foobar() {
    let before = undefined;
    for (let i = 0; i < 2; i++) {
        const results = await get_things(before);
        before = results[0];
    }
}
async () => {
    let bar = undefined;
    do {
        const baz = await foox(bar);
        bar = baz;
    } while (bar);
};
async function myFunc() {
    let lastId = undefined;
    while (true) {
        const { entities } = await myQuery({
            lastId,
        });
        lastId = entities[entities.length - 1];
    }
}
