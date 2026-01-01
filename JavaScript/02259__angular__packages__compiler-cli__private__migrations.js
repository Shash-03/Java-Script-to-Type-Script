"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportManager = exports.isShim = exports.FatalDiagnosticError = exports.getRootDirs = exports.TemplateTypeChecker = exports.SymbolKind = exports.PotentialImportMode = exports.PotentialImportKind = exports.PotentialImport = exports.TypeScriptReflectionHost = exports.reflectObjectLiteral = exports.ReflectionHost = exports.Decorator = exports.ClassDeclaration = exports.StaticInterpreter = exports.ResolvedValueMap = exports.ResolvedValue = exports.PartialEvaluator = exports.DynamicValue = exports.InputMapping = exports.DirectiveMeta = exports.MetadataReader = exports.DtsMetadataReader = exports.DecoratorInputTransform = exports.ReferenceEmitKind = exports.ReferenceEmitter = exports.Reference = exports.UnifiedModulesHost = exports.NgCompilerOptions = exports.NgCompiler = exports.DiagnosticCategoryLabel = exports.CompilationMode = exports.NodeJSFileSystem = exports.isLocalRelativePath = exports.getFileSystem = exports.FileSystem = exports.AbsoluteFsPath = exports.parseDecoratorInputTransformFunction = exports.unwrapExpression = exports.ResourceLoader = exports.QueryFunctionName = exports.queryDecoratorNames = exports.InlineTemplateDeclaration = exports.getAngularDecorators = exports.findAngularDecorator = exports.extractTemplate = exports.extractDecoratorQueryMetadata = exports.ExternalTemplateDeclaration = exports.createForwardRefResolver = void 0;
/**
 * @fileoverview The API from compiler-cli that the `@angular/core`
 * package requires for migration schematics.
 */
var annotations_1 = require("../src/ngtsc/annotations");
Object.defineProperty(exports, "createForwardRefResolver", { enumerable: true, get: function () { return annotations_1.createForwardRefResolver; } });
Object.defineProperty(exports, "ExternalTemplateDeclaration", { enumerable: true, get: function () { return annotations_1.ExternalTemplateDeclaration; } });
Object.defineProperty(exports, "extractDecoratorQueryMetadata", { enumerable: true, get: function () { return annotations_1.extractDecoratorQueryMetadata; } });
Object.defineProperty(exports, "extractTemplate", { enumerable: true, get: function () { return annotations_1.extractTemplate; } });
Object.defineProperty(exports, "findAngularDecorator", { enumerable: true, get: function () { return annotations_1.findAngularDecorator; } });
Object.defineProperty(exports, "getAngularDecorators", { enumerable: true, get: function () { return annotations_1.getAngularDecorators; } });
Object.defineProperty(exports, "InlineTemplateDeclaration", { enumerable: true, get: function () { return annotations_1.InlineTemplateDeclaration; } });
Object.defineProperty(exports, "queryDecoratorNames", { enumerable: true, get: function () { return annotations_1.queryDecoratorNames; } });
Object.defineProperty(exports, "QueryFunctionName", { enumerable: true, get: function () { return annotations_1.QueryFunctionName; } });
Object.defineProperty(exports, "ResourceLoader", { enumerable: true, get: function () { return annotations_1.ResourceLoader; } });
Object.defineProperty(exports, "unwrapExpression", { enumerable: true, get: function () { return annotations_1.unwrapExpression; } });
Object.defineProperty(exports, "parseDecoratorInputTransformFunction", { enumerable: true, get: function () { return annotations_1.parseDecoratorInputTransformFunction; } });
var file_system_1 = require("../src/ngtsc/file_system");
Object.defineProperty(exports, "AbsoluteFsPath", { enumerable: true, get: function () { return file_system_1.AbsoluteFsPath; } });
Object.defineProperty(exports, "FileSystem", { enumerable: true, get: function () { return file_system_1.FileSystem; } });
Object.defineProperty(exports, "getFileSystem", { enumerable: true, get: function () { return file_system_1.getFileSystem; } });
Object.defineProperty(exports, "isLocalRelativePath", { enumerable: true, get: function () { return file_system_1.isLocalRelativePath; } });
Object.defineProperty(exports, "NodeJSFileSystem", { enumerable: true, get: function () { return file_system_1.NodeJSFileSystem; } });
var transform_1 = require("../src/ngtsc/transform");
Object.defineProperty(exports, "CompilationMode", { enumerable: true, get: function () { return transform_1.CompilationMode; } });
var core_1 = require("../src/ngtsc/core");
Object.defineProperty(exports, "DiagnosticCategoryLabel", { enumerable: true, get: function () { return core_1.DiagnosticCategoryLabel; } });
Object.defineProperty(exports, "NgCompiler", { enumerable: true, get: function () { return core_1.NgCompiler; } });
Object.defineProperty(exports, "NgCompilerOptions", { enumerable: true, get: function () { return core_1.NgCompilerOptions; } });
Object.defineProperty(exports, "UnifiedModulesHost", { enumerable: true, get: function () { return core_1.UnifiedModulesHost; } });
var imports_1 = require("../src/ngtsc/imports");
Object.defineProperty(exports, "Reference", { enumerable: true, get: function () { return imports_1.Reference; } });
Object.defineProperty(exports, "ReferenceEmitter", { enumerable: true, get: function () { return imports_1.ReferenceEmitter; } });
Object.defineProperty(exports, "ReferenceEmitKind", { enumerable: true, get: function () { return imports_1.ReferenceEmitKind; } });
var metadata_1 = require("../src/ngtsc/metadata");
Object.defineProperty(exports, "DecoratorInputTransform", { enumerable: true, get: function () { return metadata_1.DecoratorInputTransform; } });
Object.defineProperty(exports, "DtsMetadataReader", { enumerable: true, get: function () { return metadata_1.DtsMetadataReader; } });
Object.defineProperty(exports, "MetadataReader", { enumerable: true, get: function () { return metadata_1.MetadataReader; } });
Object.defineProperty(exports, "DirectiveMeta", { enumerable: true, get: function () { return metadata_1.DirectiveMeta; } });
Object.defineProperty(exports, "InputMapping", { enumerable: true, get: function () { return metadata_1.InputMapping; } });
var partial_evaluator_1 = require("../src/ngtsc/partial_evaluator");
Object.defineProperty(exports, "DynamicValue", { enumerable: true, get: function () { return partial_evaluator_1.DynamicValue; } });
Object.defineProperty(exports, "PartialEvaluator", { enumerable: true, get: function () { return partial_evaluator_1.PartialEvaluator; } });
Object.defineProperty(exports, "ResolvedValue", { enumerable: true, get: function () { return partial_evaluator_1.ResolvedValue; } });
Object.defineProperty(exports, "ResolvedValueMap", { enumerable: true, get: function () { return partial_evaluator_1.ResolvedValueMap; } });
Object.defineProperty(exports, "StaticInterpreter", { enumerable: true, get: function () { return partial_evaluator_1.StaticInterpreter; } });
var reflection_1 = require("../src/ngtsc/reflection");
Object.defineProperty(exports, "ClassDeclaration", { enumerable: true, get: function () { return reflection_1.ClassDeclaration; } });
Object.defineProperty(exports, "Decorator", { enumerable: true, get: function () { return reflection_1.Decorator; } });
Object.defineProperty(exports, "ReflectionHost", { enumerable: true, get: function () { return reflection_1.ReflectionHost; } });
Object.defineProperty(exports, "reflectObjectLiteral", { enumerable: true, get: function () { return reflection_1.reflectObjectLiteral; } });
Object.defineProperty(exports, "TypeScriptReflectionHost", { enumerable: true, get: function () { return reflection_1.TypeScriptReflectionHost; } });
var api_1 = require("../src/ngtsc/typecheck/api");
Object.defineProperty(exports, "PotentialImport", { enumerable: true, get: function () { return api_1.PotentialImport; } });
Object.defineProperty(exports, "PotentialImportKind", { enumerable: true, get: function () { return api_1.PotentialImportKind; } });
Object.defineProperty(exports, "PotentialImportMode", { enumerable: true, get: function () { return api_1.PotentialImportMode; } });
Object.defineProperty(exports, "SymbolKind", { enumerable: true, get: function () { return api_1.SymbolKind; } });
Object.defineProperty(exports, "TemplateTypeChecker", { enumerable: true, get: function () { return api_1.TemplateTypeChecker; } });
var typescript_1 = require("../src/ngtsc/util/src/typescript");
Object.defineProperty(exports, "getRootDirs", { enumerable: true, get: function () { return typescript_1.getRootDirs; } });
var diagnostics_1 = require("../src/ngtsc/diagnostics");
Object.defineProperty(exports, "FatalDiagnosticError", { enumerable: true, get: function () { return diagnostics_1.FatalDiagnosticError; } });
var shims_1 = require("../src/ngtsc/shims");
Object.defineProperty(exports, "isShim", { enumerable: true, get: function () { return shims_1.isShim; } });
var translator_1 = require("../src/ngtsc/translator");
Object.defineProperty(exports, "ImportManager", { enumerable: true, get: function () { return translator_1.ImportManager; } });
