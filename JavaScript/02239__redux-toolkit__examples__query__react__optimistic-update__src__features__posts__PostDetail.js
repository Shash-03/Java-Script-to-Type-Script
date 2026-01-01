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
exports.PostDetail = void 0;
const react_1 = __importStar(require("react"));
const react_router_dom_1 = require("react-router-dom");
const posts_1 = require("../../app/services/posts");
const react_2 = require("@chakra-ui/react");
const EditablePostName = ({ name: initialName, onUpdate, onCancel, isLoading = false, }) => {
    const [name, setName] = (0, react_1.useState)(initialName);
    const handleChange = ({ target: { value }, }) => setName(value);
    const handleUpdate = () => onUpdate(name);
    const handleCancel = () => onCancel();
    return (<react_2.Flex>
      <react_2.Box flex={10}>
        <react_2.Input type="text" onChange={handleChange} value={name} disabled={isLoading}/>
      </react_2.Box>
      <react_2.Spacer />
      <react_2.Box>
        <react_2.Stack spacing={4} direction="row" align="center">
          <react_2.Button onClick={handleUpdate} isLoading={isLoading}>
            Update
          </react_2.Button>
          <react_2.CloseButton bg="red" onClick={handleCancel} disabled={isLoading}/>
        </react_2.Stack>
      </react_2.Box>
    </react_2.Flex>);
};
const PostJsonDetail = ({ id }) => {
    const { data: post } = (0, posts_1.useGetPostQuery)(id);
    return (<react_2.Box mt={5} bg="#eee">
      <pre>{JSON.stringify(post, null, 2)}</pre>
    </react_2.Box>);
};
const PostDetail = () => {
    const { id } = (0, react_router_dom_1.useParams)();
    const navigate = (0, react_router_dom_1.useNavigate)();
    const toast = (0, react_2.useToast)();
    const [isEditing, setIsEditing] = (0, react_1.useState)(false);
    const { data: post, isLoading } = (0, posts_1.useGetPostQuery)(id);
    const [updatePost, { isLoading: isUpdating }] = (0, posts_1.useUpdatePostMutation)();
    const [deletePost, { isLoading: isDeleting }] = (0, posts_1.useDeletePostMutation)();
    if (isLoading) {
        return <div>Loading...</div>;
    }
    if (!post) {
        return (<react_2.Center h="200px">
        <react_2.Heading size="md">
          Post {id} is missing! Try reloading or selecting another post...
        </react_2.Heading>
      </react_2.Center>);
    }
    return (<react_2.Box p={4}>
      {isEditing ? (<EditablePostName name={post.name} onUpdate={async (name) => {
                try {
                    await updatePost({ id, name }).unwrap();
                }
                catch {
                    toast({
                        title: 'An error occurred',
                        description: "We couldn't save your changes, try again!",
                        status: 'error',
                        duration: 2000,
                        isClosable: true,
                    });
                }
                finally {
                    setIsEditing(false);
                }
            }} onCancel={() => setIsEditing(false)} isLoading={isUpdating}/>) : (<react_2.Flex>
          <react_2.Box>
            <react_2.Heading size="md">{post.name}</react_2.Heading>
          </react_2.Box>
          <react_2.Spacer />
          <react_2.Box>
            <react_2.Stack spacing={4} direction="row" align="center">
              <react_2.Button onClick={() => setIsEditing(true)} disabled={isDeleting || isUpdating}>
                {isUpdating ? 'Updating...' : 'Edit'}
              </react_2.Button>
              <react_2.Button onClick={() => deletePost(id).then(() => navigate('/posts'))} disabled={isDeleting} colorScheme="red">
                {isDeleting ? 'Deleting...' : 'Delete'}
              </react_2.Button>
            </react_2.Stack>
          </react_2.Box>
        </react_2.Flex>)}
      <PostJsonDetail id={post.id}/>
    </react_2.Box>);
};
exports.PostDetail = PostDetail;
