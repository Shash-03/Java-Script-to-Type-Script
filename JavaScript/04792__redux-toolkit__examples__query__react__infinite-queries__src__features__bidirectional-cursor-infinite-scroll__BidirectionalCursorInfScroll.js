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
const react_1 = __importStar(require("react"));
const react_router_1 = require("react-router");
const useIntersectionCallback_1 = require("../../app/useIntersectionCallback");
const infiniteScrollApi_1 = require("./infiniteScrollApi");
const limit = 10;
function BidirectionalCursorInfScroll({ startingProject = { id: 25 } }) {
    const { hasPreviousPage, hasNextPage, data, error, isFetching, isLoading, isError, fetchNextPage, fetchPreviousPage, isFetchingNextPage, isFetchingPreviousPage, } = infiniteScrollApi_1.apiWithInfiniteScroll.endpoints.getProjectsBidirectionalCursor.useInfiniteQuery(limit, {
        initialPageParam: {
            around: startingProject.id,
            limit,
        },
    });
    const beforeRef = (0, useIntersectionCallback_1.useIntersectionCallback)(fetchPreviousPage);
    const afterRef = (0, useIntersectionCallback_1.useIntersectionCallback)(fetchNextPage);
    const location = (0, react_router_1.useLocation)();
    const startingProjectRef = (0, react_1.useRef)(null);
    const [hasCentered, setHasCentered] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        if (hasCentered)
            return;
        const startingElement = startingProjectRef.current;
        if (startingElement) {
            startingElement.scrollIntoView({
                behavior: "auto",
                block: "center",
            });
            setHasCentered(true);
        }
    }, [data?.pages, hasCentered]);
    return (<div>
      <h2>Bidirectional Cursor-Based Infinite Scroll</h2>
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
          <div ref={beforeRef}/>
          {data?.pages.map(page => (<react_1.default.Fragment key={page.pageInfo?.endCursor}>
              {page.projects.map((project, index, arr) => {
                return (<div style={{
                        margin: "1em 0px",
                        border: "1px solid gray",
                        borderRadius: "5px",
                        padding: "2rem 1rem",
                        background: `hsla(${project.id * 30}, 60%, 80%, 1)`,
                    }} key={project.id} ref={project.id === startingProject.id
                        ? startingProjectRef
                        : null}>
                    <div>{`Project ${project.id} (created at: ${project.createdAt})`}</div>
                    <div>{`Server Time: ${page.serverTime}`}</div>
                  </div>);
            })}
            </react_1.default.Fragment>))}
          <div ref={afterRef}/>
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
exports.default = BidirectionalCursorInfScroll;
