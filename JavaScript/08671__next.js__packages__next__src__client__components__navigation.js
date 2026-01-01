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
exports.unstable_rethrow = exports.RedirectType = exports.permanentRedirect = exports.redirect = exports.unauthorized = exports.forbidden = exports.notFound = exports.ReadonlyURLSearchParams = exports.unstable_isUnrecognizedActionError = exports.useServerInsertedHTML = exports.ServerInsertedHTMLContext = void 0;
exports.useSearchParams = useSearchParams;
exports.usePathname = usePathname;
exports.useRouter = useRouter;
exports.useParams = useParams;
exports.useSelectedLayoutSegments = useSelectedLayoutSegments;
exports.useSelectedLayoutSegment = useSelectedLayoutSegment;
const react_1 = __importStar(require("react"));
const app_router_context_shared_runtime_1 = require("../../shared/lib/app-router-context.shared-runtime");
const hooks_client_context_shared_runtime_1 = require("../../shared/lib/hooks-client-context.shared-runtime");
Object.defineProperty(exports, "ReadonlyURLSearchParams", { enumerable: true, get: function () { return hooks_client_context_shared_runtime_1.ReadonlyURLSearchParams; } });
const segment_1 = require("../../shared/lib/segment");
const useDynamicRouteParams = typeof window === 'undefined'
    ? require('../../server/app-render/dynamic-rendering').useDynamicRouteParams
    : undefined;
const useDynamicSearchParams = typeof window === 'undefined'
    ? require('../../server/app-render/dynamic-rendering').useDynamicSearchParams
    : undefined;
/**
 * A [Client Component](https://nextjs.org/docs/app/building-your-application/rendering/client-components) hook
 * that lets you *read* the current URL's search parameters.
 *
 * Learn more about [`URLSearchParams` on MDN](https://developer.mozilla.org/docs/Web/API/URLSearchParams)
 *
 * @example
 * ```ts
 * "use client"
 * import { useSearchParams } from 'next/navigation'
 *
 * export default function Page() {
 *   const searchParams = useSearchParams()
 *   searchParams.get('foo') // returns 'bar' when ?foo=bar
 *   // ...
 * }
 * ```
 *
 * Read more: [Next.js Docs: `useSearchParams`](https://nextjs.org/docs/app/api-reference/functions/use-search-params)
 */
// Client components API
function useSearchParams() {
    useDynamicSearchParams?.('useSearchParams()');
    const searchParams = (0, react_1.useContext)(hooks_client_context_shared_runtime_1.SearchParamsContext);
    // In the case where this is `null`, the compat types added in
    // `next-env.d.ts` will add a new overload that changes the return type to
    // include `null`.
    const readonlySearchParams = (0, react_1.useMemo)(() => {
        if (!searchParams) {
            // When the router is not ready in pages, we won't have the search params
            // available.
            return null;
        }
        return new hooks_client_context_shared_runtime_1.ReadonlyURLSearchParams(searchParams);
    }, [searchParams]);
    // Instrument with Suspense DevTools (dev-only)
    if (process.env.NODE_ENV !== 'production' && 'use' in react_1.default) {
        const navigationPromises = (0, react_1.use)(hooks_client_context_shared_runtime_1.NavigationPromisesContext);
        if (navigationPromises) {
            return (0, react_1.use)(navigationPromises.searchParams);
        }
    }
    return readonlySearchParams;
}
/**
 * A [Client Component](https://nextjs.org/docs/app/building-your-application/rendering/client-components) hook
 * that lets you read the current URL's pathname.
 *
 * @example
 * ```ts
 * "use client"
 * import { usePathname } from 'next/navigation'
 *
 * export default function Page() {
 *  const pathname = usePathname() // returns "/dashboard" on /dashboard?foo=bar
 *  // ...
 * }
 * ```
 *
 * Read more: [Next.js Docs: `usePathname`](https://nextjs.org/docs/app/api-reference/functions/use-pathname)
 */
// Client components API
function usePathname() {
    useDynamicRouteParams?.('usePathname()');
    // In the case where this is `null`, the compat types added in `next-env.d.ts`
    // will add a new overload that changes the return type to include `null`.
    const pathname = (0, react_1.useContext)(hooks_client_context_shared_runtime_1.PathnameContext);
    // Instrument with Suspense DevTools (dev-only)
    if (process.env.NODE_ENV !== 'production' && 'use' in react_1.default) {
        const navigationPromises = (0, react_1.use)(hooks_client_context_shared_runtime_1.NavigationPromisesContext);
        if (navigationPromises) {
            return (0, react_1.use)(navigationPromises.pathname);
        }
    }
    return pathname;
}
// Client components API
var server_inserted_html_shared_runtime_1 = require("../../shared/lib/server-inserted-html.shared-runtime");
Object.defineProperty(exports, "ServerInsertedHTMLContext", { enumerable: true, get: function () { return server_inserted_html_shared_runtime_1.ServerInsertedHTMLContext; } });
Object.defineProperty(exports, "useServerInsertedHTML", { enumerable: true, get: function () { return server_inserted_html_shared_runtime_1.useServerInsertedHTML; } });
/**
 *
 * This hook allows you to programmatically change routes inside [Client Component](https://nextjs.org/docs/app/building-your-application/rendering/client-components).
 *
 * @example
 * ```ts
 * "use client"
 * import { useRouter } from 'next/navigation'
 *
 * export default function Page() {
 *  const router = useRouter()
 *  // ...
 *  router.push('/dashboard') // Navigate to /dashboard
 * }
 * ```
 *
 * Read more: [Next.js Docs: `useRouter`](https://nextjs.org/docs/app/api-reference/functions/use-router)
 */
// Client components API
function useRouter() {
    const router = (0, react_1.useContext)(app_router_context_shared_runtime_1.AppRouterContext);
    if (router === null) {
        throw new Error('invariant expected app router to be mounted');
    }
    return router;
}
/**
 * A [Client Component](https://nextjs.org/docs/app/building-your-application/rendering/client-components) hook
 * that lets you read a route's dynamic params filled in by the current URL.
 *
 * @example
 * ```ts
 * "use client"
 * import { useParams } from 'next/navigation'
 *
 * export default function Page() {
 *   // on /dashboard/[team] where pathname is /dashboard/nextjs
 *   const { team } = useParams() // team === "nextjs"
 * }
 * ```
 *
 * Read more: [Next.js Docs: `useParams`](https://nextjs.org/docs/app/api-reference/functions/use-params)
 */
// Client components API
function useParams() {
    useDynamicRouteParams?.('useParams()');
    const params = (0, react_1.useContext)(hooks_client_context_shared_runtime_1.PathParamsContext);
    // Instrument with Suspense DevTools (dev-only)
    if (process.env.NODE_ENV !== 'production' && 'use' in react_1.default) {
        const navigationPromises = (0, react_1.use)(hooks_client_context_shared_runtime_1.NavigationPromisesContext);
        if (navigationPromises) {
            return (0, react_1.use)(navigationPromises.params);
        }
    }
    return params;
}
/**
 * A [Client Component](https://nextjs.org/docs/app/building-your-application/rendering/client-components) hook
 * that lets you read the active route segments **below** the Layout it is called from.
 *
 * @example
 * ```ts
 * 'use client'
 *
 * import { useSelectedLayoutSegments } from 'next/navigation'
 *
 * export default function ExampleClientComponent() {
 *   const segments = useSelectedLayoutSegments()
 *
 *   return (
 *     <ul>
 *       {segments.map((segment, index) => (
 *         <li key={index}>{segment}</li>
 *       ))}
 *     </ul>
 *   )
 * }
 * ```
 *
 * Read more: [Next.js Docs: `useSelectedLayoutSegments`](https://nextjs.org/docs/app/api-reference/functions/use-selected-layout-segments)
 */
// Client components API
function useSelectedLayoutSegments(parallelRouteKey = 'children') {
    useDynamicRouteParams?.('useSelectedLayoutSegments()');
    const context = (0, react_1.useContext)(app_router_context_shared_runtime_1.LayoutRouterContext);
    // @ts-expect-error This only happens in `pages`. Type is overwritten in navigation.d.ts
    if (!context)
        return null;
    // Instrument with Suspense DevTools (dev-only)
    if (process.env.NODE_ENV !== 'production' && 'use' in react_1.default) {
        const navigationPromises = (0, react_1.use)(hooks_client_context_shared_runtime_1.NavigationPromisesContext);
        if (navigationPromises) {
            const promise = navigationPromises.selectedLayoutSegmentsPromises?.get(parallelRouteKey);
            if (promise) {
                // We should always have a promise here, but if we don't, it's not worth erroring over.
                // We just won't be able to instrument it, but can still provide the value.
                return (0, react_1.use)(promise);
            }
        }
    }
    return (0, segment_1.getSelectedLayoutSegmentPath)(context.parentTree, parallelRouteKey);
}
/**
 * A [Client Component](https://nextjs.org/docs/app/building-your-application/rendering/client-components) hook
 * that lets you read the active route segment **one level below** the Layout it is called from.
 *
 * @example
 * ```ts
 * 'use client'
 * import { useSelectedLayoutSegment } from 'next/navigation'
 *
 * export default function ExampleClientComponent() {
 *   const segment = useSelectedLayoutSegment()
 *
 *   return <p>Active segment: {segment}</p>
 * }
 * ```
 *
 * Read more: [Next.js Docs: `useSelectedLayoutSegment`](https://nextjs.org/docs/app/api-reference/functions/use-selected-layout-segment)
 */
// Client components API
function useSelectedLayoutSegment(parallelRouteKey = 'children') {
    useDynamicRouteParams?.('useSelectedLayoutSegment()');
    const navigationPromises = (0, react_1.useContext)(hooks_client_context_shared_runtime_1.NavigationPromisesContext);
    const selectedLayoutSegments = useSelectedLayoutSegments(parallelRouteKey);
    // Instrument with Suspense DevTools (dev-only)
    if (process.env.NODE_ENV !== 'production' &&
        navigationPromises &&
        'use' in react_1.default) {
        const promise = navigationPromises.selectedLayoutSegmentPromises?.get(parallelRouteKey);
        if (promise) {
            // We should always have a promise here, but if we don't, it's not worth erroring over.
            // We just won't be able to instrument it, but can still provide the value.
            return (0, react_1.use)(promise);
        }
    }
    return (0, segment_1.computeSelectedLayoutSegment)(selectedLayoutSegments, parallelRouteKey);
}
var unrecognized_action_error_1 = require("./unrecognized-action-error");
Object.defineProperty(exports, "unstable_isUnrecognizedActionError", { enumerable: true, get: function () { return unrecognized_action_error_1.unstable_isUnrecognizedActionError; } });
var navigation_react_server_1 = require("./navigation.react-server");
Object.defineProperty(exports, "notFound", { enumerable: true, get: function () { return navigation_react_server_1.notFound; } });
Object.defineProperty(exports, "forbidden", { enumerable: true, get: function () { return navigation_react_server_1.forbidden; } });
Object.defineProperty(exports, "unauthorized", { enumerable: true, get: function () { return navigation_react_server_1.unauthorized; } });
Object.defineProperty(exports, "redirect", { enumerable: true, get: function () { return navigation_react_server_1.redirect; } });
Object.defineProperty(exports, "permanentRedirect", { enumerable: true, get: function () { return navigation_react_server_1.permanentRedirect; } });
Object.defineProperty(exports, "RedirectType", { enumerable: true, get: function () { return navigation_react_server_1.RedirectType; } });
Object.defineProperty(exports, "unstable_rethrow", { enumerable: true, get: function () { return navigation_react_server_1.unstable_rethrow; } });
