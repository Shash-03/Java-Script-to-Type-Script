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
const define_rule_1 = require("../utils/define-rule");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const get_root_dirs_1 = require("../utils/get-root-dirs");
const url_1 = require("../utils/url");
const pagesDirWarning = (0, url_1.execOnce)((pagesDirs) => {
    console.warn(`Pages directory cannot be found at ${pagesDirs.join(' or ')}. ` +
        'If using a custom path, please configure with the `no-html-link-for-pages` rule in your eslint config file.');
});
// Cache for fs.existsSync lookup.
// Prevent multiple blocking IO requests that have already been calculated.
const fsExistsSyncCache = {};
const memoize = (fn) => {
    const cache = {};
    return (...args) => {
        const key = JSON.stringify(args);
        if (cache[key] === undefined) {
            cache[key] = fn(...args);
        }
        return cache[key];
    };
};
const cachedGetUrlFromPagesDirectories = memoize(url_1.getUrlFromPagesDirectories);
const cachedGetUrlFromAppDirectory = memoize(url_1.getUrlFromAppDirectory);
const url = 'https://nextjs.org/docs/messages/no-html-link-for-pages';
exports.default = (0, define_rule_1.defineRule)({
    meta: {
        docs: {
            description: 'Prevent usage of `<a>` elements to navigate to internal Next.js pages.',
            category: 'HTML',
            recommended: true,
            url,
        },
        type: 'problem',
        schema: [
            {
                oneOf: [
                    {
                        type: 'string',
                    },
                    {
                        type: 'array',
                        uniqueItems: true,
                        items: {
                            type: 'string',
                        },
                    },
                ],
            },
        ],
    },
    /**
     * Creates an ESLint rule listener.
     */
    create(context) {
        const ruleOptions = context.options;
        const [customPagesDirectory] = ruleOptions;
        const rootDirs = (0, get_root_dirs_1.getRootDirs)(context);
        const pagesDirs = (customPagesDirectory
            ? [customPagesDirectory]
            : rootDirs.map((dir) => [
                path.join(dir, 'pages'),
                path.join(dir, 'src', 'pages'),
            ])).flat();
        const foundPagesDirs = pagesDirs.filter((dir) => {
            if (fsExistsSyncCache[dir] === undefined) {
                fsExistsSyncCache[dir] = fs.existsSync(dir);
            }
            return fsExistsSyncCache[dir];
        });
        const appDirs = rootDirs
            .map((dir) => [path.join(dir, 'app'), path.join(dir, 'src', 'app')])
            .flat();
        const foundAppDirs = appDirs.filter((dir) => {
            if (fsExistsSyncCache[dir] === undefined) {
                fsExistsSyncCache[dir] = fs.existsSync(dir);
            }
            return fsExistsSyncCache[dir];
        });
        // warn if there are no pages and app directories
        if (foundPagesDirs.length === 0 && foundAppDirs.length === 0) {
            pagesDirWarning(pagesDirs);
            return {};
        }
        const pageUrls = cachedGetUrlFromPagesDirectories('/', foundPagesDirs);
        const appDirUrls = cachedGetUrlFromAppDirectory('/', foundAppDirs);
        const allUrlRegex = [...pageUrls, ...appDirUrls];
        return {
            JSXOpeningElement(node) {
                if (node.name.name !== 'a') {
                    return;
                }
                if (node.attributes.length === 0) {
                    return;
                }
                const target = node.attributes.find((attr) => attr.type === 'JSXAttribute' && attr.name.name === 'target');
                if (target && target.value.value === '_blank') {
                    return;
                }
                const href = node.attributes.find((attr) => attr.type === 'JSXAttribute' && attr.name.name === 'href');
                if (!href || (href.value && href.value.type !== 'Literal')) {
                    return;
                }
                const hasDownloadAttr = node.attributes.find((attr) => attr.type === 'JSXAttribute' && attr.name.name === 'download');
                if (hasDownloadAttr) {
                    return;
                }
                const hrefPath = (0, url_1.normalizeURL)(href.value.value);
                // Outgoing links are ignored
                if (/^(https?:\/\/|\/\/)/.test(hrefPath)) {
                    return;
                }
                allUrlRegex.forEach((foundUrl) => {
                    if (foundUrl.test((0, url_1.normalizeURL)(hrefPath))) {
                        context.report({
                            node,
                            message: `Do not use an \`<a>\` element to navigate to \`${hrefPath}\`. Use \`<Link />\` from \`next/link\` instead. See: ${url}`,
                        });
                    }
                });
            },
        };
    },
});
