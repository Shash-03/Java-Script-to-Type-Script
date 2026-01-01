"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publicClassWithWithPublicTypeParametersWithoutExtends = exports.publicClassWithWithPublicTypeParameters = exports.publicClassWithWithPrivateTypeParameters = exports.publicClass = void 0;
exports.publicFunctionWithPrivateTypeParameters = publicFunctionWithPrivateTypeParameters;
exports.publicFunctionWithPublicTypeParameters = publicFunctionWithPublicTypeParameters;
exports.publicFunctionWithPublicTypeParametersWithoutExtends = publicFunctionWithPublicTypeParametersWithoutExtends;
// @module: commonjs
class privateClass {
}
class publicClass {
}
exports.publicClass = publicClass;
class publicClassWithWithPrivateTypeParameters {
    // TypeParameter_0_of_public_static_method_from_exported_class_has_or_is_using_private_type_1
    static myPublicStaticMethod() {
    }
    static myPrivateStaticMethod() {
    }
    // TypeParameter_0_of_public_method_from_exported_class_has_or_is_using_private_type_1
    myPublicMethod() {
    }
    myPrivateMethod() {
    }
}
exports.publicClassWithWithPrivateTypeParameters = publicClassWithWithPrivateTypeParameters;
class publicClassWithWithPublicTypeParameters {
    static myPublicStaticMethod() {
    }
    static myPrivateStaticMethod() {
    }
    myPublicMethod() {
    }
    myPrivateMethod() {
    }
}
exports.publicClassWithWithPublicTypeParameters = publicClassWithWithPublicTypeParameters;
class privateClassWithWithPrivateTypeParameters {
    static myPublicStaticMethod() {
    }
    static myPrivateStaticMethod() {
    }
    myPublicMethod() {
    }
    myPrivateMethod() {
    }
}
class privateClassWithWithPublicTypeParameters {
    static myPublicStaticMethod() {
    }
    static myPrivateStaticMethod() {
    }
    myPublicMethod() {
    }
    myPrivateMethod() {
    }
}
// TypeParameter_0_of_exported_function_has_or_is_using_private_type_1
function publicFunctionWithPrivateTypeParameters() {
}
function publicFunctionWithPublicTypeParameters() {
}
function privateFunctionWithPrivateTypeParameters() {
}
function privateFunctionWithPublicTypeParameters() {
}
class publicClassWithWithPublicTypeParametersWithoutExtends {
    static myPublicStaticMethod() {
    }
    static myPrivateStaticMethod() {
    }
    myPublicMethod() {
    }
    myPrivateMethod() {
    }
}
exports.publicClassWithWithPublicTypeParametersWithoutExtends = publicClassWithWithPublicTypeParametersWithoutExtends;
class privateClassWithWithPublicTypeParametersWithoutExtends {
    static myPublicStaticMethod() {
    }
    static myPrivateStaticMethod() {
    }
    myPublicMethod() {
    }
    myPrivateMethod() {
    }
}
function publicFunctionWithPublicTypeParametersWithoutExtends() {
}
function privateFunctionWithPublicTypeParametersWithoutExtends() {
}
