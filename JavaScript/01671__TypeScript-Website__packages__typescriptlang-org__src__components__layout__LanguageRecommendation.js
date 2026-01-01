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
exports.OpenInMyLangQuickJump = exports.LanguageRecommendations = void 0;
const react_1 = __importStar(require("react"));
require("./Sidebar.scss");
const inYourLanguage_1 = require("../../copy/inYourLanguage");
const hasLocalStorage_1 = require("../../lib/hasLocalStorage");
const allPages_1 = require("../../__generated__/allPages");
const getLocaleVersionOfPage = () => {
    // @ts-ignore 
    const userLocale = navigator.language || navigator.userLanguage || "en-UK";
    const userLang = userLocale.split("-")[0];
    const thisPaths = location.pathname.split("/");
    // / -> /es
    if (thisPaths.length === 0) {
        return "/" + userLocale;
    }
    const isEnglishPath = thisPaths[1].length !== 2;
    // /play -> /zh/play
    if (isEnglishPath) {
        return "/" + userLang + location.pathname;
    }
    // /zh/play -> /es/play
    thisPaths[1] = userLang;
    // Drop any preceding /s
    if (thisPaths[thisPaths.length - 1] === "")
        thisPaths.pop();
    return thisPaths.join("/");
};
const LanguageRecommendations = (props) => {
    (0, react_1.useEffect)(() => {
        // Don't mess with the mobile UI
        const isSmall = window.innerWidth < 800;
        if (isSmall)
            return;
        const suppressed = hasLocalStorage_1.hasLocalStorage && localStorage.getItem("dont-recommend-translate");
        let localePath = getLocaleVersionOfPage();
        if (localePath.startsWith("/en")) {
            localePath = localePath.slice(3);
        }
        // Heh, ignore dt urls
        if (localePath.startsWith("/dt"))
            return;
        if (localePath === "")
            localePath = "/";
        if (localePath === location.pathname)
            return;
        const doesPageExist = allPages_1.allFiles.find(f => f === localePath || f + "/" === localePath);
        if (!doesPageExist)
            return;
        //@ts-ignore
        const userLocale = navigator.language || navigator.userLanguage || "en-UK";
        const userLang = userLocale.split("-")[0];
        const lang = inYourLanguage_1.inYourLanguage[userLang] || inYourLanguage_1.inYourLanguage["todo"];
        // Show the top nav anchor for in your language
        const quickJump = document.getElementById("my-lang-quick-jump");
        const quickJumpA = quickJump.firstElementChild;
        quickJumpA.textContent = lang.shorthand !== "In xx" ? lang.shorthand : `In ${userLang}`;
        quickJumpA.href = localePath;
        quickJump.title = lang.body;
        quickJump.style.display = "inline-block";
        // Adding the LI somehow makes the search bump up by 2px
        const search = document.getElementById("search-form");
        search.style.position = "relative";
        search.style.top = "-2px";
        // Allow not showing the popout
        if (suppressed)
            return;
        document.getElementById("language-recommendation-p").textContent = lang.body;
        const open = document.getElementById("language-recommendation-open");
        open.textContent = lang.open;
        open.onclick = () => document.location.pathname = localePath;
        const cancel = document.getElementById("language-recommendation-no-more");
        cancel.textContent = lang.cancel;
        cancel.onclick = () => {
            hasLocalStorage_1.hasLocalStorage && localStorage.setItem("dont-recommend-translate", "true");
            document.getElementById("language-recommendation").style.display = "none";
        };
        document.getElementById("language-recommendation").style.display = "block";
    }, []);
    return (<div className="page-popup" id="language-recommendation" style={{ display: "none" }}>
      <p id="language-recommendation-p">MSG</p>
      <div>
        <button className="first" id="language-recommendation-open"></button>
        <button id="language-recommendation-no-more"></button>
      </div>
    </div>);
};
exports.LanguageRecommendations = LanguageRecommendations;
const OpenInMyLangQuickJump = () => <div id="my-lang-quick-jump" style={{ display: "none" }} className="nav-item"><a href=''>in En</a></div>;
exports.OpenInMyLangQuickJump = OpenInMyLangQuickJump;
