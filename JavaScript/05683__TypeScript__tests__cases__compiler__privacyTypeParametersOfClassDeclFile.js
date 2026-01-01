"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publicModule = exports.publicClassWithTypeParametersFromPrivateModule = exports.publicClassWithPublicTypeParametersWithoutExtends = exports.publicClassWithPublicTypeParameters = exports.publicClassWithPrivateTypeParameters = exports.publicClass = void 0;
// @module: commonjs
// @declaration: true
class privateClass {
}
class publicClass {
}
exports.publicClass = publicClass;
class publicClassWithPrivateTypeParameters {
    myMethod(val) {
        return val;
    }
}
exports.publicClassWithPrivateTypeParameters = publicClassWithPrivateTypeParameters;
class publicClassWithPublicTypeParameters {
    myMethod(val) {
        return val;
    }
}
exports.publicClassWithPublicTypeParameters = publicClassWithPublicTypeParameters;
class privateClassWithPrivateTypeParameters {
    myMethod(val) {
        return val;
    }
}
class privateClassWithPublicTypeParameters {
    myMethod(val) {
        return val;
    }
}
class publicClassWithPublicTypeParametersWithoutExtends {
    myMethod(val) {
        return val;
    }
}
exports.publicClassWithPublicTypeParametersWithoutExtends = publicClassWithPublicTypeParametersWithoutExtends;
class privateClassWithPublicTypeParametersWithoutExtends {
    myMethod(val) {
        return val;
    }
}
class publicClassWithTypeParametersFromPrivateModule {
    myMethod(val) {
        return val;
    }
}
exports.publicClassWithTypeParametersFromPrivateModule = publicClassWithTypeParametersFromPrivateModule;
class privateClassWithTypeParametersFromPrivateModule {
    myMethod(val) {
        return val;
    }
}
var publicModule;
(function (publicModule) {
    class privateClassInPublicModule {
    }
    class publicClassInPublicModule {
    }
    publicModule.publicClassInPublicModule = publicClassInPublicModule;
    class publicClassWithPrivateTypeParameters {
        myMethod(val) {
            return val;
        }
    }
    publicModule.publicClassWithPrivateTypeParameters = publicClassWithPrivateTypeParameters;
    class publicClassWithPublicTypeParameters {
        myMethod(val) {
            return val;
        }
    }
    publicModule.publicClassWithPublicTypeParameters = publicClassWithPublicTypeParameters;
    class privateClassWithPrivateTypeParameters {
        myMethod(val) {
            return val;
        }
    }
    class privateClassWithPublicTypeParameters {
        myMethod(val) {
            return val;
        }
    }
    class publicClassWithPublicTypeParametersWithoutExtends {
        myMethod(val) {
            return val;
        }
    }
    publicModule.publicClassWithPublicTypeParametersWithoutExtends = publicClassWithPublicTypeParametersWithoutExtends;
    class privateClassWithPublicTypeParametersWithoutExtends {
        myMethod(val) {
            return val;
        }
    }
    class publicClassWithTypeParametersFromPrivateModule {
        myMethod(val) {
            return val;
        }
    }
    publicModule.publicClassWithTypeParametersFromPrivateModule = publicClassWithTypeParametersFromPrivateModule;
    class privateClassWithTypeParametersFromPrivateModule {
        myMethod(val) {
            return val;
        }
    }
})(publicModule || (exports.publicModule = publicModule = {}));
var privateModule;
(function (privateModule) {
    class privateClassInPrivateModule {
    }
    class publicClassInPrivateModule {
    }
    privateModule.publicClassInPrivateModule = publicClassInPrivateModule;
    class publicClassWithPrivateTypeParameters {
        myMethod(val) {
            return val;
        }
    }
    privateModule.publicClassWithPrivateTypeParameters = publicClassWithPrivateTypeParameters;
    class publicClassWithPublicTypeParameters {
        myMethod(val) {
            return val;
        }
    }
    privateModule.publicClassWithPublicTypeParameters = publicClassWithPublicTypeParameters;
    class privateClassWithPrivateTypeParameters {
        myMethod(val) {
            return val;
        }
    }
    class privateClassWithPublicTypeParameters {
        myMethod(val) {
            return val;
        }
    }
    class publicClassWithPublicTypeParametersWithoutExtends {
        myMethod(val) {
            return val;
        }
    }
    privateModule.publicClassWithPublicTypeParametersWithoutExtends = publicClassWithPublicTypeParametersWithoutExtends;
    class privateClassWithPublicTypeParametersWithoutExtends {
        myMethod(val) {
            return val;
        }
    }
})(privateModule || (privateModule = {}));
