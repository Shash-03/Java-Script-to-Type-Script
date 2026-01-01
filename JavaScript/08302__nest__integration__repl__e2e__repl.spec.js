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
const cli_colors_util_1 = require("@nestjs/common/utils/cli-colors.util");
const core_1 = require("@nestjs/core");
const native_functions_1 = require("@nestjs/core/repl/native-functions");
const chai_1 = require("chai");
const sinon = __importStar(require("sinon"));
const app_module_1 = require("../src/app.module");
const PROMPT = '\u001b[1G\u001b[0J> \u001b[3G';
describe('REPL', () => {
    beforeEach(() => {
        // To avoid coloring the output:
        sinon.stub(cli_colors_util_1.clc, 'bold').callsFake(text => text);
        sinon.stub(cli_colors_util_1.clc, 'green').callsFake(text => text);
        sinon.stub(cli_colors_util_1.clc, 'yellow').callsFake(text => text);
        sinon.stub(cli_colors_util_1.clc, 'red').callsFake(text => text);
        sinon.stub(cli_colors_util_1.clc, 'magentaBright').callsFake(text => text);
        sinon.stub(cli_colors_util_1.clc, 'cyanBright').callsFake(text => text);
    });
    afterEach(() => {
        sinon.restore();
    });
    it('get()', async () => {
        const server = await (0, core_1.repl)(app_module_1.AppModule);
        server.context;
        let outputText = '';
        sinon.stub(process.stdout, 'write').callsFake(text => {
            outputText += text;
            return true;
        });
        server.emit('line', 'get(UsersService)');
        (0, chai_1.expect)(outputText).to.equal(`UsersService { usersRepository: UsersRepository {} }
${PROMPT}`);
        outputText = '';
        server.emit('line', 'get(UsersService).findAll()');
        (0, chai_1.expect)(outputText).to
            .equal(`\u001b[32m'This action returns all users'\u001b[39m
${PROMPT}`);
        outputText = '';
        server.emit('line', 'get("UsersRepository")');
        (0, chai_1.expect)(outputText).to.equal(`UsersRepository {}
${PROMPT}`);
    });
    it('$()', async () => {
        const server = await (0, core_1.repl)(app_module_1.AppModule);
        server.context;
        let outputText = '';
        sinon.stub(process.stdout, 'write').callsFake(text => {
            outputText += text;
            return true;
        });
        server.emit('line', '$(UsersService)');
        (0, chai_1.expect)(outputText).to.equal(`UsersService { usersRepository: UsersRepository {} }
${PROMPT}`);
        outputText = '';
        server.emit('line', '$(UsersService).findAll()');
        (0, chai_1.expect)(outputText).to
            .equal(`\u001b[32m'This action returns all users'\u001b[39m
${PROMPT}`);
        outputText = '';
        server.emit('line', '$("UsersRepository")');
        (0, chai_1.expect)(outputText).to.equal(`UsersRepository {}
${PROMPT}`);
    });
    it('debug()', async () => {
        const server = await (0, core_1.repl)(app_module_1.AppModule);
        let outputText = '';
        sinon.stub(process.stdout, 'write').callsFake(text => {
            outputText += text;
            return true;
        });
        server.emit('line', 'debug(UsersModule)');
        (0, chai_1.expect)(outputText).to.equal(`
UsersModule:
 - controllers:
  ◻ UsersController
 - providers:
  ◻ UsersService
  ◻ "UsersRepository"

${PROMPT}`);
    });
    it('methods()', async () => {
        const server = await (0, core_1.repl)(app_module_1.AppModule);
        let outputText = '';
        sinon.stub(process.stdout, 'write').callsFake(text => {
            outputText += text;
            return true;
        });
        server.emit('line', 'methods("UsersRepository")');
        (0, chai_1.expect)(outputText).to.equal(`
Methods:
 ◻ find

${PROMPT}`);
        outputText = '';
        server.emit('line', 'methods(UsersService)');
        (0, chai_1.expect)(outputText).to.equal(`
Methods:
 ◻ create
 ◻ findAll
 ◻ findOne
 ◻ update
 ◻ remove

${PROMPT}`);
    });
    describe('<native_function>.help', () => {
        it(`Typing "help.help" should print function's description and interface`, async () => {
            const replServer = await (0, core_1.repl)(app_module_1.AppModule);
            const { description, signature } = new native_functions_1.HelpReplFn(sinon.stub()).fnDefinition;
            let outputText = '';
            sinon.stub(process.stdout, 'write').callsFake(text => {
                outputText += text;
                return true;
            });
            replServer.emit('line', 'help.help');
            (0, chai_1.expect)(outputText).to.equal(`${description}
Interface: help${signature}
${PROMPT}`);
        });
        it(`Typing "get.help" should print function's description and interface`, async () => {
            const replServer = await (0, core_1.repl)(app_module_1.AppModule);
            const { description, signature } = new native_functions_1.GetReplFn(sinon.stub()).fnDefinition;
            let outputText = '';
            sinon.stub(process.stdout, 'write').callsFake(text => {
                outputText += text;
                return true;
            });
            replServer.emit('line', 'get.help');
            (0, chai_1.expect)(outputText).to.equal(`${description}
Interface: get${signature}
${PROMPT}`);
        });
        it(`Typing "resolve.help" should print function's description and interface`, async () => {
            const replServer = await (0, core_1.repl)(app_module_1.AppModule);
            const { description, signature } = new native_functions_1.ResolveReplFn(sinon.stub()).fnDefinition;
            let outputText = '';
            sinon.stub(process.stdout, 'write').callsFake(text => {
                outputText += text;
                return true;
            });
            replServer.emit('line', 'resolve.help');
            (0, chai_1.expect)(outputText).to.equal(`${description}
Interface: resolve${signature}
${PROMPT}`);
        });
        it(`Typing "select.help" should print function's description and interface`, async () => {
            const replServer = await (0, core_1.repl)(app_module_1.AppModule);
            const { description, signature } = new native_functions_1.SelectReplFn(sinon.stub()).fnDefinition;
            let outputText = '';
            sinon.stub(process.stdout, 'write').callsFake(text => {
                outputText += text;
                return true;
            });
            replServer.emit('line', 'select.help');
            (0, chai_1.expect)(outputText).to.equal(`${description}
Interface: select${signature}
${PROMPT}`);
        });
        it(`Typing "debug.help" should print function's description and interface`, async () => {
            const replServer = await (0, core_1.repl)(app_module_1.AppModule);
            const { description, signature } = new native_functions_1.DebugReplFn(sinon.stub()).fnDefinition;
            let outputText = '';
            sinon.stub(process.stdout, 'write').callsFake(text => {
                outputText += text;
                return true;
            });
            replServer.emit('line', 'debug.help');
            (0, chai_1.expect)(outputText).to.equal(`${description}
Interface: debug${signature}
${PROMPT}`);
        });
        it(`Typing "methods.help" should print function's description and interface`, async () => {
            const replServer = await (0, core_1.repl)(app_module_1.AppModule);
            const { description, signature } = new native_functions_1.MethodsReplFn(sinon.stub()).fnDefinition;
            let outputText = '';
            sinon.stub(process.stdout, 'write').callsFake(text => {
                outputText += text;
                return true;
            });
            replServer.emit('line', 'methods.help');
            (0, chai_1.expect)(outputText).to.equal(`${description}
Interface: methods${signature}
${PROMPT}`);
        });
    });
});
