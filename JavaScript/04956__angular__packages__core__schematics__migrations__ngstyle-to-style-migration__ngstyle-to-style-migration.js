"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NgStyleMigration = void 0;
const typescript_1 = __importDefault(require("typescript"));
const tsurge_1 = require("../../utils/tsurge");
const util_1 = require("./util");
const ng_component_template_1 = require("../../utils/ng_component_template");
class NgStyleMigration extends tsurge_1.TsurgeFunnelMigration {
    constructor(config = {}) {
        super();
        this.config = config;
    }
    processTemplate(template, node, file, info, typeChecker) {
        const { migrated, changed, replacementCount, canRemoveCommonModule } = (0, util_1.migrateNgStyleBindings)(template.content, this.config, node, typeChecker);
        if (!changed) {
            return null;
        }
        const fileToMigrate = template.inline
            ? file
            : (0, tsurge_1.projectFile)(template.filePath, info);
        const end = template.start + template.content.length;
        return {
            replacements: [prepareTextReplacement(fileToMigrate, migrated, template.start, end)],
            replacementCount,
            canRemoveCommonModule,
        };
    }
    async analyze(info) {
        const { sourceFiles, program } = info;
        const typeChecker = program.getTypeChecker();
        const ngStyleReplacements = [];
        const filesWithNgStyleDeclarations = new Set();
        const filesToRemoveCommonModule = new Set();
        for (const sf of sourceFiles) {
            typescript_1.default.forEachChild(sf, (node) => {
                if (!typescript_1.default.isClassDeclaration(node)) {
                    return;
                }
                const file = (0, tsurge_1.projectFile)(sf, info);
                if (this.config.shouldMigrate && !this.config.shouldMigrate(file)) {
                    return;
                }
                const templateVisitor = new ng_component_template_1.NgComponentTemplateVisitor(typeChecker);
                templateVisitor.visitNode(node);
                const replacementsForStyle = [];
                let replacementCountForStyle = 0;
                let canRemoveCommonModuleForFile = true;
                for (const template of templateVisitor.resolvedTemplates) {
                    const result = this.processTemplate(template, node, file, info, typeChecker);
                    if (result) {
                        replacementsForStyle.push(...result.replacements);
                        replacementCountForStyle += result.replacementCount;
                        if (!result.canRemoveCommonModule) {
                            canRemoveCommonModuleForFile = false;
                        }
                    }
                }
                if (replacementsForStyle.length > 0) {
                    if (canRemoveCommonModuleForFile) {
                        filesToRemoveCommonModule.add(file.id);
                    }
                    // Handle the `@Component({ imports: [...] })` array.
                    const importsRemoval = (0, util_1.createNgStyleImportsArrayRemoval)(node, file, typeChecker, canRemoveCommonModuleForFile);
                    if (importsRemoval) {
                        replacementsForStyle.push(importsRemoval);
                    }
                    ngStyleReplacements.push({
                        file,
                        replacementCount: replacementCountForStyle,
                        replacements: replacementsForStyle,
                    });
                    filesWithNgStyleDeclarations.add(sf);
                }
            });
        }
        const importReplacements = (0, util_1.calculateImportReplacements)(info, filesWithNgStyleDeclarations, filesToRemoveCommonModule);
        return (0, tsurge_1.confirmAsSerializable)({
            ngStyleReplacements,
            importReplacements,
        });
    }
    async combine(unitA, unitB) {
        const importReplacements = {};
        for (const unit of [unitA, unitB]) {
            for (const fileIDStr of Object.keys(unit.importReplacements)) {
                const fileID = fileIDStr;
                importReplacements[fileID] = unit.importReplacements[fileID];
            }
        }
        return (0, tsurge_1.confirmAsSerializable)({
            ngStyleReplacements: [...unitA.ngStyleReplacements, ...unitB.ngStyleReplacements],
            importReplacements,
        });
    }
    async globalMeta(combinedData) {
        return (0, tsurge_1.confirmAsSerializable)({
            ngStyleReplacements: combinedData.ngStyleReplacements,
            importReplacements: combinedData.importReplacements,
        });
    }
    async stats(globalMetadata) {
        const touchedFilesCount = globalMetadata.ngStyleReplacements.length;
        const replacementCount = globalMetadata.ngStyleReplacements.reduce((acc, cur) => acc + cur.replacementCount, 0);
        return (0, tsurge_1.confirmAsSerializable)({
            touchedFilesCount,
            replacementCount,
        });
    }
    async migrate(globalData) {
        const replacements = [];
        replacements.push(...globalData.ngStyleReplacements.flatMap(({ replacements }) => replacements));
        for (const fileIDStr of Object.keys(globalData.importReplacements)) {
            const fileID = fileIDStr;
            const importReplacements = globalData.importReplacements[fileID];
            replacements.push(...importReplacements.addAndRemove);
        }
        return { replacements };
    }
}
exports.NgStyleMigration = NgStyleMigration;
function prepareTextReplacement(file, replacement, start, end) {
    return new tsurge_1.Replacement(file, new tsurge_1.TextUpdate({
        position: start,
        end: end,
        toInsert: replacement,
    }));
}
