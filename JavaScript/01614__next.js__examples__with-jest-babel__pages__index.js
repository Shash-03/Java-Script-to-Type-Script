"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Home;
const head_1 = __importDefault(require("next/head"));
const image_1 = __importDefault(require("next/image"));
const index_module_css_1 = __importDefault(require("@/pages/index.module.css"));
function Home() {
    return (<div className={index_module_css_1.default.container}>
      <head_1.default>
        <title>Create Next App</title>
        <link rel="icon" href="/favicon.ico"/>
      </head_1.default>

      <main>
        <h1 className={index_module_css_1.default.title}>
          Welcome to <a href="https://nextjs.org">Next.js!</a>
        </h1>

        <p className={index_module_css_1.default.description}>
          Get started by editing <code>pages/index.js</code>
        </p>

        <div className={index_module_css_1.default.grid}>
          <a href="https://nextjs.org/docs" className={index_module_css_1.default.card}>
            <h3>Documentation &rarr;</h3>
            <p>Find in-depth information about Next.js features and API.</p>
          </a>

          <a href="https://nextjs.org/learn" className={index_module_css_1.default.card}>
            <h3>Learn &rarr;</h3>
            <p>Learn about Next.js in an interactive course with quizzes!</p>
          </a>

          <a href="https://github.com/vercel/next.js/tree/canary/examples" className={index_module_css_1.default.card}>
            <h3>Examples &rarr;</h3>
            <p>Discover and deploy boilerplate example Next.js projects.</p>
          </a>

          <a href="https://vercel.com/new" className={index_module_css_1.default.card}>
            <h3>Deploy &rarr;</h3>
            <p>
              Instantly deploy your Next.js site to a public URL with Vercel.
            </p>
          </a>
        </div>
      </main>

      <footer className={index_module_css_1.default.footer}>
        <a href="https://vercel.com?utm_source=create-next-app&utm_medium=default-template&utm_campaign=create-next-app" target="_blank" rel="noopener noreferrer">
          Powered by{" "}
          <span className={index_module_css_1.default.logo}>
            <image_1.default src="/vercel.svg" alt="Vercel Logo" width={72} height={16}/>
          </span>
        </a>
      </footer>
    </div>);
}
