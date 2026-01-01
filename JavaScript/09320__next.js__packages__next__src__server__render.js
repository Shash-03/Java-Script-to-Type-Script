"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderToHTML = void 0;
exports.errorToJSON = errorToJSON;
exports.renderToHTMLImpl = renderToHTMLImpl;
const api_utils_1 = require("./api-utils");
const get_cookie_parser_1 = require("./api-utils/get-cookie-parser");
const react_1 = __importDefault(require("react"));
const ReactDOMServerPages_1 = __importDefault(require("next/dist/server/ReactDOMServerPages"));
const styled_jsx_1 = require("styled-jsx");
const constants_1 = require("../lib/constants");
const constants_2 = require("../shared/lib/constants");
const is_serializable_props_1 = require("../lib/is-serializable-props");
const head_1 = require("../shared/lib/head");
const head_manager_context_shared_runtime_1 = require("../shared/lib/head-manager-context.shared-runtime");
const loadable_shared_runtime_1 = __importDefault(require("../shared/lib/loadable.shared-runtime"));
const loadable_context_shared_runtime_1 = require("../shared/lib/loadable-context.shared-runtime");
const router_context_shared_runtime_1 = require("../shared/lib/router-context.shared-runtime");
const is_dynamic_1 = require("../shared/lib/router/utils/is-dynamic");
const utils_1 = require("../shared/lib/utils");
const html_context_shared_runtime_1 = require("../shared/lib/html-context.shared-runtime");
const normalize_page_path_1 = require("../shared/lib/page-path/normalize-page-path");
const denormalize_page_path_1 = require("../shared/lib/page-path/denormalize-page-path");
const request_meta_1 = require("./request-meta");
const redirect_status_1 = require("../lib/redirect-status");
const render_result_1 = __importDefault(require("./render-result"));
const is_error_1 = __importDefault(require("../lib/is-error"));
const node_web_streams_helper_1 = require("./stream-utils/node-web-streams-helper");
const image_config_context_shared_runtime_1 = require("../shared/lib/image-config-context.shared-runtime");
const strip_ansi_1 = __importDefault(require("next/dist/compiled/strip-ansi"));
const internal_utils_1 = require("./internal-utils");
const adapters_1 = require("../shared/lib/router/adapters");
const app_router_context_shared_runtime_1 = require("../shared/lib/app-router-context.shared-runtime");
const hooks_client_context_shared_runtime_1 = require("../shared/lib/hooks-client-context.shared-runtime");
const tracer_1 = require("./lib/trace/tracer");
const constants_3 = require("./lib/trace/constants");
const reflect_1 = require("./web/spec-extension/adapters/reflect");
const cache_control_1 = require("./lib/cache-control");
const error_source_1 = require("../shared/lib/error-source");
const get_script_nonce_from_header_1 = require("./app-render/get-script-nonce-from-header");
let tryGetPreviewData;
let warn;
let postProcessHTML;
const DOCTYPE = '<!DOCTYPE html>';
if (process.env.NEXT_RUNTIME !== 'edge') {
    tryGetPreviewData = require('./api-utils/node/try-get-preview-data').tryGetPreviewData;
    warn = require('../build/output/log').warn;
    postProcessHTML = require('./post-process').postProcessHTML;
}
else {
    warn = console.warn.bind(console);
    postProcessHTML = async (html) => html;
}
function noRouter() {
    const message = 'No router instance found. you should only use "next/router" inside the client side of your app. https://nextjs.org/docs/messages/no-router-instance';
    throw new Error(message);
}
async function renderToString(element) {
    const renderStream = await ReactDOMServerPages_1.default.renderToReadableStream(element);
    await renderStream.allReady;
    return (0, node_web_streams_helper_1.streamToString)(renderStream);
}
class ServerRouter {
    constructor(pathname, query, as, { isFallback }, isReady, basePath, locale, locales, defaultLocale, domainLocales, isPreview, isLocaleDomain) {
        this.route = pathname.replace(/\/$/, '') || '/';
        this.pathname = pathname;
        this.query = query;
        this.asPath = as;
        this.isFallback = isFallback;
        this.basePath = basePath;
        this.locale = locale;
        this.locales = locales;
        this.defaultLocale = defaultLocale;
        this.isReady = isReady;
        this.domainLocales = domainLocales;
        this.isPreview = !!isPreview;
        this.isLocaleDomain = !!isLocaleDomain;
    }
    push() {
        noRouter();
    }
    replace() {
        noRouter();
    }
    reload() {
        noRouter();
    }
    back() {
        noRouter();
    }
    forward() {
        noRouter();
    }
    prefetch() {
        noRouter();
    }
    beforePopState() {
        noRouter();
    }
}
function enhanceComponents(options, App, Component) {
    // For backwards compatibility
    if (typeof options === 'function') {
        return {
            App,
            Component: options(Component),
        };
    }
    return {
        App: options.enhanceApp ? options.enhanceApp(App) : App,
        Component: options.enhanceComponent
            ? options.enhanceComponent(Component)
            : Component,
    };
}
function renderPageTree(App, Component, props) {
    return <App Component={Component} {...props}/>;
}
const invalidKeysMsg = (methodName, invalidKeys) => {
    const docsPathname = `invalid-${methodName.toLocaleLowerCase()}-value`;
    return (`Additional keys were returned from \`${methodName}\`. Properties intended for your component must be nested under the \`props\` key, e.g.:` +
        `\n\n\treturn { props: { title: 'My Title', content: '...' } }` +
        `\n\nKeys that need to be moved: ${invalidKeys.join(', ')}.` +
        `\nRead more: https://nextjs.org/docs/messages/${docsPathname}`);
};
function checkRedirectValues(redirect, req, method) {
    const { destination, permanent, statusCode, basePath } = redirect;
    let errors = [];
    const hasStatusCode = typeof statusCode !== 'undefined';
    const hasPermanent = typeof permanent !== 'undefined';
    if (hasPermanent && hasStatusCode) {
        errors.push(`\`permanent\` and \`statusCode\` can not both be provided`);
    }
    else if (hasPermanent && typeof permanent !== 'boolean') {
        errors.push(`\`permanent\` must be \`true\` or \`false\``);
    }
    else if (hasStatusCode && !redirect_status_1.allowedStatusCodes.has(statusCode)) {
        errors.push(`\`statusCode\` must undefined or one of ${[...redirect_status_1.allowedStatusCodes].join(', ')}`);
    }
    const destinationType = typeof destination;
    if (destinationType !== 'string') {
        errors.push(`\`destination\` should be string but received ${destinationType}`);
    }
    const basePathType = typeof basePath;
    if (basePathType !== 'undefined' && basePathType !== 'boolean') {
        errors.push(`\`basePath\` should be undefined or a false, received ${basePathType}`);
    }
    if (errors.length > 0) {
        throw new Error(`Invalid redirect object returned from ${method} for ${req.url}\n` +
            errors.join(' and ') +
            '\n' +
            `See more info here: https://nextjs.org/docs/messages/invalid-redirect-gssp`);
    }
}
function errorToJSON(err) {
    let source = 'server';
    if (process.env.NEXT_RUNTIME !== 'edge') {
        source = (0, error_source_1.getErrorSource)(err) || 'server';
    }
    return {
        name: err.name,
        source,
        message: (0, strip_ansi_1.default)(err.message),
        stack: err.stack,
        digest: err.digest,
    };
}
function serializeError(dev, err) {
    if (dev) {
        return errorToJSON(err);
    }
    return {
        name: 'Internal Server Error.',
        message: '500 - Internal Server Error.',
        statusCode: 500,
    };
}
async function renderToHTMLImpl(req, res, pathname, query, renderOpts, extra, sharedContext, renderContext) {
    // Adds support for reading `cookies` in `getServerSideProps` when SSR.
    (0, api_utils_1.setLazyProp)({ req: req }, 'cookies', (0, get_cookie_parser_1.getCookieParser)(req.headers));
    const metadata = {};
    metadata.assetQueryString =
        (renderOpts.dev && renderOpts.assetQueryString) || '';
    if (renderOpts.dev && !metadata.assetQueryString) {
        const userAgent = (req.headers['user-agent'] || '').toLowerCase();
        if (userAgent.includes('safari') && !userAgent.includes('chrome')) {
            // In dev we invalidate the cache by appending a timestamp to the resource URL.
            // This is a workaround to fix https://github.com/vercel/next.js/issues/5860
            // TODO: remove this workaround when https://bugs.webkit.org/show_bug.cgi?id=187726 is fixed.
            // Note: The workaround breaks breakpoints on reload since the script url always changes,
            // so we only apply it to Safari.
            metadata.assetQueryString = `?ts=${Date.now()}`;
        }
    }
    // if deploymentId is provided we append it to all asset requests
    if (sharedContext.deploymentId) {
        metadata.assetQueryString += `${metadata.assetQueryString ? '&' : '?'}dpl=${sharedContext.deploymentId}`;
    }
    // don't modify original query object
    query = Object.assign({}, query);
    const { err, dev = false, pageConfig = {}, buildManifest, reactLoadableManifest, ErrorDebug, getStaticProps, getStaticPaths, getServerSideProps, isNextDataRequest, params, previewProps, basePath, images, runtime: globalRuntime, isExperimentalCompile, expireTime, } = renderOpts;
    const { App } = extra;
    const assetQueryString = metadata.assetQueryString;
    let Document = extra.Document;
    let Component = renderOpts.Component;
    const OriginComponent = Component;
    const isFallback = renderContext.isFallback ?? false;
    const notFoundSrcPage = renderContext.developmentNotFoundSourcePage;
    // next internal queries should be stripped out
    (0, internal_utils_1.stripInternalQueries)(query);
    const isSSG = !!getStaticProps;
    const isBuildTimeSSG = isSSG && renderOpts.nextExport;
    const defaultAppGetInitialProps = App.getInitialProps === App.origGetInitialProps;
    const hasPageGetInitialProps = !!Component?.getInitialProps;
    const hasPageScripts = Component?.unstable_scriptLoader;
    const pageIsDynamic = (0, is_dynamic_1.isDynamicRoute)(pathname);
    const defaultErrorGetInitialProps = pathname === '/_error' &&
        Component.getInitialProps ===
            Component.origGetInitialProps;
    if (renderOpts.nextExport &&
        hasPageGetInitialProps &&
        !defaultErrorGetInitialProps) {
        warn(`Detected getInitialProps on page '${pathname}'` +
            ` while running export. It's recommended to use getStaticProps` +
            ` which has a more correct behavior for static exporting.` +
            `\nRead more: https://nextjs.org/docs/messages/get-initial-props-export`);
    }
    let isAutoExport = !hasPageGetInitialProps &&
        defaultAppGetInitialProps &&
        !isSSG &&
        !getServerSideProps;
    // if we are running from experimental compile and the page
    // would normally be automatically statically optimized
    // ensure we set cache header so it's not rendered on-demand
    // every request
    if (isAutoExport && !dev && isExperimentalCompile) {
        res.setHeader('Cache-Control', (0, cache_control_1.getCacheControlHeader)({ revalidate: false, expire: expireTime }));
        isAutoExport = false;
    }
    if (hasPageGetInitialProps && isSSG) {
        throw new Error(constants_1.SSG_GET_INITIAL_PROPS_CONFLICT + ` ${pathname}`);
    }
    if (hasPageGetInitialProps && getServerSideProps) {
        throw new Error(constants_1.SERVER_PROPS_GET_INIT_PROPS_CONFLICT + ` ${pathname}`);
    }
    if (getServerSideProps && isSSG) {
        throw new Error(constants_1.SERVER_PROPS_SSG_CONFLICT + ` ${pathname}`);
    }
    if (getServerSideProps && renderOpts.nextConfigOutput === 'export') {
        throw new Error('getServerSideProps cannot be used with "output: export". See more info here: https://nextjs.org/docs/advanced-features/static-html-export');
    }
    if (getStaticPaths && !pageIsDynamic) {
        throw new Error(`getStaticPaths is only allowed for dynamic SSG pages and was found on '${pathname}'.` +
            `\nRead more: https://nextjs.org/docs/messages/non-dynamic-getstaticpaths-usage`);
    }
    if (!!getStaticPaths && !isSSG) {
        throw new Error(`getStaticPaths was added without a getStaticProps in ${pathname}. Without getStaticProps, getStaticPaths does nothing`);
    }
    if (isSSG && pageIsDynamic && !getStaticPaths) {
        throw new Error(`getStaticPaths is required for dynamic SSG pages and is missing for '${pathname}'.` +
            `\nRead more: https://nextjs.org/docs/messages/invalid-getstaticpaths-value`);
    }
    let asPath = renderOpts.resolvedAsPath || req.url;
    if (dev) {
        const { isValidElementType } = require('next/dist/compiled/react-is');
        if (!isValidElementType(Component)) {
            throw new Error(`The default export is not a React Component in page: "${pathname}"`);
        }
        if (!isValidElementType(App)) {
            throw new Error(`The default export is not a React Component in page: "/_app"`);
        }
        if (!isValidElementType(Document)) {
            throw new Error(`The default export is not a React Component in page: "/_document"`);
        }
        if (isAutoExport || isFallback) {
            // remove query values except ones that will be set during export
            query = {};
            asPath = `${pathname}${
            // ensure trailing slash is present for non-dynamic auto-export pages
            req.url.endsWith('/') && pathname !== '/' && !pageIsDynamic ? '/' : ''}`;
            req.url = pathname;
        }
        if (pathname === '/404' && (hasPageGetInitialProps || getServerSideProps)) {
            throw new Error(`\`pages/404\` ${constants_1.STATIC_STATUS_PAGE_GET_INITIAL_PROPS_ERROR}`);
        }
        if (constants_2.STATIC_STATUS_PAGES.includes(pathname) &&
            (hasPageGetInitialProps || getServerSideProps)) {
            throw new Error(`\`pages${pathname}\` ${constants_1.STATIC_STATUS_PAGE_GET_INITIAL_PROPS_ERROR}`);
        }
        if (renderOpts?.setIsrStatus) {
            renderOpts.setIsrStatus(asPath, isSSG || isAutoExport);
        }
    }
    for (const methodName of [
        'getStaticProps',
        'getServerSideProps',
        'getStaticPaths',
    ]) {
        if (Component?.[methodName]) {
            throw new Error(`page ${pathname} ${methodName} ${constants_1.GSSP_COMPONENT_MEMBER_ERROR}`);
        }
    }
    await loadable_shared_runtime_1.default.preloadAll(); // Make sure all dynamic imports are loaded
    let isPreview = undefined;
    let previewData;
    if ((isSSG || getServerSideProps) &&
        !isFallback &&
        process.env.NEXT_RUNTIME !== 'edge' &&
        previewProps) {
        // Reads of this are cached on the `req` object, so this should resolve
        // instantly. There's no need to pass this data down from a previous
        // invoke.
        previewData = tryGetPreviewData(req, res, previewProps, !!renderOpts.multiZoneDraftMode);
        isPreview = previewData !== false;
    }
    // url will always be set
    const routerIsReady = !!(getServerSideProps ||
        hasPageGetInitialProps ||
        (!defaultAppGetInitialProps && !isSSG) ||
        isExperimentalCompile);
    const router = new ServerRouter(pathname, query, asPath, {
        isFallback: isFallback,
    }, routerIsReady, basePath, renderOpts.locale, renderOpts.locales, renderOpts.defaultLocale, renderOpts.domainLocales, isPreview, (0, request_meta_1.getRequestMeta)(req, 'isLocaleDomain'));
    const appRouter = (0, adapters_1.adaptForAppRouterInstance)(router);
    let scriptLoader = {};
    const jsxStyleRegistry = (0, styled_jsx_1.createStyleRegistry)();
    let head = (0, head_1.defaultHead)();
    const reactLoadableModules = [];
    let initialScripts = {};
    if (hasPageScripts) {
        initialScripts.beforeInteractive = []
            .concat(hasPageScripts())
            .filter((script) => script.props.strategy === 'beforeInteractive')
            .map((script) => script.props);
    }
    const csp = req.headers['content-security-policy'] ||
        req.headers['content-security-policy-report-only'];
    const nonce = typeof csp === 'string' ? (0, get_script_nonce_from_header_1.getScriptNonceFromHeader)(csp) : undefined;
    const AppContainer = ({ children }) => (<app_router_context_shared_runtime_1.AppRouterContext.Provider value={appRouter}>
      <hooks_client_context_shared_runtime_1.SearchParamsContext.Provider value={(0, adapters_1.adaptForSearchParams)(router)}>
        <adapters_1.PathnameContextProviderAdapter router={router} isAutoExport={isAutoExport}>
          <hooks_client_context_shared_runtime_1.PathParamsContext.Provider value={(0, adapters_1.adaptForPathParams)(router)}>
            <router_context_shared_runtime_1.RouterContext.Provider value={router}>
              <head_manager_context_shared_runtime_1.HeadManagerContext.Provider value={{
            updateHead: (state) => {
                head = state;
            },
            updateScripts: (scripts) => {
                scriptLoader = scripts;
            },
            scripts: initialScripts,
            mountedInstances: new Set(),
            nonce,
        }}>
                <loadable_context_shared_runtime_1.LoadableContext.Provider value={(moduleName) => reactLoadableModules.push(moduleName)}>
                  <styled_jsx_1.StyleRegistry registry={jsxStyleRegistry}>
                    <image_config_context_shared_runtime_1.ImageConfigContext.Provider value={images}>
                      {children}
                    </image_config_context_shared_runtime_1.ImageConfigContext.Provider>
                  </styled_jsx_1.StyleRegistry>
                </loadable_context_shared_runtime_1.LoadableContext.Provider>
              </head_manager_context_shared_runtime_1.HeadManagerContext.Provider>
            </router_context_shared_runtime_1.RouterContext.Provider>
          </hooks_client_context_shared_runtime_1.PathParamsContext.Provider>
        </adapters_1.PathnameContextProviderAdapter>
      </hooks_client_context_shared_runtime_1.SearchParamsContext.Provider>
    </app_router_context_shared_runtime_1.AppRouterContext.Provider>);
    // The `useId` API uses the path indexes to generate an ID for each node.
    // To guarantee the match of hydration, we need to ensure that the structure
    // of wrapper nodes is isomorphic in server and client.
    // TODO: With `enhanceApp` and `enhanceComponents` options, this approach may
    // not be useful.
    // https://github.com/facebook/react/pull/22644
    const Noop = () => null;
    const AppContainerWithIsomorphicFiberStructure = ({ children }) => {
        return (<>
        {/* <Head/> */}
        <Noop />
        <AppContainer>
          <>
            {children}
            {/* <RouteAnnouncer/> */}
            <Noop />
          </>
        </AppContainer>
      </>);
    };
    const ctx = {
        err,
        req: isAutoExport ? undefined : req,
        res: isAutoExport ? undefined : res,
        pathname,
        query,
        asPath,
        locale: renderOpts.locale,
        locales: renderOpts.locales,
        defaultLocale: renderOpts.defaultLocale,
        AppTree: (props) => {
            return (<AppContainerWithIsomorphicFiberStructure>
          {renderPageTree(App, OriginComponent, { ...props, router })}
        </AppContainerWithIsomorphicFiberStructure>);
        },
        defaultGetInitialProps: async (docCtx, options = {}) => {
            const enhanceApp = (AppComp) => {
                return (props) => <AppComp {...props}/>;
            };
            const { html, head: renderPageHead } = await docCtx.renderPage({
                enhanceApp,
            });
            const styles = jsxStyleRegistry.styles({ nonce: options.nonce || nonce });
            jsxStyleRegistry.flush();
            return { html, head: renderPageHead, styles };
        },
    };
    let props;
    const nextExport = !isSSG && (renderOpts.nextExport || (dev && (isAutoExport || isFallback)));
    const styledJsxInsertedHTML = () => {
        const styles = jsxStyleRegistry.styles();
        jsxStyleRegistry.flush();
        return <>{styles}</>;
    };
    props = await (0, utils_1.loadGetInitialProps)(App, {
        AppTree: ctx.AppTree,
        Component,
        router,
        ctx,
    });
    if ((isSSG || getServerSideProps) && isPreview) {
        props.__N_PREVIEW = true;
    }
    if (isSSG) {
        props[constants_2.STATIC_PROPS_ID] = true;
    }
    if (isSSG && !isFallback) {
        let data;
        try {
            data = await (0, tracer_1.getTracer)().trace(constants_3.RenderSpan.getStaticProps, {
                spanName: `getStaticProps ${pathname}`,
                attributes: {
                    'next.route': pathname,
                },
            }, () => getStaticProps({
                ...(pageIsDynamic ? { params } : undefined),
                ...(isPreview
                    ? { draftMode: true, preview: true, previewData: previewData }
                    : undefined),
                locales: [...(renderOpts.locales ?? [])],
                locale: renderOpts.locale,
                defaultLocale: renderOpts.defaultLocale,
                revalidateReason: renderOpts.isOnDemandRevalidate
                    ? 'on-demand'
                    : isBuildTimeSSG
                        ? 'build'
                        : 'stale',
            }));
        }
        catch (staticPropsError) {
            // remove not found error code to prevent triggering legacy
            // 404 rendering
            if (staticPropsError && staticPropsError.code === 'ENOENT') {
                delete staticPropsError.code;
            }
            throw staticPropsError;
        }
        if (data == null) {
            throw new Error(constants_1.GSP_NO_RETURNED_VALUE);
        }
        const invalidKeys = Object.keys(data).filter((key) => key !== 'revalidate' &&
            key !== 'props' &&
            key !== 'redirect' &&
            key !== 'notFound');
        if (invalidKeys.includes('unstable_revalidate')) {
            throw new Error(constants_1.UNSTABLE_REVALIDATE_RENAME_ERROR);
        }
        if (invalidKeys.length) {
            throw new Error(invalidKeysMsg('getStaticProps', invalidKeys));
        }
        if (process.env.NODE_ENV !== 'production') {
            if (typeof data.notFound !== 'undefined' &&
                typeof data.redirect !== 'undefined') {
                throw new Error(`\`redirect\` and \`notFound\` can not both be returned from ${isSSG ? 'getStaticProps' : 'getServerSideProps'} at the same time. Page: ${pathname}\nSee more info here: https://nextjs.org/docs/messages/gssp-mixed-not-found-redirect`);
            }
        }
        if ('notFound' in data && data.notFound) {
            if (pathname === '/404') {
                throw new Error(`The /404 page can not return notFound in "getStaticProps", please remove it to continue!`);
            }
            metadata.isNotFound = true;
        }
        if ('redirect' in data &&
            data.redirect &&
            typeof data.redirect === 'object') {
            checkRedirectValues(data.redirect, req, 'getStaticProps');
            if (isBuildTimeSSG) {
                throw new Error(`\`redirect\` can not be returned from getStaticProps during prerendering (${req.url})\n` +
                    `See more info here: https://nextjs.org/docs/messages/gsp-redirect-during-prerender`);
            }
            ;
            data.props = {
                __N_REDIRECT: data.redirect.destination,
                __N_REDIRECT_STATUS: (0, redirect_status_1.getRedirectStatus)(data.redirect),
            };
            if (typeof data.redirect.basePath !== 'undefined') {
                ;
                data.props.__N_REDIRECT_BASE_PATH = data.redirect.basePath;
            }
            metadata.isRedirect = true;
        }
        if ((dev || isBuildTimeSSG) &&
            !metadata.isNotFound &&
            !(0, is_serializable_props_1.isSerializableProps)(pathname, 'getStaticProps', data.props)) {
            // this fn should throw an error instead of ever returning `false`
            throw new Error('invariant: getStaticProps did not return valid props. Please report this.');
        }
        let revalidate;
        if ('revalidate' in data) {
            if (data.revalidate && renderOpts.nextConfigOutput === 'export') {
                throw new Error('ISR cannot be used with "output: export". See more info here: https://nextjs.org/docs/advanced-features/static-html-export');
            }
            if (typeof data.revalidate === 'number') {
                if (!Number.isInteger(data.revalidate)) {
                    throw new Error(`A page's revalidate option must be seconds expressed as a natural number for ${req.url}. Mixed numbers, such as '${data.revalidate}', cannot be used.` +
                        `\nTry changing the value to '${Math.ceil(data.revalidate)}' or using \`Math.ceil()\` if you're computing the value.`);
                }
                else if (data.revalidate <= 0) {
                    throw new Error(`A page's revalidate option can not be less than or equal to zero for ${req.url}. A revalidate option of zero means to revalidate after _every_ request, and implies stale data cannot be tolerated.` +
                        `\n\nTo never revalidate, you can set revalidate to \`false\` (only ran once at build-time).` +
                        `\nTo revalidate as soon as possible, you can set the value to \`1\`.`);
                }
                else {
                    if (data.revalidate > 31536000) {
                        // if it's greater than a year for some reason error
                        console.warn(`Warning: A page's revalidate option was set to more than a year for ${req.url}. This may have been done in error.` +
                            `\nTo only run getStaticProps at build-time and not revalidate at runtime, you can set \`revalidate\` to \`false\`!`);
                    }
                    revalidate = data.revalidate;
                }
            }
            else if (data.revalidate === true) {
                // When enabled, revalidate after 1 second. This value is optimal for
                // the most up-to-date page possible, but without a 1-to-1
                // request-refresh ratio.
                revalidate = 1;
            }
            else if (data.revalidate === false ||
                typeof data.revalidate === 'undefined') {
                // By default, we never revalidate.
                revalidate = false;
            }
            else {
                throw new Error(`A page's revalidate option must be seconds expressed as a natural number. Mixed numbers and strings cannot be used. Received '${JSON.stringify(data.revalidate)}' for ${req.url}`);
            }
        }
        else {
            // By default, we never revalidate.
            revalidate = false;
        }
        props.pageProps = Object.assign({}, props.pageProps, 'props' in data ? data.props : undefined);
        // pass up cache control and props for export
        metadata.cacheControl = { revalidate, expire: undefined };
        metadata.pageData = props;
        // this must come after revalidate is added to renderResultMeta
        if (metadata.isNotFound) {
            return new render_result_1.default(null, {
                metadata,
                contentType: null,
            });
        }
    }
    if (getServerSideProps) {
        props[constants_2.SERVER_PROPS_ID] = true;
    }
    if (getServerSideProps && !isFallback) {
        let data;
        let canAccessRes = true;
        let resOrProxy = res;
        let deferredContent = false;
        if (process.env.NODE_ENV !== 'production') {
            resOrProxy = new Proxy(res, {
                get: function (obj, prop) {
                    if (!canAccessRes) {
                        const message = `You should not access 'res' after getServerSideProps resolves.` +
                            `\nRead more: https://nextjs.org/docs/messages/gssp-no-mutating-res`;
                        if (deferredContent) {
                            throw new Error(message);
                        }
                        else {
                            warn(message);
                        }
                    }
                    if (typeof prop === 'symbol') {
                        return reflect_1.ReflectAdapter.get(obj, prop, res);
                    }
                    return reflect_1.ReflectAdapter.get(obj, prop, res);
                },
            });
        }
        try {
            data = await (0, tracer_1.getTracer)().trace(constants_3.RenderSpan.getServerSideProps, {
                spanName: `getServerSideProps ${pathname}`,
                attributes: {
                    'next.route': pathname,
                },
            }, async () => getServerSideProps({
                req: req,
                res: resOrProxy,
                query,
                resolvedUrl: renderOpts.resolvedUrl,
                ...(pageIsDynamic ? { params } : undefined),
                ...(previewData !== false
                    ? { draftMode: true, preview: true, previewData: previewData }
                    : undefined),
                // We create a copy here to avoid having the types of
                // `getServerSideProps` change. This ensures that users can't
                // mutate this array and have it poison the reference.
                locales: [...(renderOpts.locales ?? [])],
                locale: renderOpts.locale,
                defaultLocale: renderOpts.defaultLocale,
            }));
            canAccessRes = false;
            metadata.cacheControl = { revalidate: 0, expire: undefined };
        }
        catch (serverSidePropsError) {
            // remove not found error code to prevent triggering legacy
            // 404 rendering
            if ((0, is_error_1.default)(serverSidePropsError) &&
                serverSidePropsError.code === 'ENOENT') {
                delete serverSidePropsError.code;
            }
            throw serverSidePropsError;
        }
        if (data == null) {
            throw new Error(constants_1.GSSP_NO_RETURNED_VALUE);
        }
        if (data.props instanceof Promise) {
            deferredContent = true;
        }
        const invalidKeys = Object.keys(data).filter((key) => key !== 'props' && key !== 'redirect' && key !== 'notFound');
        if (data.unstable_notFound) {
            throw new Error(`unstable_notFound has been renamed to notFound, please update the field to continue. Page: ${pathname}`);
        }
        if (data.unstable_redirect) {
            throw new Error(`unstable_redirect has been renamed to redirect, please update the field to continue. Page: ${pathname}`);
        }
        if (invalidKeys.length) {
            throw new Error(invalidKeysMsg('getServerSideProps', invalidKeys));
        }
        if ('notFound' in data && data.notFound) {
            if (pathname === '/404') {
                throw new Error(`The /404 page can not return notFound in "getStaticProps", please remove it to continue!`);
            }
            metadata.isNotFound = true;
            return new render_result_1.default(null, {
                metadata,
                contentType: null,
            });
        }
        if ('redirect' in data && typeof data.redirect === 'object') {
            checkRedirectValues(data.redirect, req, 'getServerSideProps');
            data.props = {
                __N_REDIRECT: data.redirect.destination,
                __N_REDIRECT_STATUS: (0, redirect_status_1.getRedirectStatus)(data.redirect),
            };
            if (typeof data.redirect.basePath !== 'undefined') {
                ;
                data.props.__N_REDIRECT_BASE_PATH = data.redirect.basePath;
            }
            metadata.isRedirect = true;
        }
        if (deferredContent) {
            ;
            data.props = await data.props;
        }
        if ((dev || isBuildTimeSSG) &&
            !(0, is_serializable_props_1.isSerializableProps)(pathname, 'getServerSideProps', data.props)) {
            // this fn should throw an error instead of ever returning `false`
            throw new Error('invariant: getServerSideProps did not return valid props. Please report this.');
        }
        props.pageProps = Object.assign({}, props.pageProps, data.props);
        metadata.pageData = props;
    }
    if (!isSSG && // we only show this warning for legacy pages
        !getServerSideProps &&
        process.env.NODE_ENV !== 'production' &&
        Object.keys(props?.pageProps || {}).includes('url')) {
        console.warn(`The prop \`url\` is a reserved prop in Next.js for legacy reasons and will be overridden on page ${pathname}\n` +
            `See more info here: https://nextjs.org/docs/messages/reserved-page-prop`);
    }
    // Avoid rendering page un-necessarily for getServerSideProps data request
    // and getServerSideProps/getStaticProps redirects
    if ((isNextDataRequest && !isSSG) || metadata.isRedirect) {
        return new render_result_1.default(JSON.stringify(props), {
            metadata,
            contentType: constants_1.JSON_CONTENT_TYPE_HEADER,
        });
    }
    // We don't call getStaticProps or getServerSideProps while generating
    // the fallback so make sure to set pageProps to an empty object
    if (isFallback) {
        props.pageProps = {};
    }
    // the response might be finished on the getInitialProps call
    if ((0, utils_1.isResSent)(res) && !isSSG)
        return render_result_1.default.EMPTY;
    // we preload the buildManifest for auto-export dynamic pages
    // to speed up hydrating query values
    let filteredBuildManifest = buildManifest;
    if (isAutoExport && pageIsDynamic) {
        const page = (0, denormalize_page_path_1.denormalizePagePath)((0, normalize_page_path_1.normalizePagePath)(pathname));
        // This code would be much cleaner using `immer` and directly pushing into
        // the result from `getPageFiles`, we could maybe consider that in the
        // future.
        if (page in filteredBuildManifest.pages) {
            filteredBuildManifest = {
                ...filteredBuildManifest,
                pages: {
                    ...filteredBuildManifest.pages,
                    [page]: [
                        ...filteredBuildManifest.pages[page],
                        ...filteredBuildManifest.lowPriorityFiles.filter((f) => f.includes('_buildManifest')),
                    ],
                },
                lowPriorityFiles: filteredBuildManifest.lowPriorityFiles.filter((f) => !f.includes('_buildManifest')),
            };
        }
    }
    const Body = ({ children }) => {
        return <div id="__next">{children}</div>;
    };
    const renderDocument = async () => {
        // For `Document`, there are two cases that we don't support:
        // 1. Using `Document.getInitialProps` in the Edge runtime.
        // 2. Using the class component `Document` with concurrent features.
        const BuiltinFunctionalDocument = Document[constants_2.NEXT_BUILTIN_DOCUMENT];
        if (process.env.NEXT_RUNTIME === 'edge' && Document.getInitialProps) {
            // In the Edge runtime, `Document.getInitialProps` isn't supported.
            // We throw an error here if it's customized.
            if (BuiltinFunctionalDocument) {
                Document = BuiltinFunctionalDocument;
            }
            else {
                throw new Error('`getInitialProps` in Document component is not supported with the Edge Runtime.');
            }
        }
        async function loadDocumentInitialProps(renderShell) {
            const renderPage = async (options = {}) => {
                if (ctx.err && ErrorDebug) {
                    // Always start rendering the shell even if there's an error.
                    if (renderShell) {
                        renderShell(App, Component);
                    }
                    const html = await renderToString(<Body>
              <ErrorDebug />
            </Body>);
                    return { html, head };
                }
                if (dev && (props.router || props.Component)) {
                    throw new Error(`'router' and 'Component' can not be returned in getInitialProps from _app.js https://nextjs.org/docs/messages/cant-override-next-props`);
                }
                const { App: EnhancedApp, Component: EnhancedComponent } = enhanceComponents(options, App, Component);
                const stream = await renderShell(EnhancedApp, EnhancedComponent);
                await stream.allReady;
                const html = await (0, node_web_streams_helper_1.streamToString)(stream);
                return { html, head };
            };
            const documentCtx = { ...ctx, renderPage };
            const docProps = await (0, utils_1.loadGetInitialProps)(Document, documentCtx);
            // the response might be finished on the getInitialProps call
            if ((0, utils_1.isResSent)(res) && !isSSG)
                return null;
            if (!docProps || typeof docProps.html !== 'string') {
                const message = `"${(0, utils_1.getDisplayName)(Document)}.getInitialProps()" should resolve to an object with a "html" prop set with a valid html string`;
                throw new Error(message);
            }
            return { docProps, documentCtx };
        }
        const renderContent = (_App, _Component) => {
            const EnhancedApp = _App || App;
            const EnhancedComponent = _Component || Component;
            return ctx.err && ErrorDebug ? (<Body>
          <ErrorDebug />
        </Body>) : (<Body>
          <AppContainerWithIsomorphicFiberStructure>
            {renderPageTree(EnhancedApp, EnhancedComponent, {
                    ...props,
                    router,
                })}
          </AppContainerWithIsomorphicFiberStructure>
        </Body>);
        };
        // Always using react concurrent rendering mode with required react version 18.x
        const renderShell = async (EnhancedApp, EnhancedComponent) => {
            const content = renderContent(EnhancedApp, EnhancedComponent);
            return await (0, node_web_streams_helper_1.renderToInitialFizzStream)({
                ReactDOMServer: ReactDOMServerPages_1.default,
                element: content,
            });
        };
        const hasDocumentGetInitialProps = process.env.NEXT_RUNTIME !== 'edge' && !!Document.getInitialProps;
        // If it has getInitialProps, we will render the shell in `renderPage`.
        // Otherwise we do it right now.
        let documentInitialPropsRes;
        const [rawStyledJsxInsertedHTML, content] = await Promise.all([
            renderToString(styledJsxInsertedHTML()),
            (async () => {
                if (hasDocumentGetInitialProps) {
                    documentInitialPropsRes = await loadDocumentInitialProps(renderShell);
                    if (documentInitialPropsRes === null)
                        return null;
                    const { docProps } = documentInitialPropsRes;
                    return docProps.html;
                }
                else {
                    documentInitialPropsRes = {};
                    const stream = await renderShell(App, Component);
                    await stream.allReady;
                    return (0, node_web_streams_helper_1.streamToString)(stream);
                }
            })(),
        ]);
        if (content === null) {
            return null;
        }
        const contentHTML = rawStyledJsxInsertedHTML + content;
        // @ts-ignore: documentInitialPropsRes is set
        const { docProps } = documentInitialPropsRes || {};
        const documentElement = (htmlProps) => {
            if (process.env.NEXT_RUNTIME === 'edge') {
                return Document();
            }
            else {
                return <Document {...htmlProps} {...docProps}/>;
            }
        };
        let styles;
        if (hasDocumentGetInitialProps) {
            styles = docProps.styles;
            head = docProps.head;
        }
        else {
            styles = jsxStyleRegistry.styles();
            jsxStyleRegistry.flush();
        }
        return {
            contentHTML,
            documentElement,
            head,
            headTags: [],
            styles,
        };
    };
    (0, tracer_1.getTracer)().setRootSpanAttribute('next.route', renderOpts.page);
    const documentResult = await (0, tracer_1.getTracer)().trace(constants_3.RenderSpan.renderDocument, {
        spanName: `render route (pages) ${renderOpts.page}`,
        attributes: {
            'next.route': renderOpts.page,
        },
    }, async () => renderDocument());
    if (!documentResult) {
        return new render_result_1.default(null, {
            metadata,
            contentType: constants_1.HTML_CONTENT_TYPE_HEADER,
        });
    }
    const dynamicImportsIds = new Set();
    const dynamicImports = new Set();
    for (const mod of reactLoadableModules) {
        const manifestItem = reactLoadableManifest[mod];
        if (manifestItem) {
            dynamicImportsIds.add(manifestItem.id);
            manifestItem.files.forEach((item) => {
                dynamicImports.add(item);
            });
        }
    }
    const docComponentsRendered = {};
    const { assetPrefix, defaultLocale, disableOptimizedLoading, domainLocales, locale, locales, } = renderOpts;
    const htmlProps = {
        __NEXT_DATA__: {
            props, // The result of getInitialProps
            page: pathname, // The rendered page
            query, // querystring parsed / passed by the user
            buildId: sharedContext.buildId,
            assetPrefix: assetPrefix === '' ? undefined : assetPrefix, // send assetPrefix to the client side when configured, otherwise don't sent in the resulting HTML
            nextExport: nextExport === true ? true : undefined, // If this is a page exported by `next export`
            autoExport: isAutoExport === true ? true : undefined, // If this is an auto exported page
            isFallback,
            isExperimentalCompile,
            dynamicIds: dynamicImportsIds.size === 0
                ? undefined
                : Array.from(dynamicImportsIds),
            err: renderOpts.err ? serializeError(dev, renderOpts.err) : undefined, // Error if one happened, otherwise don't sent in the resulting HTML
            gsp: !!getStaticProps ? true : undefined, // whether the page is getStaticProps
            gssp: !!getServerSideProps ? true : undefined, // whether the page is getServerSideProps
            customServer: sharedContext.customServer,
            gip: hasPageGetInitialProps ? true : undefined, // whether the page has getInitialProps
            appGip: !defaultAppGetInitialProps ? true : undefined, // whether the _app has getInitialProps
            locale,
            locales,
            defaultLocale,
            domainLocales,
            isPreview: isPreview === true ? true : undefined,
            notFoundSrcPage: notFoundSrcPage && dev ? notFoundSrcPage : undefined,
        },
        nonce,
        buildManifest: filteredBuildManifest,
        docComponentsRendered,
        dangerousAsPath: router.asPath,
        isDevelopment: !!dev,
        dynamicImports: Array.from(dynamicImports),
        dynamicCssManifest: new Set(renderOpts.dynamicCssManifest || []),
        assetPrefix,
        // Only enabled in production as development mode has features relying on HMR (style injection for example)
        unstable_runtimeJS: process.env.NODE_ENV === 'production'
            ? pageConfig.unstable_runtimeJS
            : undefined,
        unstable_JsPreload: pageConfig.unstable_JsPreload,
        assetQueryString,
        scriptLoader,
        locale,
        disableOptimizedLoading,
        head: documentResult.head,
        headTags: documentResult.headTags,
        styles: documentResult.styles,
        crossOrigin: renderOpts.crossOrigin,
        optimizeCss: renderOpts.optimizeCss,
        nextConfigOutput: renderOpts.nextConfigOutput,
        nextScriptWorkers: renderOpts.nextScriptWorkers,
        runtime: globalRuntime,
        largePageDataBytes: renderOpts.largePageDataBytes,
        nextFontManifest: renderOpts.nextFontManifest,
        experimentalClientTraceMetadata: renderOpts.experimental.clientTraceMetadata,
    };
    const document = (<html_context_shared_runtime_1.HtmlContext.Provider value={htmlProps}>
      {documentResult.documentElement(htmlProps)}
    </html_context_shared_runtime_1.HtmlContext.Provider>);
    const documentHTML = await (0, tracer_1.getTracer)().trace(constants_3.RenderSpan.renderToString, async () => renderToString(document));
    if (process.env.NODE_ENV !== 'production') {
        const nonRenderedComponents = [];
        const expectedDocComponents = ['Main', 'Head', 'NextScript', 'Html'];
        for (const comp of expectedDocComponents) {
            if (!docComponentsRendered[comp]) {
                nonRenderedComponents.push(comp);
            }
        }
        if (nonRenderedComponents.length) {
            const missingComponentList = nonRenderedComponents
                .map((e) => `<${e} />`)
                .join(', ');
            const plural = nonRenderedComponents.length !== 1 ? 's' : '';
            console.warn(`Your custom Document (pages/_document) did not render all the required subcomponent${plural}.\n` +
                `Missing component${plural}: ${missingComponentList}\n` +
                'Read how to fix here: https://nextjs.org/docs/messages/missing-document-component');
        }
    }
    const [renderTargetPrefix, renderTargetSuffix] = documentHTML.split('<next-js-internal-body-render-target></next-js-internal-body-render-target>', 2);
    let prefix = '';
    if (!documentHTML.startsWith(DOCTYPE)) {
        prefix += DOCTYPE;
    }
    prefix += renderTargetPrefix;
    const content = prefix + documentResult.contentHTML + renderTargetSuffix;
    const optimizedHtml = await postProcessHTML(content, renderOpts);
    return new render_result_1.default(optimizedHtml, {
        metadata,
        contentType: constants_1.HTML_CONTENT_TYPE_HEADER,
    });
}
const renderToHTML = (req, res, pathname, query, renderOpts, sharedContext, renderContext) => {
    return renderToHTMLImpl(req, res, pathname, query, renderOpts, renderOpts, sharedContext, renderContext);
};
exports.renderToHTML = renderToHTML;
