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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Model = void 0;
const client_common_1 = require("@prisma/client-common");
const DMMF = __importStar(require("@prisma/dmmf"));
const ts = __importStar(require("@prisma/ts-builders"));
const indent_string_1 = __importDefault(require("indent-string"));
const klona_1 = require("klona");
const TSClient_1 = require("../TSClient");
const utils_1 = require("../utils");
const Args_1 = require("./Args");
const constants_1 = require("./constants");
const Count_1 = require("./Count");
const helpers_1 = require("./helpers");
const Input_1 = require("./Input");
const ModelFieldRefs_1 = require("./ModelFieldRefs");
const Output_1 = require("./Output");
const Payload_1 = require("./Payload");
const SelectIncludeOmit_1 = require("./SelectIncludeOmit");
const getModelActions_1 = require("./utils/getModelActions");
const tsx = __importStar(require("./utils/type-builders"));
class Model {
    constructor(model, context) {
        this.model = model;
        this.context = context;
        this.dmmf = context.dmmf;
        this.type = this.context.dmmf.outputTypeMap.model[model.name];
        this.createManyAndReturnType = this.context.dmmf.outputTypeMap.model[(0, utils_1.getCreateManyAndReturnOutputType)(model.name)];
        this.updateManyAndReturnType = this.context.dmmf.outputTypeMap.model[(0, utils_1.getUpdateManyAndReturnOutputType)(model.name)];
        this.mapping = this.context.dmmf.mappings.modelOperations.find((m) => m.model === model.name);
    }
    get argsTypes() {
        const argsTypes = [];
        for (const action of Object.keys(DMMF.ModelAction)) {
            const fieldName = this.rootFieldNameForAction(action);
            if (!fieldName) {
                continue;
            }
            const field = this.dmmf.rootFieldMap[fieldName];
            if (!field) {
                throw new Error(`Oops this must not happen. Could not find field ${fieldName} on either Query or Mutation`);
            }
            if (action === 'updateMany' ||
                action === 'deleteMany' ||
                action === 'createMany' ||
                action === 'findRaw' ||
                action === 'aggregateRaw') {
                argsTypes.push(new Args_1.ArgsTypeBuilder(this.type, this.context, action)
                    .addSchemaArgs(field.args)
                    .createExport());
            }
            else if (action === 'createManyAndReturn') {
                const args = new Args_1.ArgsTypeBuilder(this.type, this.context, action)
                    .addSelectArg((0, utils_1.getSelectCreateManyAndReturnName)(this.type.name))
                    .addOmitArg()
                    .addSchemaArgs(field.args);
                if (this.createManyAndReturnType) {
                    args.addIncludeArgIfHasRelations((0, utils_1.getIncludeCreateManyAndReturnName)(this.model.name), this.createManyAndReturnType);
                }
                argsTypes.push(args.createExport());
            }
            else if (action === 'updateManyAndReturn') {
                const args = new Args_1.ArgsTypeBuilder(this.type, this.context, action)
                    .addSelectArg((0, utils_1.getSelectUpdateManyAndReturnName)(this.type.name))
                    .addOmitArg()
                    .addSchemaArgs(field.args);
                if (this.updateManyAndReturnType) {
                    args.addIncludeArgIfHasRelations((0, utils_1.getIncludeUpdateManyAndReturnName)(this.model.name), this.updateManyAndReturnType);
                }
                argsTypes.push(args.createExport());
            }
            else if (action !== 'groupBy' && action !== 'aggregate') {
                argsTypes.push(new Args_1.ArgsTypeBuilder(this.type, this.context, action)
                    .addSelectArg()
                    .addOmitArg()
                    .addIncludeArgIfHasRelations()
                    .addSchemaArgs(field.args)
                    .createExport());
            }
        }
        for (const field of this.type.fields) {
            if (!field.args.length) {
                continue;
            }
            const fieldOutput = this.dmmf.resolveOutputObjectType(field.outputType);
            if (!fieldOutput) {
                continue;
            }
            argsTypes.push(new Args_1.ArgsTypeBuilder(fieldOutput, this.context)
                .addSelectArg()
                .addOmitArg()
                .addIncludeArgIfHasRelations()
                .addSchemaArgs(field.args)
                .setGeneratedName((0, utils_1.getModelFieldArgsName)(field, this.model.name))
                .setComment(`${this.model.name}.${field.name}`)
                .createExport());
        }
        argsTypes.push(new Args_1.ArgsTypeBuilder(this.type, this.context)
            .addSelectArg()
            .addOmitArg()
            .addIncludeArgIfHasRelations()
            .createExport());
        return argsTypes;
    }
    rootFieldNameForAction(action) {
        return this.mapping?.[action];
    }
    getGroupByTypes() {
        const { model, mapping } = this;
        const groupByType = this.dmmf.outputTypeMap.prisma[(0, utils_1.getGroupByName)(model.name)];
        if (!groupByType) {
            throw new Error(`Could not get group by type for model ${model.name}`);
        }
        const groupByRootField = this.dmmf.rootFieldMap[mapping.groupBy];
        if (!groupByRootField) {
            throw new Error(`Could not find groupBy root field for model ${model.name}. Mapping: ${mapping?.groupBy}`);
        }
        const groupByArgsName = (0, utils_1.getGroupByArgsName)(model.name);
        return `


export type ${groupByArgsName}<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
${(0, indent_string_1.default)(groupByRootField.args
            .map((arg) => {
            const updatedArg = { ...arg, comment: (0, helpers_1.getArgFieldJSDoc)(this.type, DMMF.ModelAction.groupBy, arg) };
            return new TSClient_1.InputField(updatedArg, this.context).toTS();
        })
            .concat(groupByType.fields
            .filter((f) => f.outputType.location === 'outputObjectTypes')
            .map((f) => {
            if (f.outputType.location === 'outputObjectTypes') {
                return `${f.name}?: ${(0, utils_1.getAggregateInputType)(f.outputType.type)}${f.name === '_count' ? ' | true' : ''}`;
            }
            // to make TS happy, but can't happen, as we filter for outputObjectTypes
            return '';
        }))
            .join('\n'), constants_1.TAB_SIZE)}
}

${ts.stringify((0, Output_1.buildOutputType)(groupByType))}

type ${(0, utils_1.getGroupByPayloadName)(model.name)}<T extends ${groupByArgsName}> = Prisma.PrismaPromise<
  Array<
    Prisma.PickEnumerable<${groupByType.name}, T['by']> &
      {
        [P in ((keyof T) & (keyof ${groupByType.name}))]: P extends '_count'
          ? T[P] extends boolean
            ? number
            : Prisma.GetScalarType<T[P], ${groupByType.name}[P]>
          : Prisma.GetScalarType<T[P], ${groupByType.name}[P]>
      }
    >
  >
`;
    }
    getAggregationTypes() {
        const { model, mapping } = this;
        let aggregateType = this.dmmf.outputTypeMap.prisma[(0, utils_1.getAggregateName)(model.name)];
        if (!aggregateType) {
            throw new Error(`Could not get aggregate type "${(0, utils_1.getAggregateName)(model.name)}" for "${model.name}"`);
        }
        aggregateType = (0, klona_1.klona)(aggregateType);
        const aggregateRootField = this.dmmf.rootFieldMap[mapping.aggregate];
        if (!aggregateRootField) {
            throw new Error(`Could not find aggregate root field for model ${model.name}. Mapping: ${mapping?.aggregate}`);
        }
        const aggregateTypes = [aggregateType];
        const avgType = this.dmmf.outputTypeMap.prisma[(0, utils_1.getAvgAggregateName)(model.name)];
        const sumType = this.dmmf.outputTypeMap.prisma[(0, utils_1.getSumAggregateName)(model.name)];
        const minType = this.dmmf.outputTypeMap.prisma[(0, utils_1.getMinAggregateName)(model.name)];
        const maxType = this.dmmf.outputTypeMap.prisma[(0, utils_1.getMaxAggregateName)(model.name)];
        const countType = this.dmmf.outputTypeMap.prisma[(0, utils_1.getCountAggregateOutputName)(model.name)];
        if (avgType) {
            aggregateTypes.push(avgType);
        }
        if (sumType) {
            aggregateTypes.push(sumType);
        }
        if (minType) {
            aggregateTypes.push(minType);
        }
        if (maxType) {
            aggregateTypes.push(maxType);
        }
        if (countType) {
            aggregateTypes.push(countType);
        }
        const aggregateArgsName = (0, utils_1.getAggregateArgsName)(model.name);
        const aggregateName = (0, utils_1.getAggregateName)(model.name);
        return `${aggregateTypes
            .map(Output_1.buildOutputType)
            .map((type) => ts.stringify(type))
            .join('\n\n')}

${aggregateTypes.length > 1
            ? aggregateTypes
                .slice(1)
                .map((type) => {
                const newType = {
                    name: (0, utils_1.getAggregateInputType)(type.name),
                    constraints: {
                        maxNumFields: null,
                        minNumFields: null,
                    },
                    fields: type.fields.map((field) => ({
                        ...field,
                        name: field.name,
                        isNullable: false,
                        isRequired: false,
                        inputTypes: [
                            {
                                isList: false,
                                location: 'scalar',
                                type: 'true',
                            },
                        ],
                    })),
                };
                return new Input_1.InputType(newType, this.context).toTS();
            })
                .join('\n')
            : ''}

export type ${aggregateArgsName}<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
${(0, indent_string_1.default)(aggregateRootField.args
            .map((arg) => {
            const updatedArg = { ...arg, comment: (0, helpers_1.getArgFieldJSDoc)(this.type, DMMF.ModelAction.aggregate, arg) };
            return new TSClient_1.InputField(updatedArg, this.context).toTS();
        })
            .concat(aggregateType.fields.map((f) => {
            let data = '';
            const comment = (0, helpers_1.getArgFieldJSDoc)(this.type, DMMF.ModelAction.aggregate, f.name);
            data += comment ? (0, helpers_1.wrapComment)(comment) + '\n' : '';
            if (f.name === '_count' || f.name === 'count') {
                data += `${f.name}?: true | ${(0, utils_1.getCountAggregateInputName)(model.name)}`;
            }
            else {
                data += `${f.name}?: ${(0, utils_1.getAggregateInputType)(f.outputType.type)}`;
            }
            return data;
        }))
            .join('\n'), constants_1.TAB_SIZE)}
}

export type ${(0, utils_1.getAggregateGetName)(model.name)}<T extends ${(0, utils_1.getAggregateArgsName)(model.name)}> = {
      [P in keyof T & keyof ${aggregateName}]: P extends '_count' | 'count'
    ? T[P] extends true
      ? number
      : Prisma.GetScalarType<T[P], ${aggregateName}[P]>
    : Prisma.GetScalarType<T[P], ${aggregateName}[P]>
}`;
    }
    getDeepInputTypes() {
        return this.dmmf.inputObjectTypes.prisma
            ?.filter((i) => i.meta?.grouping === this.model.name)
            .map((inputType) => new Input_1.InputType(inputType, this.context).toTS())
            .join('\n');
    }
    getCountTypes() {
        const countTypes = this.dmmf.schema.outputObjectTypes.prisma
            ?.filter((t) => t.name === (0, utils_1.getCountOutputTypeName)(this.model.name))
            .map((t) => new Count_1.Count(t, this.context));
        return countTypes.map((t) => t.toTS()).join('\n');
    }
    getModelExport() {
        const docLines = this.model.documentation ?? '';
        const modelLine = `Model ${this.model.name}\n`;
        const docs = `${modelLine}${docLines}`;
        const modelTypeExport = ts
            .moduleExport(ts.typeDeclaration(`${this.model.name}Model`, ts
            .namedType(`runtime.Types.Result.DefaultSelection`)
            .addGenericArgument(ts.namedType((0, utils_1.getPayloadName)(this.model.name)))))
            .setDocComment(ts.docComment(docs));
        return ts.stringify(modelTypeExport);
    }
    toTS() {
        const { model } = this;
        const isComposite = this.dmmf.isComposite(model.name);
        const omitType = ts.stringify((0, SelectIncludeOmit_1.buildOmitType)({ modelName: this.model.name, context: this.context, fields: this.type.fields }), {
            newLine: 'leading',
        });
        const hasRelationField = model.fields.some((f) => f.kind === 'object');
        const includeType = hasRelationField
            ? ts.stringify((0, SelectIncludeOmit_1.buildIncludeType)({ modelName: this.model.name, context: this.context, fields: this.type.fields }), {
                newLine: 'leading',
            })
            : '';
        const createManyAndReturnIncludeType = hasRelationField && this.createManyAndReturnType
            ? ts.stringify((0, SelectIncludeOmit_1.buildIncludeType)({
                typeName: (0, utils_1.getIncludeCreateManyAndReturnName)(this.model.name),
                modelName: this.model.name,
                context: this.context,
                fields: this.createManyAndReturnType.fields,
            }), {
                newLine: 'leading',
            })
            : '';
        const updateManyAndReturnIncludeType = hasRelationField && this.updateManyAndReturnType
            ? ts.stringify((0, SelectIncludeOmit_1.buildIncludeType)({
                typeName: (0, utils_1.getIncludeUpdateManyAndReturnName)(this.model.name),
                modelName: this.model.name,
                context: this.context,
                fields: this.updateManyAndReturnType.fields,
            }), {
                newLine: 'leading',
            })
            : '';
        return `
${this.getModelExport()}

${!isComposite ? this.getAggregationTypes() : ''}

${!isComposite ? this.getGroupByTypes() : ''}

${this.getDeepInputTypes()}

${this.getCountTypes()}

${ts.stringify((0, SelectIncludeOmit_1.buildSelectType)({ modelName: this.model.name, fields: this.type.fields, context: this.context }))}
${this.createManyAndReturnType
            ? ts.stringify((0, SelectIncludeOmit_1.buildSelectType)({
                modelName: this.model.name,
                fields: this.createManyAndReturnType.fields,
                context: this.context,
                typeName: (0, utils_1.getSelectCreateManyAndReturnName)(this.model.name),
            }), { newLine: 'leading' })
            : ''}
${this.updateManyAndReturnType
            ? ts.stringify((0, SelectIncludeOmit_1.buildSelectType)({
                modelName: this.model.name,
                fields: this.updateManyAndReturnType.fields,
                context: this.context,
                typeName: (0, utils_1.getSelectUpdateManyAndReturnName)(this.model.name),
            }), { newLine: 'leading' })
            : ''}
${ts.stringify((0, SelectIncludeOmit_1.buildScalarSelectType)({ modelName: this.model.name, fields: this.type.fields, context: this.context }), {
            newLine: 'leading',
        })}
${omitType}${includeType}${createManyAndReturnIncludeType}${updateManyAndReturnIncludeType}

${ts.stringify((0, Payload_1.buildModelPayload)(this.model, this.context), { newLine: 'none' })}

export type ${model.name}GetPayload<S extends boolean | null | undefined | ${(0, utils_1.getModelArgName)(model.name)}> = runtime.Types.Result.GetResult<${(0, utils_1.getPayloadName)(model.name)}, S>

${isComposite ? '' : new ModelDelegate(this.type, this.context).toTS()}

${new ModelFieldRefs_1.ModelFieldRefs(this.type).toTS()}

// Custom InputTypes
${this.argsTypes.map((type) => ts.stringify(type)).join('\n\n')}
`;
    }
}
exports.Model = Model;
class ModelDelegate {
    constructor(outputType, context) {
        this.outputType = outputType;
        this.context = context;
    }
    /**
     * Returns all available non-aggregate or group actions
     * Includes both dmmf and client-only actions
     *
     * @param availableActions
     * @returns
     */
    getNonAggregateActions(availableActions) {
        const actions = availableActions.filter((key) => key !== DMMF.ModelAction.aggregate && key !== DMMF.ModelAction.groupBy && key !== DMMF.ModelAction.count);
        return actions;
    }
    toTS() {
        const { name } = this.outputType;
        const { dmmf } = this.context;
        const mapping = dmmf.mappingsMap[name] ?? { model: name, plural: `${name}s` };
        const modelOrType = dmmf.typeAndModelMap[name];
        const availableActions = (0, getModelActions_1.getModelActions)(dmmf, name);
        const nonAggregateActions = this.getNonAggregateActions(availableActions);
        const groupByArgsName = (0, utils_1.getGroupByArgsName)(name);
        const countArgsName = (0, utils_1.getModelArgName)(name, DMMF.ModelAction.count);
        const genericDelegateParams = [utils_1.extArgsParam, ts.genericParameter('GlobalOmitOptions').default(ts.objectType())];
        const excludedArgsForCount = ['select', 'include', 'distinct', 'omit'];
        if (this.context.isPreviewFeatureOn('relationJoins')) {
            excludedArgsForCount.push('relationLoadStrategy');
        }
        const excludedArgsForCountType = excludedArgsForCount.map((name) => `'${name}'`).join(' | ');
        return `\
${availableActions.includes(DMMF.ModelAction.aggregate)
            ? `export type ${countArgsName}<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> =
  Omit<${(0, utils_1.getModelArgName)(name, DMMF.ModelAction.findMany)}, ${excludedArgsForCountType}> & {
    select?: ${(0, utils_1.getCountAggregateInputName)(name)} | true
  }
`
            : ''}
export interface ${name}Delegate<${genericDelegateParams.map((param) => ts.stringify(param)).join(', ')}> {
${(0, indent_string_1.default)(`[K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['${name}'], meta: { name: '${name}' } }`, constants_1.TAB_SIZE)}
${nonAggregateActions
            .map((action) => {
            const method = buildModelDelegateMethod(name, action, this.context);
            return ts.stringify(method, { indentLevel: 1, newLine: 'trailing' });
        })
            .join('\n')}

${availableActions.includes(DMMF.ModelAction.aggregate)
            ? `${(0, indent_string_1.default)((0, helpers_1.getMethodJSDoc)(DMMF.ModelAction.count, mapping, modelOrType), constants_1.TAB_SIZE)}
  count<T extends ${countArgsName}>(
    args?: Prisma.Subset<T, ${countArgsName}>,
  ): Prisma.PrismaPromise<
    T extends runtime.Types.Utils.Record<'select', any>
      ? T['select'] extends true
        ? number
        : Prisma.GetScalarType<T['select'], ${(0, utils_1.getCountAggregateOutputName)(name)}>
      : number
  >
`
            : ''}
${availableActions.includes(DMMF.ModelAction.aggregate)
            ? `${(0, indent_string_1.default)((0, helpers_1.getMethodJSDoc)(DMMF.ModelAction.aggregate, mapping, modelOrType), constants_1.TAB_SIZE)}
  aggregate<T extends ${(0, utils_1.getAggregateArgsName)(name)}>(args: Prisma.Subset<T, ${(0, utils_1.getAggregateArgsName)(name)}>): Prisma.PrismaPromise<${(0, utils_1.getAggregateGetName)(name)}<T>>
`
            : ''}
${availableActions.includes(DMMF.ModelAction.groupBy)
            ? `${(0, indent_string_1.default)((0, helpers_1.getMethodJSDoc)(DMMF.ModelAction.groupBy, mapping, modelOrType), constants_1.TAB_SIZE)}
  groupBy<
    T extends ${groupByArgsName},
    HasSelectOrTake extends Prisma.Or<
      Prisma.Extends<'skip', Prisma.Keys<T>>,
      Prisma.Extends<'take', Prisma.Keys<T>>
    >,
    OrderByArg extends Prisma.True extends HasSelectOrTake
      ? { orderBy: ${groupByArgsName}['orderBy'] }
      : { orderBy?: ${groupByArgsName}['orderBy'] },
    OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>,
    ByFields extends Prisma.MaybeTupleToUnion<T['by']>,
    ByValid extends Prisma.Has<ByFields, OrderFields>,
    HavingFields extends Prisma.GetHavingFields<T['having']>,
    HavingValid extends Prisma.Has<ByFields, HavingFields>,
    ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False,
    InputErrors extends ByEmpty extends Prisma.True
    ? \`Error: "by" must not be empty.\`
    : HavingValid extends Prisma.False
    ? {
        [P in HavingFields]: P extends ByFields
          ? never
          : P extends string
          ? \`Error: Field "$\{P}" used in "having" needs to be provided in "by".\`
          : [
              Error,
              'Field ',
              P,
              \` in "having" needs to be provided in "by"\`,
            ]
      }[HavingFields]
    : 'take' extends Prisma.Keys<T>
    ? 'orderBy' extends Prisma.Keys<T>
      ? ByValid extends Prisma.True
        ? {}
        : {
            [P in OrderFields]: P extends ByFields
              ? never
              : \`Error: Field "$\{P}" in "orderBy" needs to be provided in "by"\`
          }[OrderFields]
      : 'Error: If you provide "take", you also need to provide "orderBy"'
    : 'skip' extends Prisma.Keys<T>
    ? 'orderBy' extends Prisma.Keys<T>
      ? ByValid extends Prisma.True
        ? {}
        : {
            [P in OrderFields]: P extends ByFields
              ? never
              : \`Error: Field "$\{P}" in "orderBy" needs to be provided in "by"\`
          }[OrderFields]
      : 'Error: If you provide "skip", you also need to provide "orderBy"'
    : ByValid extends Prisma.True
    ? {}
    : {
        [P in OrderFields]: P extends ByFields
          ? never
          : \`Error: Field "$\{P}" in "orderBy" needs to be provided in "by"\`
      }[OrderFields]
  >(args: Prisma.SubsetIntersection<T, ${groupByArgsName}, OrderByArg> & InputErrors): {} extends InputErrors ? ${(0, utils_1.getGroupByPayloadName)(name)}<T> : Prisma.PrismaPromise<InputErrors>`
            : ''}
/**
 * Fields of the ${name} model
 */
readonly fields: ${(0, utils_1.getFieldRefsTypeName)(name)};
}

${ts.stringify(buildFluentWrapperDefinition(name, this.outputType, this.context))}
`;
    }
}
function buildModelDelegateMethod(modelName, actionName, context) {
    const mapping = context.dmmf.mappingsMap[modelName] ?? { model: modelName, plural: `${modelName}s` };
    const modelOrType = context.dmmf.typeAndModelMap[modelName];
    const dependencyValidators = getNonAggregateMethodDependencyValidations(mapping, actionName, context);
    const method = ts
        .method(actionName)
        .setDocComment(ts.docComment((0, helpers_1.getMethodJSDocBody)(actionName, mapping, modelOrType)))
        .addParameter(getNonAggregateMethodArgs(modelName, actionName, dependencyValidators))
        .setReturnType(getReturnType({ modelName, actionName }));
    const generic = getNonAggregateMethodGenericParam(modelName, actionName);
    if (generic) {
        method.addGenericParameter(generic);
    }
    for (const validator of dependencyValidators) {
        method.addGenericParameter(validator);
    }
    return method;
}
function getNonAggregateMethodArgs(modelName, actionName, dependencyValidators) {
    const makeParameter = (type) => {
        if (dependencyValidators.length > 0) {
            type = ts.intersectionType([type, ...dependencyValidators.map((validator) => ts.namedType(validator.name))]);
        }
        return ts.parameter('args', type);
    };
    if (actionName === DMMF.ModelAction.count) {
        const type = tsx.omit(ts.namedType((0, utils_1.getModelArgName)(modelName, DMMF.ModelAction.findMany)), ts
            .unionType(ts.stringLiteral('select'))
            .addVariant(ts.stringLiteral('include'))
            .addVariant(ts.stringLiteral('distinct')));
        return makeParameter(type).optional();
    }
    if (actionName === DMMF.ModelAction.findRaw || actionName === DMMF.ModelAction.aggregateRaw) {
        return makeParameter(ts.namedType(`Prisma.${(0, utils_1.getModelArgName)(modelName, actionName)}`)).optional();
    }
    const type = ts
        .namedType('Prisma.SelectSubset')
        .addGenericArgument(ts.namedType('T'))
        .addGenericArgument(ts.namedType((0, utils_1.getModelArgName)(modelName, actionName)).addGenericArgument(utils_1.extArgsParam.toArgument()));
    const param = makeParameter(type);
    if (actionName === DMMF.ModelAction.findMany ||
        actionName === DMMF.ModelAction.findFirst ||
        actionName === DMMF.ModelAction.deleteMany ||
        actionName === DMMF.ModelAction.createMany ||
        actionName === DMMF.ModelAction.createManyAndReturn ||
        actionName === DMMF.ModelAction.findFirstOrThrow) {
        param.optional();
    }
    return param;
}
function getNonAggregateMethodGenericParam(modelName, actionName) {
    if (actionName === DMMF.ModelAction.count ||
        actionName === DMMF.ModelAction.findRaw ||
        actionName === DMMF.ModelAction.aggregateRaw) {
        return null;
    }
    const arg = ts.genericParameter('T');
    if (actionName === DMMF.ModelAction.aggregate) {
        return arg.extends(ts.namedType((0, utils_1.getAggregateArgsName)(modelName)));
    }
    return arg.extends(ts.namedType((0, utils_1.getModelArgName)(modelName, actionName)));
}
function getNonAggregateMethodDependencyValidations(modelMapping, actionName, context) {
    const outputFieldName = modelMapping[actionName];
    if (!outputFieldName) {
        throw new Error(`Missing mapping for ${modelMapping.model}.${actionName}`);
    }
    const outputField = context.dmmf.outputTypeMap.prisma['Query'].fields.find((f) => f.name === outputFieldName) ??
        context.dmmf.outputTypeMap.prisma['Mutation'].fields.find((f) => f.name === outputFieldName);
    if (!outputField) {
        throw new Error(`Can't find output field ${outputFieldName} in the schema`);
    }
    const validators = [];
    for (const args of outputField.args) {
        if (args.requiresOtherFields === undefined) {
            continue;
        }
        const objectType = ts.objectType();
        for (const reqArg of args.requiresOtherFields) {
            objectType.add(ts.property(reqArg, ts.objectType()));
        }
        validators.push(ts
            .genericParameter(`${(0, client_common_1.capitalize)(args.name)}DependenciesValidator`)
            .extends(ts
            .conditionalType()
            .check(ts.stringLiteral(args.name))
            .extends(ts.namedType('Prisma.Keys<T>'))
            .then(objectType)
            .else(ts.objectType())));
    }
    return validators;
}
/**
 * Get the complicated extract output
 * @param name Model name
 * @param actionName action name
 */
function getReturnType({ modelName, actionName, isChaining = false, isNullable = false, }) {
    if (actionName === DMMF.ModelAction.count) {
        return tsx.promise(ts.numberType);
    }
    if (actionName === DMMF.ModelAction.aggregate) {
        return tsx.promise(ts.namedType((0, utils_1.getAggregateGetName)(modelName)).addGenericArgument(ts.namedType('T')));
    }
    if (actionName === DMMF.ModelAction.findRaw || actionName === DMMF.ModelAction.aggregateRaw) {
        return tsx.prismaPromise(ts.namedType('Prisma.JsonObject'));
    }
    if (actionName === DMMF.ModelAction.deleteMany ||
        actionName === DMMF.ModelAction.updateMany ||
        actionName === DMMF.ModelAction.createMany) {
        return tsx.prismaPromise(ts.namedType('Prisma.BatchPayload'));
    }
    const isList = actionName === DMMF.ModelAction.findMany ||
        actionName === DMMF.ModelAction.createManyAndReturn ||
        actionName === DMMF.ModelAction.updateManyAndReturn;
    /**
     * Important: We handle findMany or isList special, as we don't want chaining from there
     */
    if (isList) {
        let result = getResultType(modelName, actionName);
        if (isChaining) {
            result = ts.unionType(result).addVariant(ts.namedType('Null'));
        }
        return tsx.prismaPromise(result);
    }
    if (isChaining && actionName === DMMF.ModelAction.findUniqueOrThrow) {
        const nullType = isNullable ? ts.nullType : ts.namedType('Null');
        const result = ts.unionType(getResultType(modelName, actionName)).addVariant(nullType);
        return getFluentWrapper(modelName, result, nullType);
    }
    if (actionName === DMMF.ModelAction.findFirst || actionName === DMMF.ModelAction.findUnique) {
        const result = ts.unionType(getResultType(modelName, actionName)).addVariant(ts.nullType);
        return getFluentWrapper(modelName, result, ts.nullType);
    }
    return getFluentWrapper(modelName, getResultType(modelName, actionName));
}
function getFluentWrapper(modelName, resultType, nullType = ts.neverType) {
    return ts
        .namedType(`Prisma.${fluentWrapperName(modelName)}`)
        .addGenericArgument(resultType)
        .addGenericArgument(nullType)
        .addGenericArgument(utils_1.extArgsParam.toArgument())
        .addGenericArgument(ts.namedType('GlobalOmitOptions'));
}
function getResultType(modelName, actionName) {
    return ts
        .namedType('runtime.Types.Result.GetResult')
        .addGenericArgument(ts.namedType((0, utils_1.getPayloadName)(modelName)).addGenericArgument(utils_1.extArgsParam.toArgument()))
        .addGenericArgument(ts.namedType('T'))
        .addGenericArgument(ts.stringLiteral(actionName))
        .addGenericArgument(ts.namedType('GlobalOmitOptions'));
}
function buildFluentWrapperDefinition(modelName, outputType, context) {
    const definition = ts.interfaceDeclaration(fluentWrapperName(modelName));
    definition
        .addGenericParameter(ts.genericParameter('T'))
        .addGenericParameter(ts.genericParameter('Null').default(ts.neverType))
        .addGenericParameter(utils_1.extArgsParam)
        .addGenericParameter(ts.genericParameter('GlobalOmitOptions').default(ts.objectType()))
        .extends(tsx.prismaPromise(ts.namedType('T')));
    definition.add(ts.property(ts.toStringTag, ts.stringLiteral('PrismaPromise')).readonly());
    definition.addMultiple(outputType.fields
        .filter((field) => field.outputType.location === 'outputObjectTypes' &&
        !context.dmmf.isComposite(field.outputType.type) &&
        field.name !== '_count')
        .map((field) => {
        const fieldArgType = ts
            .namedType(`Prisma.${(0, utils_1.getFieldArgName)(field, modelName)}`)
            .addGenericArgument(utils_1.extArgsParam.toArgument());
        const argsParam = ts.genericParameter('T').extends(fieldArgType).default(ts.objectType());
        return ts
            .method(field.name)
            .addGenericParameter(argsParam)
            .addParameter(ts.parameter('args', subset(argsParam.toArgument(), fieldArgType)).optional())
            .setReturnType(getReturnType({
            modelName: field.outputType.type,
            actionName: field.outputType.isList ? DMMF.ModelAction.findMany : DMMF.ModelAction.findUniqueOrThrow,
            isChaining: true,
            isNullable: field.isNullable,
        }));
    }));
    definition.add(ts
        .method('then')
        .setDocComment(ts.docComment `
          Attaches callbacks for the resolution and/or rejection of the Promise.
          @param onfulfilled The callback to execute when the Promise is resolved.
          @param onrejected The callback to execute when the Promise is rejected.
          @returns A Promise for the completion of which ever callback is executed.
        `)
        .addGenericParameter(ts.genericParameter('TResult1').default(ts.namedType('T')))
        .addGenericParameter(ts.genericParameter('TResult2').default(ts.neverType))
        .addParameter(promiseCallback('onfulfilled', ts.parameter('value', ts.namedType('T')), ts.namedType('TResult1')))
        .addParameter(promiseCallback('onrejected', ts.parameter('reason', ts.anyType), ts.namedType('TResult2')))
        .setReturnType(tsx.promise(ts.unionType([ts.namedType('TResult1'), ts.namedType('TResult2')]))));
    definition.add(ts
        .method('catch')
        .setDocComment(ts.docComment `
          Attaches a callback for only the rejection of the Promise.
          @param onrejected The callback to execute when the Promise is rejected.
          @returns A Promise for the completion of the callback.
        `)
        .addGenericParameter(ts.genericParameter('TResult').default(ts.neverType))
        .addParameter(promiseCallback('onrejected', ts.parameter('reason', ts.anyType), ts.namedType('TResult')))
        .setReturnType(tsx.promise(ts.unionType([ts.namedType('T'), ts.namedType('TResult')]))));
    definition.add(ts
        .method('finally')
        .setDocComment(ts.docComment `
          Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
          resolved value cannot be modified from the callback.
          @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
          @returns A Promise for the completion of the callback.
      `)
        .addParameter(ts.parameter('onfinally', ts.unionType([ts.functionType(), ts.undefinedType, ts.nullType])).optional())
        .setReturnType(tsx.promise(ts.namedType('T'))));
    return ts.moduleExport(definition).setDocComment(ts.docComment `
      The delegate class that acts as a "Promise-like" for ${modelName}.
      Why is this prefixed with \`Prisma__\`?
      Because we want to prevent naming conflicts as mentioned in
      https://github.com/prisma/prisma-client-js/issues/707
    `);
}
function promiseCallback(name, callbackParam, returnType) {
    return ts
        .parameter(name, ts.unionType([
        ts.functionType().addParameter(callbackParam).setReturnType(typeOrPromiseLike(returnType)),
        ts.undefinedType,
        ts.nullType,
    ]))
        .optional();
}
function typeOrPromiseLike(type) {
    return ts.unionType([type, ts.namedType('PromiseLike').addGenericArgument(type)]);
}
function subset(arg, baseType) {
    return ts.namedType('Prisma.Subset').addGenericArgument(arg).addGenericArgument(baseType);
}
function fluentWrapperName(modelName) {
    return `Prisma__${modelName}Client`;
}
