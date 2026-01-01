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
exports.getServerSideProps = void 0;
const react_1 = __importStar(require("react"));
const Layout_1 = __importDefault(require("../../components/Layout"));
const router_1 = __importDefault(require("next/router"));
const client_1 = require("../../client");
const react_markdown_1 = __importDefault(require("react-markdown"));
async function update(id, data) {
    await fetch(`/api/post/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    alert("Draft saved!");
}
async function publish(id) {
    await fetch(`/api/publish/${id}`, {
        method: "PUT",
    });
    await router_1.default.push(`/blog/${id}`);
}
async function destroy(id) {
    await fetch(`/api/post/${id}`, {
        method: "DELETE",
    });
    await router_1.default.push("/");
}
const Post = (props) => {
    const [patch, setPatch] = (0, react_1.useState)({
        title: props.title,
        content: props.content || undefined,
    });
    if (props.publishedISO) {
        return (<Layout_1.default>
        <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                margin: "auto",
                maxWidth: "600px",
            }}>
          <h1 style={{ paddingTop: "100px", margin: 0, paddingBottom: "8px" }}>
            {props.title}
          </h1>
          <p style={{ fontSize: "14pt", margin: 0, color: "#888" }}>
            By {props.authorName}
          </p>
          <br />
          <br />
          <react_markdown_1.default>{props.content || ""}</react_markdown_1.default>
        </div>
      </Layout_1.default>);
    }
    return (<Layout_1.default>
      <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
        }}>
        <input value={patch.title} onChange={(e) => {
            setPatch({ ...patch, title: e.target.value });
        }}/>

        <textarea rows={25} value={patch.content || ""} onChange={(e) => {
            setPatch({ ...patch, content: e.target.value });
        }}/>

        <div style={{ display: "flex", flexDirection: "row" }}>
          <button style={{ backgroundColor: "#0E61FE", color: "white" }} onClick={() => update(props.id, patch)}>
            {props.publishedISO ? "Update" : "Save draft"}
          </button>
          {!props.publishedISO && (<button style={{ backgroundColor: "#0E61FE", color: "white" }} onClick={() => publish(props.id)}>
              Publish
            </button>)}
          <button style={{ border: "2px solid red", color: "red" }} onClick={() => destroy(props.id)}>
            Delete
          </button>
        </div>
      </div>
      <style jsx>{`
        .page {
          padding: 2rem;
        }
        h2 {
          margin: 0px;
        }
        input {
          font-size: 20pt;
        }
        textarea,
        input {
          margin: 0 0 0.75rem 0;
          padding: 0.5rem;
          border: 0.125rem solid rgba(0, 0, 0, 0.2);
          border-radius: 0.25rem;
        }

        .actions {
          margin-top: 2rem;
        }

        button {
          border: 2px solid transparent;
          border-radius: 4px;
          padding: 0.5rem 1.25rem;
          background-color: unset;
        }

        button + button {
          margin-left: 0.5rem;
        }
      `}</style>
    </Layout_1.default>);
};
const getServerSideProps = async (context) => {
    const post = await client_1.e
        .select(client_1.e.Post, (post) => ({
        id: true,
        title: true,
        content: true,
        publishedISO: true,
        authorName: true,
        filter: client_1.e.op(post.id, "=", client_1.e.uuid(context.params.id)),
    }))
        .run(client_1.client);
    return { props: post };
};
exports.getServerSideProps = getServerSideProps;
exports.default = Post;
