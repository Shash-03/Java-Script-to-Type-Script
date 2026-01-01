"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.styles = void 0;
exports.ErrorOverlayPagination = ErrorOverlayPagination;
const react_1 = require("react");
const left_arrow_1 = require("../../../icons/left-arrow");
const right_arrow_1 = require("../../../icons/right-arrow");
function ErrorOverlayPagination({ runtimeErrors, activeIdx, onActiveIndexChange, }) {
    const handlePrevious = (0, react_1.useCallback)(() => (0, react_1.startTransition)(() => {
        if (activeIdx > 0) {
            onActiveIndexChange(Math.max(0, activeIdx - 1));
        }
    }), [activeIdx, onActiveIndexChange]);
    const handleNext = (0, react_1.useCallback)(() => (0, react_1.startTransition)(() => {
        if (activeIdx < runtimeErrors.length - 1) {
            onActiveIndexChange(Math.max(0, Math.min(runtimeErrors.length - 1, activeIdx + 1)));
        }
    }), [activeIdx, runtimeErrors.length, onActiveIndexChange]);
    const buttonLeft = (0, react_1.useRef)(null);
    const buttonRight = (0, react_1.useRef)(null);
    const [nav, setNav] = (0, react_1.useState)(null);
    const onNav = (0, react_1.useCallback)((el) => {
        setNav(el);
    }, []);
    (0, react_1.useEffect)(() => {
        if (nav == null) {
            return;
        }
        const root = nav.getRootNode();
        const d = self.document;
        function handler(e) {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                e.stopPropagation();
                handlePrevious && handlePrevious();
            }
            else if (e.key === 'ArrowRight') {
                e.preventDefault();
                e.stopPropagation();
                handleNext && handleNext();
            }
        }
        root.addEventListener('keydown', handler);
        if (root !== d) {
            d.addEventListener('keydown', handler);
        }
        return function () {
            root.removeEventListener('keydown', handler);
            if (root !== d) {
                d.removeEventListener('keydown', handler);
            }
        };
    }, [nav, handleNext, handlePrevious]);
    // Unlock focus for browsers like Firefox, that break all user focus if the
    // currently focused item becomes disabled.
    (0, react_1.useEffect)(() => {
        if (nav == null) {
            return;
        }
        const root = nav.getRootNode();
        // Always true, but we do this for TypeScript:
        if (root instanceof ShadowRoot) {
            const a = root.activeElement;
            if (activeIdx === 0) {
                if (buttonLeft.current && a === buttonLeft.current) {
                    buttonLeft.current.blur();
                }
            }
            else if (activeIdx === runtimeErrors.length - 1) {
                if (buttonRight.current && a === buttonRight.current) {
                    buttonRight.current.blur();
                }
            }
        }
    }, [nav, activeIdx, runtimeErrors.length]);
    return (<nav className="error-overlay-pagination dialog-exclude-closing-from-outside-click" ref={onNav}>
      <button ref={buttonLeft} type="button" disabled={activeIdx === 0} aria-disabled={activeIdx === 0} onClick={handlePrevious} data-nextjs-dialog-error-previous className="error-overlay-pagination-button">
        <left_arrow_1.LeftArrow title="previous" className="error-overlay-pagination-button-icon"/>
      </button>
      <div className="error-overlay-pagination-count">
        <span data-nextjs-dialog-error-index={activeIdx}>{activeIdx + 1}/</span>
        <span data-nextjs-dialog-header-total-count>
          {/* Display 1 out of 1 if there are no errors (e.g. for build errors). */}
          {runtimeErrors.length || 1}
        </span>
      </div>
      <button ref={buttonRight} type="button" 
    // If no errors or the last error is active, disable the button.
    disabled={activeIdx >= runtimeErrors.length - 1} aria-disabled={activeIdx >= runtimeErrors.length - 1} onClick={handleNext} data-nextjs-dialog-error-next className="error-overlay-pagination-button">
        <right_arrow_1.RightArrow title="next" className="error-overlay-pagination-button-icon"/>
      </button>
    </nav>);
}
exports.styles = `
  .error-overlay-pagination {
    -webkit-font-smoothing: antialiased;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    width: fit-content;
  }

  .error-overlay-pagination-count {
    color: var(--color-gray-900);
    text-align: center;
    font-size: var(--size-14);
    font-weight: 500;
    line-height: var(--size-16);
    font-variant-numeric: tabular-nums;
  }

  .error-overlay-pagination-button {
    display: flex;
    justify-content: center;
    align-items: center;

    width: var(--size-24);
    height: var(--size-24);
    background: var(--color-gray-300);
    flex-shrink: 0;

    border: none;
    border-radius: var(--rounded-full);

    svg {
      width: var(--size-16);
      height: var(--size-16);
    }

    &:focus-visible {
      outline: var(--focus-ring);
    }

    &:not(:disabled):active {
      background: var(--color-gray-500);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  .error-overlay-pagination-button-icon {
    color: var(--color-gray-1000);
  }
`;
