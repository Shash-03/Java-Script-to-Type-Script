"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeBlock = exports.BlockQuote = exports.Heading = exports.BulletList = exports.Paragraph = exports.OrderedList = exports.ListItem = exports.DotImage = exports.TextNode = exports.DotLink = exports.Underline = exports.Strike = exports.Italic = exports.Bold = void 0;
const classnames_1 = __importDefault(require("classnames"));
const dotcms_image_1 = __importDefault(require("./dotcms-image"));
const link_1 = __importDefault(require("next/link"));
const Bold = ({ children }) => <strong>{children}</strong>;
exports.Bold = Bold;
const Italic = ({ children }) => <em>{children}</em>;
exports.Italic = Italic;
const Strike = ({ children }) => <s>{children}</s>;
exports.Strike = Strike;
const Underline = ({ children }) => <u>{children}</u>;
exports.Underline = Underline;
const DotLink = ({ attrs: { href, target }, children }) => {
    const regEx = /https?:\/\//;
    return regEx.test(href) ? (<a href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>) : (<link_1.default href={href} target={target || "_self"}>
      {children}
    </link_1.default>);
};
exports.DotLink = DotLink;
const nodeMarks = {
    link: exports.DotLink,
    bold: exports.Bold,
    underline: exports.Underline,
    italic: exports.Italic,
    strike: exports.Strike,
};
const TextNode = (props) => {
    const { marks = [], text } = props;
    const mark = marks[0] || { type: "", attrs: {} };
    const newProps = { ...props, marks: marks.slice(1) };
    const Component = nodeMarks[mark?.type];
    if (!Component) {
        return text;
    }
    return (<Component attrs={mark.attrs}>
      <exports.TextNode {...newProps}/>
    </Component>);
};
exports.TextNode = TextNode;
const DotImage = ({ attrs: { textAlign, data } }) => {
    const { asset, title } = data;
    const [imgTitle] = title.split(".");
    return (<dotcms_image_1.default objectFit="cover" style={{ textAlign: textAlign }} width="800" height="400" alt={`Cover Image for ${title}`} className={(0, classnames_1.default)("shadow-small", {
            "hover:shadow-medium transition-shadow duration-200": imgTitle,
        })} src={asset}/>);
};
exports.DotImage = DotImage;
const ListItem = ({ children }) => {
    return <li>{children}</li>;
};
exports.ListItem = ListItem;
const OrderedList = ({ children }) => {
    return <ol>{children}</ol>;
};
exports.OrderedList = OrderedList;
const Paragraph = ({ children }) => {
    return <p>{children}</p>;
};
exports.Paragraph = Paragraph;
const BulletList = ({ children }) => {
    return <ul>{children}</ul>;
};
exports.BulletList = BulletList;
const Heading = ({ level, children }) => {
    const Tag = `h${level}`;
    return <Tag>{children}</Tag>;
};
exports.Heading = Heading;
const BlockQuote = ({ children }) => {
    return <blockquote>{children}</blockquote>;
};
exports.BlockQuote = BlockQuote;
const CodeBlock = ({ language, children }) => {
    return (<pre data-language={language}>
      <code>{children}</code>
    </pre>);
};
exports.CodeBlock = CodeBlock;
