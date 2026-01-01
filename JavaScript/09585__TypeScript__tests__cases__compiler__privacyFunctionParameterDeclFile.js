"use strict";
// @module: commonjs
// @declaration: true
Object.defineProperty(exports, "__esModule", { value: true });
exports.publicModule = exports.publicClassWithPrivateModuleParameterTypes = exports.publicClassWithWithPublicParmeterTypes = exports.publicClassWithWithPrivateParmeterTypes = exports.publicClass = void 0;
exports.publicFunctionWithPrivateParmeterTypes = publicFunctionWithPrivateParmeterTypes;
exports.publicFunctionWithPublicParmeterTypes = publicFunctionWithPublicParmeterTypes;
exports.publicFunctionWithPrivateModuleParameterTypes = publicFunctionWithPrivateModuleParameterTypes;
// @Filename:privacyFunctionParameterDeclFile_externalModule.ts
class privateClass {
}
class publicClass {
}
exports.publicClass = publicClass;
class publicClassWithWithPrivateParmeterTypes {
    static myPublicStaticMethod(param) {
    }
    static myPrivateStaticMethod(param) {
    }
    myPublicMethod(param) {
    }
    myPrivateMethod(param) {
    }
    constructor(param, param1, param2) {
        this.param1 = param1;
        this.param2 = param2;
    }
}
exports.publicClassWithWithPrivateParmeterTypes = publicClassWithWithPrivateParmeterTypes;
class publicClassWithWithPublicParmeterTypes {
    static myPublicStaticMethod(param) {
    }
    static myPrivateStaticMethod(param) {
    }
    myPublicMethod(param) {
    }
    myPrivateMethod(param) {
    }
    constructor(param, param1, param2) {
        this.param1 = param1;
        this.param2 = param2;
    }
}
exports.publicClassWithWithPublicParmeterTypes = publicClassWithWithPublicParmeterTypes;
class privateClassWithWithPrivateParmeterTypes {
    static myPublicStaticMethod(param) {
    }
    static myPrivateStaticMethod(param) {
    }
    myPublicMethod(param) {
    }
    myPrivateMethod(param) {
    }
    constructor(param, param1, param2) {
        this.param1 = param1;
        this.param2 = param2;
    }
}
class privateClassWithWithPublicParmeterTypes {
    static myPublicStaticMethod(param) {
    }
    static myPrivateStaticMethod(param) {
    }
    myPublicMethod(param) {
    }
    myPrivateMethod(param) {
    }
    constructor(param, param1, param2) {
        this.param1 = param1;
        this.param2 = param2;
    }
}
function publicFunctionWithPrivateParmeterTypes(param) {
}
function publicFunctionWithPublicParmeterTypes(param) {
}
function privateFunctionWithPrivateParmeterTypes(param) {
}
function privateFunctionWithPublicParmeterTypes(param) {
}
class publicClassWithPrivateModuleParameterTypes {
    static myPublicStaticMethod(param) {
    }
    myPublicMethod(param) {
    }
    constructor(param, param1, param2) {
        this.param1 = param1;
        this.param2 = param2;
    }
}
exports.publicClassWithPrivateModuleParameterTypes = publicClassWithPrivateModuleParameterTypes;
function publicFunctionWithPrivateModuleParameterTypes(param) {
}
class privateClassWithPrivateModuleParameterTypes {
    static myPublicStaticMethod(param) {
    }
    myPublicMethod(param) {
    }
    constructor(param, param1, param2) {
        this.param1 = param1;
        this.param2 = param2;
    }
}
function privateFunctionWithPrivateModuleParameterTypes(param) {
}
var publicModule;
(function (publicModule) {
    class privateClass {
    }
    class publicClass {
    }
    publicModule.publicClass = publicClass;
    class publicClassWithWithPrivateParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    publicModule.publicClassWithWithPrivateParmeterTypes = publicClassWithWithPrivateParmeterTypes;
    class publicClassWithWithPublicParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    publicModule.publicClassWithWithPublicParmeterTypes = publicClassWithWithPublicParmeterTypes;
    class privateClassWithWithPrivateParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    class privateClassWithWithPublicParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    function publicFunctionWithPrivateParmeterTypes(param) {
    }
    publicModule.publicFunctionWithPrivateParmeterTypes = publicFunctionWithPrivateParmeterTypes;
    function publicFunctionWithPublicParmeterTypes(param) {
    }
    publicModule.publicFunctionWithPublicParmeterTypes = publicFunctionWithPublicParmeterTypes;
    function privateFunctionWithPrivateParmeterTypes(param) {
    }
    function privateFunctionWithPublicParmeterTypes(param) {
    }
    class publicClassWithPrivateModuleParameterTypes {
        static myPublicStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    publicModule.publicClassWithPrivateModuleParameterTypes = publicClassWithPrivateModuleParameterTypes;
    function publicFunctionWithPrivateModuleParameterTypes(param) {
    }
    publicModule.publicFunctionWithPrivateModuleParameterTypes = publicFunctionWithPrivateModuleParameterTypes;
    class privateClassWithPrivateModuleParameterTypes {
        static myPublicStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    function privateFunctionWithPrivateModuleParameterTypes(param) {
    }
})(publicModule || (exports.publicModule = publicModule = {}));
var privateModule;
(function (privateModule) {
    class privateClass {
    }
    class publicClass {
    }
    privateModule.publicClass = publicClass;
    class publicClassWithWithPrivateParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    privateModule.publicClassWithWithPrivateParmeterTypes = publicClassWithWithPrivateParmeterTypes;
    class publicClassWithWithPublicParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    privateModule.publicClassWithWithPublicParmeterTypes = publicClassWithWithPublicParmeterTypes;
    class privateClassWithWithPrivateParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    class privateClassWithWithPublicParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    function publicFunctionWithPrivateParmeterTypes(param) {
    }
    privateModule.publicFunctionWithPrivateParmeterTypes = publicFunctionWithPrivateParmeterTypes;
    function publicFunctionWithPublicParmeterTypes(param) {
    }
    privateModule.publicFunctionWithPublicParmeterTypes = publicFunctionWithPublicParmeterTypes;
    function privateFunctionWithPrivateParmeterTypes(param) {
    }
    function privateFunctionWithPublicParmeterTypes(param) {
    }
    class publicClassWithPrivateModuleParameterTypes {
        static myPublicStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    privateModule.publicClassWithPrivateModuleParameterTypes = publicClassWithPrivateModuleParameterTypes;
    function publicFunctionWithPrivateModuleParameterTypes(param) {
    }
    privateModule.publicFunctionWithPrivateModuleParameterTypes = publicFunctionWithPrivateModuleParameterTypes;
    class privateClassWithPrivateModuleParameterTypes {
        static myPublicStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    function privateFunctionWithPrivateModuleParameterTypes(param) {
    }
})(privateModule || (privateModule = {}));
// @Filename: privacyFunctionParameterDeclFile_GlobalFile.ts
class publicClassInGlobal {
}
class publicClassWithWithPublicParmeterTypesInGlobal {
    static myPublicStaticMethod(param) {
    }
    static myPrivateStaticMethod(param) {
    }
    myPublicMethod(param) {
    }
    myPrivateMethod(param) {
    }
    constructor(param, param1, param2) {
        this.param1 = param1;
        this.param2 = param2;
    }
}
function publicFunctionWithPublicParmeterTypesInGlobal(param) {
}
var publicModuleInGlobal;
(function (publicModuleInGlobal) {
    class privateClass {
    }
    class publicClass {
    }
    publicModuleInGlobal.publicClass = publicClass;
    let privateModule;
    (function (privateModule) {
        class privateClass {
        }
        class publicClass {
        }
        privateModule.publicClass = publicClass;
        class publicClassWithWithPrivateParmeterTypes {
            static myPublicStaticMethod(param) {
            }
            static myPrivateStaticMethod(param) {
            }
            myPublicMethod(param) {
            }
            myPrivateMethod(param) {
            }
            constructor(param, param1, param2) {
                this.param1 = param1;
                this.param2 = param2;
            }
        }
        privateModule.publicClassWithWithPrivateParmeterTypes = publicClassWithWithPrivateParmeterTypes;
        class publicClassWithWithPublicParmeterTypes {
            static myPublicStaticMethod(param) {
            }
            static myPrivateStaticMethod(param) {
            }
            myPublicMethod(param) {
            }
            myPrivateMethod(param) {
            }
            constructor(param, param1, param2) {
                this.param1 = param1;
                this.param2 = param2;
            }
        }
        privateModule.publicClassWithWithPublicParmeterTypes = publicClassWithWithPublicParmeterTypes;
        class privateClassWithWithPrivateParmeterTypes {
            static myPublicStaticMethod(param) {
            }
            static myPrivateStaticMethod(param) {
            }
            myPublicMethod(param) {
            }
            myPrivateMethod(param) {
            }
            constructor(param, param1, param2) {
                this.param1 = param1;
                this.param2 = param2;
            }
        }
        class privateClassWithWithPublicParmeterTypes {
            static myPublicStaticMethod(param) {
            }
            static myPrivateStaticMethod(param) {
            }
            myPublicMethod(param) {
            }
            myPrivateMethod(param) {
            }
            constructor(param, param1, param2) {
                this.param1 = param1;
                this.param2 = param2;
            }
        }
        function publicFunctionWithPrivateParmeterTypes(param) {
        }
        privateModule.publicFunctionWithPrivateParmeterTypes = publicFunctionWithPrivateParmeterTypes;
        function publicFunctionWithPublicParmeterTypes(param) {
        }
        privateModule.publicFunctionWithPublicParmeterTypes = publicFunctionWithPublicParmeterTypes;
        function privateFunctionWithPrivateParmeterTypes(param) {
        }
        function privateFunctionWithPublicParmeterTypes(param) {
        }
        class publicClassWithPrivateModuleParameterTypes {
            static myPublicStaticMethod(param) {
            }
            myPublicMethod(param) {
            }
            constructor(param, param1, param2) {
                this.param1 = param1;
                this.param2 = param2;
            }
        }
        privateModule.publicClassWithPrivateModuleParameterTypes = publicClassWithPrivateModuleParameterTypes;
        function publicFunctionWithPrivateModuleParameterTypes(param) {
        }
        privateModule.publicFunctionWithPrivateModuleParameterTypes = publicFunctionWithPrivateModuleParameterTypes;
        class privateClassWithPrivateModuleParameterTypes {
            static myPublicStaticMethod(param) {
            }
            myPublicMethod(param) {
            }
            constructor(param, param1, param2) {
                this.param1 = param1;
                this.param2 = param2;
            }
        }
        function privateFunctionWithPrivateModuleParameterTypes(param) {
        }
    })(privateModule || (privateModule = {}));
    class publicClassWithWithPrivateParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    publicModuleInGlobal.publicClassWithWithPrivateParmeterTypes = publicClassWithWithPrivateParmeterTypes;
    class publicClassWithWithPublicParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    publicModuleInGlobal.publicClassWithWithPublicParmeterTypes = publicClassWithWithPublicParmeterTypes;
    class privateClassWithWithPrivateParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    class privateClassWithWithPublicParmeterTypes {
        static myPublicStaticMethod(param) {
        }
        static myPrivateStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        myPrivateMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    function publicFunctionWithPrivateParmeterTypes(param) {
    }
    publicModuleInGlobal.publicFunctionWithPrivateParmeterTypes = publicFunctionWithPrivateParmeterTypes;
    function publicFunctionWithPublicParmeterTypes(param) {
    }
    publicModuleInGlobal.publicFunctionWithPublicParmeterTypes = publicFunctionWithPublicParmeterTypes;
    function privateFunctionWithPrivateParmeterTypes(param) {
    }
    function privateFunctionWithPublicParmeterTypes(param) {
    }
    class publicClassWithPrivateModuleParameterTypes {
        static myPublicStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    publicModuleInGlobal.publicClassWithPrivateModuleParameterTypes = publicClassWithPrivateModuleParameterTypes;
    function publicFunctionWithPrivateModuleParameterTypes(param) {
    }
    publicModuleInGlobal.publicFunctionWithPrivateModuleParameterTypes = publicFunctionWithPrivateModuleParameterTypes;
    class privateClassWithPrivateModuleParameterTypes {
        static myPublicStaticMethod(param) {
        }
        myPublicMethod(param) {
        }
        constructor(param, param1, param2) {
            this.param1 = param1;
            this.param2 = param2;
        }
    }
    function privateFunctionWithPrivateModuleParameterTypes(param) {
    }
})(publicModuleInGlobal || (publicModuleInGlobal = {}));
