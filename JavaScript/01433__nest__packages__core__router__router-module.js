"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.RouterModule = exports.targetModulesByContainer = exports.ROUTES = void 0;
const common_1 = require("@nestjs/common");
const constants_1 = require("@nestjs/common/constants");
const shared_utils_1 = require("@nestjs/common/utils/shared.utils");
const utils_1 = require("./utils");
exports.ROUTES = Symbol('ROUTES');
exports.targetModulesByContainer = new WeakMap();
/**
 * @publicApi
 */
let RouterModule = (() => {
    let _classDecorators = [(0, common_1.Module)({})];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var RouterModule = _classThis = class {
        constructor(modulesContainer, routes) {
            this.modulesContainer = modulesContainer;
            this.routes = routes;
            this.routes = this.deepCloneRoutes(routes);
            this.initialize();
        }
        static register(routes) {
            return {
                module: RouterModule,
                providers: [
                    {
                        provide: exports.ROUTES,
                        useValue: routes,
                    },
                ],
            };
        }
        deepCloneRoutes(routes) {
            return routes.map((routeOrType) => {
                if (typeof routeOrType === 'function') {
                    return routeOrType;
                }
                if (routeOrType.children) {
                    return {
                        ...routeOrType,
                        children: this.deepCloneRoutes(routeOrType.children),
                    };
                }
                return { ...routeOrType };
            });
        }
        initialize() {
            const flattenedRoutes = (0, utils_1.flattenRoutePaths)(this.routes);
            flattenedRoutes.forEach(route => {
                const modulePath = (0, shared_utils_1.normalizePath)(route.path);
                this.registerModulePathMetadata(route.module, modulePath);
                this.updateTargetModulesCache(route.module);
            });
        }
        registerModulePathMetadata(moduleCtor, modulePath) {
            Reflect.defineMetadata(constants_1.MODULE_PATH + this.modulesContainer.applicationId, modulePath, moduleCtor);
        }
        updateTargetModulesCache(moduleCtor) {
            let moduleClassSet;
            if (exports.targetModulesByContainer.has(this.modulesContainer)) {
                moduleClassSet = exports.targetModulesByContainer.get(this.modulesContainer);
            }
            else {
                moduleClassSet = new WeakSet();
                exports.targetModulesByContainer.set(this.modulesContainer, moduleClassSet);
            }
            const moduleRef = Array.from(this.modulesContainer.values()).find(item => item?.metatype === moduleCtor);
            if (!moduleRef) {
                return;
            }
            moduleClassSet.add(moduleRef);
        }
    };
    __setFunctionName(_classThis, "RouterModule");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        RouterModule = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return RouterModule = _classThis;
})();
exports.RouterModule = RouterModule;
