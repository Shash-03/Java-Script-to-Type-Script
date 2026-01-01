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
exports.Default = void 0;
const react_1 = __importStar(require("react"));
const sitecore_jss_nextjs_1 = require("@sitecore-jss/sitecore-jss-nextjs");
const getNavigationText = function (props) {
    let text;
    if (props.fields.NavigationTitle) {
        text = <sitecore_jss_nextjs_1.Text field={props.fields.NavigationTitle}/>;
    }
    else if (props.fields.Title) {
        text = <sitecore_jss_nextjs_1.Text field={props.fields.Title}/>;
    }
    else {
        text = props.fields.DisplayName;
    }
    return text;
};
const getLinkTitle = (props) => {
    let title;
    if (props.fields.NavigationTitle?.value) {
        title = props.fields.NavigationTitle.value.toString();
    }
    else if (props.fields.Title?.value) {
        title = props.fields.Title.value.toString();
    }
    else {
        title = props.fields.DisplayName;
    }
    return title;
};
const getLinkField = (props) => ({
    value: {
        href: props.fields.Href,
        title: getLinkTitle(props),
        querystring: props.fields.Querystring,
    },
});
const NavigationList = (props) => {
    const { sitecoreContext } = (0, sitecore_jss_nextjs_1.useSitecoreContext)();
    let children = [];
    if (props.fields.Children && props.fields.Children.length) {
        children = props.fields.Children.map((element, index) => (<NavigationList key={`${index}${element.Id}`} fields={element} handleClick={props.handleClick} relativeLevel={props.relativeLevel + 1}/>));
    }
    return (<li className={props.fields.Styles.concat("rel-level" + props.relativeLevel).join(" ")} key={props.fields.Id} tabIndex={0}>
      <div className="navigation-title">
        <sitecore_jss_nextjs_1.Link field={getLinkField(props)} editable={sitecoreContext.pageEditing} onClick={props.handleClick}>
          {getNavigationText(props)}
        </sitecore_jss_nextjs_1.Link>
      </div>
      {children.length > 0 ? <ul className="clearfix">{children}</ul> : null}
    </li>);
};
const Default = (props) => {
    const [isOpenMenu, openMenu] = (0, react_1.useState)(false);
    const { sitecoreContext } = (0, sitecore_jss_nextjs_1.useSitecoreContext)();
    const styles = props.params != null
        ? `${props.params.GridParameters ?? ""} ${props.params.Styles ?? ""}`.trimEnd()
        : "";
    const id = props.params != null ? props.params.RenderingIdentifier : null;
    if (!Object.values(props.fields).length) {
        return (<div className={`component navigation ${styles}`} id={id ? id : undefined}>
        <div className="component-content">[Navigation]</div>
      </div>);
    }
    const handleToggleMenu = (event, flag) => {
        if (event && sitecoreContext?.pageEditing) {
            event.preventDefault();
        }
        if (flag !== undefined) {
            return openMenu(flag);
        }
        openMenu(!isOpenMenu);
    };
    const list = Object.values(props.fields)
        .filter((element) => element)
        .map((element, key) => (<NavigationList key={`${key}${element.Id}`} fields={element} handleClick={(event) => handleToggleMenu(event, false)} relativeLevel={1}/>));
    return (<div className={`component navigation ${styles}`} id={id ? id : undefined}>
      <label className="menu-mobile-navigate-wrapper">
        <input type="checkbox" className="menu-mobile-navigate" checked={isOpenMenu} onChange={() => handleToggleMenu()}/>
        <div className="menu-humburger"/>
        <div className="component-content">
          <nav>
            <ul className="clearfix">{list}</ul>
          </nav>
        </div>
      </label>
    </div>);
};
exports.Default = Default;
