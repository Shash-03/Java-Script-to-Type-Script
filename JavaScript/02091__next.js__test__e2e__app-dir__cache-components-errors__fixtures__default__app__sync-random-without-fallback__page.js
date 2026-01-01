"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Page;
const react_1 = require("react");
const indirection_1 = require("./indirection");
async function Page(props) {
    return (<>
      <p>
        This page accesses Math.random() while prerendering and does so before
        something that is not wrapped in a Suspense boundary has finished
        rendering
      </p>
      <react_1.Suspense fallback={<Fallback />}>
        <indirection_1.IndirectionOne>
          <RandomReadingComponent />
        </indirection_1.IndirectionOne>
      </react_1.Suspense>
      <indirection_1.IndirectionTwo>
        <LongRunningComponent />
      </indirection_1.IndirectionTwo>
      <indirection_1.IndirectionThree>
        <ShortRunningComponent />
      </indirection_1.IndirectionThree>
    </>);
}
function getRandomNumber() {
    return Math.random();
}
function RandomReadingComponent() {
    if (typeof window === 'undefined') {
        (0, react_1.use)(new Promise((r) => process.nextTick(r)));
    }
    const random = getRandomNumber();
    return (<div>
      <span id="rand">{random}</span>
    </div>);
}
function LongRunningComponent() {
    if (typeof window === 'undefined') {
        (0, react_1.use)(new Promise((r) => process.nextTick(async () => {
            await 1;
            process.nextTick(r);
        })));
    }
    return (<div>
      this component took a long time to resolve (but still before the
      cacheComponents cutoff). It might not be done before the Math.random()
      access happens.
    </div>);
}
function ShortRunningComponent() {
    return (<div>
      This component runs quickly (in a microtask). It should be finished before
      the Math.random() access happens.
    </div>);
}
function Fallback() {
    return <div data-fallback="">loading...</div>;
}
