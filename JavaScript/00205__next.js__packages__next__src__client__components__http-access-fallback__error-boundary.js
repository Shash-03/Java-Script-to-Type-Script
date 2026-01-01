'use client';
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
exports.HTTPAccessFallbackBoundary = HTTPAccessFallbackBoundary;
/**
 * HTTPAccessFallbackBoundary is a boundary that catches errors and renders a
 * fallback component for HTTP errors.
 *
 * It receives the status code, and determine if it should render fallbacks for few HTTP 4xx errors.
 *
 * e.g. 404
 * 404 represents not found, and the fallback component pair contains the component and its styles.
 *
 */
const react_1 = __importStar(require("react"));
const navigation_untracked_1 = require("../navigation-untracked");
const http_access_fallback_1 = require("./http-access-fallback");
const warn_once_1 = require("../../../shared/lib/utils/warn-once");
const app_router_context_shared_runtime_1 = require("../../../shared/lib/app-router-context.shared-runtime");
class HTTPAccessFallbackErrorBoundary extends react_1.default.Component {
    constructor(props) {
        super(props);
        this.state = {
            triggeredStatus: undefined,
            previousPathname: props.pathname,
        };
    }
    componentDidCatch() {
        if (process.env.NODE_ENV === 'development' &&
            this.props.missingSlots &&
            this.props.missingSlots.size > 0 &&
            // A missing children slot is the typical not-found case, so no need to warn
            !this.props.missingSlots.has('children')) {
            let warningMessage = 'No default component was found for a parallel route rendered on this page. Falling back to nearest NotFound boundary.\n' +
                'Learn more: https://nextjs.org/docs/app/building-your-application/routing/parallel-routes#defaultjs\n\n';
            const formattedSlots = Array.from(this.props.missingSlots)
                .sort((a, b) => a.localeCompare(b))
                .map((slot) => `@${slot}`)
                .join(', ');
            warningMessage += 'Missing slots: ' + formattedSlots;
            (0, warn_once_1.warnOnce)(warningMessage);
        }
    }
    static getDerivedStateFromError(error) {
        if ((0, http_access_fallback_1.isHTTPAccessFallbackError)(error)) {
            const httpStatus = (0, http_access_fallback_1.getAccessFallbackHTTPStatus)(error);
            return {
                triggeredStatus: httpStatus,
            };
        }
        // Re-throw if error is not for 404
        throw error;
    }
    static getDerivedStateFromProps(props, state) {
        /**
         * Handles reset of the error boundary when a navigation happens.
         * Ensures the error boundary does not stay enabled when navigating to a new page.
         * Approach of setState in render is safe as it checks the previous pathname and then overrides
         * it as outlined in https://react.dev/reference/react/useState#storing-information-from-previous-renders
         */
        if (props.pathname !== state.previousPathname && state.triggeredStatus) {
            return {
                triggeredStatus: undefined,
                previousPathname: props.pathname,
            };
        }
        return {
            triggeredStatus: state.triggeredStatus,
            previousPathname: props.pathname,
        };
    }
    render() {
        const { notFound, forbidden, unauthorized, children } = this.props;
        const { triggeredStatus } = this.state;
        const errorComponents = {
            [http_access_fallback_1.HTTPAccessErrorStatus.NOT_FOUND]: notFound,
            [http_access_fallback_1.HTTPAccessErrorStatus.FORBIDDEN]: forbidden,
            [http_access_fallback_1.HTTPAccessErrorStatus.UNAUTHORIZED]: unauthorized,
        };
        if (triggeredStatus) {
            const isNotFound = triggeredStatus === http_access_fallback_1.HTTPAccessErrorStatus.NOT_FOUND && notFound;
            const isForbidden = triggeredStatus === http_access_fallback_1.HTTPAccessErrorStatus.FORBIDDEN && forbidden;
            const isUnauthorized = triggeredStatus === http_access_fallback_1.HTTPAccessErrorStatus.UNAUTHORIZED && unauthorized;
            // If there's no matched boundary in this layer, keep throwing the error by rendering the children
            if (!(isNotFound || isForbidden || isUnauthorized)) {
                return children;
            }
            return (<>
          <meta name="robots" content="noindex"/>
          {process.env.NODE_ENV === 'development' && (<meta name="boundary-next-error" content={(0, http_access_fallback_1.getAccessFallbackErrorTypeByStatus)(triggeredStatus)}/>)}
          {errorComponents[triggeredStatus]}
        </>);
        }
        return children;
    }
}
function HTTPAccessFallbackBoundary({ notFound, forbidden, unauthorized, children, }) {
    // When we're rendering the missing params shell, this will return null. This
    // is because we won't be rendering any not found boundaries or error
    // boundaries for the missing params shell. When this runs on the client
    // (where these error can occur), we will get the correct pathname.
    const pathname = (0, navigation_untracked_1.useUntrackedPathname)();
    const missingSlots = (0, react_1.useContext)(app_router_context_shared_runtime_1.MissingSlotContext);
    const hasErrorFallback = !!(notFound || forbidden || unauthorized);
    if (hasErrorFallback) {
        return (<HTTPAccessFallbackErrorBoundary pathname={pathname} notFound={notFound} forbidden={forbidden} unauthorized={unauthorized} missingSlots={missingSlots}>
        {children}
      </HTTPAccessFallbackErrorBoundary>);
    }
    return <>{children}</>;
}
