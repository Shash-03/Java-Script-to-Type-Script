"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Enable = void 0;
const internals_1 = require("@prisma/internals");
const parameters_1 = require("../_lib/cli/parameters");
const messages_1 = require("../_lib/messages");
const pdp_1 = require("../_lib/pdp");
const utils_1 = require("../_lib/utils");
class Enable {
    static new() {
        return new Enable();
    }
    async parse(argv, _config) {
        const args = (0, internals_1.arg)(argv, {
            ...utils_1.platformParameters.environment,
            '--url': String,
            // TODO rename to "serviceToken" in a future release.
            '--apikey': Boolean,
        });
        if ((0, internals_1.isError)(args))
            return args;
        const token = await (0, utils_1.getTokenOrThrow)(args);
        const environmentId = (0, parameters_1.getRequiredParameterOrThrow)(args, ['--environment', '-e']);
        const connectionString = (0, parameters_1.getRequiredParameterOrThrow)(args, ['--url']);
        const withServiceToken = (0, parameters_1.getOptionalParameter)(args, ['--apikey']) ?? false;
        const { databaseLinkCreate } = await (0, pdp_1.requestOrThrow)({
            token,
            body: {
                query: /* GraphQL */ `
          mutation ($input: MutationDatabaseLinkCreateInput!) {
            databaseLinkCreate(input: $input) {
              __typename
              ... on Error {
                message
              }
              ... on DatabaseLink {
                id
              }
            }
          }
        `,
                variables: {
                    input: {
                        environmentId,
                        connectionString,
                    },
                },
            },
        });
        const { serviceTokenCreate } = await (0, pdp_1.requestOrThrow)({
            token,
            body: {
                query: /* GraphQL */ `
          mutation (
            $pulseEnableInput: MutationPulseEnableInput!
            $serviceTokenCreateInput: MutationServiceTokenCreateInput!
            $withServiceToken: Boolean!
          ) {
            pulseEnable(input: $pulseEnableInput) {
              __typename
              ... on Error {
                message
              }
            }
            serviceTokenCreate(input: $serviceTokenCreateInput) @include(if: $withServiceToken) {
              __typename
              ... on Error {
                message
              }
              ... on ServiceTokenWithValue {
                value
              }
            }
          }
        `,
                variables: {
                    withServiceToken,
                    pulseEnableInput: { databaseLinkId: databaseLinkCreate.id },
                    serviceTokenCreateInput: { environmentId },
                },
            },
        });
        const gettingStartedUrl = (0, internals_1.link)('https://pris.ly/d/pulse-getting-started');
        if (serviceTokenCreate) {
            return messages_1.messages.success(`Pulse enabled. Use this Pulse connection string to authenticate requests:\n` +
                '\n' +
                `${(0, utils_1.generateConnectionString)(serviceTokenCreate.value)}\n` +
                '\n' +
                `For more information, check out the Getting started guide here: ${gettingStartedUrl}`);
        }
        else {
            return messages_1.messages.success(`Pulse enabled. Use your secure API key in your Pulse connection string to authenticate requests.\n` +
                `\n` +
                `For more information, check out the Getting started guide here: ${gettingStartedUrl}`);
        }
    }
}
exports.Enable = Enable;
