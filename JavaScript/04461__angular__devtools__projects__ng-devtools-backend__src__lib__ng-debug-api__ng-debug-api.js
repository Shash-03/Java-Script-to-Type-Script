"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ngDebugClient = void 0;
exports.ngDebugApiIsSupported = ngDebugApiIsSupported;
exports.ngDebugDependencyInjectionApiIsSupported = ngDebugDependencyInjectionApiIsSupported;
exports.ngDebugProfilerApiIsSupported = ngDebugProfilerApiIsSupported;
exports.ngDebugRoutesApiIsSupported = ngDebugRoutesApiIsSupported;
exports.ngDebugSignalGraphApiIsSupported = ngDebugSignalGraphApiIsSupported;
exports.ngDebugTransferStateApiIsSupported = ngDebugTransferStateApiIsSupported;
exports.ngDebugSignalPropertiesInspectionApiIsSupported = ngDebugSignalPropertiesInspectionApiIsSupported;
const get_roots_1 = require("../component-tree/get-roots");
const core_enums_1 = require("../component-tree/core-enums");
/** Returns a handle to window.ng APIs (global angular debugging). */
const ngDebugClient = () => {
    if (typeof window.ng === 'undefined') {
        throw new Error('Angular DevTools: Angular debugging APIs are not available. Ensure that your Angular app is in development mode and does not invoke `enableProdMode()`.');
    }
    return window.ng;
};
exports.ngDebugClient = ngDebugClient;
/** Type guard that checks whether a given debug API is supported within window.ng */
function ngDebugApiIsSupported(ng, api) {
    return typeof ng[api] === 'function';
}
/** Checks whether Dependency Injection debug API is supported within window.ng */
function ngDebugDependencyInjectionApiIsSupported() {
    const ng = (0, exports.ngDebugClient)();
    if (!ngDebugApiIsSupported(ng, 'getInjector')) {
        return false;
    }
    if (!ngDebugApiIsSupported(ng, 'ɵgetInjectorResolutionPath')) {
        return false;
    }
    if (!ngDebugApiIsSupported(ng, 'ɵgetDependenciesFromInjectable')) {
        return false;
    }
    if (!ngDebugApiIsSupported(ng, 'ɵgetInjectorProviders')) {
        return false;
    }
    if (!ngDebugApiIsSupported(ng, 'ɵgetInjectorMetadata')) {
        return false;
    }
    return true;
}
/** Checks whether Profiler API is supported within window.ng */
function ngDebugProfilerApiIsSupported() {
    const ng = (0, exports.ngDebugClient)();
    // Temporary solution. Convert to an eligible API when available.
    // https://github.com/angular/angular/pull/60585#discussion_r2017047132
    // If there is a Wiz application, make Profiler API unavailable.
    const roots = (0, get_roots_1.getAppRoots)();
    return (!!roots.length &&
        !roots.some((el) => {
            const comp = ng.getComponent(el);
            return ng.getDirectiveMetadata?.(comp)?.framework === core_enums_1.Framework.Wiz;
        }));
}
/** Checks whether Router API is supported within window.ng */
function ngDebugRoutesApiIsSupported() {
    const ng = (0, exports.ngDebugClient)();
    return (ngDebugApiIsSupported(ng, 'ɵgetLoadedRoutes') &&
        ngDebugApiIsSupported(ng, 'ɵgetRouterInstance') &&
        ngDebugApiIsSupported(ng, 'ɵnavigateByUrl'));
}
/** Checks whether Signal Graph API is supported within window.ng */
function ngDebugSignalGraphApiIsSupported() {
    const ng = (0, exports.ngDebugClient)();
    return ngDebugApiIsSupported(ng, 'ɵgetSignalGraph');
}
/**
 * Checks if transfer state is available.
 * Transfer state is only relevant when Angular app uses Server-Side Rendering.
 */
function ngDebugTransferStateApiIsSupported() {
    const ng = (0, exports.ngDebugClient)();
    return ngDebugApiIsSupported(ng, 'ɵgetTransferState');
}
/** Checks whether signal properties inspection API is supported within window.ng */
function ngDebugSignalPropertiesInspectionApiIsSupported() {
    const ng = (0, exports.ngDebugClient)();
    // If all apps are Angular, make the API available.
    const roots = (0, get_roots_1.getAppRoots)();
    return (!!roots.length &&
        roots.every((el) => {
            const comp = ng.getComponent(el);
            const fw = ng.getDirectiveMetadata?.(comp)?.framework;
            // `framework` might be optional in the case of `AngularDirectiveDebugMetadata`.
            return !fw || fw === core_enums_1.Framework.Angular;
        }));
}
