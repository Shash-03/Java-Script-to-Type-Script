"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Home;
const image_1 = __importDefault(require("next/image"));
const google_1 = require("next/font/google");
const page_module_css_1 = __importDefault(require("./page.module.css"));
const message_mdx_1 = __importDefault(require("./message.mdx"));
const inter = (0, google_1.Inter)({ subsets: ["latin"] });
function Home() {
    return (<main className={`${page_module_css_1.default.main} ${inter.className}`}>
      <div className={page_module_css_1.default.description}>
        <p>
          Get started by editing&nbsp;
          <code className={page_module_css_1.default.code}>app/page.tsx</code>
        </p>
        <div>
          <a href="https://vercel.com?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app" target="_blank" rel="noopener noreferrer">
            By{" "}
            <image_1.default src="/vercel.svg" alt="Vercel Logo" className={page_module_css_1.default.vercelLogo} width={100} height={24} priority/>
          </a>
        </div>
      </div>

      <div className={page_module_css_1.default.center}>
        <div>
          <message_mdx_1.default />
        </div>
      </div>

      <div className={page_module_css_1.default.grid}>
        <a href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app" className={page_module_css_1.default.card} target="_blank" rel="noopener noreferrer">
          <h2>
            Docs <span>-&gt;</span>
          </h2>
          <p>Find in-depth information about Next.js features and API.</p>
        </a>

        <a href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app" className={page_module_css_1.default.card} target="_blank" rel="noopener noreferrer">
          <h2>
            Templates <span>-&gt;</span>
          </h2>
          <p>Explore starter templates for Next.js.</p>
        </a>

        <a href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app" className={page_module_css_1.default.card} target="_blank" rel="noopener noreferrer">
          <h2>
            Deploy <span>-&gt;</span>
          </h2>
          <p>
            Instantly deploy your Next.js site to a shareable URL with Vercel.
          </p>
        </a>
      </div>
    </main>);
}
