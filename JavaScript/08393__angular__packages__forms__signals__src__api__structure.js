"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.form = form;
exports.applyEach = applyEach;
exports.apply = apply;
exports.applyWhen = applyWhen;
exports.applyWhenValue = applyWhenValue;
exports.submit = submit;
exports.schema = schema;
const core_1 = require("@angular/core");
const field_adapter_1 = require("../field/field_adapter");
const manager_1 = require("../field/manager");
const node_1 = require("../field/node");
const validation_1 = require("../field/validation");
const logic_1 = require("../schema/logic");
const path_node_1 = require("../schema/path_node");
const schema_1 = require("../schema/schema");
const normalize_form_args_1 = require("../util/normalize_form_args");
const type_guards_1 = require("../util/type_guards");
function form(...args) {
    const [model, schema, options] = (0, normalize_form_args_1.normalizeFormArgs)(args);
    const injector = options?.injector ?? (0, core_1.inject)(core_1.Injector);
    const pathNode = (0, core_1.runInInjectionContext)(injector, () => schema_1.SchemaImpl.rootCompile(schema));
    const fieldManager = new manager_1.FormFieldManager(injector, options?.name);
    const adapter = options?.adapter ?? new field_adapter_1.BasicFieldAdapter();
    const fieldRoot = node_1.FieldNode.newRoot(fieldManager, model, pathNode, adapter);
    fieldManager.createFieldManagementEffect(fieldRoot.structure);
    return fieldRoot.fieldProxy;
}
function applyEach(path, schema) {
    (0, schema_1.assertPathIsCurrent)(path);
    const elementPath = path_node_1.FieldPathNode.unwrapFieldPath(path).getChild(logic_1.DYNAMIC).fieldPathProxy;
    apply(elementPath, schema);
}
/**
 * Applies a predefined schema to a given `FieldPath`.
 *
 * @example
 * ```ts
 * const nameSchema = schema<{first: string, last: string}>((name) => {
 *   required(name.first);
 *   required(name.last);
 * });
 * const profileForm = form(signal({name: {first: '', last: ''}, age: 0}), (profile) => {
 *   apply(profile.name, nameSchema);
 * });
 * ```
 *
 * @param path The target path to apply the schema to.
 * @param schema The schema to apply to the property
 * @template TValue The data type of the field to apply the schema to.
 *
 * @category structure
 * @experimental 21.0.0
 */
function apply(path, schema) {
    (0, schema_1.assertPathIsCurrent)(path);
    const pathNode = path_node_1.FieldPathNode.unwrapFieldPath(path);
    pathNode.mergeIn(schema_1.SchemaImpl.create(schema));
}
/**
 * Conditionally applies a predefined schema to a given `FieldPath`.
 *
 * @param path The target path to apply the schema to.
 * @param logic A `LogicFn<T, boolean>` that returns `true` when the schema should be applied.
 * @param schema The schema to apply to the field when the `logic` function returns `true`.
 * @template TValue The data type of the field to apply the schema to.
 *
 * @category structure
 * @experimental 21.0.0
 */
function applyWhen(path, logic, schema) {
    (0, schema_1.assertPathIsCurrent)(path);
    const pathNode = path_node_1.FieldPathNode.unwrapFieldPath(path);
    pathNode.mergeIn(schema_1.SchemaImpl.create(schema), { fn: logic, path });
}
function applyWhenValue(path, predicate, schema) {
    applyWhen(path, ({ value }) => predicate(value()), schema);
}
/**
 * Submits a given `FieldTree` using the given action function and applies any submission errors
 * resulting from the action to the field. Submission errors returned by the `action` will be integrated
 * into the field as a `ValidationError` on the sub-field indicated by the `field` property of the
 * submission error.
 *
 * @example
 * ```ts
 * async function registerNewUser(registrationForm: FieldTree<{username: string, password: string}>) {
 *   const result = await myClient.registerNewUser(registrationForm().value());
 *   if (result.errorCode === myClient.ErrorCode.USERNAME_TAKEN) {
 *     return [{
 *       field: registrationForm.username,
 *       error: {kind: 'server', message: 'Username already taken'}
 *     }];
 *   }
 *   return undefined;
 * }
 *
 * const registrationForm = form(signal({username: 'god', password: ''}));
 * submit(registrationForm, async (f) => {
 *   return registerNewUser(registrationForm);
 * });
 * registrationForm.username().errors(); // [{kind: 'server', message: 'Username already taken'}]
 * ```
 *
 * @param form The field to submit.
 * @param action An asynchronous action used to submit the field. The action may return submission
 * errors.
 * @template TModel The data type of the field being submitted.
 *
 * @category submission
 * @experimental 21.0.0
 */
async function submit(form, action) {
    const node = form();
    markAllAsTouched(node);
    // Fail fast if the form is already invalid.
    if (node.invalid()) {
        return;
    }
    node.submitState.selfSubmitting.set(true);
    try {
        const errors = await action(form);
        errors && setSubmissionErrors(node, errors);
    }
    finally {
        node.submitState.selfSubmitting.set(false);
    }
}
/**
 * Sets a list of submission errors to their individual fields.
 *
 * @param submittedField The field that was submitted, resulting in the errors.
 * @param errors The errors to set.
 */
function setSubmissionErrors(submittedField, errors) {
    if (!(0, type_guards_1.isArray)(errors)) {
        errors = [errors];
    }
    const errorsByField = new Map();
    for (const error of errors) {
        const errorWithField = (0, validation_1.addDefaultField)(error, submittedField.fieldProxy);
        const field = errorWithField.fieldTree();
        let fieldErrors = errorsByField.get(field);
        if (!fieldErrors) {
            fieldErrors = [];
            errorsByField.set(field, fieldErrors);
        }
        fieldErrors.push(errorWithField);
    }
    for (const [field, fieldErrors] of errorsByField) {
        field.submitState.submissionErrors.set(fieldErrors);
    }
}
/**
 * Creates a `Schema` that adds logic rules to a form.
 * @param fn A **non-reactive** function that sets up reactive logic rules for the form.
 * @returns A schema object that implements the given logic.
 * @template TValue The value type of a `FieldTree` that this schema binds to.
 *
 * @category structure
 * @experimental 21.0.0
 */
function schema(fn) {
    return schema_1.SchemaImpl.create(fn);
}
/** Marks a {@link node} and its descendants as touched. */
function markAllAsTouched(node) {
    node.markAsTouched();
    for (const child of node.structure.children()) {
        markAllAsTouched(child);
    }
}
