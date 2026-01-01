"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const toolkit_1 = require("@reduxjs/toolkit");
const react_router_1 = require("react-router");
const useIntersectionCallback_1 = require("../../app/useIntersectionCallback");
const infiniteScrollApi_1 = require("./infiniteScrollApi");
const selectCombinedProjects = (0, toolkit_1.createSelector)((res) => {
    return res.data;
}, data => data?.pages?.map(item => item?.projects)?.flat());
function PaginationInfScrollExample() {
    const { combinedData, hasPreviousPage, hasNextPage, 
    // data,
    error, isFetching, isLoading, isError, fetchNextPage, fetchPreviousPage, isFetchingNextPage, isFetchingPreviousPage, } = infiniteScrollApi_1.apiWithInfiniteScroll.endpoints.projectsPaginated.useInfiniteQuery(undefined, {
        selectFromResult: result => {
            return {
                ...result,
                combinedData: selectCombinedProjects(result),
            };
        },
    });
    const intersectionCallbackRef = (0, useIntersectionCallback_1.useIntersectionCallback)(fetchNextPage);
    const location = (0, react_router_1.useLocation)();
    return (<div>
      <h2>Pagination Infinite Scroll</h2>
      {isLoading ? (<p>Loading...</p>) : isError ? (<span>Error: {error.message}</span>) : null}

      <>
        <div>
          <button onClick={() => fetchPreviousPage()} disabled={!hasPreviousPage || isFetchingPreviousPage}>
            {isFetchingPreviousPage
            ? "Loading more..."
            : hasPreviousPage
                ? "Load Older"
                : "Nothing more to load"}
          </button>
        </div>
        <div style={{
            overflow: "auto",
            margin: "1rem 0px",
            height: "400px",
        }}>
          {combinedData?.map((project, index, arr) => {
            return (<div style={{
                    margin: "1em 0px",
                    border: "1px solid gray",
                    borderRadius: "5px",
                    padding: "2rem 1rem",
                    background: `hsla(${project.id * 30}, 60%, 80%, 1)`,
                }} key={project.id}>
                <div>
                  <div>{`Project ${project.id} (created at: ${project.createdAt})`}</div>
                </div>
              </div>);
        })}

          <div ref={intersectionCallbackRef}/>
        </div>
        <div>
          <button onClick={() => fetchNextPage()} disabled={!hasNextPage || isFetchingNextPage}>
            {isFetchingNextPage
            ? "Loading more..."
            : hasNextPage
                ? "Load Newer"
                : "Nothing more to load"}
          </button>
        </div>
        <div>
          {isFetching && !isFetchingPreviousPage && !isFetchingNextPage
            ? "Background Updating..."
            : null}
        </div>
      </>

      <hr />
      <react_router_1.Link to="/infinite-scroll/about" state={{ from: location.pathname }}>
        Go to another page
      </react_router_1.Link>
    </div>);
}
exports.default = PaginationInfScrollExample;
