'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Page;
const link_1 = __importDefault(require("next/link"));
const react_1 = require("react");
function Page() {
    return (<>
      <h1>Home</h1>
      <ToggleVisibility>
        <link_1.default href="/link-target" legacyBehavior>
          <AnchorThatDoesRefMerging id="test-link">
            Go to /link-target
          </AnchorThatDoesRefMerging>
        </link_1.default>
      </ToggleVisibility>
    </>);
}
function ToggleVisibility({ children }) {
    const [isVisible, setIsVisible] = (0, react_1.useState)(true);
    return (<>
      <div>
        <button type="button" onClick={() => setIsVisible((prev) => !prev)}>
          {isVisible ? 'Hide content' : 'Show content'}
        </button>
      </div>
      {isVisible ? children : null}
    </>);
}
function AnchorThatDoesRefMerging({ ref, children, ...anchorProps }) {
    const customRef = (0, react_1.useCallback)((el) => {
        if (el) {
            console.log('hello friends i am here');
        }
        else {
            console.log('goodbye friends i am gone');
        }
    }, []);
    const finalRef = useBuggyRefMerge(customRef, ref ?? null);
    return (<a ref={finalRef} {...anchorProps}>
      {children}
    </a>);
}
/** A ref-merging function that doesn't account for cleanup refs (added in React 19)
 * https://react.dev/blog/2024/12/05/react-19#cleanup-functions-for-refs
 */
function useBuggyRefMerge(refA, refB) {
    return (0, react_1.useCallback)((current) => {
        for (const ref of [refA, refB]) {
            if (!ref) {
                continue;
            }
            if (typeof ref === 'object') {
                ref.current = current;
            }
            else {
                // BUG!!!
                // This would work in 18, but in 19 it can return a cleanup which will get swallowed here
                ref(current);
            }
        }
    }, [refA, refB]);
}
