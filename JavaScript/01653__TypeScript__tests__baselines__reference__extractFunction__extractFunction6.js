// ==ORIGINAL==
var A;
(function (A) {
    let x = 1;
    function foo() {
    }
    A.foo = foo;
    let B;
    (function (B) {
        function a() {
            let a = 1;
            /*[#|*/
            let y = 5;
            let z = x;
            a = y;
            return foo(); /*|]*/
        }
    })(B || (B = {}));
})(A || (A = {}));
// ==SCOPE::Extract to inner function in function 'a'==
(function (A) {
    let x = 1;
    function foo() {
    }
    A.foo = foo;
    let B;
    (function (B) {
        function a() {
            let a = 1;
            return /*RENAME*/ newFunction();
            function newFunction() {
                let y = 5;
                let z = x;
                a = y;
                return foo();
            }
        }
    })(B || (B = {}));
})(A || (A = {}));
// ==SCOPE::Extract to function in namespace 'B'==
(function (A) {
    let x = 1;
    function foo() {
    }
    A.foo = foo;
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
            return { __return: foo(), a };
        }
    })(B || (B = {}));
})(A || (A = {}));
// ==SCOPE::Extract to function in namespace 'A'==
(function (A) {
    let x = 1;
    function foo() {
    }
    A.foo = foo;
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
        return { __return: foo(), a };
    }
})(A || (A = {}));
// ==SCOPE::Extract to function in global scope==
(function (A) {
    let x = 1;
    function foo() {
    }
    A.foo = foo;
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
    return { __return: A.foo(), a };
}
