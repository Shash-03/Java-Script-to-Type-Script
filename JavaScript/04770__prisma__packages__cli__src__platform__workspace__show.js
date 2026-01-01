"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDefaultWorkspaceOrThrow = exports.getUserWorkspacesOrThrow = exports.Show = void 0;
const parameters_1 = require("../_lib/cli/parameters");
const messages_1 = require("../_lib/messages");
const pdp_1 = require("../_lib/pdp");
const utils_1 = require("../_lib/utils");
class Show {
    static new() {
        return new Show();
    }
    async parse(argv, _config) {
        const args = (0, parameters_1.argOrThrow)(argv, {
            ...utils_1.platformParameters.global,
        });
        const token = await (0, utils_1.getTokenOrThrow)(args);
        const userWorkspaces = await (0, exports.getUserWorkspacesOrThrow)({ token });
        return messages_1.messages.resourceList(userWorkspaces);
    }
}
exports.Show = Show;
const getUserWorkspacesOrThrow = async (input) => {
    const { token } = input;
    const { me } = await (0, pdp_1.requestOrThrow)({
        token,
        body: {
            query: /* GraphQL */ `
        query {
          me {
            __typename
            workspaces {
              id
              displayName
              createdAt
              isDefault
            }
          }
        }
      `,
        },
    });
    return me.workspaces;
};
exports.getUserWorkspacesOrThrow = getUserWorkspacesOrThrow;
const getDefaultWorkspaceOrThrow = async (input) => {
    const { token } = input;
    const { me } = await (0, pdp_1.requestOrThrow)({
        token,
        body: {
            query: /* GraphQL */ `
        query {
          me {
            __typename
            workspaces {
              id
              displayName
              createdAt
              isDefault
            }
          }
        }
      `,
        },
    });
    const defaultWorkspace = me.workspaces.find((_) => _.isDefault);
    if (!defaultWorkspace) {
        throw new Error('No default workspace found');
    }
    return defaultWorkspace;
};
exports.getDefaultWorkspaceOrThrow = getDefaultWorkspaceOrThrow;
