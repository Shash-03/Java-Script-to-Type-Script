// @target: ES5
// @declaration: true
// @removeComments: false
class c1 {
    // i1_f1
    i1_f1() {
    }
    i1_nc_f1() {
    }
    /** c1_f1*/
    f1() {
    }
    /** c1_nc_f1*/
    nc_f1() {
    }
}
var i1_i;
var c1_i = new c1();
// assign to interface
i1_i = c1_i;
class c2 {
    /** c2 c2_f1*/
    c2_f1() {
    }
    /** c2 c2_prop*/
    get c2_prop() {
        return 10;
    }
    c2_nc_f1() {
    }
    get c2_nc_prop() {
        return 10;
    }
    /** c2 f1*/
    f1() {
    }
    /** c2 prop*/
    get prop() {
        return 10;
    }
    nc_f1() {
    }
    get nc_prop() {
        return 10;
    }
    /** c2 constructor*/
    constructor(a) {
        this.c2_p1 = a;
    }
}
class c3 extends c2 {
    constructor() {
        super(10);
    }
    /** c3 f1*/
    f1() {
    }
    /** c3 prop*/
    get prop() {
        return 10;
    }
    nc_f1() {
    }
    get nc_prop() {
        return 10;
    }
}
var c2_i = new c2(10);
var c3_i = new c3();
// assign
c2_i = c3_i;
class c4 extends c2 {
}
var c4_i = new c4(10);
var i2_i;
var i3_i;
// assign to interface
i2_i = i3_i;
