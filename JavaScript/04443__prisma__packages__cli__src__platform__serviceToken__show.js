"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Show = void 0;
const internals_1 = require("@prisma/internals");
const parameters_1 = require("../_lib/cli/parameters");
const messages_1 = require("../_lib/messages");
const pdp_1 = require("../_lib/pdp");
const utils_1 = require("../_lib/utils");
class Show {
    static new(legacy = false) {
        return new Show(legacy);
    }
    constructor(legacy = false) {
        this.legacy = legacy;
    }
    async parse(argv, _config) {
        const args = (0, internals_1.arg)(argv, {
            ...utils_1.platformParameters.environment,
        });
        if ((0, internals_1.isError)(args))
            return args;
        const token = await (0, utils_1.getTokenOrThrow)(args);
        const environmentId = (0, parameters_1.getRequiredParameterOrThrow)(args, ['--environment', '-e']);
        const { environment } = await (0, pdp_1.requestOrThrow)({
            token,
            body: {
                query: /* GraphQL */ `
          query ($input: QueryEnvironmentInput!) {
            environment(input: $input) {
              __typename
              ... on Error {
                message
              }
              ... on Environment {
                serviceTokens {
                  id
                  createdAt
                  displayName
                }
              }
            }
          }
        `,
                variables: {
                    input: {
                        id: environmentId,
                    },
                },
            },
        });
        const resources = this.legacy
            ? environment.serviceTokens.map((serviceToken) => ({ ...serviceToken, __typename: 'APIKey' }))
            : environment.serviceTokens;
        return messages_1.messages.resourceList(resources);
    }
}
exports.Show = Show;
