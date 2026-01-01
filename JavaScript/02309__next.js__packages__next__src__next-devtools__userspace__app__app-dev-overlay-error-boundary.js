"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDevOverlayErrorBoundary = void 0;
const react_1 = require("react");
const next_devtools_1 = require("next/dist/compiled/next-devtools");
const runtime_error_handler_1 = require("../../../client/dev/runtime-error-handler");
const error_boundary_1 = require("../../../client/components/error-boundary");
const global_error_1 = __importDefault(require("../../../client/components/builtin/global-error"));
const segment_explorer_node_1 = require("./segment-explorer-node");
function ErroredHtml({ globalError: [GlobalError, globalErrorStyles], error, }) {
    if (!error) {
        return (<html>
        <head />
        <body />
      </html>);
    }
    return (<error_boundary_1.ErrorBoundary errorComponent={global_error_1.default}>
      {globalErrorStyles}
      <GlobalError error={error}/>
    </error_boundary_1.ErrorBoundary>);
}
class AppDevOverlayErrorBoundary extends react_1.PureComponent {
    constructor() {
        super(...arguments);
        this.state = { reactError: null };
    }
    static getDerivedStateFromError(error) {
        runtime_error_handler_1.RuntimeErrorHandler.hadRuntimeError = true;
        return {
            reactError: error,
        };
    }
    componentDidCatch(err) {
        if (process.env.NODE_ENV === 'development' &&
            err.message === segment_explorer_node_1.SEGMENT_EXPLORER_SIMULATED_ERROR_MESSAGE) {
            return;
        }
        next_devtools_1.dispatcher.openErrorOverlay();
    }
    render() {
        const { children, globalError } = this.props;
        const { reactError } = this.state;
        const fallback = (<ErroredHtml globalError={globalError} error={reactError}/>);
        return reactError !== null ? fallback : children;
    }
}
exports.AppDevOverlayErrorBoundary = AppDevOverlayErrorBoundary;
