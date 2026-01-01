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
const React = __importStar(require("react"));
const layout_1 = require("../../../components/layout");
require("../css/documentation.scss");
const Intl_1 = require("../../../components/Intl");
const createInternational_1 = require("../../../lib/createInternational");
const react_intl_1 = require("react-intl");
const QuickJump_1 = require("../../../components/QuickJump");
const documentationNavigation_1 = require("../../../lib/documentationNavigation");
const gatsby_1 = require("gatsby");
require("../css/documentation.scss");
require("../../documentation.scss");
const Index = (props) => {
    const i = (0, createInternational_1.createInternational)((0, react_intl_1.useIntl)());
    const nav = (0, documentationNavigation_1.getDocumentationNavForLanguage)(props.pageContext.lang);
    const cheatSheets = {
        id: "cheat",
        title: i("cht_layout_title"),
        oneline: i("cht_blurb_1") + ".",
        items: [
            {
                id: "1",
                title: i("cht_cfa"),
                permalink: require("../../../../static/images/cheatsheets/TypeScript Control Flow Analysis.png").default
            },
            {
                id: "2",
                title: i("cht_classes"),
                permalink: require("../../../../static/images/cheatsheets/TypeScript Classes.png").default
            },
            {
                id: "3",
                title: i("cht_interfaces"),
                permalink: require("../../../../static/images/cheatsheets/TypeScript Interfaces.png").default
            },
            {
                id: "4",
                title: i("cht_types"),
                permalink: require("../../../../static/images/cheatsheets/TypeScript Types.png").default
            },
            {
                id: "5",
                title: i("cht_dl_title"),
                permalink: "/assets/typescript-cheat-sheets.zip"
            }
        ]
    };
    const RenderItems = ({ items }) => {
        if (!items.items)
            return null;
        return items.items && items.items.map(item => {
            const path = item.permalink;
            if (item.items) {
                return <> 
          <li key={item.id}>{item.title}</li>
          <li><ul><RenderItems items={item}/></ul></li>
        </>;
            }
            else {
                return <li key={item.id}>
        {path.endsWith(".png") || path.endsWith(".zip") ?
                        <a href={path}>{item.title}</a> :
                        <gatsby_1.Link to={path}>{item.title}</gatsby_1.Link>}
       </li>;
            }
        });
    };
    return (<layout_1.Layout title={i("doc_layout_title")} description={i("doc_layout_description")} lang={props.pageContext.lang}>

      <div className="main-content-block headline" style={{ marginTop: "40px" }}>
        <h1>TypeScript Documentation</h1>
      </div>

      <div className="main-content-block container handbook-content">
        <div className="columns wide">
          {[...nav, cheatSheets].map(navRoot => {
            if (navRoot.id === "what's-new")
                return null;
            const showIntro = navRoot.id === "handbook";
            return (<div className="item raised" key={navRoot.id}>

                <h4>{navRoot.title}</h4>
                <p>{navRoot.oneline || " "}</p>

                <ul>
                  <RenderItems items={navRoot}/>
                </ul>
              </div>);
        })}
        </div>
      </div>

      <QuickJump_1.QuickJump title={i("doc_headline")} lang={props.pageContext.lang}/>
    </layout_1.Layout>);
};
exports.default = (props) => (<Intl_1.Intl locale={props.pageContext.lang}>
    <Index {...props}/>
  </Intl_1.Intl>);
