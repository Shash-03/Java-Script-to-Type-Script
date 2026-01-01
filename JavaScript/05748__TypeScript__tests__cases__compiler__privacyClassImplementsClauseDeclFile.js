"use strict";
// @module: commonjs
// @declaration: true
Object.defineProperty(exports, "__esModule", { value: true });
exports.publicClassImplementingFromPrivateModuleInterface = exports.publicClassImplementingPrivateInterface = exports.publicClassImplementingPublicInterface = exports.publicModule = void 0;
// @Filename: privacyClassImplementsClauseDeclFile_externalModule.ts
var publicModule;
(function (publicModule) {
    class privateClassImplementingPublicInterfaceInModule {
    }
    class privateClassImplementingPrivateInterfaceInModule {
    }
    class publicClassImplementingPublicInterfaceInModule {
    }
    publicModule.publicClassImplementingPublicInterfaceInModule = publicClassImplementingPublicInterfaceInModule;
    class publicClassImplementingPrivateInterfaceInModule {
    }
    publicModule.publicClassImplementingPrivateInterfaceInModule = publicClassImplementingPrivateInterfaceInModule;
    class privateClassImplementingFromPrivateModuleInterface {
    }
    class publicClassImplementingFromPrivateModuleInterface {
    }
    publicModule.publicClassImplementingFromPrivateModuleInterface = publicClassImplementingFromPrivateModuleInterface;
    class publicClassImplementingPrivateAndPublicInterface {
    }
    publicModule.publicClassImplementingPrivateAndPublicInterface = publicClassImplementingPrivateAndPublicInterface;
})(publicModule || (exports.publicModule = publicModule = {}));
var privateModule;
(function (privateModule) {
    class privateClassImplementingPublicInterfaceInModule {
    }
    class privateClassImplementingPrivateInterfaceInModule {
    }
    class publicClassImplementingPublicInterfaceInModule {
    }
    privateModule.publicClassImplementingPublicInterfaceInModule = publicClassImplementingPublicInterfaceInModule;
    class publicClassImplementingPrivateInterfaceInModule {
    }
    privateModule.publicClassImplementingPrivateInterfaceInModule = publicClassImplementingPrivateInterfaceInModule;
    class privateClassImplementingFromPrivateModuleInterface {
    }
    class publicClassImplementingFromPrivateModuleInterface {
    }
    privateModule.publicClassImplementingFromPrivateModuleInterface = publicClassImplementingFromPrivateModuleInterface;
})(privateModule || (privateModule = {}));
class privateClassImplementingPublicInterface {
}
class privateClassImplementingPrivateInterfaceInModule {
}
class publicClassImplementingPublicInterface {
}
exports.publicClassImplementingPublicInterface = publicClassImplementingPublicInterface;
class publicClassImplementingPrivateInterface {
}
exports.publicClassImplementingPrivateInterface = publicClassImplementingPrivateInterface;
class privateClassImplementingFromPrivateModuleInterface {
}
class publicClassImplementingFromPrivateModuleInterface {
}
exports.publicClassImplementingFromPrivateModuleInterface = publicClassImplementingFromPrivateModuleInterface;
// @Filename: privacyClassImplementsClauseDeclFile_GlobalFile.ts
var publicModuleInGlobal;
(function (publicModuleInGlobal) {
    class privateClassImplementingPublicInterfaceInModule {
    }
    class privateClassImplementingPrivateInterfaceInModule {
    }
    class publicClassImplementingPublicInterfaceInModule {
    }
    publicModuleInGlobal.publicClassImplementingPublicInterfaceInModule = publicClassImplementingPublicInterfaceInModule;
    class publicClassImplementingPrivateInterfaceInModule {
    }
    publicModuleInGlobal.publicClassImplementingPrivateInterfaceInModule = publicClassImplementingPrivateInterfaceInModule;
})(publicModuleInGlobal || (publicModuleInGlobal = {}));
class publicClassImplementingPublicInterfaceInGlobal {
}
