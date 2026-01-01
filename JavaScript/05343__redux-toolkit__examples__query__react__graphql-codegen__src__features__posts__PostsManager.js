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
const React = __importStar(require("react"));
const react_1 = require("@chakra-ui/react");
const md_1 = require("react-icons/md");
const GetPosts_generated_1 = require("./GetPosts.generated");
const getColorForStatus = (status) => {
    return status === 'draft'
        ? 'gray'
        : status === 'pending_review'
            ? 'orange'
            : 'green';
};
const PostList = () => {
    const [page, setPage] = React.useState(1);
    const { data, isLoading, isFetching } = (0, GetPosts_generated_1.useGetPostsQuery)({
        skip: page * 10,
        take: 10,
    });
    if (isLoading) {
        return <div>Loading</div>;
    }
    return (<react_1.Box>
      <react_1.HStack spacing="14px">
        <react_1.Button onClick={() => setPage((prev) => prev - 1)} isLoading={isFetching} disabled={page === 1}>
          <react_1.Icon as={md_1.MdArrowBack}/>
        </react_1.Button>
        <react_1.Button onClick={() => setPage((prev) => prev + 1)} isLoading={isFetching}>
          <react_1.Icon as={md_1.MdArrowForward}/>
        </react_1.Button>
        <react_1.Box>{`${page}`}</react_1.Box>
      </react_1.HStack>
      <react_1.List spacing={3} mt={6}>
        {data?.posts?.length ? (data?.posts.map(({ id, title, status }) => (<react_1.ListItem key={id}>
              <react_1.ListIcon as={md_1.MdBook} color="green.500"/> {title}{' '}
              <react_1.Badge ml="1" fontSize="0.8em" colorScheme={getColorForStatus(status)}>
                {status}
              </react_1.Badge>
            </react_1.ListItem>))) : (<react_1.ListItem>No posts :(</react_1.ListItem>)}
      </react_1.List>
    </react_1.Box>);
};
const PostsCountStat = () => {
    const { data } = (0, GetPosts_generated_1.useGetPostsQuery)({});
    return (<react_1.Stat>
      <react_1.StatLabel>Total Posts</react_1.StatLabel>
      <react_1.StatNumber>{`${data?.posts?.length || 'NA'}`}</react_1.StatNumber>
    </react_1.Stat>);
};
exports.PostsCountStat = PostsCountStat;
const PostsManager = () => {
    return (<react_1.Box>
      <react_1.Flex wrap="wrap" bg="#011627" p={4} color="white">
        <react_1.Box>
          <react_1.Heading size="xl">Manage Posts</react_1.Heading>
        </react_1.Box>
        <react_1.Spacer />
        <react_1.Box>
          <exports.PostsCountStat />
        </react_1.Box>
      </react_1.Flex>
      <react_1.Divider />
      <react_1.Box p={4}>
        <PostList />
      </react_1.Box>
    </react_1.Box>);
};
exports.PostsManager = PostsManager;
exports.default = exports.PostsManager;
