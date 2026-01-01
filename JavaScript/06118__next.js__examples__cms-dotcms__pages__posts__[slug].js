"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Post;
exports.getStaticProps = getStaticProps;
exports.getStaticPaths = getStaticPaths;
const router_1 = require("next/router");
const head_1 = __importDefault(require("next/head"));
const error_1 = __importDefault(require("next/error"));
const container_1 = __importDefault(require("@components/container"));
const more_stories_1 = __importDefault(require("@components/more-stories"));
const header_1 = __importDefault(require("@components/header"));
const post_header_1 = __importDefault(require("@components/post-header"));
const post_body_1 = __importDefault(require("@components/post-body"));
const section_separator_1 = __importDefault(require("@components/section-separator"));
const layout_1 = __importDefault(require("@components/layout"));
const post_title_1 = __importDefault(require("@components/post-title"));
const constants_1 = require("@lib/constants");
const api_1 = require("@lib/api");
function Post({ post, morePosts, preview }) {
    const router = (0, router_1.useRouter)();
    if (!router.isFallback && !post) {
        return <error_1.default statusCode={404}/>;
    }
    const title = `${post?.title || "dotcms"} | Next.js Blog Example with ${constants_1.CMS_NAME}`;
    return (<layout_1.default preview={preview}>
      <container_1.default>
        <header_1.default />
        {router.isFallback ? (<post_title_1.default>Loading…</post_title_1.default>) : (<>
            <article>
              <head_1.default>
                <title>{title}</title>
                <meta property="og:image" content={`${process.env.NEXT_PUBLIC_DOTCMS_HOST}${post.image.idPath}`}/>
              </head_1.default>

              <post_header_1.default title={post.title} coverImage={post.image} author={post.author}/>

              <post_body_1.default content={post}/>
            </article>

            <section_separator_1.default />

            {morePosts && morePosts.length > 0 && (<more_stories_1.default posts={morePosts}/>)}
          </>)}
      </container_1.default>
    </layout_1.default>);
}
async function getStaticProps({ params, preview = false }) {
    const data = await (0, api_1.getPostAndMorePosts)(params.slug, preview);
    return {
        props: {
            preview,
            ...data,
        },
    };
}
async function getStaticPaths() {
    const allPosts = await (0, api_1.getAllPostsWithSlug)();
    return {
        paths: allPosts?.map((post) => `/posts/${post.urlTitle}`) || [],
        fallback: true,
    };
}
