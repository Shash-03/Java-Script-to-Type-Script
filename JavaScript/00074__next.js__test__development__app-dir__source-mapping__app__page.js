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
exports.default = Page;
const form_1 = require("./form");
const actions1_1 = __importStar(require("./actions1"));
const actions2_1 = __importDefault(require("./actions2"));
const actions3_1 = __importDefault(require("./actions3"));
const link_1 = __importDefault(require("next/link"));
const server_component_1 = require("./server-component");
function Page() {
    const action1 = async () => {
        'use server';
        return 'declarator arrow function expression';
    };
    async function action2() {
        'use server';
        return 'function declaration';
    }
    return (<main>
      <server_component_1.ServerComponent />
      <form_1.Form id="form-1" action={actions1_1.default}/>
      <form_1.Form id="form-2" action={actions2_1.default}/>
      <form_1.Form id="form-3" action={actions3_1.default}/>
      <form_1.Form id="form-4" action={actions1_1.foo}/>
      <form_1.Form id="form-5" action={actions1_1.bar}/>
      <form_1.Form id="form-6" action={actions1_1.baz}/>
      <form_1.Form id="form-7" action={actions1_1.qux}/>
      <form_1.Form id="form-8" action={action1}/>
      <form_1.Form id="form-9" action={action2}/>
      <form_1.Form id="form-10" action={async () => {
            'use server';
            return 'arrow function expression';
        }}/>
      <form_1.Form id="form-11" action={async function () {
            'use server';
            return 'anonymous function expression';
        }}/>
      <form_1.Form id="form-12" action={async function myAction() {
            'use server';
            return 'named function expression';
        }}/>
      <link_1.default href="/client">client component page</link_1.default>
    </main>);
}
