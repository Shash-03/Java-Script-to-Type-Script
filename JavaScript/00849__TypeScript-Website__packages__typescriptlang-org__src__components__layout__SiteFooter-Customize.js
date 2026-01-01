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
exports.Customize = void 0;
const React = __importStar(require("react"));
const react_1 = require("react");
const hasLocalStorage_1 = require("../../lib/hasLocalStorage");
const react_intl_1 = require("react-intl");
const createInternational_1 = require("../../lib/createInternational");
const makeDark = () => {
    document.documentElement.classList.remove("light-theme");
    document.documentElement.classList.add("dark-theme");
};
const makeLight = () => {
    document.documentElement.classList.remove("dark-theme");
    document.documentElement.classList.add("light-theme");
};
const switchFont = (newStyle, old) => {
    if (old)
        document.documentElement.classList.remove("font-" + old);
    document.documentElement.classList.add("font-" + newStyle);
};
const Customize = () => {
    const i = (0, createInternational_1.createInternational)((0, react_intl_1.useIntl)());
    const systemIsDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const customThemeOverride = hasLocalStorage_1.hasLocalStorage && localStorage.getItem("force-color-theme") || "system";
    const [darkModeValue, setDarkMode] = (0, react_1.useState)(customThemeOverride);
    const customFontOverride = hasLocalStorage_1.hasLocalStorage && localStorage.getItem("force-font") || "cascadia";
    const [fontValue, setFont] = (0, react_1.useState)(customFontOverride);
    // LocalStorage: force-dark, force-light, undefined 
    // ->
    // CSS Body class: theme-dark, theme-light, theme-dark | theme-light 
    const handleThemeChange = (event) => {
        if (event.target.value === "system") {
            systemIsDark ? makeDark() : makeLight();
            hasLocalStorage_1.hasLocalStorage && localStorage.removeItem("force-color-theme");
        }
        else if (event.target.value === "force-light") {
            makeLight();
            hasLocalStorage_1.hasLocalStorage && localStorage.setItem("force-color-theme", "force-light");
        }
        else if (event.target.value === "force-dark") {
            makeDark();
            hasLocalStorage_1.hasLocalStorage && localStorage.setItem("force-color-theme", "force-dark");
        }
        setDarkMode(event.target.value);
        if ("playground" in window)
            document.location.reload();
    };
    // LocalStorage: undefined, cascadia, cascadia-ligatures, consolas, ...
    // ->
    // CSS Body class: font-cascadia, font-cascadia, font-cascadia-ligatures | font-consolas, ...
    const handleFontChange = (event) => {
        localStorage.setItem("force-font", event.target.value);
        switchFont(event.target.value, customFontOverride);
        setFont(event.target.value);
        if ("playground" in window)
            document.location.reload();
    };
    return (<section id="customize">
      <article>
        <h3>{i("footer_customize")}</h3>
        <label>
          <p>{i("footer_site_colours")}:</p>
          <div className="switch-wrap">
            <select name="colours" value={darkModeValue} onChange={handleThemeChange}>
              <option value="system">{i("footer_site_colours_options_system")}</option>
              <option value="force-light">{i("footer_site_colours_options_always_light")}</option>
              <option value="force-dark">{i("footer_site_colours_options_always_dark")}</option>
            </select>
          </div>
        </label>

        <label>
          <p>{i("footer_code_font")}:</p>
          <div className="switch-wrap">
            <select name="font" value={fontValue} onChange={handleFontChange}>
              <option value="cascadia">Cascadia</option>
              <option value="cascadia-ligatures">Cascadia (ligatures)</option>
              <option value="consolas">Consolas</option>
              <option value="dank-mono">Dank Mono</option>
              <option value="fira-code">Fira Code</option>
              <option value="jetbrains-mono">JetBrains Mono</option>
              <option value="open-dyslexic">OpenDyslexic</option>
              <option value="sf-mono">SF Mono</option>
              <option value="source-code-pro">Source Code Pro</option>
            </select>
          </div>
        </label>
      </article>
    </section>);
};
exports.Customize = Customize;
