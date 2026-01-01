"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ɵElement = exports.UntypedFormBuilder = exports.NonNullableFormBuilder = exports.FormBuilder = exports.ControlConfig = exports.ValidatorFn = exports.Validator = exports.ValidationErrors = exports.RequiredValidator = exports.PatternValidator = exports.MinValidator = exports.MinLengthValidator = exports.MaxValidator = exports.MaxLengthValidator = exports.EmailValidator = exports.CheckboxRequiredValidator = exports.AsyncValidatorFn = exports.AsyncValidator = exports.SetDisabledStateOption = exports.ɵNgSelectMultipleOption = exports.SelectMultipleControlValueAccessor = exports.SelectControlValueAccessor = exports.NgSelectOption = exports.FormGroupName = exports.FormArrayName = exports.FormGroupDirective = exports.FormArrayDirective = exports.AbstractFormDirective = exports.FormControlName = exports.FormControlDirective = exports.RangeValueAccessor = exports.RadioControlValueAccessor = exports.NumberValueAccessor = exports.ɵNgNoValidate = exports.NgModelGroup = exports.NgModel = exports.NgForm = exports.NgControlStatusGroup = exports.NgControlStatus = exports.NgControl = exports.Form = exports.DefaultValueAccessor = exports.COMPOSITION_BUFFER_MODE = exports.NG_VALUE_ACCESSOR = exports.ControlValueAccessor = exports.ControlContainer = exports.CheckboxControlValueAccessor = exports.AbstractFormGroupDirective = exports.AbstractControlDirective = exports.ɵInternalFormsSharedModule = void 0;
exports.VERSION = exports.Validators = exports.NG_VALIDATORS = exports.NG_ASYNC_VALIDATORS = exports.ɵOptionalKeys = exports.ɵFormGroupValue = exports.ɵFormGroupRawValue = exports.UntypedFormGroup = exports.isFormRecord = exports.isFormGroup = exports.FormRecord = exports.FormGroup = exports.ɵFormControlCtor = exports.UntypedFormControl = exports.isFormControl = exports.FormControlState = exports.FormControlOptions = exports.FormControl = exports.ɵFormArrayValue = exports.ɵFormArrayRawValue = exports.UntypedFormArray = exports.isFormArray = exports.FormArray = exports.ɵWriteable = exports.ɵValue = exports.ɵTypedOrUntyped = exports.ɵTokenize = exports.ɵRawValue = exports.ɵNavigate = exports.ɵGetProperty = exports.ɵCoerceStrArrToNumArr = exports.ValueChangeEvent = exports.TouchedChangeEvent = exports.StatusChangeEvent = exports.PristineChangeEvent = exports.FormSubmittedEvent = exports.FormResetEvent = exports.FormControlStatus = exports.ControlEvent = exports.AbstractControlOptions = exports.AbstractControl = void 0;
/**
 * @module
 * @description
 * This module is used for handling user input, by defining and building a `FormGroup` that
 * consists of `FormControl` objects, and mapping them onto the DOM. `FormControl`
 * objects can then be used to read information from the form DOM elements.
 *
 * Forms providers are not included in default providers; you must import these providers
 * explicitly.
 */
var directives_1 = require("./directives");
Object.defineProperty(exports, "\u0275InternalFormsSharedModule", { enumerable: true, get: function () { return directives_1.ɵInternalFormsSharedModule; } });
var abstract_control_directive_1 = require("./directives/abstract_control_directive");
Object.defineProperty(exports, "AbstractControlDirective", { enumerable: true, get: function () { return abstract_control_directive_1.AbstractControlDirective; } });
var abstract_form_group_directive_1 = require("./directives/abstract_form_group_directive");
Object.defineProperty(exports, "AbstractFormGroupDirective", { enumerable: true, get: function () { return abstract_form_group_directive_1.AbstractFormGroupDirective; } });
var checkbox_value_accessor_1 = require("./directives/checkbox_value_accessor");
Object.defineProperty(exports, "CheckboxControlValueAccessor", { enumerable: true, get: function () { return checkbox_value_accessor_1.CheckboxControlValueAccessor; } });
var control_container_1 = require("./directives/control_container");
Object.defineProperty(exports, "ControlContainer", { enumerable: true, get: function () { return control_container_1.ControlContainer; } });
var control_value_accessor_1 = require("./directives/control_value_accessor");
Object.defineProperty(exports, "ControlValueAccessor", { enumerable: true, get: function () { return control_value_accessor_1.ControlValueAccessor; } });
Object.defineProperty(exports, "NG_VALUE_ACCESSOR", { enumerable: true, get: function () { return control_value_accessor_1.NG_VALUE_ACCESSOR; } });
var default_value_accessor_1 = require("./directives/default_value_accessor");
Object.defineProperty(exports, "COMPOSITION_BUFFER_MODE", { enumerable: true, get: function () { return default_value_accessor_1.COMPOSITION_BUFFER_MODE; } });
Object.defineProperty(exports, "DefaultValueAccessor", { enumerable: true, get: function () { return default_value_accessor_1.DefaultValueAccessor; } });
var form_interface_1 = require("./directives/form_interface");
Object.defineProperty(exports, "Form", { enumerable: true, get: function () { return form_interface_1.Form; } });
var ng_control_1 = require("./directives/ng_control");
Object.defineProperty(exports, "NgControl", { enumerable: true, get: function () { return ng_control_1.NgControl; } });
var ng_control_status_1 = require("./directives/ng_control_status");
Object.defineProperty(exports, "NgControlStatus", { enumerable: true, get: function () { return ng_control_status_1.NgControlStatus; } });
Object.defineProperty(exports, "NgControlStatusGroup", { enumerable: true, get: function () { return ng_control_status_1.NgControlStatusGroup; } });
var ng_form_1 = require("./directives/ng_form");
Object.defineProperty(exports, "NgForm", { enumerable: true, get: function () { return ng_form_1.NgForm; } });
var ng_model_1 = require("./directives/ng_model");
Object.defineProperty(exports, "NgModel", { enumerable: true, get: function () { return ng_model_1.NgModel; } });
var ng_model_group_1 = require("./directives/ng_model_group");
Object.defineProperty(exports, "NgModelGroup", { enumerable: true, get: function () { return ng_model_group_1.NgModelGroup; } });
var ng_no_validate_directive_1 = require("./directives/ng_no_validate_directive");
Object.defineProperty(exports, "\u0275NgNoValidate", { enumerable: true, get: function () { return ng_no_validate_directive_1.ɵNgNoValidate; } });
var number_value_accessor_1 = require("./directives/number_value_accessor");
Object.defineProperty(exports, "NumberValueAccessor", { enumerable: true, get: function () { return number_value_accessor_1.NumberValueAccessor; } });
var radio_control_value_accessor_1 = require("./directives/radio_control_value_accessor");
Object.defineProperty(exports, "RadioControlValueAccessor", { enumerable: true, get: function () { return radio_control_value_accessor_1.RadioControlValueAccessor; } });
var range_value_accessor_1 = require("./directives/range_value_accessor");
Object.defineProperty(exports, "RangeValueAccessor", { enumerable: true, get: function () { return range_value_accessor_1.RangeValueAccessor; } });
var form_control_directive_1 = require("./directives/reactive_directives/form_control_directive");
Object.defineProperty(exports, "FormControlDirective", { enumerable: true, get: function () { return form_control_directive_1.FormControlDirective; } });
var form_control_name_1 = require("./directives/reactive_directives/form_control_name");
Object.defineProperty(exports, "FormControlName", { enumerable: true, get: function () { return form_control_name_1.FormControlName; } });
var abstract_form_directive_1 = require("./directives/reactive_directives/abstract_form.directive");
Object.defineProperty(exports, "AbstractFormDirective", { enumerable: true, get: function () { return abstract_form_directive_1.AbstractFormDirective; } });
var form_array_directive_1 = require("./directives/reactive_directives/form_array_directive");
Object.defineProperty(exports, "FormArrayDirective", { enumerable: true, get: function () { return form_array_directive_1.FormArrayDirective; } });
var form_group_directive_1 = require("./directives/reactive_directives/form_group_directive");
Object.defineProperty(exports, "FormGroupDirective", { enumerable: true, get: function () { return form_group_directive_1.FormGroupDirective; } });
var form_group_name_1 = require("./directives/reactive_directives/form_group_name");
Object.defineProperty(exports, "FormArrayName", { enumerable: true, get: function () { return form_group_name_1.FormArrayName; } });
Object.defineProperty(exports, "FormGroupName", { enumerable: true, get: function () { return form_group_name_1.FormGroupName; } });
var select_control_value_accessor_1 = require("./directives/select_control_value_accessor");
Object.defineProperty(exports, "NgSelectOption", { enumerable: true, get: function () { return select_control_value_accessor_1.NgSelectOption; } });
Object.defineProperty(exports, "SelectControlValueAccessor", { enumerable: true, get: function () { return select_control_value_accessor_1.SelectControlValueAccessor; } });
var select_multiple_control_value_accessor_1 = require("./directives/select_multiple_control_value_accessor");
Object.defineProperty(exports, "SelectMultipleControlValueAccessor", { enumerable: true, get: function () { return select_multiple_control_value_accessor_1.SelectMultipleControlValueAccessor; } });
Object.defineProperty(exports, "\u0275NgSelectMultipleOption", { enumerable: true, get: function () { return select_multiple_control_value_accessor_1.ɵNgSelectMultipleOption; } });
var shared_1 = require("./directives/shared");
Object.defineProperty(exports, "SetDisabledStateOption", { enumerable: true, get: function () { return shared_1.SetDisabledStateOption; } });
var validators_1 = require("./directives/validators");
Object.defineProperty(exports, "AsyncValidator", { enumerable: true, get: function () { return validators_1.AsyncValidator; } });
Object.defineProperty(exports, "AsyncValidatorFn", { enumerable: true, get: function () { return validators_1.AsyncValidatorFn; } });
Object.defineProperty(exports, "CheckboxRequiredValidator", { enumerable: true, get: function () { return validators_1.CheckboxRequiredValidator; } });
Object.defineProperty(exports, "EmailValidator", { enumerable: true, get: function () { return validators_1.EmailValidator; } });
Object.defineProperty(exports, "MaxLengthValidator", { enumerable: true, get: function () { return validators_1.MaxLengthValidator; } });
Object.defineProperty(exports, "MaxValidator", { enumerable: true, get: function () { return validators_1.MaxValidator; } });
Object.defineProperty(exports, "MinLengthValidator", { enumerable: true, get: function () { return validators_1.MinLengthValidator; } });
Object.defineProperty(exports, "MinValidator", { enumerable: true, get: function () { return validators_1.MinValidator; } });
Object.defineProperty(exports, "PatternValidator", { enumerable: true, get: function () { return validators_1.PatternValidator; } });
Object.defineProperty(exports, "RequiredValidator", { enumerable: true, get: function () { return validators_1.RequiredValidator; } });
Object.defineProperty(exports, "ValidationErrors", { enumerable: true, get: function () { return validators_1.ValidationErrors; } });
Object.defineProperty(exports, "Validator", { enumerable: true, get: function () { return validators_1.Validator; } });
Object.defineProperty(exports, "ValidatorFn", { enumerable: true, get: function () { return validators_1.ValidatorFn; } });
var form_builder_1 = require("./form_builder");
Object.defineProperty(exports, "ControlConfig", { enumerable: true, get: function () { return form_builder_1.ControlConfig; } });
Object.defineProperty(exports, "FormBuilder", { enumerable: true, get: function () { return form_builder_1.FormBuilder; } });
Object.defineProperty(exports, "NonNullableFormBuilder", { enumerable: true, get: function () { return form_builder_1.NonNullableFormBuilder; } });
Object.defineProperty(exports, "UntypedFormBuilder", { enumerable: true, get: function () { return form_builder_1.UntypedFormBuilder; } });
Object.defineProperty(exports, "\u0275Element", { enumerable: true, get: function () { return form_builder_1.ɵElement; } });
var abstract_model_1 = require("./model/abstract_model");
Object.defineProperty(exports, "AbstractControl", { enumerable: true, get: function () { return abstract_model_1.AbstractControl; } });
Object.defineProperty(exports, "AbstractControlOptions", { enumerable: true, get: function () { return abstract_model_1.AbstractControlOptions; } });
Object.defineProperty(exports, "ControlEvent", { enumerable: true, get: function () { return abstract_model_1.ControlEvent; } });
Object.defineProperty(exports, "FormControlStatus", { enumerable: true, get: function () { return abstract_model_1.FormControlStatus; } });
Object.defineProperty(exports, "FormResetEvent", { enumerable: true, get: function () { return abstract_model_1.FormResetEvent; } });
Object.defineProperty(exports, "FormSubmittedEvent", { enumerable: true, get: function () { return abstract_model_1.FormSubmittedEvent; } });
Object.defineProperty(exports, "PristineChangeEvent", { enumerable: true, get: function () { return abstract_model_1.PristineChangeEvent; } });
Object.defineProperty(exports, "StatusChangeEvent", { enumerable: true, get: function () { return abstract_model_1.StatusChangeEvent; } });
Object.defineProperty(exports, "TouchedChangeEvent", { enumerable: true, get: function () { return abstract_model_1.TouchedChangeEvent; } });
Object.defineProperty(exports, "ValueChangeEvent", { enumerable: true, get: function () { return abstract_model_1.ValueChangeEvent; } });
Object.defineProperty(exports, "\u0275CoerceStrArrToNumArr", { enumerable: true, get: function () { return abstract_model_1.ɵCoerceStrArrToNumArr; } });
Object.defineProperty(exports, "\u0275GetProperty", { enumerable: true, get: function () { return abstract_model_1.ɵGetProperty; } });
Object.defineProperty(exports, "\u0275Navigate", { enumerable: true, get: function () { return abstract_model_1.ɵNavigate; } });
Object.defineProperty(exports, "\u0275RawValue", { enumerable: true, get: function () { return abstract_model_1.ɵRawValue; } });
Object.defineProperty(exports, "\u0275Tokenize", { enumerable: true, get: function () { return abstract_model_1.ɵTokenize; } });
Object.defineProperty(exports, "\u0275TypedOrUntyped", { enumerable: true, get: function () { return abstract_model_1.ɵTypedOrUntyped; } });
Object.defineProperty(exports, "\u0275Value", { enumerable: true, get: function () { return abstract_model_1.ɵValue; } });
Object.defineProperty(exports, "\u0275Writeable", { enumerable: true, get: function () { return abstract_model_1.ɵWriteable; } });
var form_array_1 = require("./model/form_array");
Object.defineProperty(exports, "FormArray", { enumerable: true, get: function () { return form_array_1.FormArray; } });
Object.defineProperty(exports, "isFormArray", { enumerable: true, get: function () { return form_array_1.isFormArray; } });
Object.defineProperty(exports, "UntypedFormArray", { enumerable: true, get: function () { return form_array_1.UntypedFormArray; } });
Object.defineProperty(exports, "\u0275FormArrayRawValue", { enumerable: true, get: function () { return form_array_1.ɵFormArrayRawValue; } });
Object.defineProperty(exports, "\u0275FormArrayValue", { enumerable: true, get: function () { return form_array_1.ɵFormArrayValue; } });
var form_control_1 = require("./model/form_control");
Object.defineProperty(exports, "FormControl", { enumerable: true, get: function () { return form_control_1.FormControl; } });
Object.defineProperty(exports, "FormControlOptions", { enumerable: true, get: function () { return form_control_1.FormControlOptions; } });
Object.defineProperty(exports, "FormControlState", { enumerable: true, get: function () { return form_control_1.FormControlState; } });
Object.defineProperty(exports, "isFormControl", { enumerable: true, get: function () { return form_control_1.isFormControl; } });
Object.defineProperty(exports, "UntypedFormControl", { enumerable: true, get: function () { return form_control_1.UntypedFormControl; } });
Object.defineProperty(exports, "\u0275FormControlCtor", { enumerable: true, get: function () { return form_control_1.ɵFormControlCtor; } });
var form_group_1 = require("./model/form_group");
Object.defineProperty(exports, "FormGroup", { enumerable: true, get: function () { return form_group_1.FormGroup; } });
Object.defineProperty(exports, "FormRecord", { enumerable: true, get: function () { return form_group_1.FormRecord; } });
Object.defineProperty(exports, "isFormGroup", { enumerable: true, get: function () { return form_group_1.isFormGroup; } });
Object.defineProperty(exports, "isFormRecord", { enumerable: true, get: function () { return form_group_1.isFormRecord; } });
Object.defineProperty(exports, "UntypedFormGroup", { enumerable: true, get: function () { return form_group_1.UntypedFormGroup; } });
Object.defineProperty(exports, "\u0275FormGroupRawValue", { enumerable: true, get: function () { return form_group_1.ɵFormGroupRawValue; } });
Object.defineProperty(exports, "\u0275FormGroupValue", { enumerable: true, get: function () { return form_group_1.ɵFormGroupValue; } });
Object.defineProperty(exports, "\u0275OptionalKeys", { enumerable: true, get: function () { return form_group_1.ɵOptionalKeys; } });
var validators_2 = require("./validators");
Object.defineProperty(exports, "NG_ASYNC_VALIDATORS", { enumerable: true, get: function () { return validators_2.NG_ASYNC_VALIDATORS; } });
Object.defineProperty(exports, "NG_VALIDATORS", { enumerable: true, get: function () { return validators_2.NG_VALIDATORS; } });
Object.defineProperty(exports, "Validators", { enumerable: true, get: function () { return validators_2.Validators; } });
var version_1 = require("./version");
Object.defineProperty(exports, "VERSION", { enumerable: true, get: function () { return version_1.VERSION; } });
__exportStar(require("./form_providers"), exports);
