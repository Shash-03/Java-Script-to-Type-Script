"use client";
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinksComponent = void 0;
const page_module_css_1 = __importDefault(require("../page.module.css"));
const images_1 = require("../../assets/images");
const frontend_1 = require("../config/frontend");
const link_1 = __importDefault(require("next/link"));
const image_1 = __importDefault(require("next/image"));
const session_1 = __importDefault(require("supertokens-auth-react/recipe/session"));
const supertokens_auth_react_1 = __importDefault(require("supertokens-auth-react"));
const SignOutLink = (props) => {
    return (<div className={page_module_css_1.default.linksContainerLink} onClick={async () => {
            await session_1.default.signOut();
            supertokens_auth_react_1.default.redirectToAuth();
        }}>
      <image_1.default className={page_module_css_1.default.linkIcon} src={props.icon} alt={props.name}/>
      <div role={"button"}>{props.name}</div>
    </div>);
};
const LinksComponent = () => {
    const links = [
        {
            name: "Blogs",
            link: "https://supertokens.com/blog",
            icon: images_1.BlogsIcon,
        },
        {
            name: "Guides",
            link: frontend_1.recipeDetails.docsLink,
            icon: images_1.GuideIcon,
        },
        {
            name: "Sign Out",
            link: "",
            icon: images_1.SignOutIcon,
        },
    ];
    return (<div className={page_module_css_1.default.bottomLinksContainer}>
      {links.map((link) => {
            if (link.name === "Sign Out") {
                return (<SignOutLink name={link.name} link={link.link} icon={link.icon} key={link.name}/>);
            }
            return (<link_1.default href={link.link} className={page_module_css_1.default.linksContainerLink} key={link.name} target="_blank">
            <image_1.default className={page_module_css_1.default.linkIcon} src={link.icon} alt={link.name}/>
            <div role={"button"}>{link.name}</div>
          </link_1.default>);
        })}
    </div>);
};
exports.LinksComponent = LinksComponent;
