"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const sinon = __importStar(require("sinon"));
const cli_colors_util_1 = require("@nestjs/common/utils/cli-colors.util");
const repl_context_1 = require("../../../repl/repl-context");
const container_1 = require("../../../injector/container");
describe('HelpReplFn', () => {
    let helpReplFn;
    let replContext;
    let mockApp;
    before(async () => {
        const container = new container_1.NestContainer();
        mockApp = {
            container,
            get: sinon.stub(),
            resolve: sinon.spy(),
            select: sinon.spy(),
        };
        replContext = new repl_context_1.ReplContext(mockApp);
    });
    beforeEach(() => {
        helpReplFn = replContext.nativeFunctions.get('help');
        // To avoid coloring the output:
        sinon.stub(cli_colors_util_1.clc, 'bold').callsFake(text => text);
        sinon.stub(cli_colors_util_1.clc, 'cyanBright').callsFake(text => text);
    });
    afterEach(() => sinon.restore());
    it('the function name should be "help"', () => {
        (0, chai_1.expect)(helpReplFn).to.not.be.undefined;
        (0, chai_1.expect)(helpReplFn.fnDefinition.name).to.eql('help');
    });
    describe('action', () => {
        it('should print all available native functions and their description', () => {
            let outputText = '';
            sinon
                .stub(replContext, 'writeToStdout')
                .callsFake(text => (outputText += text));
            helpReplFn.action();
            (0, chai_1.expect)(outputText).to
                .equal(`You can call .help on any function listed below (e.g.: help.help):

$ - Retrieves an instance of either injectable or controller, otherwise, throws exception.
debug - Print all registered modules as a list together with their controllers and providers.
If the argument is passed in, for example, "debug(MyModule)" then it will only print components of this specific module.
get - Retrieves an instance of either injectable or controller, otherwise, throws exception.
help - Display all available REPL native functions.
methods - Display all public methods available on a given provider or controller.
resolve - Resolves transient or request-scoped instance of either injectable or controller, otherwise, throws exception.
select - Allows navigating through the modules tree, for example, to pull out a specific instance from the selected module.
`);
        });
    });
});
