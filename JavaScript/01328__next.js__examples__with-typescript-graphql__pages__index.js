"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStaticProps = getStaticProps;
const client_1 = require("@apollo/client");
const gql_1 = require("lib/gql");
const link_1 = __importDefault(require("next/link"));
const react_1 = require("react");
const apollo_1 = require("../lib/apollo");
const updateNameDocument = (0, gql_1.graphql)(/* GraphQL */ `
  mutation UpdateName($name: String!) {
    updateName(name: $name) {
      id
      name
      status
    }
  }
`);
const viewerDocument = (0, gql_1.graphql)(/* GraphQL */ `
  query Viewer {
    viewer {
      id
      name
      status
    }
  }
`);
const Index = () => {
    const { data } = (0, client_1.useQuery)(viewerDocument);
    const [newName, setNewName] = (0, react_1.useState)("");
    const [updateNameMutation] = (0, client_1.useMutation)(updateNameDocument);
    const onChangeName = () => {
        updateNameMutation({
            variables: {
                name: newName,
            },
            // Follow apollo suggestion to update cache
            //  https://www.apollographql.com/docs/angular/features/cache-updates/#update
            update: (cache, mutationResult) => {
                const { data } = mutationResult;
                if (!data)
                    return; // Cancel updating name in cache if no data is returned from mutation.
                // Read the data from our cache for this query.
                const result = cache.readQuery({
                    query: viewerDocument,
                });
                const newViewer = result ? { ...result.viewer } : null;
                // Add our comment from the mutation to the end.
                // Write our data back to the cache.
                if (newViewer) {
                    newViewer.name = data.updateName.name;
                    cache.writeQuery({
                        query: viewerDocument,
                        data: { viewer: newViewer },
                    });
                }
            },
        });
    };
    const viewer = data.viewer;
    return viewer ? (<div>
      You're signed in as {viewer.name} and you're {viewer.status}. Go to the{" "}
      <link_1.default href="/about">about</link_1.default> page.
      <div>
        <input type="text" placeholder="your new name..." onChange={(e) => setNewName(e.target.value)}/>
        <input type="button" value="change" onClick={onChangeName}/>
      </div>
    </div>) : null;
};
async function getStaticProps() {
    const apolloClient = (0, apollo_1.initializeApollo)();
    await apolloClient.query({
        query: viewerDocument,
    });
    return {
        props: {
            initialApolloState: apolloClient.cache.extract(),
        },
    };
}
exports.default = Index;
