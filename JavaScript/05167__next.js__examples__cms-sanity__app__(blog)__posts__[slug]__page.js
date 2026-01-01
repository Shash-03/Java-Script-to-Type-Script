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
exports.generateStaticParams = generateStaticParams;
exports.generateMetadata = generateMetadata;
exports.default = PostPage;
const next_sanity_1 = require("next-sanity");
const link_1 = __importDefault(require("next/link"));
const navigation_1 = require("next/navigation");
const react_1 = require("react");
const avatar_1 = __importDefault(require("../../avatar"));
const cover_image_1 = __importDefault(require("../../cover-image"));
const date_1 = __importDefault(require("../../date"));
const more_stories_1 = __importDefault(require("../../more-stories"));
const portable_text_1 = __importDefault(require("../../portable-text"));
const demo = __importStar(require("@/sanity/lib/demo"));
const fetch_1 = require("@/sanity/lib/fetch");
const queries_1 = require("@/sanity/lib/queries");
const utils_1 = require("@/sanity/lib/utils");
const postSlugs = (0, next_sanity_1.defineQuery)(`*[_type == "post" && defined(slug.current)]{"slug": slug.current}`);
async function generateStaticParams() {
    return await (0, fetch_1.sanityFetch)({
        query: postSlugs,
        perspective: "published",
        stega: false,
    });
}
async function generateMetadata({ params }, parent) {
    const post = await (0, fetch_1.sanityFetch)({
        query: queries_1.postQuery,
        params,
        stega: false,
    });
    const previousImages = (await parent).openGraph?.images || [];
    const ogImage = (0, utils_1.resolveOpenGraphImage)(post?.coverImage);
    return {
        authors: post?.author?.name ? [{ name: post?.author?.name }] : [],
        title: post?.title,
        description: post?.excerpt,
        openGraph: {
            images: ogImage ? [ogImage, ...previousImages] : previousImages,
        },
    };
}
async function PostPage({ params }) {
    const [post, settings] = await Promise.all([
        (0, fetch_1.sanityFetch)({ query: queries_1.postQuery, params }),
        (0, fetch_1.sanityFetch)({ query: queries_1.settingsQuery }),
    ]);
    if (!post?._id) {
        return (0, navigation_1.notFound)();
    }
    return (<div className="container mx-auto px-5">
      <h2 className="mb-16 mt-10 text-2xl font-bold leading-tight tracking-tight md:text-4xl md:tracking-tighter">
        <link_1.default href="/" className="hover:underline">
          {settings?.title || demo.title}
        </link_1.default>
      </h2>
      <article>
        <h1 className="text-balance mb-12 text-6xl font-bold leading-tight tracking-tighter md:text-7xl md:leading-none lg:text-8xl">
          {post.title}
        </h1>
        <div className="hidden md:mb-12 md:block">
          {post.author && (<avatar_1.default name={post.author.name} picture={post.author.picture}/>)}
        </div>
        <div className="mb-8 sm:mx-0 md:mb-16">
          <cover_image_1.default image={post.coverImage} priority/>
        </div>
        <div className="mx-auto max-w-2xl">
          <div className="mb-6 block md:hidden">
            {post.author && (<avatar_1.default name={post.author.name} picture={post.author.picture}/>)}
          </div>
          <div className="mb-6 text-lg">
            <div className="mb-4 text-lg">
              <date_1.default dateString={post.date}/>
            </div>
          </div>
        </div>
        {post.content?.length && (<portable_text_1.default className="mx-auto max-w-2xl" value={post.content}/>)}
      </article>
      <aside>
        <hr className="border-accent-2 mb-24 mt-28"/>
        <h2 className="mb-8 text-6xl font-bold leading-tight tracking-tighter md:text-7xl">
          Recent Stories
        </h2>
        <react_1.Suspense>
          <more_stories_1.default skip={post._id} limit={2}/>
        </react_1.Suspense>
      </aside>
    </div>);
}
