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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.emitter = exports.router = exports.version = void 0;
exports.initialize = initialize;
exports.hydrate = hydrate;
/* global location */
// imports polyfill from `@next/polyfill-module` after build.
require("../build/polyfills/polyfill-module");
const react_1 = __importDefault(require("react"));
const client_1 = __importDefault(require("react-dom/client"));
const head_manager_context_shared_runtime_1 = require("../shared/lib/head-manager-context.shared-runtime");
const mitt_1 = __importDefault(require("../shared/lib/mitt"));
const router_context_shared_runtime_1 = require("../shared/lib/router-context.shared-runtime");
const disable_smooth_scroll_1 = require("../shared/lib/router/utils/disable-smooth-scroll");
const is_dynamic_1 = require("../shared/lib/router/utils/is-dynamic");
const querystring_1 = require("../shared/lib/router/utils/querystring");
const utils_1 = require("../shared/lib/utils");
const portal_1 = require("./portal");
const head_manager_1 = __importDefault(require("./head-manager"));
const page_loader_1 = __importDefault(require("./page-loader"));
const route_announcer_1 = require("./route-announcer");
const router_1 = require("./router");
const is_error_1 = require("../lib/is-error");
const image_config_context_shared_runtime_1 = require("../shared/lib/image-config-context.shared-runtime");
const remove_base_path_1 = require("./remove-base-path");
const has_base_path_1 = require("./has-base-path");
const app_router_context_shared_runtime_1 = require("../shared/lib/app-router-context.shared-runtime");
const adapters_1 = require("../shared/lib/router/adapters");
const hooks_client_context_shared_runtime_1 = require("../shared/lib/hooks-client-context.shared-runtime");
const on_recoverable_error_1 = require("./react-client-callbacks/on-recoverable-error");
const tracer_1 = __importDefault(require("./tracing/tracer"));
const is_next_router_error_1 = require("./components/is-next-router-error");
exports.version = process.env.__NEXT_VERSION;
exports.emitter = (0, mitt_1.default)();
const looseToArray = (input) => [].slice.call(input);
let initialData;
let defaultLocale = undefined;
let asPath;
let pageLoader;
let appElement;
let headManager;
let initialMatchesMiddleware = false;
let lastAppProps;
let lastRenderReject;
let devClient;
let CachedApp, onPerfEntry;
let CachedComponent;
class Container extends react_1.default.Component {
    componentDidCatch(componentErr, info) {
        this.props.fn(componentErr, info);
    }
    componentDidMount() {
        this.scrollToHash();
        // We need to replace the router state if:
        // - the page was (auto) exported and has a query string or search (hash)
        // - it was auto exported and is a dynamic route (to provide params)
        // - if it is a client-side skeleton (fallback render)
        // - if middleware matches the current page (may have rewrite params)
        // - if rewrites in next.config.js match (may have rewrite params)
        if (exports.router.isSsr &&
            (initialData.isFallback ||
                (initialData.nextExport &&
                    ((0, is_dynamic_1.isDynamicRoute)(exports.router.pathname) ||
                        location.search ||
                        process.env.__NEXT_HAS_REWRITES ||
                        initialMatchesMiddleware)) ||
                (initialData.props &&
                    initialData.props.__N_SSG &&
                    (location.search ||
                        process.env.__NEXT_HAS_REWRITES ||
                        initialMatchesMiddleware)))) {
            // update query on mount for exported pages
            exports.router
                .replace(exports.router.pathname +
                '?' +
                String((0, querystring_1.assign)((0, querystring_1.urlQueryToSearchParams)(exports.router.query), new URLSearchParams(location.search))), asPath, {
                // @ts-ignore
                // WARNING: `_h` is an internal option for handing Next.js
                // client-side hydration. Your app should _never_ use this property.
                // It may change at any time without notice.
                _h: 1,
                // Fallback pages must trigger the data fetch, so the transition is
                // not shallow.
                // Other pages (strictly updating query) happens shallowly, as data
                // requirements would already be present.
                shallow: !initialData.isFallback && !initialMatchesMiddleware,
            })
                .catch((err) => {
                if (!err.cancelled)
                    throw err;
            });
        }
    }
    componentDidUpdate() {
        this.scrollToHash();
    }
    scrollToHash() {
        let { hash } = location;
        hash = hash && hash.substring(1);
        if (!hash)
            return;
        const el = document.getElementById(hash);
        if (!el)
            return;
        // If we call scrollIntoView() in here without a setTimeout
        // it won't scroll properly.
        setTimeout(() => el.scrollIntoView(), 0);
    }
    render() {
        if (process.env.NODE_ENV === 'production') {
            return this.props.children;
        }
        else {
            const { PagesDevOverlayBridge } = require('../next-devtools/userspace/pages/pages-dev-overlay-setup');
            return (<PagesDevOverlayBridge>{this.props.children}</PagesDevOverlayBridge>);
        }
    }
}
async function initialize(opts = {}) {
    // This makes sure this specific lines are removed in production
    if (process.env.NODE_ENV === 'development') {
        tracer_1.default.onSpanEnd(require('./tracing/report-to-socket').default);
        devClient = opts.devClient;
    }
    initialData = JSON.parse(document.getElementById('__NEXT_DATA__').textContent);
    window.__NEXT_DATA__ = initialData;
    defaultLocale = initialData.defaultLocale;
    const prefix = initialData.assetPrefix || '';
    self.__next_set_public_path__(`${prefix}/_next/`);
    asPath = (0, utils_1.getURL)();
    // make sure not to attempt stripping basePath for 404s
    if ((0, has_base_path_1.hasBasePath)(asPath)) {
        asPath = (0, remove_base_path_1.removeBasePath)(asPath);
    }
    if (process.env.__NEXT_I18N_SUPPORT) {
        const { normalizeLocalePath } = require('../shared/lib/i18n/normalize-locale-path');
        const { detectDomainLocale } = require('../shared/lib/i18n/detect-domain-locale');
        const { parseRelativeUrl } = require('../shared/lib/router/utils/parse-relative-url');
        const { formatUrl } = require('../shared/lib/router/utils/format-url');
        if (initialData.locales) {
            const parsedAs = parseRelativeUrl(asPath);
            const localePathResult = normalizeLocalePath(parsedAs.pathname, initialData.locales);
            if (localePathResult.detectedLocale) {
                parsedAs.pathname = localePathResult.pathname;
                asPath = formatUrl(parsedAs);
            }
            else {
                // derive the default locale if it wasn't detected in the asPath
                // since we don't prerender static pages with all possible default
                // locales
                defaultLocale = initialData.locale;
            }
            // attempt detecting default locale based on hostname
            const detectedDomain = detectDomainLocale(process.env.__NEXT_I18N_DOMAINS, window.location.hostname);
            // TODO: investigate if defaultLocale needs to be populated after
            // hydration to prevent mismatched renders
            if (detectedDomain) {
                defaultLocale = detectedDomain.defaultLocale;
            }
        }
    }
    if (initialData.scriptLoader) {
        const { initScriptLoader } = require('./script');
        initScriptLoader(initialData.scriptLoader);
    }
    pageLoader = new page_loader_1.default(initialData.buildId, prefix);
    const register = ([r, f]) => pageLoader.routeLoader.onEntrypoint(r, f);
    if (window.__NEXT_P) {
        // Defer page registration for another tick. This will increase the overall
        // latency in hydrating the page, but reduce the total blocking time.
        window.__NEXT_P.map((p) => setTimeout(() => register(p), 0));
    }
    window.__NEXT_P = [];
    window.__NEXT_P.push = register;
    headManager = (0, head_manager_1.default)();
    headManager.getIsSsr = () => {
        return exports.router.isSsr;
    };
    appElement = document.getElementById('__next');
    return { assetPrefix: prefix };
}
function renderApp(App, appProps) {
    return <App {...appProps}/>;
}
function AppContainer({ children, }) {
    // Create a memoized value for next/navigation router context.
    const adaptedForAppRouter = react_1.default.useMemo(() => {
        return (0, adapters_1.adaptForAppRouterInstance)(exports.router);
    }, []);
    return (<Container fn={(error) => renderError({ App: CachedApp, err: error }).catch((err) => console.error('Error rendering page: ', err))}>
      <app_router_context_shared_runtime_1.AppRouterContext.Provider value={adaptedForAppRouter}>
        <hooks_client_context_shared_runtime_1.SearchParamsContext.Provider value={(0, adapters_1.adaptForSearchParams)(exports.router)}>
          <adapters_1.PathnameContextProviderAdapter router={exports.router} isAutoExport={self.__NEXT_DATA__.autoExport ?? false}>
            <hooks_client_context_shared_runtime_1.PathParamsContext.Provider value={(0, adapters_1.adaptForPathParams)(exports.router)}>
              <router_context_shared_runtime_1.RouterContext.Provider value={(0, router_1.makePublicRouterInstance)(exports.router)}>
                <head_manager_context_shared_runtime_1.HeadManagerContext.Provider value={headManager}>
                  <image_config_context_shared_runtime_1.ImageConfigContext.Provider value={process.env
            .__NEXT_IMAGE_OPTS}>
                    {children}
                  </image_config_context_shared_runtime_1.ImageConfigContext.Provider>
                </head_manager_context_shared_runtime_1.HeadManagerContext.Provider>
              </router_context_shared_runtime_1.RouterContext.Provider>
            </hooks_client_context_shared_runtime_1.PathParamsContext.Provider>
          </adapters_1.PathnameContextProviderAdapter>
        </hooks_client_context_shared_runtime_1.SearchParamsContext.Provider>
      </app_router_context_shared_runtime_1.AppRouterContext.Provider>
    </Container>);
}
const wrapApp = (App) => (wrappedAppProps) => {
    const appProps = {
        ...wrappedAppProps,
        Component: CachedComponent,
        err: initialData.err,
        router: exports.router,
    };
    return <AppContainer>{renderApp(App, appProps)}</AppContainer>;
};
// This method handles all runtime and debug errors.
// 404 and 500 errors are special kind of errors
// and they are still handle via the main render method.
function renderError(renderErrorProps) {
    let { App, err } = renderErrorProps;
    // In development runtime errors are caught by our overlay
    // In production we catch runtime errors using componentDidCatch which will trigger renderError
    if (process.env.NODE_ENV !== 'production') {
        // A Next.js rendering runtime error is always unrecoverable
        // FIXME: let's make this recoverable (error in GIP client-transition)
        devClient.onUnrecoverableError();
        // We need to render an empty <App> so that the `<ReactDevOverlay>` can
        // render itself.
        return doRender({
            App: () => null,
            props: {},
            Component: () => null,
            styleSheets: [],
        });
    }
    // Make sure we log the error to the console, otherwise users can't track down issues.
    console.error(err);
    console.error(`A client-side exception has occurred, see here for more info: https://nextjs.org/docs/messages/client-side-exception-occurred`);
    return pageLoader
        .loadPage('/_error')
        .then(({ page: ErrorComponent, styleSheets }) => {
        return lastAppProps?.Component === ErrorComponent
            ? Promise.resolve().then(() => __importStar(require('../pages/_error'))).then((errorModule) => {
                return Promise.resolve().then(() => __importStar(require('../pages/_app'))).then((appModule) => {
                    App = appModule.default;
                    renderErrorProps.App = App;
                    return errorModule;
                });
            })
                .then((m) => ({
                ErrorComponent: m.default,
                styleSheets: [],
            }))
            : { ErrorComponent, styleSheets };
    })
        .then(({ ErrorComponent, styleSheets }) => {
        // In production we do a normal render with the `ErrorComponent` as component.
        // If we've gotten here upon initial render, we can use the props from the server.
        // Otherwise, we need to call `getInitialProps` on `App` before mounting.
        const AppTree = wrapApp(App);
        const appCtx = {
            Component: ErrorComponent,
            AppTree,
            router: exports.router,
            ctx: {
                err,
                pathname: initialData.page,
                query: initialData.query,
                asPath,
                AppTree,
            },
        };
        return Promise.resolve(renderErrorProps.props?.err
            ? renderErrorProps.props
            : (0, utils_1.loadGetInitialProps)(App, appCtx)).then((initProps) => doRender({
            ...renderErrorProps,
            err,
            Component: ErrorComponent,
            styleSheets,
            props: initProps,
        }));
    });
}
// Dummy component that we render as a child of Root so that we can
// toggle the correct styles before the page is rendered.
function Head({ callback }) {
    // We use `useLayoutEffect` to guarantee the callback is executed
    // as soon as React flushes the update.
    react_1.default.useLayoutEffect(() => callback(), [callback]);
    return null;
}
const performanceMarks = {
    navigationStart: 'navigationStart',
    beforeRender: 'beforeRender',
    afterRender: 'afterRender',
    afterHydrate: 'afterHydrate',
    routeChange: 'routeChange',
};
const performanceMeasures = {
    hydration: 'Next.js-hydration',
    beforeHydration: 'Next.js-before-hydration',
    routeChangeToRender: 'Next.js-route-change-to-render',
    render: 'Next.js-render',
};
let reactRoot = null;
// On initial render a hydrate should always happen
let shouldHydrate = true;
function clearMarks() {
    ;
    [
        performanceMarks.beforeRender,
        performanceMarks.afterHydrate,
        performanceMarks.afterRender,
        performanceMarks.routeChange,
    ].forEach((mark) => performance.clearMarks(mark));
}
function markHydrateComplete() {
    if (!utils_1.ST)
        return;
    performance.mark(performanceMarks.afterHydrate); // mark end of hydration
    const hasBeforeRenderMark = performance.getEntriesByName(performanceMarks.beforeRender, 'mark').length;
    if (hasBeforeRenderMark) {
        const beforeHydrationMeasure = performance.measure(performanceMeasures.beforeHydration, performanceMarks.navigationStart, performanceMarks.beforeRender);
        const hydrationMeasure = performance.measure(performanceMeasures.hydration, performanceMarks.beforeRender, performanceMarks.afterHydrate);
        if (process.env.NODE_ENV === 'development' &&
            // Old versions of Safari don't return `PerformanceMeasure`s from `performance.measure()`
            beforeHydrationMeasure &&
            hydrationMeasure) {
            tracer_1.default
                .startSpan('navigation-to-hydration', {
                startTime: performance.timeOrigin + beforeHydrationMeasure.startTime,
                attributes: {
                    pathname: location.pathname,
                    query: location.search,
                },
            })
                .end(performance.timeOrigin +
                hydrationMeasure.startTime +
                hydrationMeasure.duration);
        }
    }
    if (onPerfEntry) {
        performance
            .getEntriesByName(performanceMeasures.hydration)
            .forEach(onPerfEntry);
    }
    clearMarks();
}
function markRenderComplete() {
    if (!utils_1.ST)
        return;
    performance.mark(performanceMarks.afterRender); // mark end of render
    const navStartEntries = performance.getEntriesByName(performanceMarks.routeChange, 'mark');
    if (!navStartEntries.length)
        return;
    const hasBeforeRenderMark = performance.getEntriesByName(performanceMarks.beforeRender, 'mark').length;
    if (hasBeforeRenderMark) {
        performance.measure(performanceMeasures.routeChangeToRender, navStartEntries[0].name, performanceMarks.beforeRender);
        performance.measure(performanceMeasures.render, performanceMarks.beforeRender, performanceMarks.afterRender);
        if (onPerfEntry) {
            performance
                .getEntriesByName(performanceMeasures.render)
                .forEach(onPerfEntry);
            performance
                .getEntriesByName(performanceMeasures.routeChangeToRender)
                .forEach(onPerfEntry);
        }
    }
    clearMarks();
    [
        performanceMeasures.routeChangeToRender,
        performanceMeasures.render,
    ].forEach((measure) => performance.clearMeasures(measure));
}
function renderReactElement(domEl, fn) {
    // mark start of hydrate/render
    if (utils_1.ST) {
        performance.mark(performanceMarks.beforeRender);
    }
    const reactEl = fn(shouldHydrate ? markHydrateComplete : markRenderComplete);
    if (!reactRoot) {
        // Unlike with createRoot, you don't need a separate root.render() call here
        reactRoot = client_1.default.hydrateRoot(domEl, reactEl, {
            onRecoverableError: on_recoverable_error_1.onRecoverableError,
        });
        // TODO: Remove shouldHydrate variable when React 18 is stable as it can depend on `reactRoot` existing
        shouldHydrate = false;
    }
    else {
        const startTransition = react_1.default.startTransition;
        startTransition(() => {
            reactRoot.render(reactEl);
        });
    }
}
function Root({ callbacks, children, }) {
    // We use `useLayoutEffect` to guarantee the callbacks are executed
    // as soon as React flushes the update
    react_1.default.useLayoutEffect(() => callbacks.forEach((callback) => callback()), [callbacks]);
    if (process.env.__NEXT_TEST_MODE) {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        react_1.default.useEffect(() => {
            window.__NEXT_HYDRATED = true;
            window.__NEXT_HYDRATED_AT = performance.now();
            if (window.__NEXT_HYDRATED_CB) {
                window.__NEXT_HYDRATED_CB();
            }
        }, []);
    }
    return children;
}
function doRender(input) {
    let { App, Component, props, err } = input;
    let styleSheets = 'initial' in input ? undefined : input.styleSheets;
    Component = Component || lastAppProps.Component;
    props = props || lastAppProps.props;
    const appProps = {
        ...props,
        Component,
        err,
        router: exports.router,
    };
    // lastAppProps has to be set before ReactDom.render to account for ReactDom throwing an error.
    lastAppProps = appProps;
    let canceled = false;
    let resolvePromise;
    const renderPromise = new Promise((resolve, reject) => {
        if (lastRenderReject) {
            lastRenderReject();
        }
        resolvePromise = () => {
            lastRenderReject = null;
            resolve();
        };
        lastRenderReject = () => {
            canceled = true;
            lastRenderReject = null;
            const error = new Error('Cancel rendering route');
            error.cancelled = true;
            reject(error);
        };
    });
    // This function has a return type to ensure it doesn't start returning a
    // Promise. It should remain synchronous.
    function onStart() {
        if (!styleSheets ||
            // We use `style-loader` in development, so we don't need to do anything
            // unless we're in production:
            process.env.NODE_ENV !== 'production') {
            return false;
        }
        const currentStyleTags = looseToArray(document.querySelectorAll('style[data-n-href]'));
        const currentHrefs = new Set(currentStyleTags.map((tag) => tag.getAttribute('data-n-href')));
        const noscript = document.querySelector('noscript[data-n-css]');
        const nonce = noscript?.getAttribute('data-n-css');
        styleSheets.forEach(({ href, text }) => {
            if (!currentHrefs.has(href)) {
                const styleTag = document.createElement('style');
                styleTag.setAttribute('data-n-href', href);
                styleTag.setAttribute('media', 'x');
                if (nonce) {
                    styleTag.setAttribute('nonce', nonce);
                }
                document.head.appendChild(styleTag);
                styleTag.appendChild(document.createTextNode(text));
            }
        });
        return true;
    }
    function onHeadCommit() {
        if (
        // Turbopack has it's own css injection handling, this code ends up removing the CSS.
        !process.env.TURBOPACK &&
            // We use `style-loader` in development, so we don't need to do anything
            // unless we're in production:
            process.env.NODE_ENV === 'production' &&
            // We can skip this during hydration. Running it wont cause any harm, but
            // we may as well save the CPU cycles:
            styleSheets &&
            // Ensure this render was not canceled
            !canceled) {
            const desiredHrefs = new Set(styleSheets.map((s) => s.href));
            const currentStyleTags = looseToArray(document.querySelectorAll('style[data-n-href]'));
            const currentHrefs = currentStyleTags.map((tag) => tag.getAttribute('data-n-href'));
            // Toggle `<style>` tags on or off depending on if they're needed:
            for (let idx = 0; idx < currentHrefs.length; ++idx) {
                if (desiredHrefs.has(currentHrefs[idx])) {
                    currentStyleTags[idx].removeAttribute('media');
                }
                else {
                    currentStyleTags[idx].setAttribute('media', 'x');
                }
            }
            // Reorder styles into intended order:
            let referenceNode = document.querySelector('noscript[data-n-css]');
            if (
            // This should be an invariant:
            referenceNode) {
                styleSheets.forEach(({ href }) => {
                    const targetTag = document.querySelector(`style[data-n-href="${href}"]`);
                    if (
                    // This should be an invariant:
                    targetTag) {
                        referenceNode.parentNode.insertBefore(targetTag, referenceNode.nextSibling);
                        referenceNode = targetTag;
                    }
                });
            }
            // Finally, clean up server rendered stylesheets:
            looseToArray(document.querySelectorAll('link[data-n-p]')).forEach((el) => {
                el.parentNode.removeChild(el);
            });
        }
        if (input.scroll) {
            const { x, y } = input.scroll;
            (0, disable_smooth_scroll_1.disableSmoothScrollDuringRouteTransition)(() => {
                window.scrollTo(x, y);
            });
        }
    }
    function onRootCommit() {
        resolvePromise();
    }
    onStart();
    const elem = (<>
      <Head callback={onHeadCommit}/>
      <AppContainer>
        {renderApp(App, appProps)}
        <portal_1.Portal type="next-route-announcer">
          <route_announcer_1.RouteAnnouncer />
        </portal_1.Portal>
      </AppContainer>
    </>);
    // We catch runtime errors using componentDidCatch which will trigger renderError
    renderReactElement(appElement, (callback) => (<Root callbacks={[callback, onRootCommit]}>
      {process.env.__NEXT_STRICT_MODE ? (<react_1.default.StrictMode>{elem}</react_1.default.StrictMode>) : (elem)}
    </Root>));
    return renderPromise;
}
async function render(renderingProps) {
    // if an error occurs in a server-side page (e.g. in getInitialProps),
    // skip re-rendering the error page client-side as data-fetching operations
    // will already have been done on the server and NEXT_DATA contains the correct
    // data for straight-forward hydration of the error page
    if (renderingProps.err &&
        // renderingProps.Component might be undefined if there is a top/module-level error
        (typeof renderingProps.Component === 'undefined' ||
            !renderingProps.isHydratePass)) {
        await renderError(renderingProps);
        return;
    }
    try {
        await doRender(renderingProps);
    }
    catch (err) {
        const renderErr = (0, is_error_1.getProperError)(err);
        // bubble up cancelation errors
        if (renderErr.cancelled) {
            throw renderErr;
        }
        if (process.env.NODE_ENV === 'development') {
            // Ensure this error is displayed in the overlay in development
            setTimeout(() => {
                throw renderErr;
            });
        }
        await renderError({ ...renderingProps, err: renderErr });
    }
}
async function hydrate(opts) {
    let initialErr = initialData.err;
    try {
        const appEntrypoint = await pageLoader.routeLoader.whenEntrypoint('/_app');
        if ('error' in appEntrypoint) {
            throw appEntrypoint.error;
        }
        const { component: app, exports: mod } = appEntrypoint;
        CachedApp = app;
        if (mod && mod.reportWebVitals) {
            onPerfEntry = ({ id, name, startTime, value, duration, entryType, entries, attribution, }) => {
                // Combines timestamp with random number for unique ID
                const uniqueID = `${Date.now()}-${Math.floor(Math.random() * (9e12 - 1)) + 1e12}`;
                let perfStartEntry;
                if (entries && entries.length) {
                    perfStartEntry = entries[0].startTime;
                }
                const webVitals = {
                    id: id || uniqueID,
                    name,
                    startTime: startTime || perfStartEntry,
                    value: value == null ? duration : value,
                    label: entryType === 'mark' || entryType === 'measure'
                        ? 'custom'
                        : 'web-vital',
                };
                if (attribution) {
                    webVitals.attribution = attribution;
                }
                mod.reportWebVitals(webVitals);
            };
        }
        const pageEntrypoint = 
        // The dev server fails to serve script assets when there's a hydration
        // error, so we need to skip waiting for the entrypoint.
        process.env.NODE_ENV === 'development' && initialData.err
            ? { error: initialData.err }
            : await pageLoader.routeLoader.whenEntrypoint(initialData.page);
        if ('error' in pageEntrypoint) {
            throw pageEntrypoint.error;
        }
        CachedComponent = pageEntrypoint.component;
        if (process.env.NODE_ENV !== 'production') {
            const { isValidElementType } = require('next/dist/compiled/react-is');
            if (!isValidElementType(CachedComponent)) {
                throw new Error(`The default export is not a React Component in page: "${initialData.page}"`);
            }
        }
    }
    catch (error) {
        // This catches errors like throwing in the top level of a module
        initialErr = (0, is_error_1.getProperError)(error);
    }
    if (process.env.NODE_ENV === 'development') {
        const getServerError = require('../server/dev/node-stack-frames').getServerError;
        // Server-side runtime errors need to be re-thrown on the client-side so
        // that the overlay is rendered.
        if (initialErr) {
            if (initialErr === initialData.err) {
                setTimeout(() => {
                    let error;
                    try {
                        // Generate a new error object. We `throw` it because some browsers
                        // will set the `stack` when thrown, and we want to ensure ours is
                        // not overridden when we re-throw it below.
                        throw new Error(initialErr.message);
                    }
                    catch (e) {
                        error = e;
                    }
                    error.name = initialErr.name;
                    error.stack = initialErr.stack;
                    const errSource = initialErr.source;
                    // In development, error the navigation API usage in runtime,
                    // since it's not allowed to be used in pages router as it doesn't contain error boundary like app router.
                    if ((0, is_next_router_error_1.isNextRouterError)(initialErr)) {
                        error.message =
                            'Next.js navigation API is not allowed to be used in Pages Router.';
                    }
                    throw getServerError(error, errSource);
                });
            }
            // We replaced the server-side error with a client-side error, and should
            // no longer rewrite the stack trace to a Node error.
            else {
                setTimeout(() => {
                    throw initialErr;
                });
            }
        }
    }
    if (window.__NEXT_PRELOADREADY) {
        await window.__NEXT_PRELOADREADY(initialData.dynamicIds);
    }
    exports.router = (0, router_1.createRouter)(initialData.page, initialData.query, asPath, {
        initialProps: initialData.props,
        pageLoader,
        App: CachedApp,
        Component: CachedComponent,
        wrapApp,
        err: initialErr,
        isFallback: Boolean(initialData.isFallback),
        subscription: (info, App, scroll) => render(Object.assign({}, info, {
            App,
            scroll,
        })),
        locale: initialData.locale,
        locales: initialData.locales,
        defaultLocale,
        domainLocales: initialData.domainLocales,
        isPreview: initialData.isPreview,
    });
    initialMatchesMiddleware = await exports.router._initialMatchesMiddlewarePromise;
    const renderCtx = {
        App: CachedApp,
        initial: true,
        Component: CachedComponent,
        props: initialData.props,
        err: initialErr,
        isHydratePass: true,
    };
    if (opts?.beforeRender) {
        await opts.beforeRender();
    }
    render(renderCtx);
}
