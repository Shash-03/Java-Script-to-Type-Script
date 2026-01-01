// ==ORIGINAL==
var A;
(function (A) {
    let x = 1;
    let C;
    (function (C) {
        function foo() {
        }
        C.foo = foo;
    })(C = A.C || (A.C = {}));
    let B;
    (function (B) {
        function a() {
            let a = 1;
            /*[#|*/
            let y = 5;
            let z = x;
            a = y;
            return C.foo(); /*|]*/
        }
    })(B || (B = {}));
})(A || (A = {}));
// ==SCOPE::Extract to inner function in function 'a'==
(function (A) {
    let x = 1;
    let C;
    (function (C) {
        function foo() {
        }
        C.foo = foo;
    })(C = A.C || (A.C = {}));
    let B;
    (function (B) {
        function a() {
            let a = 1;
            return /*RENAME*/ newFunction();
            function newFunction() {
                let y = 5;
                let z = x;
                a = y;
                return C.foo();
            }
        }
    })(B || (B = {}));
})(A || (A = {}));
// ==SCOPE::Extract to function in namespace 'B'==
(function (A) {
    let x = 1;
    let C;
    (function (C) {
        function foo() {
        }
        C.foo = foo;
    })(C = A.C || (A.C = {}));
    let B;
    (function (B) {
        function a() {
            let a = 1;
            let __return;
            ({ __return, a } = /*RENAME*/ newFunction(a));
            return __return;
        }
        function newFunction(a) {
            let y = 5;
            let z = x;
            a = y;
            return { __return: C.foo(), a };
        }
    })(B || (B = {}));
})(A || (A = {}));
// ==SCOPE::Extract to function in namespace 'A'==
(function (A) {
    let x = 1;
    let C;
    (function (C) {
        function foo() {
        }
        C.foo = foo;
    })(C = A.C || (A.C = {}));
    let B;
    (function (B) {
        function a() {
            let a = 1;
            let __return;
            ({ __return, a } = /*RENAME*/ newFunction(a));
            return __return;
        }
    })(B || (B = {}));
    function newFunction(a) {
        let y = 5;
        let z = x;
        a = y;
        return { __return: C.foo(), a };
    }
})(A || (A = {}));
// ==SCOPE::Extract to function in global scope==
(function (A) {
    let x = 1;
    let C;
    (function (C) {
        function foo() {
        }
        C.foo = foo;
    })(C = A.C || (A.C = {}));
    let B;
    (function (B) {
        function a() {
            let a = 1;
            let __return;
            ({ __return, a } = /*RENAME*/ newFunction(x, a));
            return __return;
        }
    })(B || (B = {}));
})(A || (A = {}));
function newFunction(x, a) {
    let y = 5;
    let z = x;
    a = y;
    return { __return: A.C.foo(), a };
}
