"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = PostPage;
exports.getStaticProps = getStaticProps;
exports.getStaticPaths = getStaticPaths;
const router_1 = require("next/router");
const error_1 = __importDefault(require("next/error"));
const comment_1 = __importDefault(require("../../components/comment"));
const container_1 = __importDefault(require("../../components/container"));
const dateRelative_1 = __importDefault(require("../../lib/dateRelative"));
const getPost_1 = require("../../lib/getPost");
const markdownToHtml_1 = __importDefault(require("../../lib/markdownToHtml"));
const head_1 = __importDefault(require("next/head"));
function PostPage({ post, }) {
    const router = (0, router_1.useRouter)();
    if (!router.isFallback && !post?.slug) {
        return <error_1.default statusCode={404}/>;
    }
    return (<container_1.default>
      <head_1.default>
        <title>{post.title} | My awesome blog</title>
      </head_1.default>

      {router.isFallback ? (<div>Loading…</div>) : (<div>
          <article>
            <header>
              <h1 className="text-4xl font-bold">{post.title}</h1>
              {post.excerpt ? (<p className="mt-2 text-xl">{post.excerpt}</p>) : null}
              <time className="flex mt-2 text-gray-400">
                {(0, dateRelative_1.default)(new Date(post.date))}
              </time>
            </header>

            <div className="prose mt-10" dangerouslySetInnerHTML={{ __html: post.content }}/>
          </article>

          <comment_1.default />
        </div>)}
    </container_1.default>);
}
async function getStaticProps({ params }) {
    const post = (0, getPost_1.getPostBySlug)(params.slug, [
        "slug",
        "title",
        "excerpt",
        "date",
        "content",
    ]);
    const content = await (0, markdownToHtml_1.default)(post.content || "");
    return {
        props: {
            post: {
                ...post,
                content,
            },
        },
    };
}
async function getStaticPaths() {
    const posts = (0, getPost_1.getAllPosts)(["slug"]);
    return {
        paths: posts.map(({ slug }) => {
            return {
                params: {
                    slug,
                },
            };
        }),
        fallback: false,
    };
}
