// @lib: es5
class Foo {
    x() {
        var _this = 10; // Local var. No this capture in x(), so no conflict.
        function inner(_this) {
            return x => this; // New scope.  So should inject new _this capture into function inner
        }
    }
    y() {
        var lamda = (_this) => {
            return x => this; // New scope.  So should inject new _this capture
        };
    }
    z(_this) {
        var lambda = () => {
            return x => this; // New scope.  So should inject new _this capture
        };
    }
    x1() {
        var _this = 10; // Local var. No this capture in x(), so no conflict.
        function inner(_this) {
        }
    }
    y1() {
        var lamda = (_this) => {
        };
    }
    z1(_this) {
        var lambda = () => {
        };
    }
}
class Foo1 {
    constructor(_this) {
        var x2 = {
            doStuff: (callback) => () => {
                return callback(this);
            }
        };
    }
}
function f1(_this) {
    x => { console.log(this.x); };
}
class Foo3 {
    constructor(_this) {
        var x2 = {
            doStuff: (callback) => () => {
                return callback(this);
            }
        };
    }
    z(_this) {
        var lambda = () => {
            return x => this; // New scope.  So should inject new _this capture
        };
    }
}
function f3(_this) {
    x => { console.log(this.x); };
}
