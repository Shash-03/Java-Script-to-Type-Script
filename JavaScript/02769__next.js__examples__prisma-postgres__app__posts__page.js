"use client";
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = PostsPage;
const navigation_1 = require("next/navigation");
const react_1 = require("react");
const link_1 = __importDefault(require("next/link"));
// Disable static generation
exports.dynamic = "force-dynamic";
function PostsList() {
    const searchParams = (0, navigation_1.useSearchParams)();
    const page = parseInt(searchParams.get("page") || "1");
    const [posts, setPosts] = (0, react_1.useState)([]);
    const [totalPages, setTotalPages] = (0, react_1.useState)(1);
    const [isLoading, setIsLoading] = (0, react_1.useState)(true);
    (0, react_1.useEffect)(() => {
        async function fetchPosts() {
            setIsLoading(true);
            try {
                const res = await fetch(`/api/posts?page=${page}`);
                if (!res.ok) {
                    throw new Error("Failed to fetch posts");
                }
                const data = await res.json();
                setPosts(data.posts);
                setTotalPages(data.totalPages);
            }
            catch (error) {
                console.error("Error fetching posts:", error);
            }
            finally {
                setIsLoading(false);
            }
        }
        fetchPosts();
    }, [page]);
    return (<>
      {isLoading ? (<div className="flex items-center justify-center space-x-2 min-h-[200px]">
          <div className="w-6 h-6 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600">Loading...</p>
        </div>) : (<>
          {posts.length === 0 ? (<p className="text-gray-600">No posts available.</p>) : (<ul className="space-y-6 w-full max-w-4xl mx-auto">
              {posts.map((post) => (<li key={post.id} className="border p-6 rounded-lg shadow-md bg-white">
                  <link_1.default href={`/posts/${post.id}`} className="text-2xl font-semibold text-blue-600 hover:underline">
                    {post.title}
                  </link_1.default>
                  <p className="text-sm text-gray-500">
                    by {post.author?.name || "Anonymous"}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(post.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                    })}
                  </p>
                </li>))}
            </ul>)}

          {/* Pagination Controls */}
          <div className="flex justify-center space-x-4 mt-8">
            {page > 1 && (<link_1.default href={`/posts?page=${page - 1}`}>
                <button className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
                  Previous
                </button>
              </link_1.default>)}
            {page < totalPages && (<link_1.default href={`/posts?page=${page + 1}`}>
                <button className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
                  Next
                </button>
              </link_1.default>)}
          </div>
        </>)}
    </>);
}
function PostsPage() {
    return (<div className="min-h-screen bg-gray-50 flex flex-col items-center justify-start p-8">
      <react_1.Suspense fallback={<div className="flex items-center justify-center min-h-screen">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="ml-3 text-gray-600">Loading page...</p>
          </div>}>
        <PostsList />
      </react_1.Suspense>
    </div>);
}
