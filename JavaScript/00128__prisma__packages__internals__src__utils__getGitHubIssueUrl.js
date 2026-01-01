"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGitHubIssueUrl = getGitHubIssueUrl;
exports.wouldYouLikeToCreateANewIssue = wouldYouLikeToCreateANewIssue;
const node_util_1 = require("node:util");
const get_platform_1 = require("@prisma/get-platform");
const is_windows_1 = __importDefault(require("is-windows"));
const is_wsl_1 = __importDefault(require("is-wsl"));
const new_github_issue_url_1 = __importDefault(require("new-github-issue-url"));
const open_1 = __importDefault(require("open"));
const prompts_1 = __importDefault(require("prompts"));
const ts_pattern_1 = require("ts-pattern");
function getGitHubIssueUrl({ title, user = 'prisma', repo = 'prisma', template = 'bug_report.yml', body, }) {
    return (0, new_github_issue_url_1.default)({
        user,
        repo,
        template,
        title,
        body,
    });
}
async function wouldYouLikeToCreateANewIssue(options) {
    const shouldCreateNewIssue = await (0, ts_pattern_1.match)(options.prompt)
        .with(true, async () => {
        const createNewIssueResponse = await (0, prompts_1.default)({
            type: 'select',
            name: 'value',
            message: 'Would you like to create a GitHub issue?',
            initial: 0,
            choices: [
                {
                    title: 'Yes',
                    value: true,
                    description: `Create a new GitHub issue`,
                },
                {
                    title: 'No',
                    value: false,
                    description: `Don't create a new GitHub issue`,
                },
            ],
        });
        // @types/prompts is broken, and doesn't infer the types of the `value` prop,
        // thus we explicitly cast it to boolean.
        return Boolean(createNewIssueResponse.value);
    })
        .otherwise(() => Promise.resolve(true));
    if (shouldCreateNewIssue) {
        const binaryTarget = await (0, get_platform_1.getBinaryTargetForCurrentPlatform)();
        const url = getGitHubIssueUrl({
            title: options.title ?? '',
            body: issueTemplate(binaryTarget, options),
        });
        /**
         * This is a workaround for a quirky `open` behavior.
         * - `await open(url)` correctly opens the browser, returns the control to Node.js and let it exit the process normally.
         * - `await open(url, { wait: true })` achieves the same on Windows and WSL. Without `{ wait: true }`, `open` would not
         *   return the control to the Node.js process, which would result in the prisma cli being stuck.
         */
        const shouldOpenWait = (0, is_windows_1.default)() || is_wsl_1.default;
        await (0, open_1.default)(url, { wait: shouldOpenWait });
    }
    else {
        // Return SIGINT exit code to signal that the process was cancelled.
        process.exit(130);
    }
}
const issueTemplate = (platform, options) => {
    return (0, node_util_1.stripVTControlCharacters)(`
Hi Prisma Team! The following command just crashed.
${options.reportId ? `The report Id is: ${options.reportId}` : ''}

## Command

\`${options.command}\`

## Versions
      
| Name        | Version            |
|-------------|--------------------|
| Platform    | ${platform.padEnd(19)}| 
| Node        | ${process.version.padEnd(19)}| 
| Prisma CLI  | ${options.cliVersion.padEnd(19)}| 
| Engine      | ${options.enginesVersion.padEnd(19)}| 

## Error
\`\`\`
${options.error}
\`\`\`
`);
};
