"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.cyclicDependencyError = cyclicDependencyError;
exports.cyclicDependencyErrorWithDetails = cyclicDependencyErrorWithDetails;
exports.throwMixedMultiProviderError = throwMixedMultiProviderError;
exports.throwInvalidProviderError = throwInvalidProviderError;
exports.throwProviderNotFoundError = throwProviderNotFoundError;
exports.prependTokenToDependencyPath = prependTokenToDependencyPath;
exports.augmentRuntimeError = augmentRuntimeError;
exports.createRuntimeError = createRuntimeError;
exports.getRuntimeErrorCode = getRuntimeErrorCode;
const provider_1 = require("../di/interface/provider");
const errors_1 = require("../errors");
const assert_1 = require("../util/assert");
const property_1 = require("../util/property");
const stringify_1 = require("../util/stringify");
const stringify_utils_1 = require("./util/stringify_utils");
const NG_RUNTIME_ERROR_CODE = (0, property_1.getClosureSafeProperty)({ 'ngErrorCode': property_1.getClosureSafeProperty });
const NG_RUNTIME_ERROR_MESSAGE = (0, property_1.getClosureSafeProperty)({ 'ngErrorMessage': property_1.getClosureSafeProperty });
const NG_TOKEN_PATH = (0, property_1.getClosureSafeProperty)({ 'ngTokenPath': property_1.getClosureSafeProperty });
/** Creates a circular dependency runtime error. */
function cyclicDependencyError(token, path) {
    const message = ngDevMode ? `Circular dependency detected for \`${token}\`.` : '';
    return createRuntimeError(message, errors_1.RuntimeErrorCode.CYCLIC_DI_DEPENDENCY, path);
}
/** Creates a circular dependency runtime error including a dependency path in the error message. */
function cyclicDependencyErrorWithDetails(token, path) {
    return augmentRuntimeError(cyclicDependencyError(token, path), null);
}
function throwMixedMultiProviderError() {
    throw new Error(`Cannot mix multi providers and regular providers`);
}
function throwInvalidProviderError(ngModuleType, providers, provider) {
    if (ngModuleType && providers) {
        const providerDetail = providers.map((v) => (v == provider ? '?' + provider + '?' : '...'));
        throw new Error(`Invalid provider for the NgModule '${(0, stringify_1.stringify)(ngModuleType)}' - only instances of Provider and Type are allowed, got: [${providerDetail.join(', ')}]`);
    }
    else if ((0, provider_1.isEnvironmentProviders)(provider)) {
        if (provider.ɵfromNgModule) {
            throw new errors_1.RuntimeError(errors_1.RuntimeErrorCode.PROVIDER_IN_WRONG_CONTEXT, `Invalid providers from 'importProvidersFrom' present in a non-environment injector. 'importProvidersFrom' can't be used for component providers.`);
        }
        else {
            throw new errors_1.RuntimeError(errors_1.RuntimeErrorCode.PROVIDER_IN_WRONG_CONTEXT, `Invalid providers present in a non-environment injector. 'EnvironmentProviders' can't be used for component providers.`);
        }
    }
    else {
        throw new Error('Invalid provider');
    }
}
/** Throws an error when a token is not found in DI. */
function throwProviderNotFoundError(token, injectorName) {
    const errorMessage = ngDevMode &&
        `No provider for ${(0, stringify_utils_1.stringifyForError)(token)} found${injectorName ? ` in ${injectorName}` : ''}`;
    throw new errors_1.RuntimeError(errors_1.RuntimeErrorCode.PROVIDER_NOT_FOUND, errorMessage);
}
/**
 * Given an Error instance and the current token - update the monkey-patched
 * dependency path info to include that token.
 *
 * @param error Current instance of the Error class.
 * @param token Extra token that should be appended.
 */
function prependTokenToDependencyPath(error, token) {
    error[NG_TOKEN_PATH] ?? (error[NG_TOKEN_PATH] = []);
    // Append current token to the current token path. Since the error
    // is bubbling up, add the token in front of other tokens.
    const currentPath = error[NG_TOKEN_PATH];
    // Do not append the same token multiple times.
    let pathStr;
    if (typeof token === 'object' && 'multi' in token && token?.multi === true) {
        (0, assert_1.assertDefined)(token.provide, 'Token with multi: true should have a provide property');
        pathStr = (0, stringify_utils_1.stringifyForError)(token.provide);
    }
    else {
        pathStr = (0, stringify_utils_1.stringifyForError)(token);
    }
    if (currentPath[0] !== pathStr) {
        error[NG_TOKEN_PATH].unshift(pathStr);
    }
}
/**
 * Modifies an Error instance with an updated error message
 * based on the accumulated dependency path.
 *
 * @param error Current instance of the Error class.
 * @param source Extra info about the injector which started
 *    the resolution process, which eventually failed.
 */
function augmentRuntimeError(error, source) {
    const tokenPath = error[NG_TOKEN_PATH];
    const errorCode = error[NG_RUNTIME_ERROR_CODE];
    const message = error[NG_RUNTIME_ERROR_MESSAGE] || error.message;
    error.message = formatErrorMessage(message, errorCode, tokenPath, source);
    return error;
}
/**
 * Creates an initial RuntimeError instance when a problem is detected.
 * Monkey-patches extra info in the RuntimeError instance, so that it can
 * be reused later, before throwing the final error.
 */
function createRuntimeError(message, code, path) {
    // Cast to `any`, so that extra info can be monkey-patched onto this instance.
    const error = new errors_1.RuntimeError(code, message);
    // Monkey-patch a runtime error code and a path onto an Error instance.
    error[NG_RUNTIME_ERROR_CODE] = code;
    error[NG_RUNTIME_ERROR_MESSAGE] = message;
    if (path) {
        error[NG_TOKEN_PATH] = path;
    }
    return error;
}
/**
 * Reads monkey-patched error code from the given Error instance.
 */
function getRuntimeErrorCode(error) {
    return error[NG_RUNTIME_ERROR_CODE];
}
function formatErrorMessage(text, code, path = [], source = null) {
    let pathDetails = '';
    // If the path is empty or contains only one element (self) -
    // do not append additional info the error message.
    if (path && path.length > 1) {
        pathDetails = ` Path: ${path.join(' -> ')}.`;
    }
    const sourceDetails = source ? ` Source: ${source}.` : '';
    return (0, errors_1.formatRuntimeError)(code, `${text}${sourceDetails}${pathDetails}`);
}
