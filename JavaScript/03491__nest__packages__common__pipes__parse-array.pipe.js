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
exports.ParseArrayPipe = void 0;
const injectable_decorator_1 = require("../decorators/core/injectable.decorator");
const http_status_enum_1 = require("../enums/http-status.enum");
const http_error_by_code_util_1 = require("../utils/http-error-by-code.util");
const shared_utils_1 = require("../utils/shared.utils");
const validation_pipe_1 = require("./validation.pipe");
const VALIDATION_ERROR_MESSAGE = 'Validation failed (parsable array expected)';
const DEFAULT_ARRAY_SEPARATOR = ',';
/**
 * Defines the built-in ParseArray Pipe
 *
 * @see [Built-in Pipes](https://docs.nestjs.com/pipes#built-in-pipes)
 *
 * @publicApi
 */
let ParseArrayPipe = (() => {
    let _classDecorators = [(0, injectable_decorator_1.Injectable)()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ParseArrayPipe = _classThis = class {
        constructor(options = {}) {
            this.options = options;
            this.validationPipe = new validation_pipe_1.ValidationPipe({
                transform: true,
                validateCustomDecorators: true,
                ...options,
            });
            const { exceptionFactory, errorHttpStatusCode = http_status_enum_1.HttpStatus.BAD_REQUEST } = options;
            this.exceptionFactory =
                exceptionFactory ||
                    (error => new http_error_by_code_util_1.HttpErrorByCode[errorHttpStatusCode](error));
        }
        /**
         * Method that accesses and performs optional transformation on argument for
         * in-flight requests.
         *
         * @param value currently processed route argument
         * @param metadata contains metadata about the currently processed route argument
         */
        async transform(value, metadata) {
            if (!value && !this.options.optional) {
                throw this.exceptionFactory(VALIDATION_ERROR_MESSAGE);
            }
            else if ((0, shared_utils_1.isNil)(value) && this.options.optional) {
                return value;
            }
            if (!Array.isArray(value)) {
                if (!(0, shared_utils_1.isString)(value)) {
                    throw this.exceptionFactory(VALIDATION_ERROR_MESSAGE);
                }
                else {
                    try {
                        value = value
                            .trim()
                            .split(this.options.separator || DEFAULT_ARRAY_SEPARATOR);
                    }
                    catch {
                        throw this.exceptionFactory(VALIDATION_ERROR_MESSAGE);
                    }
                }
            }
            if (this.options.items) {
                const validationMetadata = {
                    metatype: this.options.items,
                    type: 'query',
                };
                const isExpectedTypePrimitive = this.isExpectedTypePrimitive();
                const toClassInstance = (item, index) => {
                    if (this.options.items !== String) {
                        try {
                            item = JSON.parse(item);
                        }
                        catch {
                            // Do nothing
                        }
                    }
                    if (isExpectedTypePrimitive) {
                        return this.validatePrimitive(item, index);
                    }
                    return this.validationPipe.transform(item, validationMetadata);
                };
                if (this.options.stopAtFirstError === false) {
                    // strict compare to "false" to make sure
                    // that this option is disabled by default
                    let errors = [];
                    const targetArray = value;
                    for (let i = 0; i < targetArray.length; i++) {
                        try {
                            targetArray[i] = await toClassInstance(targetArray[i]);
                        }
                        catch (err) {
                            let message;
                            if (err.getResponse) {
                                const response = err.getResponse();
                                if (Array.isArray(response.message)) {
                                    message = response.message.map((item) => `[${i}] ${item}`);
                                }
                                else {
                                    message = `[${i}] ${response.message}`;
                                }
                            }
                            else {
                                message = err;
                            }
                            errors = errors.concat(message);
                        }
                    }
                    if (errors.length > 0) {
                        throw this.exceptionFactory(errors);
                    }
                    return targetArray;
                }
                else {
                    value = await Promise.all(value.map(toClassInstance));
                }
            }
            return value;
        }
        isExpectedTypePrimitive() {
            return [Boolean, Number, String].includes(this.options.items);
        }
        validatePrimitive(originalValue, index) {
            if (this.options.items === Number) {
                const value = originalValue !== null && originalValue !== '' ? +originalValue : NaN;
                if (isNaN(value)) {
                    throw this.exceptionFactory(`${(0, shared_utils_1.isUndefined)(index) ? '' : `[${index}] `}item must be a number`);
                }
                return value;
            }
            else if (this.options.items === String) {
                if (!(0, shared_utils_1.isString)(originalValue)) {
                    return `${originalValue}`;
                }
            }
            else if (this.options.items === Boolean) {
                if (typeof originalValue !== 'boolean') {
                    throw this.exceptionFactory(`${(0, shared_utils_1.isUndefined)(index) ? '' : `[${index}] `}item must be a boolean value`);
                }
            }
            return originalValue;
        }
    };
    __setFunctionName(_classThis, "ParseArrayPipe");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        ParseArrayPipe = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return ParseArrayPipe = _classThis;
})();
exports.ParseArrayPipe = ParseArrayPipe;
