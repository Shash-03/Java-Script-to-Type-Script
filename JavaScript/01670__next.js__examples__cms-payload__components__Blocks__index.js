"use client";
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
const react_1 = __importStar(require("react"));
const toKebabCase_1 = require("../../utilities/toKebabCase");
const BackgroundColor_1 = require("../BackgroundColor");
const CallToAction_1 = require("./CallToAction");
const Content_1 = require("./Content");
const MediaBlock_1 = require("./MediaBlock");
const blockComponents = {
    cta: CallToAction_1.CallToActionBlock,
    content: Content_1.ContentBlock,
    mediaBlock: MediaBlock_1.MediaBlock,
};
const Blocks = (props) => {
    const { blocks } = props;
    const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0;
    if (hasBlocks) {
        return (<react_1.Fragment>
        {blocks.map((block, index) => {
                const { blockName, blockType } = block;
                if (blockType && blockType in blockComponents) {
                    const Block = blockComponents[blockType];
                    const backgroundColor = block[`${blockType}BackgroundColor`];
                    const prevBlock = blocks[index - 1];
                    const nextBlock = blocks[index + 1];
                    const prevBlockBackground = prevBlock?.[`${prevBlock.blockType}BackgroundColor`];
                    const nextBlockBackground = nextBlock?.[`${nextBlock.blockType}BackgroundColor`];
                    let paddingTop = "large";
                    let paddingBottom = "large";
                    if (backgroundColor === prevBlockBackground) {
                        paddingTop = "medium";
                    }
                    if (backgroundColor === nextBlockBackground) {
                        paddingBottom = "medium";
                    }
                    if (Block) {
                        return (<BackgroundColor_1.BackgroundColor key={index} paddingTop={paddingTop} paddingBottom={paddingBottom} color={backgroundColor}>
                  <Block 
                        // @ts-ignore
                        id={(0, toKebabCase_1.toKebabCase)(blockName)} {...block}/>
                </BackgroundColor_1.BackgroundColor>);
                    }
                }
                return null;
            })}
      </react_1.Fragment>);
    }
    return null;
};
exports.default = Blocks;
