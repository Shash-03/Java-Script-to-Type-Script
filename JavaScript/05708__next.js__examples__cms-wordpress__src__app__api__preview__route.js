"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.GET = GET;
const printer_1 = require("graphql/language/printer");
const fetchGraphQL_1 = require("@/utils/fetchGraphQL");
const headers_1 = require("next/headers");
const server_1 = require("next/server");
const graphql_tag_1 = __importDefault(require("graphql-tag"));
exports.dynamic = "force-dynamic";
async function GET(request) {
    const { searchParams } = new URL(request.url);
    const secret = searchParams.get("secret");
    const id = searchParams.get("id");
    if (secret !== process.env.HEADLESS_SECRET || !id) {
        return new Response("Invalid token", { status: 401 });
    }
    const mutation = (0, graphql_tag_1.default) `
  mutation LoginUser {
    login( input: {
      clientMutationId: "uniqueId",
      username: "${process.env.WP_USER}",
      password: "${process.env.WP_APP_PASS}"
    } ) {
      authToken
      user {
        id
        name
      }
    }
  }
`;
    const { login } = await (0, fetchGraphQL_1.fetchGraphQL)((0, printer_1.print)(mutation));
    const authToken = login.authToken;
    (0, headers_1.draftMode)().enable();
    const query = (0, graphql_tag_1.default) `
    query GetContentNode($id: ID!) {
      contentNode(id: $id, idType: DATABASE_ID) {
        uri
        status
        databaseId
      }
    }
  `;
    const { contentNode } = await (0, fetchGraphQL_1.fetchGraphQL)((0, printer_1.print)(query), {
        id,
    }, { Authorization: `Bearer ${authToken}` });
    if (!contentNode) {
        return new Response("Invalid id", { status: 401 });
    }
    const response = server_1.NextResponse.redirect(`${process.env.NEXT_PUBLIC_BASE_URL}${contentNode.status === "draft"
        ? `/preview/${contentNode.databaseId}`
        : contentNode.uri}`);
    response.headers.set("Set-Cookie", `wp_jwt=${authToken}; path=/;`);
    return response;
}
