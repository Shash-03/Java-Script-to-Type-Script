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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pageQuery = void 0;
const react_1 = __importStar(require("react"));
const gatsby_1 = require("gatsby");
const layout_1 = require("../components/layout");
const Sidebar_1 = require("../components/layout/Sidebar");
const documentationNavigation_1 = require("../lib/documentationNavigation");
const Intl_1 = require("../components/Intl");
// This dependency is used in gatsby-remark-autolink-headers to generate the slugs
const github_slugger_1 = __importDefault(require("github-slugger"));
require("./documentation.scss");
require("./markdown.scss");
const NextPrev_1 = require("../components/handbook/NextPrev");
const createInternational_1 = require("../lib/createInternational");
const react_intl_1 = require("react-intl");
const IntlLink_1 = require("../components/IntlLink");
const Contributors_1 = require("../components/handbook/Contributors");
const setupSubNavigationSidebar_1 = require("./scripts/setupSubNavigationSidebar");
const setupLikeDislikeButtons_1 = require("./scripts/setupLikeDislikeButtons");
const documentation_1 = require("../components/svgs/documentation");
const react_helmet_1 = __importDefault(require("react-helmet"));
const HandbookTemplate = (props) => {
    const post = props.data.markdownRemark;
    if (!post) {
        console.log("Could not render:", JSON.stringify(props));
        return <div></div>;
    }
    const [deprecationURL, setDeprecationURL] = (0, react_1.useState)(post.frontmatter.deprecated_by);
    const i = (0, createInternational_1.createInternational)((0, react_intl_1.useIntl)());
    const IntlLink = (0, IntlLink_1.createIntlLink)(props.pageContext.lang);
    (0, react_1.useEffect)(() => {
        if (document.location.hash) {
            const redirects = post.frontmatter?.deprecation_redirects || [];
            const indexOfHash = redirects.indexOf(document.location.hash.slice(1));
            if (indexOfHash !== -1) {
                setDeprecationURL(redirects[indexOfHash + 1]);
            }
        }
        (0, setupSubNavigationSidebar_1.overrideSubNavLinksWithSmoothScroll)();
        // Handles setting the scroll 
        window.addEventListener("scroll", setupSubNavigationSidebar_1.updateSidebarOnScroll, { passive: true, capture: true });
        // Sets current selection
        (0, setupSubNavigationSidebar_1.updateSidebarOnScroll)();
        (0, setupLikeDislikeButtons_1.setupLikeDislikeButtons)(props.pageContext.slug, i);
        return () => {
            window.removeEventListener("scroll", setupSubNavigationSidebar_1.updateSidebarOnScroll);
        };
    }, []);
    if (!post.frontmatter)
        throw new Error(`No front-matter found for the file with props: ${props}`);
    if (!post.html)
        throw new Error(`No html found for the file with props: ${props}`);
    const selectedID = props.pageContext.id || "NO-ID";
    const sidebarHeaders = post.headings?.filter(h => (h?.depth || 0) <= 3) || [];
    const showSidebar = !post.frontmatter.disable_toc;
    const showExperimental = post.frontmatter.experimental;
    const navigation = (0, documentationNavigation_1.getDocumentationNavForLanguage)(props.pageContext.lang);
    const isHandbook = post.frontmatter.handbook;
    const prefix = isHandbook ? "Handbook" : "Documentation";
    const slug = (0, github_slugger_1.default)();
    return (<layout_1.Layout title={`${prefix} - ${post.frontmatter.title}`} description={post.frontmatter.oneline || ""} lang={props.pageContext.lang} skipToAnchor="#handbook-content">
      <section id="doc-layout">
        <Sidebar_1.SidebarToggleButton />

        <div className="page-popup" id="page-helpful-popup" style={{ opacity: 0, display: "none" }}>
          <p>Was this page helpful?</p>
          <div>
            <button className="first" id="like-button-popup" title="Like this page"><documentation_1.LikeUnfilledSVG /></button>
            <button id="dislike-button-popup" title="Dislike this page"><documentation_1.DislikeUnfilledSVG /></button>
          </div>
        </div>

        <noscript>
          {/* Open by default so that folks without JS get a fully open sidebar */}
          <style dangerouslySetInnerHTML={{
            __html: `
          nav#sidebar > ul > li.closed ul {
            display: block !important;
           }
        `
        }}/>
        </noscript>

        <Sidebar_1.Sidebar navItems={navigation} selectedID={selectedID}/>
        <div id="handbook-content" role="article">
          {deprecationURL &&
            <>
              <react_helmet_1.default>
                <link rel="canonical" href={`https://www.typescriptlang.org${post.frontmatter.deprecated_by}`}/>
              </react_helmet_1.default>
              <div id="deprecated-header">
                <div id="deprecated-content">
                  <div id="deprecated-icon">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="7.5" stroke="black"/><path d="M8 3V9" stroke="black"/><path d="M8 11L8 13" stroke="black"/></svg>
                  </div>
                  <div>
                    <h3>{i("handb_deprecated_title")}</h3>
                    <p>{i("handb_deprecated_subtitle")}<IntlLink className="deprecation-redirect-link" to={deprecationURL}>{i("handb_deprecated_subtitle_link")}</IntlLink></p>
                  </div>
                </div>
                <div id="deprecated-action">
                  <IntlLink className="deprecation-redirect-link" to={deprecationURL}>{i("handb_deprecated_subtitle_action")}</IntlLink>
                </div>
              </div>
            </>}

          {showExperimental &&
            <div id="deprecated-header">
              <div id="deprecated-content">
                <div id="deprecated-icon">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="7.5" stroke="black"/><path d="M8 3V9" stroke="black"/><path d="M8 11L8 13" stroke="black"/></svg>
                </div>
                <div>
                  <h3>{i("handb_experimental_title")}</h3>
                  <p>{i("handb_experimental_subtitle")}</p>
                </div>
              </div>
            </div>}

          <h1>{post.frontmatter.title}</h1>
          {post.frontmatter.preamble && <div className="preamble" dangerouslySetInnerHTML={{ __html: post.frontmatter.preamble }}/>}
          <article>
            <div className="whitespace raised">
              <div className="markdown" dangerouslySetInnerHTML={{ __html: post.html }}/>
            </div>
            {showSidebar &&
            <aside className="handbook-toc">
                <nav className={deprecationURL ? "deprecated" : ""} aria-label="table of contents">
                  {<>
                    <h5>{i("handb_on_this_page")}</h5>
                    <MarkdownHeadingTree tree={headerListToTree(sidebarHeaders)} className="handbook-on-this-page-section-list" slug={slug}/>
                  </>}
                  <div id="like-dislike-subnav">
                    <h5>{i("handb_like_dislike_title")}</h5>
                    <div>
                      <button title="Like this page" id="like-button"><documentation_1.LikeUnfilledSVG /> {i("handb_like_desc")}</button>
                      <button title="Dislike this page" id="dislike-button"><documentation_1.DislikeUnfilledSVG /> {i("handb_dislike_desc")}</button>
                    </div>
                  </div>

                </nav>
              </aside>}
          </article>

          <NextPrev_1.NextPrev next={props.data.next} prev={props.data.prev} i={i} IntlLink={IntlLink}/>
          <Contributors_1.Contributors lang={props.pageContext.lang} i={i} path={props.pageContext.repoPath} lastEdited={props.pageContext.modifiedTime}/>
        </div>
      </section>
    </layout_1.Layout>);
};
function headerListToTree(sidebarHeaders) {
    const tree = [];
    const stack = [];
    sidebarHeaders.forEach(header => {
        const value = header?.value;
        const depth = header?.depth;
        const newNode = {
            value,
            depth
        };
        while (stack.length > 0 && stack[stack.length - 1].depth >= depth) {
            stack.pop();
        }
        if (stack.length === 0) {
            tree.push(newNode);
        }
        else {
            const topNode = stack[stack.length - 1].node;
            if (!topNode.children) {
                topNode.children = [];
            }
            topNode.children.push(newNode);
        }
        stack.push({ node: newNode, depth });
    });
    return tree;
}
function MarkdownHeadingTree(props) {
    return <ul className={props.className}>
      {props.tree.map(heading => {
            const id = props.slug.slug(heading.value, false);
            return (<li key={id}>
              <a href={'#' + id}>{heading.value}</a>
              {heading.children?.length ? <MarkdownHeadingTree tree={heading.children} slug={props.slug}/> : null}
            </li>);
        })}
    </ul>;
}
exports.default = (props) => <Intl_1.Intl locale={props.pageContext.lang}><HandbookTemplate {...props}/></Intl_1.Intl>;
exports.pageQuery = (0, gatsby_1.graphql) `
  query GetDocumentBySlug($slug: String!, $previousID: String, $nextID: String) {    
    markdownRemark(frontmatter: { permalink: {eq: $slug}}) {
      id
      excerpt(pruneLength: 160)
      html
      headings {
        value
        depth
      }
      frontmatter {
        permalink
        title
        disable_toc
        handbook
        oneline
        preamble
        deprecated_by
        deprecation_redirects
        experimental
      }
    }

    prev: file(id: { eq: $previousID } ) {
      childMarkdownRemark  {
        frontmatter {
          title
          oneline
          permalink
        }
      }
    }

    next: file(id: { eq: $nextID } ) {
      childMarkdownRemark  {
        frontmatter {
          title
          oneline
          permalink
        }
      }
    }
  }
`;
