"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactServerDOMWebpackStatic = exports.ReactServerDOMWebpackServer = exports.ReactServerDOMTurbopackStatic = exports.ReactServerDOMTurbopackServer = exports.ReactDOM = exports.ReactCompilerRuntime = exports.ReactJsxRuntime = exports.ReactJsxDevRuntime = exports.React = void 0;
const React = __importStar(require("react"));
exports.React = React;
const ReactDOM = __importStar(require("react-dom"));
exports.ReactDOM = ReactDOM;
const ReactJsxDevRuntime = __importStar(require("react/jsx-dev-runtime"));
exports.ReactJsxDevRuntime = ReactJsxDevRuntime;
const ReactJsxRuntime = __importStar(require("react/jsx-runtime"));
exports.ReactJsxRuntime = ReactJsxRuntime;
const ReactCompilerRuntime = __importStar(require("react/compiler-runtime"));
exports.ReactCompilerRuntime = ReactCompilerRuntime;
function getAltProxyForBindingsDEV(type, pkg) {
    if (process.env.NODE_ENV === 'development') {
        const altType = type === 'Turbopack' ? 'Webpack' : 'Turbopack';
        const altPkg = pkg.replace(new RegExp(type, 'gi'), altType.toLowerCase());
        return new Proxy({}, {
            get(_, prop) {
                throw new Error(`Expected to use ${type} bindings (${pkg}) for React but the current process is referencing '${prop}' from the ${altType} bindings (${altPkg}). This is likely a bug in our integration of the Next.js server runtime.`);
            },
        });
    }
}
let ReactServerDOMTurbopackServer, ReactServerDOMWebpackServer;
let ReactServerDOMTurbopackStatic, ReactServerDOMWebpackStatic;
if (process.env.TURBOPACK) {
    exports.ReactServerDOMTurbopackServer = ReactServerDOMTurbopackServer =
        // @ts-expect-error -- TODO: Add types
        // eslint-disable-next-line import/no-extraneous-dependencies
        require('react-server-dom-turbopack/server');
    if (process.env.NODE_ENV === 'development') {
        exports.ReactServerDOMWebpackServer = ReactServerDOMWebpackServer = getAltProxyForBindingsDEV('Turbopack', 'react-server-dom-turbopack/server');
    }
    exports.ReactServerDOMTurbopackStatic = ReactServerDOMTurbopackStatic =
        // @ts-expect-error -- TODO: Add types
        // eslint-disable-next-line import/no-extraneous-dependencies
        require('react-server-dom-turbopack/static');
    if (process.env.NODE_ENV === 'development') {
        exports.ReactServerDOMWebpackStatic = ReactServerDOMWebpackStatic = getAltProxyForBindingsDEV('Turbopack', 'react-server-dom-turbopack/static');
    }
}
else {
    exports.ReactServerDOMWebpackServer = ReactServerDOMWebpackServer =
        // eslint-disable-next-line import/no-extraneous-dependencies
        require('react-server-dom-webpack/server');
    if (process.env.NODE_ENV === 'development') {
        exports.ReactServerDOMTurbopackServer = ReactServerDOMTurbopackServer = getAltProxyForBindingsDEV('Webpack', 'react-server-dom-webpack/server');
    }
    exports.ReactServerDOMWebpackStatic = ReactServerDOMWebpackStatic =
        // eslint-disable-next-line import/no-extraneous-dependencies
        require('react-server-dom-webpack/static');
    if (process.env.NODE_ENV === 'development') {
        exports.ReactServerDOMTurbopackStatic = ReactServerDOMTurbopackStatic = getAltProxyForBindingsDEV('Webpack', 'react-server-dom-webpack/static');
    }
}
