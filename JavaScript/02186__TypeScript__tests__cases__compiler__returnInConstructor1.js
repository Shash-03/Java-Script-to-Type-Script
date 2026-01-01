class A {
    foo() { }
    constructor() {
        return;
    }
}
class B {
    foo() { }
    constructor() {
        return 1; // error
    }
}
class C {
    foo() { }
    constructor() {
        return this;
    }
}
class D {
    foo() { }
    constructor() {
        return "test"; // error
    }
}
class E {
    constructor() {
        return { foo: 1 };
    }
}
class F {
    constructor() {
        return { foo: 1 }; //error
    }
}
class G {
    test1() { }
    foo() { }
    constructor() {
        this.test = 2;
    }
}
class H extends F {
    constructor() {
        super();
        return new G(); //error
    }
}
class I extends G {
    constructor() {
        super();
        return new G();
    }
}
