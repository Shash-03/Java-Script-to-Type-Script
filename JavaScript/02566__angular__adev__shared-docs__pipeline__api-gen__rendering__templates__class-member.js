"use strict";
/*!
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClassMember = ClassMember;
const entities_mjs_1 = require("../entities.mjs");
const categorization_mjs_1 = require("../entities/categorization.mjs");
const css_classes_mjs_1 = require("../styling/css-classes.mjs");
const function_transforms_mjs_1 = require("../transforms/function-transforms.mjs");
const class_method_info_1 = require("./class-method-info");
const code_symbols_1 = require("./code-symbols");
const code_table_of_contents_1 = require("./code-table-of-contents");
const deprecated_label_1 = require("./deprecated-label");
const raw_html_1 = require("./raw-html");
function ClassMember(props) {
    const member = props.member;
    const renderMethod = (method) => {
        const signature = method.signatures.length ? method.signatures : [method.implementation];
        return signature.map((sig) => {
            const renderableMember = (0, function_transforms_mjs_1.getFunctionMetadataRenderable)(sig, method.moduleName, method.repo);
            return <class_method_info_1.ClassMethodInfo entry={renderableMember}/>;
        });
    };
    const body = (<div className={css_classes_mjs_1.REFERENCE_MEMBER_CARD_BODY}>
      {(0, categorization_mjs_1.isClassMethodEntry)(member) ? (renderMethod(member)) : member.htmlDescription || member.deprecationMessage ? (<div className={css_classes_mjs_1.REFERENCE_MEMBER_CARD_ITEM}>
          <deprecated_label_1.DeprecatedLabel entry={member}/>
          {member.experimental && <span className="docs-member-tag">@experimental</span>}
          <raw_html_1.RawHtml value={member.htmlDescription}/>
        </div>) : (<></>)}
    </div>);
    const memberName = member.name;
    const displayName = member.displayName;
    const returnType = getMemberType(member);
    return (<div id={memberName} className={css_classes_mjs_1.REFERENCE_MEMBER_CARD}>
      <header className={css_classes_mjs_1.REFERENCE_MEMBER_CARD_HEADER}>
        <h3>{displayName ?? memberName}</h3>
        {(0, categorization_mjs_1.isClassMethodEntry)(member) && member.signatures.length > 1 ? (<span>{member.signatures.length} overloads</span>) : returnType ? (<code_symbols_1.CodeSymbol code={returnType}/>) : (<></>)}
      </header>
      {body}
      {(0, categorization_mjs_1.isInterfaceEntry)(member) ? (<code_table_of_contents_1.CodeTableOfContents entry={member} hideCopyButton={true} embedded={true}/>) : (<></>)}
    </div>);
}
function getMemberType(entry) {
    if ((0, categorization_mjs_1.isClassMethodEntry)(entry)) {
        return entry.implementation.returnType;
    }
    else if ((0, categorization_mjs_1.isPropertyEntry)(entry) || (0, categorization_mjs_1.isGetterEntry)(entry) || (0, categorization_mjs_1.isSetterEntry)(entry)) {
        return entry.type;
    }
    else if (entry.memberType === entities_mjs_1.MemberType.TypeAlias) {
        return 'type';
    }
    else if (entry.memberType === entities_mjs_1.MemberType.Interface) {
        return 'interface';
    }
    return null;
}
