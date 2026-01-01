"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Pages = void 0;
const publishedOnly_1 = require("../access/publishedOnly");
const CallToAction_1 = require("../blocks/CallToAction");
const Content_1 = require("../blocks/Content");
const Media_1 = require("../blocks/Media");
const hero_1 = require("../fields/hero");
const slug_1 = require("../fields/slug");
const regenerateStaticPage_1 = require("../utilities/regenerateStaticPage");
exports.Pages = {
    slug: "pages",
    admin: {
        useAsTitle: "title",
        defaultColumns: ["title", "slug", "updatedAt"],
        preview: (doc, { locale }) => {
            if (doc?.slug) {
                return `/${doc.slug}${locale ? `?locale=${locale}` : ""}`;
            }
            return "";
        },
    },
    access: {
        read: publishedOnly_1.publishedOnly,
    },
    hooks: {
        afterChange: [regenerateStaticPage_1.regenerateStaticPage],
    },
    fields: [
        {
            name: "title",
            type: "text",
            required: true,
        },
        {
            type: "tabs",
            tabs: [
                {
                    label: "Hero",
                    fields: [hero_1.hero],
                },
                {
                    label: "Content",
                    fields: [
                        {
                            name: "layout",
                            type: "blocks",
                            required: true,
                            blocks: [CallToAction_1.CallToAction, Content_1.Content, Media_1.MediaBlock],
                        },
                    ],
                },
            ],
        },
        (0, slug_1.slugField)(),
    ],
};
