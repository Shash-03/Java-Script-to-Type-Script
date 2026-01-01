// @experimentaldecorators: true
// @target: ES5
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
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
class Base {
    constructor(a) { }
    receivesAnything(param) { }
}
class Derived1 extends Base {
    constructor() {
        super.receivesAnything();
        super();
        this.prop = true;
    }
}
class Derived2 extends Base {
    constructor() {
        super.receivesAnything(this);
        super();
        this.prop = true;
    }
}
class Derived3 extends Base {
    constructor() {
        super.receivesAnything();
        super(this);
        this.prop = true;
    }
}
class Derived4 extends Base {
    constructor() {
        super.receivesAnything(this);
        super(this);
        this.prop = true;
    }
}
class Derived5 extends Base {
    constructor() {
        super();
        this.prop = true;
        super.receivesAnything();
    }
}
class Derived6 extends Base {
    constructor() {
        super(this);
        this.prop = true;
        super.receivesAnything();
    }
}
class Derived7 extends Base {
    constructor() {
        super();
        this.prop = true;
        super.receivesAnything(this);
    }
}
class Derived8 extends Base {
    constructor() {
        super(this);
        this.prop = true;
        super.receivesAnything(this);
    }
}
class DerivedWithArrowFunction extends Base {
    constructor() {
        (() => this)();
        super();
        this.prop = true;
    }
}
class DerivedWithArrowFunctionParameter extends Base {
    constructor() {
        const lambda = (param = this) => { };
        super();
        this.prop = true;
    }
}
class DerivedWithDecoratorOnClass extends Base {
    constructor() {
        let InnerClass = (() => {
            let _classDecorators = [decorate(this)];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var InnerClass = _classThis = class {
            };
            __setFunctionName(_classThis, "InnerClass");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                InnerClass = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return InnerClass = _classThis;
        })();
        super();
        this.prop = true;
    }
}
class DerivedWithDecoratorOnClassMethod extends Base {
    constructor() {
        let InnerClass = (() => {
            var _a;
            let _outerThis = this;
            let _instanceExtraInitializers = [];
            let _innerMethod_decorators;
            return _a = class InnerClass {
                    innerMethod() { }
                    constructor() {
                        __runInitializers(this, _instanceExtraInitializers);
                    }
                },
                (() => {
                    const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                    _innerMethod_decorators = [decorate(_outerThis)];
                    __esDecorate(_a, null, _innerMethod_decorators, { kind: "method", name: "innerMethod", static: false, private: false, access: { has: obj => "innerMethod" in obj, get: obj => obj.innerMethod }, metadata: _metadata }, null, _instanceExtraInitializers);
                    if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                })(),
                _a;
        })();
        super();
        this.prop = true;
    }
}
class DerivedWithDecoratorOnClassProperty extends Base {
    constructor() {
        let InnerClass = (() => {
            var _a;
            let _outerThis_1 = this;
            let _innerProp_decorators;
            let _innerProp_initializers = [];
            let _innerProp_extraInitializers = [];
            return _a = class InnerClass {
                    constructor() {
                        this.innerProp = __runInitializers(this, _innerProp_initializers, true);
                        __runInitializers(this, _innerProp_extraInitializers);
                    }
                },
                (() => {
                    const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                    _innerProp_decorators = [decorate(_outerThis_1)];
                    __esDecorate(null, null, _innerProp_decorators, { kind: "field", name: "innerProp", static: false, private: false, access: { has: obj => "innerProp" in obj, get: obj => obj.innerProp, set: (obj, value) => { obj.innerProp = value; } }, metadata: _metadata }, _innerProp_initializers, _innerProp_extraInitializers);
                    if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                })(),
                _a;
        })();
        super();
        this.prop = true;
    }
}
class DerivedWithFunctionDeclaration extends Base {
    constructor() {
        function declaration() {
            return this;
        }
        super();
        this.prop = true;
    }
}
class DerivedWithFunctionDeclarationAndThisParam extends Base {
    constructor() {
        function declaration(param = this) {
            return param;
        }
        super();
        this.prop = true;
    }
}
class DerivedWithFunctionExpression extends Base {
    constructor() {
        (function () {
            return this;
        })();
        super();
        this.prop = true;
    }
}
class DerivedWithParenthesis extends Base {
    constructor() {
        (super());
        this.prop = true;
    }
}
class DerivedWithParenthesisAfterStatement extends Base {
    constructor() {
        this.prop;
        (super());
        this.prop = true;
    }
}
class DerivedWithParenthesisBeforeStatement extends Base {
    constructor() {
        (super());
        this.prop = true;
        this.prop;
    }
}
class DerivedWithClassDeclaration extends Base {
    constructor() {
        class InnerClass {
            method() {
                return this;
            }
            constructor() {
                this.property = 7;
                this.property;
                this.method();
            }
        }
        super();
        this.prop = true;
    }
}
class DerivedWithClassDeclarationExtendingMember extends Base {
    constructor() {
        class InnerClass extends this.memberClass {
            method() {
                return this;
            }
            constructor() {
                super();
                this.property = 7;
                this.property;
                this.method();
            }
        }
        super();
        this.memberClass = class {
        };
    }
}
class DerivedWithClassExpression extends Base {
    constructor() {
        console.log(class {
            method() {
                return this;
            }
            constructor() {
                this.property = 7;
                this.property;
                this.method();
            }
        });
        super();
        this.prop = true;
    }
}
class DerivedWithClassExpressionExtendingMember extends Base {
    constructor() {
        console.log(class extends this.memberClass {
        });
        super();
        this.memberClass = class {
        };
    }
}
class DerivedWithDerivedClassExpression extends Base {
    constructor() {
        console.log(class extends Base {
            constructor() {
                super();
                this.bar = () => this;
            }
            foo() {
                return this;
            }
        });
        super();
        this.prop = true;
    }
}
class DerivedWithNewDerivedClassExpression extends Base {
    constructor() {
        console.log(new class extends Base {
            constructor() {
                super();
            }
        }());
        super();
        this.prop = true;
    }
}
class DerivedWithObjectAccessors extends Base {
    constructor() {
        const obj = {
            get prop() {
                return true;
            },
            set prop(param) {
                this._prop = param;
            }
        };
        super();
        this.prop = true;
    }
}
class DerivedWithObjectAccessorsUsingThisInKeys extends Base {
    constructor() {
        const obj = {
            _prop: "prop",
            get [this.propName]() {
                return true;
            },
            set [this.propName](param) {
                this._prop = param;
            }
        };
        super();
        this.propName = "prop";
    }
}
class DerivedWithObjectAccessorsUsingThisInBodies extends Base {
    constructor() {
        const obj = {
            _prop: "prop",
            get prop() {
                return this._prop;
            },
            set prop(param) {
                this._prop = param;
            }
        };
        super();
        this.propName = "prop";
    }
}
class DerivedWithObjectComputedPropertyBody extends Base {
    constructor() {
        const obj = {
            prop: this.propName,
        };
        super();
        this.propName = "prop";
    }
}
class DerivedWithObjectComputedPropertyName extends Base {
    constructor() {
        const obj = {
            [this.propName]: true,
        };
        super();
        this.propName = "prop";
    }
}
class DerivedWithObjectMethod extends Base {
    constructor() {
        const obj = {
            getProp() {
                return this;
            },
        };
        super();
        this.prop = true;
    }
}
let a, b;
const DerivedWithLoops = [
    class extends Base {
        constructor() {
            this.prop = true;
            for (super();;) { }
        }
    },
    class extends Base {
        constructor() {
            this.prop = true;
            for (a; super();) { }
        }
    },
    class extends Base {
        constructor() {
            this.prop = true;
            for (a; b; super()) { }
        }
    },
    class extends Base {
        constructor() {
            this.prop = true;
            for (;; super()) {
                break;
            }
        }
    },
    class extends Base {
        constructor() {
            this.prop = true;
            for (const x of super()) { }
        }
    },
    class extends Base {
        constructor() {
            this.prop = true;
            while (super()) { }
        }
    },
    class extends Base {
        constructor() {
            this.prop = true;
            do { } while (super());
        }
    },
    class extends Base {
        constructor() {
            this.prop = true;
            if (super()) { }
        }
    },
    class extends Base {
        constructor() {
            this.prop = true;
            switch (super()) {
            }
        }
    },
];
