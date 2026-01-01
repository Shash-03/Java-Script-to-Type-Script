"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.metadata = exports.revalidate = void 0;
exports.default = RootLayout;
require("./globals.css");
const link_1 = __importDefault(require("next/link"));
const gql_1 = require("../gql");
const grafbase_1 = require("../lib/grafbase");
exports.revalidate = 0;
exports.metadata = {
    title: "Grafbase + Next.js",
    description: "Grafbase + Next.js",
};
const GetAllPostsDocument = (0, gql_1.graphql)(/* GraphQL */ `
  query GetAllPosts($first: Int!) {
    postCollection(first: $first) {
      edges {
        node {
          id
          title
          slug
        }
      }
    }
  }
`);
async function RootLayout({ children, }) {
    const { postCollection } = await grafbase_1.grafbase.request(GetAllPostsDocument, {
        first: 50,
    });
    return (<html lang="en">
      <body>
        <div className="flex">
          <nav className="w-[350px] flex flex-col justify-between h-screen overflow-y-auto bg-gray-100">
            <ul className="p-8 space-y-2">
              <li className="mb-6">
                <link_1.default href="/" className="py-2 rounded-md shadow-sm block px-3 text-gray-600 hover:text-gray-800 transition bg-white">
                  Home
                </link_1.default>
              </li>
              <li className="px-3 py-2 uppercase text-xs text-gray-800 font-semibold">
                Posts
              </li>
              {postCollection?.edges?.map((edge) => edge?.node ? (<li key={edge.node.id}>
                    <link_1.default href={`/posts/${edge.node.slug}`} className="py-2 rounded-md shadow-sm block px-3 text-gray-600 hover:text-gray-800 transition bg-white">
                      {edge.node.title}
                    </link_1.default>
                  </li>) : null)}
              <li>
                <link_1.default href="/posts/not-found" className="py-2 rounded-md shadow-sm block px-3 text-gray-600 hover:text-gray-800 transition bg-white">
                  Show 404 page
                </link_1.default>
              </li>
            </ul>
          </nav>
          <main className="flex-1 p-6 md:p-24">
            <div className="max-w-3xl mx-auto">
              <div className="prose max-w-none">{children}</div>
            </div>
          </main>
        </div>
      </body>
    </html>);
}
