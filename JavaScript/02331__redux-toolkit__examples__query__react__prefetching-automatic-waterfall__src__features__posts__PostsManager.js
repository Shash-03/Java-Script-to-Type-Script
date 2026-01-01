"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostsManager = exports.PostsCountStat = void 0;
const react_1 = require("react");
const react_2 = require("@chakra-ui/react");
const md_1 = require("react-icons/md");
const posts_1 = require("../../app/services/posts");
const getColorForStatus = (status) => {
    return status === 'draft'
        ? 'gray'
        : status === 'pending_review'
            ? 'orange'
            : 'green';
};
const PostList = () => {
    const [page, setPage] = (0, react_1.useState)(1);
    const [hasPrefetchedAll, setHasPrefetchedAll] = (0, react_1.useState)(false);
    const { data: posts, isLoading, isFetching } = (0, posts_1.useListPostsQuery)(page);
    const prefetchPage = (0, posts_1.usePrefetch)('listPosts');
    const prefetchNext = (0, react_1.useCallback)(() => {
        prefetchPage(page + 1);
    }, [prefetchPage, page]);
    (0, react_1.useEffect)(() => {
        if (!hasPrefetchedAll) {
            if (posts && posts.total_pages > 1) {
                ;
                [...new Array(posts.total_pages)].forEach((page, index) => {
                    if (index >= posts.total_pages)
                        return;
                    prefetchPage(index + 1, { force: true });
                });
                setHasPrefetchedAll(true);
            }
        }
    }, [posts, page, prefetchPage, hasPrefetchedAll]);
    if (isLoading) {
        return <div>Loading</div>;
    }
    if (!posts?.data) {
        return <div>No posts :(</div>;
    }
    return (<react_2.Box>
      <react_2.HStack spacing="14px">
        <react_2.Button onClick={() => setPage((prev) => prev - 1)} isLoading={isFetching} disabled={page === 1}>
          <react_2.Icon as={md_1.MdArrowBack}/>
        </react_2.Button>
        <react_2.Button onClick={() => setPage((prev) => prev + 1)} isLoading={isFetching} disabled={page === posts.total_pages} onMouseEnter={prefetchNext}>
          <react_2.Icon as={md_1.MdArrowForward}/>
        </react_2.Button>
        <react_2.Box>{`${page} / ${posts.total_pages}`}</react_2.Box>
      </react_2.HStack>
      <react_2.List spacing={3} mt={6}>
        {posts?.data.map(({ id, title, status }) => (<react_2.ListItem key={id}>
            <react_2.ListIcon as={md_1.MdBook} color="green.500"/> {title}{' '}
            <react_2.Badge ml="1" fontSize="0.8em" colorScheme={getColorForStatus(status)}>
              {status}
            </react_2.Badge>
          </react_2.ListItem>))}
      </react_2.List>
    </react_2.Box>);
};
const PostsCountStat = () => {
    const { data: posts } = (0, posts_1.useListPostsQuery)();
    return (<react_2.Stat>
      <react_2.StatLabel>Total Posts</react_2.StatLabel>
      <react_2.StatNumber>{`${posts?.total || 'NA'}`}</react_2.StatNumber>
    </react_2.Stat>);
};
exports.PostsCountStat = PostsCountStat;
const PostsManager = () => {
    return (<react_2.Box>
      <react_2.Flex wrap="wrap" bg="#011627" p={4} color="white">
        <react_2.Box>
          <react_2.Heading size="xl">Manage Posts</react_2.Heading>
        </react_2.Box>
        <react_2.Spacer />
        <react_2.Box>
          <exports.PostsCountStat />
        </react_2.Box>
      </react_2.Flex>
      <react_2.Divider />
      <react_2.Box p={4}>
        <PostList />
      </react_2.Box>
    </react_2.Box>);
};
exports.PostsManager = PostsManager;
exports.default = exports.PostsManager;
