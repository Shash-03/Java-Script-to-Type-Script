// @strict: true
// Repro from #8383
class A {
}
class B {
}
function isA(x) {
    return x instanceof A;
}
function isB(x) {
    return x instanceof B;
}
function f1(x) {
    while (true) {
        if (x instanceof A) {
            x.prop.a;
        }
        else if (x instanceof B) {
            x.prop.b;
        }
    }
}
function f2(x) {
    while (true) {
        if (isA(x)) {
            x.prop.a;
        }
        else if (isB(x)) {
            x.prop.b;
        }
    }
}
// Repro from #28100
class Foo1 {
    constructor() {
        if (this instanceof Boolean) {
        }
    }
}
class Foo2 {
    constructor() {
    }
}
// Repro from  #29513
class AInfo {
    constructor() {
        this.a_count = 1;
    }
}
class BInfo {
    constructor() {
        this.b_count = 1;
    }
}
class Base {
    constructor() {
        this.id = 0;
    }
}
class A2 extends Base {
}
class B2 extends Base {
}
let target = null;
while (target) {
    if (target instanceof A2) {
        target.info.a_count = 3;
    }
    else if (target instanceof B2) {
        const j = target.info;
    }
}
