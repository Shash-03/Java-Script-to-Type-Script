"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ShallowLayout;
const link_1 = __importDefault(require("next/link"));
function ShallowLayout({ children }) {
    return (<>
      <h1>Shallow Routing</h1>
      <div>
        <div>
          <a href="#content" id="hash-navigation">
            Hash Navigation (non-Link)
          </a>
        </div>
        <div>
          <link_1.default href="/a" id="to-a">
            To A
          </link_1.default>
        </div>
        <div>
          <a href="/a" id="to-a-mpa">
            To A MPA Navigation
          </a>
        </div>
        <div>
          <link_1.default href="/b" id="to-b">
            To B
          </link_1.default>
        </div>
        <div>
          <a href="/b" id="to-b-mpa">
            To B MPA Navigation
          </a>
        </div>
        <div>
          <link_1.default href="/dynamic/1" id="to-dynamic-1">
            To Dynamic 1
          </link_1.default>
        </div>
        <div>
          <link_1.default href="/dynamic/2" id="to-dynamic-2">
            To Dynamic 2
          </link_1.default>
        </div>
        <div>
          <link_1.default href="/pushstate-data" id="to-pushstate-data">
            To PushState Data
          </link_1.default>
        </div>
        <div>
          <link_1.default href="/pushstate-new-searchparams" id="to-pushstate-new-searchparams">
            To PushState new SearchParams
          </link_1.default>
        </div>
        <div>
          <link_1.default href="/pushstate-new-pathname" id="to-pushstate-new-pathname">
            To PushState new pathname
          </link_1.default>
        </div>
        <div>
          <link_1.default href="/pushstate-string-url" id="to-pushstate-string-url">
            To PushState String Url
          </link_1.default>
        </div>
        <div>
          <link_1.default href="/replacestate-data" id="to-replacestate-data">
            To ReplaceState Data
          </link_1.default>
        </div>
        <div>
          <link_1.default href="/replacestate-new-searchparams" id="to-replacestate-new-searchparams">
            To ReplaceState new SearchParams
          </link_1.default>
        </div>
        <div>
          <link_1.default href="/replacestate-new-pathname" id="to-replacestate-new-pathname">
            To ReplaceState new pathname
          </link_1.default>
        </div>
        <div>
          <link_1.default href="/replacestate-string-url" id="to-replacestate-string-url">
            To ReplaceState String Url
          </link_1.default>
        </div>
      </div>
      <div id="content">{children}</div>
    </>);
}
