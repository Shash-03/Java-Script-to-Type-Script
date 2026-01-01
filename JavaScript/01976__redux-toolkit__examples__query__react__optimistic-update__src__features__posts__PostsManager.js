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
exports.PostsManager = exports.PostsCountStat = void 0;
const react_1 = require("@chakra-ui/react");
const md_1 = require("react-icons/md");
const react_2 = __importStar(require("react"));
const react_router_dom_1 = require("react-router-dom");
const posts_1 = require("../../app/services/posts");
const PostDetail_1 = require("./PostDetail");
const uuid_1 = require("uuid");
const AddPost = () => {
    const initialValue = { id: (0, uuid_1.v4)(), name: '' };
    const [post, setPost] = (0, react_2.useState)(initialValue);
    const [addPost, { isLoading }] = (0, posts_1.useAddPostMutation)();
    const handleChange = ({ target }) => {
        setPost((prev) => ({
            ...prev,
            [target.name]: target.value,
        }));
    };
    const handleAddPost = () => addPost(post).then(() => setPost(initialValue));
    return (<react_1.Flex p={5}>
      <react_1.Box flex={10}>
        <react_1.FormControl isInvalid={Boolean(post.name.length < 3 && post.name)}>
          <react_1.FormLabel htmlFor="name">Post name</react_1.FormLabel>
          <react_1.Input id="name" name="name" placeholder="Enter post name" value={post.name} onChange={handleChange}/>
        </react_1.FormControl>
      </react_1.Box>
      <react_1.Spacer />
      <react_1.Box>
        <react_1.Button mt={8} colorScheme="purple" isLoading={isLoading} onClick={handleAddPost}>
          Add Post
        </react_1.Button>
      </react_1.Box>
    </react_1.Flex>);
};
const PostList = () => {
    const { data: posts, isLoading } = (0, posts_1.useGetPostsQuery)();
    const navigate = (0, react_router_dom_1.useNavigate)();
    if (isLoading) {
        return <div>Loading</div>;
    }
    if (!posts) {
        return <div>No posts :(</div>;
    }
    return (<react_1.List spacing={3}>
      {posts.map(({ id, name }) => (<react_1.ListItem key={id} onClick={() => navigate(`/posts/${id}`)}>
          <react_1.ListIcon as={md_1.MdBook} color="green.500"/> {name}
        </react_1.ListItem>))}
    </react_1.List>);
};
const PostNameSubscribed = ({ id }) => {
    const { data, isFetching } = (0, posts_1.useGetPostQuery)(id);
    const navigate = (0, react_router_dom_1.useNavigate)();
    console.log('data', data, isFetching);
    if (!data)
        return null;
    return (<react_1.ListItem key={id} onClick={() => navigate(`/posts/${id}`)}>
      <react_1.ListIcon as={md_1.MdBook} color="green.500"/> {data.name}
    </react_1.ListItem>);
};
const PostListSubscribed = () => {
    const { data: posts, isLoading } = (0, posts_1.useGetPostsQuery)();
    if (isLoading) {
        return <div>Loading</div>;
    }
    if (!posts) {
        return <div>No posts :(</div>;
    }
    return (<react_1.List spacing={3}>
      {posts.map(({ id }) => (<PostNameSubscribed id={id} key={id}/>))}
    </react_1.List>);
};
const PostsCountStat = () => {
    const { data: posts } = (0, posts_1.useGetPostsQuery)();
    if (!posts)
        return null;
    return (<react_1.Stat>
      <react_1.StatLabel>Active Posts</react_1.StatLabel>
      <react_1.StatNumber>{posts?.length}</react_1.StatNumber>
    </react_1.Stat>);
};
exports.PostsCountStat = PostsCountStat;
const PostsManager = () => {
    return (<react_1.Box>
      <react_1.Flex bg="#011627" p={4} color="white">
        <react_1.Box>
          <react_1.Heading size="xl">Manage Posts</react_1.Heading>
        </react_1.Box>
        <react_1.Spacer />
        <react_1.Box>
          <exports.PostsCountStat />
        </react_1.Box>
      </react_1.Flex>
      <react_1.Divider />
      <AddPost />
      <react_1.Divider />
      <react_1.Flex wrap="wrap">
        <react_1.Box flex={1} borderRight="1px solid #eee">
          <react_1.Box p={4} borderBottom="1px solid #eee">
            <react_1.Heading size="sm">Posts</react_1.Heading>
          </react_1.Box>
          <react_1.Box p={4}>
            <PostList />
          </react_1.Box>
          <react_1.Box p={4} borderBottom="1px solid #eee">
            <react_1.Heading size="sm">Posts (subscribed)</react_1.Heading>
          </react_1.Box>
          <react_1.Box p={4}>
            <PostListSubscribed />
          </react_1.Box>
        </react_1.Box>
        <react_1.Box flex={2}>
          <react_router_dom_1.Routes>
            <react_router_dom_1.Route path="/posts/:id" element={<PostDetail_1.PostDetail />}/>
            <react_router_dom_1.Route path="*" element={<react_1.Center h="200px">
                  <react_1.Heading size="md">Select a post to edit!</react_1.Heading>
                </react_1.Center>}/>
          </react_router_dom_1.Routes>
        </react_1.Box>
      </react_1.Flex>
    </react_1.Box>);
};
exports.PostsManager = PostsManager;
exports.default = exports.PostsManager;
