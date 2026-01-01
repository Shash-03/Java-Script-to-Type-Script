// app/page.tsx
"use client"; // Required for client-side rendering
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = IndexPage;
const react_1 = require("react");
const Header_1 = __importDefault(require("./_components/Header")); // Adjust the path based on your directory structure
const dynamic_1 = __importDefault(require("next/dynamic"));
const DynamicComponent1 = (0, dynamic_1.default)(() => Promise.resolve().then(() => __importStar(require("./_components/hello1"))));
const DynamicComponent2WithCustomLoading = (0, dynamic_1.default)(() => Promise.resolve().then(() => __importStar(require("./_components/hello2"))), { loading: () => <p>Loading caused by client page transition ...</p> });
const DynamicComponent3WithNoSSR = (0, dynamic_1.default)(() => Promise.resolve().then(() => __importStar(require("./_components/hello3"))), { loading: () => <p>Loading ...</p>, ssr: false });
const DynamicComponent4 = (0, dynamic_1.default)(() => Promise.resolve().then(() => __importStar(require("./_components/hello4"))));
const DynamicComponent5 = (0, dynamic_1.default)(() => Promise.resolve().then(() => __importStar(require("./_components/hello5"))));
const names = ["Tim", "Joe", "Bel", "Max", "Lee"];
function IndexPage() {
    const [showMore, setShowMore] = (0, react_1.useState)(false);
    const [falsyField] = (0, react_1.useState)(false);
    const [results, setResults] = (0, react_1.useState)();
    return (<div>
      <Header_1.default />

      {/* Load immediately, but in a separate bundle */}
      <DynamicComponent1 />

      {/* Show a progress indicator while loading */}
      <DynamicComponent2WithCustomLoading />

      {/* Load only on the client side */}
      <DynamicComponent3WithNoSSR />

      {/* This component will never be loaded */}
      {falsyField && <DynamicComponent4 />}

      {/* Load on demand */}
      {showMore && <DynamicComponent5 />}
      <button onClick={() => setShowMore(!showMore)}>Toggle Show More</button>

      {/* Load library on demand */}
      <div style={{ marginTop: "1rem" }}>
        <input type="text" placeholder="Search" onChange={async (e) => {
            const { value } = e.currentTarget;
            // Dynamically load fuse.js
            const Fuse = (await Promise.resolve().then(() => __importStar(require("fuse.js")))).default;
            const fuse = new Fuse(names);
            setResults(fuse.search(value));
        }}/>
        <pre>Results: {JSON.stringify(results, null, 2)}</pre>
      </div>
    </div>);
}
