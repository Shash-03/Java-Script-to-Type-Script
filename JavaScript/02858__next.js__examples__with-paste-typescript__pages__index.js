"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Home;
const head_1 = __importDefault(require("next/head"));
const anchor_1 = require("@twilio-paste/core/anchor");
const heading_1 = require("@twilio-paste/core/heading");
const box_1 = require("@twilio-paste/core/box");
const paragraph_1 = require("@twilio-paste/core/paragraph");
const list_1 = require("@twilio-paste/core/list");
const ArrowForwardIcon_1 = require("@twilio-paste/icons/cjs/ArrowForwardIcon");
const separator_1 = require("@twilio-paste/core/separator");
function Home() {
    return (<box_1.Box as="main" padding="space70">
      <head_1.default>
        <title>Paste Next.js App</title>
        <link rel="icon" href="/favicon.ico"/>
      </head_1.default>

      <heading_1.Heading as="h1" variant="heading10">
        Welcome to the{" "}
        <anchor_1.Anchor href="https://paste.twilio.design">Paste Next.js App!</anchor_1.Anchor>
      </heading_1.Heading>

      <paragraph_1.Paragraph>
        Everything you need to get started using Paste in a Production app.
        Start by editing <code>pages/index.tsx</code>
      </paragraph_1.Paragraph>

      <separator_1.Separator orientation="horizontal" verticalSpacing="space120"/>

      <heading_1.Heading as="h2" variant="heading20">
        Useful links
      </heading_1.Heading>

      <list_1.UnorderedList>
        <list_1.ListItem>
          <heading_1.Heading as="h3" variant="heading30">
            <anchor_1.Anchor href="https://paste.twilio.design">
              <box_1.Box as="span" display="flex" alignItems="center">
                Paste Documentation{" "}
                <ArrowForwardIcon_1.ArrowForwardIcon decorative size="sizeIcon60"/>
              </box_1.Box>
            </anchor_1.Anchor>
          </heading_1.Heading>
          <paragraph_1.Paragraph>
            Start here. Find in-depth information about using the Paste Design
            System to build your Next app.
          </paragraph_1.Paragraph>
        </list_1.ListItem>
        <list_1.ListItem>
          <heading_1.Heading as="h3" variant="heading30">
            <anchor_1.Anchor href="https://nextjs.org/docs">
              <box_1.Box as="span" display="flex" alignItems="center">
                Next.js Documentation{" "}
                <ArrowForwardIcon_1.ArrowForwardIcon decorative size="sizeIcon60"/>
              </box_1.Box>
            </anchor_1.Anchor>
          </heading_1.Heading>
          <paragraph_1.Paragraph>
            Find in-depth information about Next.js features and API.
          </paragraph_1.Paragraph>
        </list_1.ListItem>
        <list_1.ListItem>
          <heading_1.Heading as="h3" variant="heading30">
            <anchor_1.Anchor href="https://vercel.com/new">
              <box_1.Box as="span" display="flex" alignItems="center">
                Deploy <ArrowForwardIcon_1.ArrowForwardIcon decorative size="sizeIcon60"/>
              </box_1.Box>
            </anchor_1.Anchor>
          </heading_1.Heading>
          <paragraph_1.Paragraph>
            Instantly deploy your Next.js site to a public URL with Vercel.
          </paragraph_1.Paragraph>
        </list_1.ListItem>
      </list_1.UnorderedList>
    </box_1.Box>);
}
