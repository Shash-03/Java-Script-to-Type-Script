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
exports.ReactServerDOMWebpackClient = exports.ReactServerDOMTurbopackClient = exports.ReactDOMServer = exports.ReactDOM = exports.ReactCompilerRuntime = exports.ReactJsxRuntime = exports.ReactJsxDevRuntime = exports.React = void 0;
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
const ReactDOMServer = __importStar(require("react-dom/server"));
exports.ReactDOMServer = ReactDOMServer;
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
let ReactServerDOMTurbopackClient, ReactServerDOMWebpackClient;
if (process.env.TURBOPACK) {
    exports.ReactServerDOMTurbopackClient = ReactServerDOMTurbopackClient =
        // @ts-expect-error -- TODO: Add types
        // eslint-disable-next-line import/no-extraneous-dependencies
        require('react-server-dom-turbopack/client');
    if (process.env.NODE_ENV === 'development') {
        exports.ReactServerDOMWebpackClient = ReactServerDOMWebpackClient = getAltProxyForBindingsDEV('Turbopack', 'react-server-dom-turbopack/client');
    }
}
else {
    exports.ReactServerDOMWebpackClient = ReactServerDOMWebpackClient =
        // eslint-disable-next-line import/no-extraneous-dependencies
        require('react-server-dom-webpack/client');
    if (process.env.NODE_ENV === 'development') {
        exports.ReactServerDOMTurbopackClient = ReactServerDOMTurbopackClient = getAltProxyForBindingsDEV('Webpack', 'react-server-dom-webpack/client');
    }
}
