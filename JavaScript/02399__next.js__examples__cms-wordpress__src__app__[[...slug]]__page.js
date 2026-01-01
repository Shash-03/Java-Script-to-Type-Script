"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateMetadata = generateMetadata;
exports.generateStaticParams = generateStaticParams;
exports.default = Page;
const navigation_1 = require("next/navigation");
const printer_1 = require("graphql/language/printer");
const seoData_1 = require("@/utils/seoData");
const fetchGraphQL_1 = require("@/utils/fetchGraphQL");
const ContentInfoQuery_1 = require("@/queries/general/ContentInfoQuery");
const PageTemplate_1 = __importDefault(require("@/components/Templates/Page/PageTemplate"));
const nextSlugToWpSlug_1 = require("@/utils/nextSlugToWpSlug");
const PostTemplate_1 = __importDefault(require("@/components/Templates/Post/PostTemplate"));
const SeoQuery_1 = require("@/queries/general/SeoQuery");
async function generateMetadata({ params }) {
    const slug = (0, nextSlugToWpSlug_1.nextSlugToWpSlug)(params.slug);
    const isPreview = slug.includes("preview");
    const { contentNode } = await (0, fetchGraphQL_1.fetchGraphQL)((0, printer_1.print)(SeoQuery_1.SeoQuery), {
        slug: isPreview ? slug.split("preview/")[1] : slug,
        idType: isPreview ? "DATABASE_ID" : "URI",
    });
    if (!contentNode) {
        return (0, navigation_1.notFound)();
    }
    const metadata = (0, seoData_1.setSeoData)({ seo: contentNode.seo });
    return {
        ...metadata,
        alternates: {
            canonical: `${process.env.NEXT_PUBLIC_BASE_URL}${slug}`,
        },
    };
}
function generateStaticParams() {
    return [];
}
async function Page({ params }) {
    const slug = (0, nextSlugToWpSlug_1.nextSlugToWpSlug)(params.slug);
    const isPreview = slug.includes("preview");
    const { contentNode } = await (0, fetchGraphQL_1.fetchGraphQL)((0, printer_1.print)(ContentInfoQuery_1.ContentInfoQuery), {
        slug: isPreview ? slug.split("preview/")[1] : slug,
        idType: isPreview ? "DATABASE_ID" : "URI",
    });
    if (!contentNode)
        return (0, navigation_1.notFound)();
    switch (contentNode.contentTypeName) {
        case "page":
            return <PageTemplate_1.default node={contentNode}/>;
        case "post":
            return <PostTemplate_1.default node={contentNode}/>;
        default:
            return <p>{contentNode.contentTypeName} not implemented</p>;
    }
}
