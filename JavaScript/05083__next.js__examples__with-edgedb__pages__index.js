"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getServerSideProps = void 0;
const react_1 = __importDefault(require("react"));
const Layout_1 = __importDefault(require("../components/Layout"));
const Post_1 = __importDefault(require("../components/Post"));
const client_1 = require("../client");
const Blog = (props) => {
    return (<Layout_1.default>
      <div className="page">
        <h1>Published posts</h1>
        <main>
          {props.feed.length ? (props.feed.map((post) => (<div key={post.id} className="post">
                <Post_1.default post={post}/>
              </div>))) : (<p>No blog posts yet.</p>)}
        </main>
      </div>
      <style jsx>{`
        .post {
          transition: box-shadow 0s ease-in;
          border: 2px solid #eee;
          border-radius: 8px;
        }

        .post:hover {
          box-shadow: 0px 2px 8px #ccc;
          border: 2px solid #727272;
        }

        .post + .post {
          margin-top: 1rem;
        }
      `}</style>
    </Layout_1.default>);
};
const getServerSideProps = async () => {
    const feed = await client_1.e
        .select(client_1.e.Post, (post) => ({
        id: true,
        title: true,
        content: true,
        authorName: true,
        publishedISO: true,
        filter: client_1.e.op("exists", post.published),
    }))
        .run(client_1.client);
    return {
        props: { feed },
    };
};
exports.getServerSideProps = getServerSideProps;
exports.default = Blog;
