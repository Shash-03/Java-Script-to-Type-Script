"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Delete = void 0;
const parameters_1 = require("../_lib/cli/parameters");
const messages_1 = require("../_lib/messages");
const pdp_1 = require("../_lib/pdp");
const utils_1 = require("../_lib/utils");
class Delete {
    static new(legacy = false) {
        return new Delete(legacy);
    }
    constructor(legacy = false) {
        this.legacy = legacy;
    }
    async parse(argv, _config) {
        const args = (0, parameters_1.argOrThrow)(argv, {
            ...utils_1.platformParameters[this.legacy ? 'apikey' : 'serviceToken'],
        });
        const token = await (0, utils_1.getTokenOrThrow)(args);
        const serviceTokenId = this.legacy
            ? (0, parameters_1.getRequiredParameterOrThrow)(args, ['--apikey'])
            : (0, parameters_1.getRequiredParameterOrThrow)(args, ['--serviceToken', '-s']);
        const { serviceTokenDelete } = await (0, pdp_1.requestOrThrow)({
            token,
            body: {
                query: /* GraphQL */ `
          mutation ($input: MutationServiceTokenDeleteInput!) {
            serviceTokenDelete(input: $input) {
              __typename
              ... on Error {
                message
              }
              ... on ServiceTokenNode {
                id
                displayName
              }
            }
          }
        `,
                variables: {
                    input: {
                        id: serviceTokenId,
                    },
                },
            },
        });
        return messages_1.messages.resourceDeleted(this.legacy ? { ...serviceTokenDelete, __typename: 'APIKey' } : serviceTokenDelete);
    }
}
exports.Delete = Delete;
