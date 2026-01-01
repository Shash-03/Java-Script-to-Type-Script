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
exports.createClientFile = createClientFile;
const ts = __importStar(require("@prisma/ts-builders"));
const ModelExports_1 = require("../ModelExports");
const PrismaClient_1 = require("../PrismaClient");
const jsDocHeader = `/*
 * This file should be your main import to use Prisma. Through it you get access to all the models, enums, and input types.
 * If you're looking for something you can import in the client-side of your application, please refer to the \`browser.ts\` file instead.
 *
 * 🟢 You can import this file directly.
 */
`;
function createClientFile(context, options) {
    const imports = [
        ts.moduleImport(context.runtimeImport).asNamespace('runtime'),
        ts.moduleImport(context.importFileName('./enums')).asNamespace('$Enums'),
        ts.moduleImport(context.importFileName('./internal/class')).asNamespace('$Class'),
        ts.moduleImport(context.importFileName('./internal/prismaNamespace')).asNamespace('Prisma'),
    ].map((i) => ts.stringify(i));
    const exports = [
        ts.moduleExportFrom(context.importFileName('./enums')).asNamespace('$Enums'),
        ts.moduleExportFrom(context.importFileName('./enums')),
        ts
            .moduleExport(ts.constDeclaration('PrismaClient').setValue(ts.functionCall('$Class.getPrismaClientClass', [])))
            .setDocComment((0, PrismaClient_1.getPrismaClientClassDocComment)(context)),
        ts.moduleExport(ts
            .typeDeclaration('PrismaClient', ts
            .namedType('$Class.PrismaClient')
            .addGenericArgument(ts.namedType('LogOpts'))
            .addGenericArgument(ts.namedType('OmitOpts'))
            .addGenericArgument(ts.namedType('ExtArgs')))
            .addGenericParameter(ts.genericParameter('LogOpts').extends(ts.namedType('Prisma.LogLevel')).default(ts.neverType))
            .addGenericParameter(ts
            .genericParameter('OmitOpts')
            .extends(ts.namedType('Prisma.PrismaClientOptions').subKey('omit'))
            .default(ts.namedType('Prisma.PrismaClientOptions').subKey('omit')))
            .addGenericParameter(ts
            .genericParameter('ExtArgs')
            .extends(ts.namedType('runtime.Types.Extensions.InternalArgs'))
            .default(ts.namedType('runtime.Types.Extensions.DefaultArgs')))),
    ].map((e) => ts.stringify(e));
    return `${jsDocHeader}
${buildPreamble(options.edge, options.moduleFormat)}
${imports.join('\n')}

${exports.join('\n')}
export { Prisma }

${(0, ModelExports_1.modelExports)(context).join('\n')}
`;
}
function buildPreamble(edge, moduleFormat) {
    if (edge) {
        return `\
globalThis['__dirname'] = '/'
`;
    }
    let preamble = `\
import * as process from 'node:process'
import * as path from 'node:path'
`;
    if (moduleFormat === 'esm') {
        preamble += `\
import { fileURLToPath } from 'node:url'
globalThis['__dirname'] = path.dirname(fileURLToPath(import.meta.url))
`;
    }
    return preamble;
}
