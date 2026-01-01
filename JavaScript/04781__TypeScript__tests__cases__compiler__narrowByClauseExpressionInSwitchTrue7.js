// @strict: true
// @noEmit: true
class Base {
    constructor() {
        this.basey = "";
    }
}
class Derived1 extends Base {
    constructor() {
        super(...arguments);
        this.d = "";
    }
}
class Derived2 extends Base {
    constructor() {
        super(...arguments);
        this.d = "";
        this.other = "";
    }
}
function classy(base, someDerived) {
    switch (true) {
        case base instanceof Derived1:
            base.d;
        // fallthrough
        default:
            base.basey;
    }
    switch (true) {
        case someDerived instanceof Derived1:
            someDerived.d;
            break;
        case someDerived instanceof Derived2:
            someDerived.d;
            break;
        default:
            const never = someDerived;
    }
    switch (true) {
        case someDerived instanceof Derived1:
            someDerived.d;
        // fallthrough
        case someDerived instanceof Derived2:
            someDerived.d;
            break;
        default:
            const never = someDerived;
    }
    switch (true) {
        default:
            const never = someDerived;
        case someDerived instanceof Derived1:
            someDerived.d;
            someDerived.basey;
            break;
        case someDerived instanceof Derived2:
            someDerived.d;
            someDerived.other;
    }
    switch (true) {
        case someDerived instanceof Derived1:
            someDerived.d;
            someDerived.basey;
            break;
        default:
            const never = someDerived;
        case someDerived instanceof Derived2:
            someDerived.d;
            someDerived.other;
    }
    switch (true) {
        case someDerived instanceof Derived1:
            someDerived.d;
            someDerived.basey;
            break;
        case someDerived instanceof Derived2:
            someDerived.d;
            someDerived.other;
        default:
            someDerived.d;
            someDerived.other;
            const never = someDerived;
    }
}
