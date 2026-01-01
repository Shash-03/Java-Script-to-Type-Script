"use strict";
// @target: es5
// @useDefineForClassFields: true,false
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportedStaticArgumentsFn = exports.ExportedStaticArguments = exports.ExportedStaticCallerFn = exports.ExportedStaticCaller = exports.ExportedStaticPrototypeFn = exports.ExportedStaticPrototype = exports.ExportedStaticLengthFn = exports.ExportedStaticLength = exports.ExportedStaticNameFn = exports.ExportedStaticName = void 0;
const FunctionPropertyNames = {
    name: 'name',
    length: 'length',
    prototype: 'prototype',
    caller: 'caller',
    arguments: 'arguments',
};
// name
class StaticName {
}
class StaticName2 {
}
FunctionPropertyNames.name, FunctionPropertyNames.name;
class StaticNameFn {
    static name() { } // error without useDefineForClassFields
    name() { } // ok
}
class StaticNameFn2 {
    static [FunctionPropertyNames.name]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.name]() { } // ok
}
// length
class StaticLength {
}
class StaticLength2 {
}
FunctionPropertyNames.length, FunctionPropertyNames.length;
class StaticLengthFn {
    static length() { } // error without useDefineForClassFields
    length() { } // ok
}
class StaticLengthFn2 {
    static [FunctionPropertyNames.length]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.length]() { } // ok
}
// prototype
class StaticPrototype {
}
class StaticPrototype2 {
}
FunctionPropertyNames.prototype, FunctionPropertyNames.prototype;
class StaticPrototypeFn {
    static prototype() { } // always an error
    prototype() { } // ok
}
class StaticPrototypeFn2 {
    static [FunctionPropertyNames.prototype]() { } // always an error
    [FunctionPropertyNames.prototype]() { } // ok
}
// caller
class StaticCaller {
}
class StaticCaller2 {
}
FunctionPropertyNames.caller, FunctionPropertyNames.caller;
class StaticCallerFn {
    static caller() { } // error without useDefineForClassFields
    caller() { } // ok
}
class StaticCallerFn2 {
    static [FunctionPropertyNames.caller]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.caller]() { } // ok
}
// arguments
class StaticArguments {
}
class StaticArguments2 {
}
FunctionPropertyNames.arguments, FunctionPropertyNames.arguments;
class StaticArgumentsFn {
    static arguments() { } // error without useDefineForClassFields
    arguments() { } // ok
}
class StaticArgumentsFn2 {
    static [FunctionPropertyNames.arguments]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.arguments]() { } // ok
}
// === Static properties on anonymous classes ===
// name
var StaticName_Anonymous = class {
};
var StaticName_Anonymous2 = (_a = class {
    },
    FunctionPropertyNames.name,
    FunctionPropertyNames.name,
    _a);
var StaticNameFn_Anonymous = class {
    static name() { } // error without useDefineForClassFields
    name() { } // ok
};
var StaticNameFn_Anonymous2 = class {
    static [FunctionPropertyNames.name]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.name]() { } // ok
};
// length
var StaticLength_Anonymous = class {
};
var StaticLength_Anonymous2 = (_b = class {
    },
    FunctionPropertyNames.length,
    FunctionPropertyNames.length,
    _b);
var StaticLengthFn_Anonymous = class {
    static length() { } // error without useDefineForClassFields
    length() { } // ok
};
var StaticLengthFn_Anonymous2 = class {
    static [FunctionPropertyNames.length]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.length]() { } // ok
};
// prototype
var StaticPrototype_Anonymous = class {
};
var StaticPrototype_Anonymous2 = (_c = class {
    },
    FunctionPropertyNames.prototype,
    FunctionPropertyNames.prototype,
    _c);
var StaticPrototypeFn_Anonymous = class {
    static prototype() { } // always an error
    prototype() { } // ok
};
var StaticPrototypeFn_Anonymous2 = class {
    static [FunctionPropertyNames.prototype]() { } // always an error
    [FunctionPropertyNames.prototype]() { } // ok
};
// caller
var StaticCaller_Anonymous = class {
};
var StaticCaller_Anonymous2 = (_d = class {
    },
    FunctionPropertyNames.caller,
    FunctionPropertyNames.caller,
    _d);
var StaticCallerFn_Anonymous = class {
    static caller() { } // error without useDefineForClassFields
    caller() { } // ok
};
var StaticCallerFn_Anonymous2 = class {
    static [FunctionPropertyNames.caller]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.caller]() { } // ok
};
// arguments
var StaticArguments_Anonymous = class {
};
var StaticArguments_Anonymous2 = (_e = class {
    },
    FunctionPropertyNames.arguments,
    FunctionPropertyNames.arguments,
    _e);
var StaticArgumentsFn_Anonymous = class {
    static arguments() { } // error without useDefineForClassFields
    arguments() { } // ok
};
var StaticArgumentsFn_Anonymous2 = class {
    static [FunctionPropertyNames.arguments]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.arguments]() { } // ok
};
// === Static properties on default exported classes ===
// name
var TestOnDefaultExportedClass_1;
(function (TestOnDefaultExportedClass_1) {
    class StaticName {
    }
})(TestOnDefaultExportedClass_1 || (TestOnDefaultExportedClass_1 = {}));
class ExportedStaticName {
}
exports.ExportedStaticName = ExportedStaticName;
FunctionPropertyNames.name, FunctionPropertyNames.name;
var TestOnDefaultExportedClass_2;
(function (TestOnDefaultExportedClass_2) {
    class StaticNameFn {
        static name() { } // error without useDefineForClassFields
        name() { } // ok
    }
})(TestOnDefaultExportedClass_2 || (TestOnDefaultExportedClass_2 = {}));
class ExportedStaticNameFn {
    static [FunctionPropertyNames.name]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.name]() { } // ok
}
exports.ExportedStaticNameFn = ExportedStaticNameFn;
// length
var TestOnDefaultExportedClass_3;
(function (TestOnDefaultExportedClass_3) {
    class StaticLength {
    }
    TestOnDefaultExportedClass_3.StaticLength = StaticLength;
})(TestOnDefaultExportedClass_3 || (TestOnDefaultExportedClass_3 = {}));
class ExportedStaticLength {
}
exports.ExportedStaticLength = ExportedStaticLength;
FunctionPropertyNames.length, FunctionPropertyNames.length;
var TestOnDefaultExportedClass_4;
(function (TestOnDefaultExportedClass_4) {
    class StaticLengthFn {
        static length() { } // error without useDefineForClassFields
        length() { } // ok
    }
    TestOnDefaultExportedClass_4.StaticLengthFn = StaticLengthFn;
})(TestOnDefaultExportedClass_4 || (TestOnDefaultExportedClass_4 = {}));
class ExportedStaticLengthFn {
    static [FunctionPropertyNames.length]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.length]() { } // ok
}
exports.ExportedStaticLengthFn = ExportedStaticLengthFn;
// prototype
var TestOnDefaultExportedClass_5;
(function (TestOnDefaultExportedClass_5) {
    class StaticPrototype {
    }
    TestOnDefaultExportedClass_5.StaticPrototype = StaticPrototype;
})(TestOnDefaultExportedClass_5 || (TestOnDefaultExportedClass_5 = {}));
class ExportedStaticPrototype {
}
exports.ExportedStaticPrototype = ExportedStaticPrototype;
FunctionPropertyNames.prototype, FunctionPropertyNames.prototype;
var TestOnDefaultExportedClass_6;
(function (TestOnDefaultExportedClass_6) {
    class StaticPrototypeFn {
        static prototype() { } // always an error
        prototype() { } // ok
    }
    TestOnDefaultExportedClass_6.StaticPrototypeFn = StaticPrototypeFn;
})(TestOnDefaultExportedClass_6 || (TestOnDefaultExportedClass_6 = {}));
class ExportedStaticPrototypeFn {
    static [FunctionPropertyNames.prototype]() { } // always an error
    [FunctionPropertyNames.prototype]() { } // ok
}
exports.ExportedStaticPrototypeFn = ExportedStaticPrototypeFn;
// caller
var TestOnDefaultExportedClass_7;
(function (TestOnDefaultExportedClass_7) {
    class StaticCaller {
    }
    TestOnDefaultExportedClass_7.StaticCaller = StaticCaller;
})(TestOnDefaultExportedClass_7 || (TestOnDefaultExportedClass_7 = {}));
class ExportedStaticCaller {
}
exports.ExportedStaticCaller = ExportedStaticCaller;
FunctionPropertyNames.caller, FunctionPropertyNames.caller;
var TestOnDefaultExportedClass_8;
(function (TestOnDefaultExportedClass_8) {
    class StaticCallerFn {
        static caller() { } // error without useDefineForClassFields
        caller() { } // ok
    }
    TestOnDefaultExportedClass_8.StaticCallerFn = StaticCallerFn;
})(TestOnDefaultExportedClass_8 || (TestOnDefaultExportedClass_8 = {}));
class ExportedStaticCallerFn {
    static [FunctionPropertyNames.caller]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.caller]() { } // ok
}
exports.ExportedStaticCallerFn = ExportedStaticCallerFn;
// arguments
var TestOnDefaultExportedClass_9;
(function (TestOnDefaultExportedClass_9) {
    class StaticArguments {
    }
    TestOnDefaultExportedClass_9.StaticArguments = StaticArguments;
})(TestOnDefaultExportedClass_9 || (TestOnDefaultExportedClass_9 = {}));
class ExportedStaticArguments {
}
exports.ExportedStaticArguments = ExportedStaticArguments;
FunctionPropertyNames.arguments, FunctionPropertyNames.arguments;
var TestOnDefaultExportedClass_10;
(function (TestOnDefaultExportedClass_10) {
    class StaticArgumentsFn {
        static arguments() { } // error without useDefineForClassFields
        arguments() { } // ok
    }
    TestOnDefaultExportedClass_10.StaticArgumentsFn = StaticArgumentsFn;
})(TestOnDefaultExportedClass_10 || (TestOnDefaultExportedClass_10 = {}));
class ExportedStaticArgumentsFn {
    static [FunctionPropertyNames.arguments]() { } // error without useDefineForClassFields
    [FunctionPropertyNames.arguments]() { } // ok
}
exports.ExportedStaticArgumentsFn = ExportedStaticArgumentsFn;
