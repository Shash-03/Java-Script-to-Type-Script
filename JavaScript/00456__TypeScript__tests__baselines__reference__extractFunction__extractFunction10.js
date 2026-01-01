// ==ORIGINAL==
var A;
(function (A) {
    ;
    class C {
        a() {
            let z = 1;
            /*[#|*/ let a1 = { x: 1 };
            return a1.x + 10; /*|]*/
        }
    }
})(A || (A = {}));
// ==SCOPE::Extract to inner function in method 'a'==
(function (A) {
    ;
    class C {
        a() {
            let z = 1;
            return /*RENAME*/ newFunction();
            function newFunction() {
                let a1 = { x: 1 };
                return a1.x + 10;
            }
        }
    }
})(A || (A = {}));
// ==SCOPE::Extract to method in class 'C'==
(function (A) {
    ;
    class C {
        a() {
            let z = 1;
            return this. /*RENAME*/newMethod();
        }
        newMethod() {
            let a1 = { x: 1 };
            return a1.x + 10;
        }
    }
})(A || (A = {}));
// ==SCOPE::Extract to function in namespace 'A'==
(function (A) {
    ;
    class C {
        a() {
            let z = 1;
            return /*RENAME*/ newFunction();
        }
    }
    function newFunction() {
        let a1 = { x: 1 };
        return a1.x + 10;
    }
})(A || (A = {}));
// ==SCOPE::Extract to function in global scope==
(function (A) {
    ;
    class C {
        a() {
            let z = 1;
            return /*RENAME*/ newFunction();
        }
    }
})(A || (A = {}));
function newFunction() {
    let a1 = { x: 1 };
    return a1.x + 10;
}
