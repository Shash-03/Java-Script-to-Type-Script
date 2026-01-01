"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Animated = exports.ComponentSelectorsExtended = exports.BasicExtended = exports.Pink = exports.Combined = exports.Basic = exports.bounce = exports.hoverStyles = exports.basicStyles = exports.globalStyles = void 0;
const react_1 = require("@emotion/react");
const styled_1 = __importDefault(require("@emotion/styled"));
exports.globalStyles = (<react_1.Global styles={(0, react_1.css) `
      html,
      body {
        padding: 3rem 1rem;
        margin: 0;
        background: papayawhip;
        min-height: 100%;
        font-family: Helvetica, Arial, sans-serif;
        font-size: 24px;
      }
    `}/>);
exports.basicStyles = (0, react_1.css)({
    backgroundColor: "white",
    color: "cornflowerblue",
    border: "1px solid lightgreen",
    borderRight: "none",
    borderBottom: "none",
    boxShadow: "5px 5px 0 0 lightgreen, 10px 10px 0 0 lightyellow",
    transition: "all 0.1s linear",
    margin: "3rem 0",
    padding: "1rem 0.5rem",
});
exports.hoverStyles = (0, react_1.css) `
  &:hover {
    color: white;
    background-color: lightgray;
    border-color: aqua;
    box-shadow:
      -15px -15px 0 0 aqua,
      -30px -30px 0 0 cornflowerblue;
  }
`;
exports.bounce = (0, react_1.keyframes) `
  from {
    transform: scale(1.01);
  }
  to {
    transform: scale(0.99);
  }
`;
exports.Basic = styled_1.default.div `
  ${exports.basicStyles};
`;
exports.Combined = styled_1.default.div `
  ${exports.basicStyles};
  ${exports.hoverStyles};
  & code {
    background-color: linen;
  }
`;
exports.Pink = (0, styled_1.default)(exports.Basic)({
    color: "hotpink",
});
exports.BasicExtended = (0, styled_1.default)(exports.Basic, {
    shouldForwardProp: (propertyName) => !propertyName.startsWith("$"),
}) ``;
exports.ComponentSelectorsExtended = styled_1.default.div `
  ${exports.BasicExtended} {
    color: green;
  }
  box-shadow: -5px -5px 0 0 green;
`;
exports.Animated = styled_1.default.div `
  ${exports.basicStyles};
  ${exports.hoverStyles};
  & code {
    background-color: linen;
  }
  animation: ${({ animation }) => animation} 0.2s infinite ease-in-out alternate;
`;
