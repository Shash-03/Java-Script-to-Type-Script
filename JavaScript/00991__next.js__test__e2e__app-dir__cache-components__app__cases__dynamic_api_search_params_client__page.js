'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Page;
const react_1 = require("react");
const getSentinelValue_1 = require("../../getSentinelValue");
function Page({ searchParams }) {
    return (<>
      <p>
        This page reads `searchParams.foo` in a client component context with a
        parent Suspense boundary.
      </p>
      <p>
        With PPR this page can be partially static because the dynamic API usage
        is inside a suspense boundary.
      </p>
      <p>
        Without PPR this page is fully dynamic because a dynamic API was used.
      </p>
      <react_1.Suspense fallback={<div id="fallback-component-one-">loading...</div>}>
        <ComponentOne searchParams={searchParams}/>
      </react_1.Suspense>
      <react_1.Suspense fallback={<Fallback>loading too...</Fallback>}>
        <ComponentTwo />
      </react_1.Suspense>
      <div id="page">{(0, getSentinelValue_1.getSentinelValue)()}</div>
    </>);
}
function ComponentOne({ searchParams }) {
    let sentinelSearch;
    const sp = (0, react_1.use)(searchParams);
    try {
        if (sp.sentinel) {
            sentinelSearch = sp.sentinel;
        }
        else {
            sentinelSearch = '~not-found~';
        }
    }
    catch (e) {
        sentinelSearch = '~thrown~';
        // swallow any throw. We should still not be static
    }
    return (<div>
      This component accessed `searchParams.sentinel`: "
      <span id="value">{sentinelSearch}</span>"
    </div>);
}
function ComponentTwo() {
    return (<>
      <div>This component didn't access any searchParams properties</div>
      <div id="inner">{(0, getSentinelValue_1.getSentinelValue)()}</div>
    </>);
}
function Fallback({ children }) {
    return children;
}
