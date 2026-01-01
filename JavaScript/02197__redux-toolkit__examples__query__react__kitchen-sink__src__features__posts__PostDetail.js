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
const React = __importStar(require("react"));
const react_router_dom_1 = require("react-router-dom");
const store_1 = require("../../app/store");
const posts_1 = require("../../app/services/posts");
const pollingSlice_1 = require("../polling/pollingSlice");
const EditablePostName = ({ name: initialName, onUpdate, onCancel, loading = false, }) => {
    const [name, setName] = React.useState(initialName);
    const handleChange = ({ target: { value }, }) => setName(value);
    const handleSubmit = (e) => {
        e.preventDefault();
        onUpdate(name);
    };
    const handleCancel = () => onCancel();
    return (<div>
      <form onSubmit={handleSubmit}>
        <input type="text" onChange={handleChange} value={name} disabled={loading}/>
        <button type="submit" disabled={loading}>
          {loading ? 'Updating...' : 'Update'}
        </button>
        <button onClick={handleCancel} disabled={loading}>
          Cancel
        </button>
      </form>
    </div>);
};
const PostJsonDetail = ({ id }) => {
    const { data: post } = (0, posts_1.useGetPostQuery)(id);
    return (<div className="row" style={{ background: '#eee' }}>
      <pre>{JSON.stringify(post, null, 2)}</pre>
    </div>);
};
const PostDetail = () => {
    const { id } = (0, react_router_dom_1.useParams)();
    const navigate = (0, react_router_dom_1.useNavigate)();
    const globalPolling = (0, store_1.useTypedSelector)(pollingSlice_1.selectGlobalPollingEnabled);
    const [isEditing, setIsEditing] = React.useState(false);
    const { data: post, isFetching, isLoading, } = (0, posts_1.useGetPostQuery)(id, { pollingInterval: globalPolling ? 3000 : 0 });
    const [updatePost, { isLoading: isUpdating }] = (0, posts_1.useUpdatePostMutation)();
    const [deletePost, { isLoading: isDeleting }] = (0, posts_1.useDeletePostMutation)();
    if (isLoading) {
        return <div>Loading...</div>;
    }
    if (!post) {
        return <div>Missing post!</div>;
    }
    return (<div>
      {isEditing ? (<EditablePostName name={post.name} onUpdate={(name) => updatePost({ id, name })
                .then((result) => {
                // handle the success!
                console.log('Update Result', result);
                setIsEditing(false);
            })
                .catch((error) => console.error('Update Error', error))} onCancel={() => setIsEditing(false)} loading={isUpdating}/>) : (<React.Fragment>
          <div className="row">
            <div className="column">
              <h3>
                {post.name} {isFetching ? '...refetching' : ''}
              </h3>
            </div>
            <button onClick={() => setIsEditing(true)} disabled={isDeleting || isUpdating}>
              {isUpdating ? 'Updating...' : 'Edit'}
            </button>
            <button onClick={() => deletePost(id).then(() => navigate('/posts'))} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </React.Fragment>)}
      <PostJsonDetail id={id}/>
    </div>);
};
exports.PostDetail = PostDetail;
