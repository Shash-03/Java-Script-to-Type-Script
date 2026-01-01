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
const layout_1 = require("../../components/layout");
const Intl_1 = require("../../components/Intl");
const react_intl_1 = require("react-intl");
const createInternational_1 = require("../../lib/createInternational");
require("./css/cheatsheets.scss");
const Index = (props) => {
    const i = (0, createInternational_1.createInternational)((0, react_intl_1.useIntl)());
    return <layout_1.Layout title={i("cht_layout_title")} description={i("cht_dl_subtitle")} lang={props.pageContext.lang}>
      <nav className="navbar-sub">
        <ul className="nav">
          <li className="name hide-small"><span>{i("cht_layout_title")}</span></li>
          <li className="nav-item">
            <a style={{ padding: "0.95rem 0.5em 0.7em" }} href="/assets/typescript-cheat-sheets.zip" title="Download the zip file">{i("cht_download")}</a>
          </li>
          </ul>
      </nav>
    <div className="raised main-content-block cheatsheets">
     <h2 style={{ fontSize: "2.5rem", textAlign: "center" }}>{"TypeScript " + i("cht_layout_title")}</h2>
     <div className="row">
        <p>{i("cht_blurb_1")}</p>
        <p>{i("cht_blurb_2")}</p>
     </div>

     <div className="sheet-container">
        <a className="sheet cs-1" href={require("../../../static/images/cheatsheets/TypeScript Control Flow Analysis.png").default} title={i("cht_cfa") + " " + i("cht_layout_title")}>
            <img src={require("../../../static/images/cheatsheets/TypeScript Control Flow Analysis.png").default} alt="Control Flow Analysis Cheat Sheet"/>
            <div className="description">{i("cht_cfa")}</div>
        </a>
        <a className="sheet cs-2" href={require("../../../static/images/cheatsheets/TypeScript Interfaces.png").default} title={i("cht_interfaces") + " " + i("cht_layout_title")}>
            <img src={require("../../../static/images/cheatsheets/TypeScript Interfaces.png").default} alt="Interfaces Cheat Sheet"/>
            <div className="description">{i("cht_interfaces")}</div>

        </a>
        <a className="sheet cs-3" href={require("../../../static/images/cheatsheets/TypeScript Types.png").default} title={i("cht_types") + " " + i("cht_layout_title")}>
            <img src={require("../../../static/images/cheatsheets/TypeScript Types.png").default} alt="Types Cheat Sheet"/>
            <div className="description">{i("cht_types")}</div>
        </a>
        <a className="sheet cs-4" href={require("../../../static/images/cheatsheets/TypeScript Classes.png").default} title={i("cht_classes") + " " + i("cht_layout_title")}>
            <img src={require("../../../static/images/cheatsheets/TypeScript Classes.png").default} alt="Classes Cheat Sheet"/>
            <div className="description">{i("cht_classes")}</div>
        </a>

     </div>

        <FluidButton title={i("cht_dl_title")} subtitle={i("cht_dl_subtitle")} href="/assets/typescript-cheat-sheets.zip" icon={<svg width="15" height="27" viewBox="0 0 15 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.5 0.5V19M7.5 19L1 13M7.5 19L13 13" stroke="black" strokeWidth="1.5"/>
                <path d="M0.5 25H14.5" stroke="black" strokeWidth="4"/>
              </svg>}/>
    </div>
  </layout_1.Layout>;
};
exports.default = (props) => <Intl_1.Intl locale={props.pageContext.lang}><Index {...props}/></Intl_1.Intl>;
const FluidButton = (props) => (<a className={"fluid-button " + props.className || ""} href={props.href} onClick={props.onClick}>
      <div>
        <div className="fluid-button-title">{props.title}</div>
        <div className="fluid-button-subtitle">{props.subtitle}</div>
      </div>
      <div className="fluid-button-icon">
        {props.icon}
      </div>
    </a>);
