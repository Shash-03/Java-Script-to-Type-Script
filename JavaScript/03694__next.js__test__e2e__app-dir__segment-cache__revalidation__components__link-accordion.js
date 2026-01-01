'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinkAccordion = LinkAccordion;
exports.FormAccordion = FormAccordion;
exports.ManualPrefetchLinkAccordion = ManualPrefetchLinkAccordion;
const link_1 = __importDefault(require("next/link"));
const form_1 = __importDefault(require("next/form"));
const react_1 = require("react");
const navigation_1 = require("next/navigation");
function LinkAccordion({ href, children, prefetch, }) {
    const [isVisible, setIsVisible] = (0, react_1.useState)(false);
    return (<>
      <input type="checkbox" checked={isVisible} onChange={() => setIsVisible(!isVisible)} data-link-accordion={href}/>
      {isVisible ? (<link_1.default href={href} prefetch={prefetch}>
          {children}
        </link_1.default>) : (<>{children} (link is hidden)</>)}
    </>);
}
function FormAccordion({ action, children, prefetch, }) {
    const [isVisible, setIsVisible] = (0, react_1.useState)(false);
    return (<>
      <input type="checkbox" checked={isVisible} onChange={() => setIsVisible(!isVisible)} data-form-accordion={action}/>
      {isVisible ? (<form_1.default action={action} prefetch={prefetch}>
          <button>{children}</button>
        </form_1.default>) : (<>{children} (form is hidden)</>)}
    </>);
}
function ManualPrefetchLinkAccordion({ href, children, prefetch, }) {
    const [isVisible, setIsVisible] = (0, react_1.useState)(false);
    return (<>
      <input type="checkbox" checked={isVisible} onChange={() => setIsVisible(!isVisible)} data-manual-prefetch-link-accordion={href}/>
      {isVisible ? (<ManualPrefetchLink href={href} prefetch={prefetch}>
          {children}
        </ManualPrefetchLink>) : (<>{children} (form is hidden)</>)}
    </>);
}
function ManualPrefetchLink({ href, children, prefetch, }) {
    const router = (0, navigation_1.useRouter)();
    (0, react_1.useEffect)(() => {
        if (prefetch !== false) {
            // For as long as the link is mounted, poll the prefetch cache whenever
            // it's invalidated to ensure the data is fresh.
            let didUnmount = false;
            const pollPrefetch = () => {
                if (!didUnmount) {
                    router.prefetch(href, {
                        kind: 'auto',
                        onInvalidate: pollPrefetch,
                    });
                }
            };
            pollPrefetch();
            return () => {
                didUnmount = true;
            };
        }
    }, [href, prefetch, router]);
    return (<a onClick={(event) => {
            event.preventDefault();
            router.push(href);
        }} href={href}>
      {children}
    </a>);
}
