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
exports.DevToolsHeader = DevToolsHeader;
const react_1 = __importStar(require("react"));
const context_1 = require("../../../../menu/context");
const css_1 = require("../../../../utils/css");
function DevToolsHeader({ title, children, ref, }) {
    const { setPanel } = (0, context_1.usePanelRouterContext)();
    const buttonRef = (0, react_1.useRef)(null);
    (0, react_1.useLayoutEffect)(() => {
        buttonRef.current?.focus();
    }, []);
    return (<div style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 20px',
            userSelect: 'none',
            WebkitUserSelect: 'none',
            borderBottom: '1px solid var(--color-gray-alpha-400)',
        }} ref={ref}>
      <h3 style={{
            margin: 0,
            fontSize: '14px',
            color: 'var(--color-text-primary)',
            fontWeight: 'normal',
        }}>
        {title}
      </h3>
      {children}
      <button ref={buttonRef} id="_next-devtools-panel-close" className="dev-tools-info-close-button" onClick={() => {
            setPanel('panel-selector');
        }} aria-label="Close devtools panel" style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '4px',
            color: 'var(--color-gray-900)',
        }}>
        <XIcon />
      </button>
      <style>{(0, css_1.css) `
        .dev-tools-info-close-button:focus-visible {
          outline: var(--focus-ring);
        }
      `}</style>
    </div>);
}
function XIcon({ size = 22 }) {
    return (<svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18"/>
      <path d="m6 6 12 12"/>
    </svg>);
}
