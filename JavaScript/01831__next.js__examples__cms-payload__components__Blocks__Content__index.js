"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContentBlock = void 0;
const react_1 = __importDefault(require("react"));
const css_grid_1 = require("@faceless-ui/css-grid");
const RichText_1 = __importDefault(require("../../RichText"));
const Gutter_1 = require("../../Gutter");
const Link_1 = require("../../Link");
const index_module_scss_1 = __importDefault(require("./index.module.scss"));
const Columns = ({ layout, columnOne, columnTwo, columnThree, }) => {
    switch (layout) {
        case "oneColumn": {
            return (<css_grid_1.Cell cols={9} colsM={4}>
          <RichText_1.default content={columnOne.richText}/>
          {columnOne.enableLink && (<Link_1.CMSLink className={index_module_scss_1.default.link} {...columnOne.link}/>)}
        </css_grid_1.Cell>);
        }
        case "halfAndHalf":
        case "twoThirdsOneThird": {
            let col1Cols = 6;
            let col2Cols = 6;
            if (layout === "twoThirdsOneThird") {
                col1Cols = 8;
                col2Cols = 4;
            }
            return (<react_1.default.Fragment>
          <css_grid_1.Cell cols={col1Cols} colsM={4}>
            <RichText_1.default content={columnOne.richText}/>
            {columnOne.enableLink && (<Link_1.CMSLink className={index_module_scss_1.default.link} {...columnOne.link}/>)}
          </css_grid_1.Cell>
          <css_grid_1.Cell cols={col2Cols} colsM={4}>
            <RichText_1.default content={columnTwo.richText}/>
            {columnTwo.enableLink && (<Link_1.CMSLink className={index_module_scss_1.default.link} {...columnTwo.link}/>)}
          </css_grid_1.Cell>
        </react_1.default.Fragment>);
        }
        case "threeColumns": {
            return (<react_1.default.Fragment>
          <css_grid_1.Cell cols={4} colsM={4}>
            <RichText_1.default content={columnOne.richText}/>
            {columnOne.enableLink && (<Link_1.CMSLink className={index_module_scss_1.default.link} {...columnOne.link}/>)}
          </css_grid_1.Cell>
          <css_grid_1.Cell cols={4} colsM={4}>
            <RichText_1.default content={columnTwo.richText}/>
            {columnTwo.enableLink && (<Link_1.CMSLink className={index_module_scss_1.default.link} {...columnTwo.link}/>)}
          </css_grid_1.Cell>
          <css_grid_1.Cell cols={4} colsM={4}>
            <RichText_1.default content={columnThree.richText}/>
            {columnThree.enableLink && (<Link_1.CMSLink className={index_module_scss_1.default.link} {...columnThree.link}/>)}
          </css_grid_1.Cell>
        </react_1.default.Fragment>);
        }
        default:
            break;
    }
    return null;
};
const ContentBlock = (props) => {
    return (<Gutter_1.Gutter className={index_module_scss_1.default.mediaBlock}>
      <css_grid_1.Grid>
        <Columns {...props}/>
      </css_grid_1.Grid>
    </Gutter_1.Gutter>);
};
exports.ContentBlock = ContentBlock;
