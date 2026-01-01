"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UNSTABLE_REVALIDATE_RENAME_ERROR = exports.GSSP_NO_RETURNED_VALUE = exports.GSP_NO_RETURNED_VALUE = exports.SERVER_PROPS_EXPORT_ERROR = exports.STATIC_STATUS_PAGE_GET_INITIAL_PROPS_ERROR = exports.SERVER_PROPS_SSG_CONFLICT = exports.SERVER_PROPS_GET_INIT_PROPS_CONFLICT = exports.SSG_GET_INITIAL_PROPS_CONFLICT = exports.PUBLIC_DIR_MIDDLEWARE_CONFLICT = exports.RSC_ACTION_CLIENT_WRAPPER_ALIAS = exports.RSC_ACTION_ENCRYPTION_ALIAS = exports.RSC_DYNAMIC_IMPORT_WRAPPER_ALIAS = exports.RSC_CACHE_WRAPPER_ALIAS = exports.RSC_ACTION_PROXY_ALIAS = exports.RSC_ACTION_VALIDATE_ALIAS = exports.RSC_MOD_REF_PROXY_ALIAS = exports.APP_DIR_ALIAS = exports.ROOT_DIR_ALIAS = exports.DOT_NEXT_ALIAS = exports.PAGES_DIR_ALIAS = exports.INSTRUMENTATION_HOOK_FILENAME = exports.PROXY_LOCATION_REGEXP = exports.PROXY_FILENAME = exports.MIDDLEWARE_LOCATION_REGEXP = exports.MIDDLEWARE_FILENAME = exports.INFINITE_CACHE = exports.CACHE_ONE_YEAR = exports.NEXT_CACHE_IMPLICIT_TAG_ID = exports.NEXT_CACHE_SOFT_TAG_MAX_LENGTH = exports.NEXT_CACHE_TAG_MAX_LENGTH = exports.NEXT_CACHE_TAG_MAX_ITEMS = exports.NEXT_RESUME_HEADER = exports.NEXT_CACHE_REVALIDATE_TAG_TOKEN_HEADER = exports.NEXT_CACHE_REVALIDATED_TAGS_HEADER = exports.NEXT_CACHE_TAGS_HEADER = exports.NEXT_BODY_SUFFIX = exports.NEXT_META_SUFFIX = exports.NEXT_DATA_SUFFIX = exports.ACTION_SUFFIX = exports.RSC_SUFFIX = exports.RSC_SEGMENT_SUFFIX = exports.RSC_SEGMENTS_DIR_SUFFIX = exports.PRERENDER_REVALIDATE_ONLY_GENERATED_HEADER = exports.PRERENDER_REVALIDATE_HEADER = exports.MATCHED_PATH_HEADER = exports.NEXT_INTERCEPTION_MARKER_PREFIX = exports.NEXT_QUERY_PARAM_PREFIX = exports.JSON_CONTENT_TYPE_HEADER = exports.HTML_CONTENT_TYPE_HEADER = exports.TEXT_PLAIN_CONTENT_TYPE_HEADER = void 0;
exports.WEBPACK_RESOURCE_QUERIES = exports.WEBPACK_LAYERS = exports.WEB_SOCKET_MAX_RECONNECTIONS = exports.SERVER_RUNTIME = exports.ESLINT_DEFAULT_DIRS = exports.SSG_FALLBACK_EXPORT_ERROR = exports.NON_STANDARD_NODE_ENV = exports.GSSP_COMPONENT_MEMBER_ERROR = void 0;
exports.TEXT_PLAIN_CONTENT_TYPE_HEADER = 'text/plain';
exports.HTML_CONTENT_TYPE_HEADER = 'text/html; charset=utf-8';
exports.JSON_CONTENT_TYPE_HEADER = 'application/json; charset=utf-8';
exports.NEXT_QUERY_PARAM_PREFIX = 'nxtP';
exports.NEXT_INTERCEPTION_MARKER_PREFIX = 'nxtI';
exports.MATCHED_PATH_HEADER = 'x-matched-path';
exports.PRERENDER_REVALIDATE_HEADER = 'x-prerender-revalidate';
exports.PRERENDER_REVALIDATE_ONLY_GENERATED_HEADER = 'x-prerender-revalidate-if-generated';
exports.RSC_SEGMENTS_DIR_SUFFIX = '.segments';
exports.RSC_SEGMENT_SUFFIX = '.segment.rsc';
exports.RSC_SUFFIX = '.rsc';
exports.ACTION_SUFFIX = '.action';
exports.NEXT_DATA_SUFFIX = '.json';
exports.NEXT_META_SUFFIX = '.meta';
exports.NEXT_BODY_SUFFIX = '.body';
exports.NEXT_CACHE_TAGS_HEADER = 'x-next-cache-tags';
exports.NEXT_CACHE_REVALIDATED_TAGS_HEADER = 'x-next-revalidated-tags';
exports.NEXT_CACHE_REVALIDATE_TAG_TOKEN_HEADER = 'x-next-revalidate-tag-token';
exports.NEXT_RESUME_HEADER = 'next-resume';
// if these change make sure we update the related
// documentation as well
exports.NEXT_CACHE_TAG_MAX_ITEMS = 128;
exports.NEXT_CACHE_TAG_MAX_LENGTH = 256;
exports.NEXT_CACHE_SOFT_TAG_MAX_LENGTH = 1024;
exports.NEXT_CACHE_IMPLICIT_TAG_ID = '_N_T_';
// in seconds
exports.CACHE_ONE_YEAR = 31536000;
// in seconds, represents revalidate=false. I.e. never revaliate.
// We use this value since it can be represented as a V8 SMI for optimal performance.
// It can also be serialized as JSON if it ever leaks accidentally as an actual value.
exports.INFINITE_CACHE = 0xfffffffe;
// Patterns to detect middleware files
exports.MIDDLEWARE_FILENAME = 'middleware';
exports.MIDDLEWARE_LOCATION_REGEXP = `(?:src/)?${exports.MIDDLEWARE_FILENAME}`;
// Patterns to detect proxy files (replacement for middleware)
exports.PROXY_FILENAME = 'proxy';
exports.PROXY_LOCATION_REGEXP = `(?:src/)?${exports.PROXY_FILENAME}`;
// Pattern to detect instrumentation hooks file
exports.INSTRUMENTATION_HOOK_FILENAME = 'instrumentation';
// Because on Windows absolute paths in the generated code can break because of numbers, eg 1 in the path,
// we have to use a private alias
exports.PAGES_DIR_ALIAS = 'private-next-pages';
exports.DOT_NEXT_ALIAS = 'private-dot-next';
exports.ROOT_DIR_ALIAS = 'private-next-root-dir';
exports.APP_DIR_ALIAS = 'private-next-app-dir';
exports.RSC_MOD_REF_PROXY_ALIAS = 'private-next-rsc-mod-ref-proxy';
exports.RSC_ACTION_VALIDATE_ALIAS = 'private-next-rsc-action-validate';
exports.RSC_ACTION_PROXY_ALIAS = 'private-next-rsc-server-reference';
exports.RSC_CACHE_WRAPPER_ALIAS = 'private-next-rsc-cache-wrapper';
exports.RSC_DYNAMIC_IMPORT_WRAPPER_ALIAS = 'private-next-rsc-track-dynamic-import';
exports.RSC_ACTION_ENCRYPTION_ALIAS = 'private-next-rsc-action-encryption';
exports.RSC_ACTION_CLIENT_WRAPPER_ALIAS = 'private-next-rsc-action-client-wrapper';
exports.PUBLIC_DIR_MIDDLEWARE_CONFLICT = `You can not have a '_next' folder inside of your public folder. This conflicts with the internal '/_next' route. https://nextjs.org/docs/messages/public-next-folder-conflict`;
exports.SSG_GET_INITIAL_PROPS_CONFLICT = `You can not use getInitialProps with getStaticProps. To use SSG, please remove your getInitialProps`;
exports.SERVER_PROPS_GET_INIT_PROPS_CONFLICT = `You can not use getInitialProps with getServerSideProps. Please remove getInitialProps.`;
exports.SERVER_PROPS_SSG_CONFLICT = `You can not use getStaticProps or getStaticPaths with getServerSideProps. To use SSG, please remove getServerSideProps`;
exports.STATIC_STATUS_PAGE_GET_INITIAL_PROPS_ERROR = `can not have getInitialProps/getServerSideProps, https://nextjs.org/docs/messages/404-get-initial-props`;
exports.SERVER_PROPS_EXPORT_ERROR = `pages with \`getServerSideProps\` can not be exported. See more info here: https://nextjs.org/docs/messages/gssp-export`;
exports.GSP_NO_RETURNED_VALUE = 'Your `getStaticProps` function did not return an object. Did you forget to add a `return`?';
exports.GSSP_NO_RETURNED_VALUE = 'Your `getServerSideProps` function did not return an object. Did you forget to add a `return`?';
exports.UNSTABLE_REVALIDATE_RENAME_ERROR = 'The `unstable_revalidate` property is available for general use.\n' +
    'Please use `revalidate` instead.';
exports.GSSP_COMPONENT_MEMBER_ERROR = `can not be attached to a page's component and must be exported from the page. See more info here: https://nextjs.org/docs/messages/gssp-component-member`;
exports.NON_STANDARD_NODE_ENV = `You are using a non-standard "NODE_ENV" value in your environment. This creates inconsistencies in the project and is strongly advised against. Read more: https://nextjs.org/docs/messages/non-standard-node-env`;
exports.SSG_FALLBACK_EXPORT_ERROR = `Pages with \`fallback\` enabled in \`getStaticPaths\` can not be exported. See more info here: https://nextjs.org/docs/messages/ssg-fallback-true-export`;
exports.ESLINT_DEFAULT_DIRS = ['app', 'pages', 'components', 'lib', 'src'];
exports.SERVER_RUNTIME = {
    edge: 'edge',
    experimentalEdge: 'experimental-edge',
    nodejs: 'nodejs',
};
exports.WEB_SOCKET_MAX_RECONNECTIONS = 12;
/**
 * The names of the webpack layers. These layers are the primitives for the
 * webpack chunks.
 */
const WEBPACK_LAYERS_NAMES = {
    /**
     * The layer for the shared code between the client and server bundles.
     */
    shared: 'shared',
    /**
     * The layer for server-only runtime and picking up `react-server` export conditions.
     * Including app router RSC pages and app router custom routes and metadata routes.
     */
    reactServerComponents: 'rsc',
    /**
     * Server Side Rendering layer for app (ssr).
     */
    serverSideRendering: 'ssr',
    /**
     * The browser client bundle layer for actions.
     */
    actionBrowser: 'action-browser',
    /**
     * The Node.js bundle layer for the API routes.
     */
    apiNode: 'api-node',
    /**
     * The Edge Lite bundle layer for the API routes.
     */
    apiEdge: 'api-edge',
    /**
     * The layer for the middleware code.
     */
    middleware: 'middleware',
    /**
     * The layer for the instrumentation hooks.
     */
    instrument: 'instrument',
    /**
     * The layer for assets on the edge.
     */
    edgeAsset: 'edge-asset',
    /**
     * The browser client bundle layer for App directory.
     */
    appPagesBrowser: 'app-pages-browser',
    /**
     * The browser client bundle layer for Pages directory.
     */
    pagesDirBrowser: 'pages-dir-browser',
    /**
     * The Edge Lite bundle layer for Pages directory.
     */
    pagesDirEdge: 'pages-dir-edge',
    /**
     * The Node.js bundle layer for Pages directory.
     */
    pagesDirNode: 'pages-dir-node',
};
const WEBPACK_LAYERS = {
    ...WEBPACK_LAYERS_NAMES,
    GROUP: {
        builtinReact: [
            WEBPACK_LAYERS_NAMES.reactServerComponents,
            WEBPACK_LAYERS_NAMES.actionBrowser,
        ],
        serverOnly: [
            WEBPACK_LAYERS_NAMES.reactServerComponents,
            WEBPACK_LAYERS_NAMES.actionBrowser,
            WEBPACK_LAYERS_NAMES.instrument,
            WEBPACK_LAYERS_NAMES.middleware,
        ],
        neutralTarget: [
            // pages api
            WEBPACK_LAYERS_NAMES.apiNode,
            WEBPACK_LAYERS_NAMES.apiEdge,
        ],
        clientOnly: [
            WEBPACK_LAYERS_NAMES.serverSideRendering,
            WEBPACK_LAYERS_NAMES.appPagesBrowser,
        ],
        bundled: [
            WEBPACK_LAYERS_NAMES.reactServerComponents,
            WEBPACK_LAYERS_NAMES.actionBrowser,
            WEBPACK_LAYERS_NAMES.serverSideRendering,
            WEBPACK_LAYERS_NAMES.appPagesBrowser,
            WEBPACK_LAYERS_NAMES.shared,
            WEBPACK_LAYERS_NAMES.instrument,
            WEBPACK_LAYERS_NAMES.middleware,
        ],
        appPages: [
            // app router pages and layouts
            WEBPACK_LAYERS_NAMES.reactServerComponents,
            WEBPACK_LAYERS_NAMES.serverSideRendering,
            WEBPACK_LAYERS_NAMES.appPagesBrowser,
            WEBPACK_LAYERS_NAMES.actionBrowser,
        ],
    },
};
exports.WEBPACK_LAYERS = WEBPACK_LAYERS;
const WEBPACK_RESOURCE_QUERIES = {
    edgeSSREntry: '__next_edge_ssr_entry__',
    metadata: '__next_metadata__',
    metadataRoute: '__next_metadata_route__',
    metadataImageMeta: '__next_metadata_image_meta__',
};
exports.WEBPACK_RESOURCE_QUERIES = WEBPACK_RESOURCE_QUERIES;
