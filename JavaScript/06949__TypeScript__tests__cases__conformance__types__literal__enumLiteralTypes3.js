;
function f1(a, b, c, d) {
    a = a;
    a = b;
    a = c;
    a = d;
}
function f2(a, b, c, d) {
    b = a;
    b = b;
    b = c;
    b = d;
}
function f3(a, b, c, d) {
    c = a;
    c = b;
    c = c;
    c = d;
}
function f4(a, b, c, d) {
    d = a;
    d = b;
    d = c;
    d = d;
}
function f5(a, b, c, d) {
    a = 0 /* Choice.Unknown */;
    a = 1 /* Choice.Yes */;
    a = 2 /* Choice.No */;
    b = 0 /* Choice.Unknown */;
    b = 1 /* Choice.Yes */;
    b = 2 /* Choice.No */;
    c = 0 /* Choice.Unknown */;
    c = 1 /* Choice.Yes */;
    c = 2 /* Choice.No */;
    d = 0 /* Choice.Unknown */;
    d = 1 /* Choice.Yes */;
    d = 2 /* Choice.No */;
}
function f6(a, b, c, d) {
    a === 0 /* Choice.Unknown */;
    a === 1 /* Choice.Yes */;
    a === 2 /* Choice.No */;
    b === 0 /* Choice.Unknown */;
    b === 1 /* Choice.Yes */;
    b === 2 /* Choice.No */;
    c === 0 /* Choice.Unknown */;
    c === 1 /* Choice.Yes */;
    c === 2 /* Choice.No */;
    d === 0 /* Choice.Unknown */;
    d === 1 /* Choice.Yes */;
    d === 2 /* Choice.No */;
}
function f7(a, b, c, d) {
    a === a;
    a === b;
    a === c;
    a === d;
    b === a;
    b === b;
    b === c;
    b === d;
    c === a;
    c === b;
    c === c;
    c === d;
    d === a;
    d === b;
    d === c;
    d === d;
}
function f10(x) {
    switch (x) {
        case 0 /* Choice.Unknown */: return x;
        case 1 /* Choice.Yes */: return x;
        case 2 /* Choice.No */: return x;
    }
    return x;
}
function f11(x) {
    switch (x) {
        case 0 /* Choice.Unknown */: return x;
        case 1 /* Choice.Yes */: return x;
        case 2 /* Choice.No */: return x;
    }
    return x;
}
function f12(x) {
    switch (x) {
        case 0 /* Choice.Unknown */: return x;
        case 1 /* Choice.Yes */: return x;
        case 2 /* Choice.No */: return x;
    }
    return x;
}
function f13(x) {
    switch (x) {
        case 0 /* Choice.Unknown */: return x;
        case 1 /* Choice.Yes */: return x;
        case 2 /* Choice.No */: return x;
    }
    return x;
}
