"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Post;
exports.getStaticProps = getStaticProps;
exports.getStaticPaths = getStaticPaths;
const router_1 = require("next/router");
const error_1 = __importDefault(require("next/error"));
const container_1 = __importDefault(require("../../components/container"));
const post_body_1 = __importDefault(require("../../components/post-body"));
const more_stories_1 = __importDefault(require("../../components/more-stories"));
const header_1 = __importDefault(require("../../components/header"));
const post_header_1 = __importDefault(require("../../components/post-header"));
const section_separator_1 = __importDefault(require("../../components/section-separator"));
const layout_1 = __importDefault(require("../../components/layout"));
const api_1 = require("../../lib/api");
const post_title_1 = __importDefault(require("../../components/post-title"));
const head_1 = __importDefault(require("next/head"));
const constants_1 = require("../../lib/constants");
function Post({ post, morePosts = [], preview }) {
    const router = (0, router_1.useRouter)();
    if (!router.isFallback && !post?.slug) {
        return <error_1.default statusCode={404}/>;
    }
    return (<layout_1.default preview={preview}>
      <container_1.default>
        <header_1.default />
        {router.isFallback ? (<post_title_1.default title="Loading..."></post_title_1.default>) : (<>
            <article className="mb-32">
              <head_1.default>
                <title>
                  {`${post.title} | Next.js Blog Example with ${constants_1.CMS_NAME}`}
                </title>
                <meta property="og:image" content={post.coverImage}/>
              </head_1.default>
              <post_header_1.default title={post.title} coverImage={post.coverImage} date={post.date} author={post.author}/>
              <post_body_1.default content={post.content}/>
            </article>
            <section_separator_1.default />
            {morePosts.length > 0 && <more_stories_1.default posts={morePosts}/>}
          </>)}
      </container_1.default>
    </layout_1.default>);
}
async function getStaticProps({ params, preview = null }) {
    return await Promise.all([
        (0, api_1.getPostBySlug)(params.slug, preview ?? false),
        (0, api_1.getMorePostsForSlug)(params.slug, preview ?? false),
    ]).then((values) => ({
        props: {
            post: values[0],
            morePosts: values[1],
            preview,
        },
    }));
}
async function getStaticPaths() {
    const slugs = await (0, api_1.getAllPostSlugs)();
    return {
        paths: slugs.map((slug) => ({
            params: {
                slug,
            },
        }) || []),
        fallback: false,
    };
}
