var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
// @experimentalDecorators: true
let Greeter = (() => {
    let _classDecorators = [lambda(Enum.No), deco(Enum.No)];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _greeting_decorators;
    let _greeting_initializers = [];
    let _greeting_extraInitializers = [];
    let _greet_decorators;
    let _greet1_decorators;
    var Greeter = _classThis = class {
        constructor(message) {
            this.greeting = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _greeting_initializers, void 0));
            __runInitializers(this, _greeting_extraInitializers);
            this.greeting = message;
        }
        greet() {
            return "Hello, " + this.greeting;
        }
        greet1() {
            return "Hello, " + this.greeting;
        }
        greet2(param) {
            return "Hello, " + this.greeting;
        }
        greet3(param) {
            return "Hello, " + this.greeting;
        }
    };
    __setFunctionName(_classThis, "Greeter");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _greeting_decorators = [lambda(Enum.No), deco(Enum.No)];
        _greet_decorators = [lambda(Enum.No), deco(Enum.No)];
        _greet1_decorators = [lambda, deco];
        __esDecorate(_classThis, null, _greet_decorators, { kind: "method", name: "greet", static: false, private: false, access: { has: obj => "greet" in obj, get: obj => obj.greet }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _greet1_decorators, { kind: "method", name: "greet1", static: false, private: false, access: { has: obj => "greet1" in obj, get: obj => obj.greet1 }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, null, _greeting_decorators, { kind: "field", name: "greeting", static: false, private: false, access: { has: obj => "greeting" in obj, get: obj => obj.greeting, set: (obj, value) => { obj.greeting = value; } }, metadata: _metadata }, _greeting_initializers, _greeting_extraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        Greeter = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return Greeter = _classThis;
})();
function deco(...args) { }
var Enum;
(function (Enum) {
    Enum[Enum["No"] = 0] = "No";
    Enum[Enum["Yes"] = 1] = "Yes";
})(Enum || (Enum = {}));
const lambda = (...args) => { };
let Greeter1 = (() => {
    let _classDecorators = [lambda(Enum.No), deco(Enum.No)];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _greeting_decorators;
    let _greeting_initializers = [];
    let _greeting_extraInitializers = [];
    let _greet_decorators;
    let _greet1_decorators;
    var Greeter1 = _classThis = class {
        constructor(message) {
            this.greeting = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _greeting_initializers, void 0));
            __runInitializers(this, _greeting_extraInitializers);
            this.greeting = message;
        }
        greet() {
            return "Hello, " + this.greeting;
        }
        greet1() {
            return "Hello, " + this.greeting;
        }
        greet2(param) {
            return "Hello, " + this.greeting;
        }
        greet3(param) {
            return "Hello, " + this.greeting;
        }
    };
    __setFunctionName(_classThis, "Greeter1");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _greeting_decorators = [lambda(Enum.No), deco(Enum.No)];
        _greet_decorators = [lambda(Enum.No), deco(Enum.No)];
        _greet1_decorators = [lambda, deco];
        __esDecorate(_classThis, null, _greet_decorators, { kind: "method", name: "greet", static: false, private: false, access: { has: obj => "greet" in obj, get: obj => obj.greet }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _greet1_decorators, { kind: "method", name: "greet1", static: false, private: false, access: { has: obj => "greet1" in obj, get: obj => obj.greet1 }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, null, _greeting_decorators, { kind: "field", name: "greeting", static: false, private: false, access: { has: obj => "greeting" in obj, get: obj => obj.greeting, set: (obj, value) => { obj.greeting = value; } }, metadata: _metadata }, _greeting_initializers, _greeting_extraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        Greeter1 = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return Greeter1 = _classThis;
})();
