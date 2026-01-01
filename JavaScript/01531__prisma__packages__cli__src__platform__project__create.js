"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProjectOrThrow = exports.Create = void 0;
const parameters_1 = require("../_lib/cli/parameters");
const messages_1 = require("../_lib/messages");
const pdp_1 = require("../_lib/pdp");
const utils_1 = require("../_lib/utils");
class Create {
    static new() {
        return new Create();
    }
    async parse(argv, _config) {
        const args = (0, parameters_1.argOrThrow)(argv, {
            ...utils_1.platformParameters.workspace,
            '--name': String,
            '-n': '--name',
        });
        const workspaceId = (0, parameters_1.getRequiredParameterOrThrow)(args, ['--workspace', '-w']);
        const displayName = (0, parameters_1.getOptionalParameter)(args, ['--name', '-n']);
        const project = await (0, exports.createProjectOrThrow)({
            token: await (0, utils_1.getTokenOrThrow)(args),
            workspaceId,
            displayName,
        });
        return messages_1.messages.resourceCreated(project);
    }
}
exports.Create = Create;
const createProjectOrThrow = async (input) => {
    const { token, ...mutationInput } = input;
    const { projectCreate } = await (0, pdp_1.requestOrThrow)({
        token,
        body: {
            query: /* graphql */ `
        mutation ($input: MutationProjectCreateInput!) {
          projectCreate(input: $input) {
            __typename
            ...on Error {
              message
            }
            ...on Project {
              id
              createdAt
              displayName
              defaultEnvironment {
                id
                displayName
              }
            }
          }
        }
      `,
            variables: {
                input: mutationInput,
            },
        },
    });
    return projectCreate;
};
exports.createProjectOrThrow = createProjectOrThrow;
