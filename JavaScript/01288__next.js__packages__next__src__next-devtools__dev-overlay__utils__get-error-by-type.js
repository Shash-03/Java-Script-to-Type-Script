"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.useFrames = void 0;
exports.getErrorByType = getErrorByType;
const stack_frame_1 = require("../../shared/stack-frame");
const error_source_1 = require("../../../shared/lib/error-source");
const react_1 = __importDefault(require("react"));
const useFrames = (error) => {
    if (!error)
        return [];
    if ('use' in react_1.default) {
        const frames = error.frames;
        if (typeof frames !== 'function') {
            throw new Error('Invariant: frames must be a function when the React version has React.use. This is a bug in Next.js.');
        }
        return react_1.default.use(frames());
    }
    else {
        if (!Array.isArray(error.frames)) {
            throw new Error('Invariant: frames must be an array when the React version does not have React.use. This is a bug in Next.js.');
        }
        return error.frames;
    }
};
exports.useFrames = useFrames;
async function getErrorByType(event, isAppDir) {
    const baseError = {
        id: event.id,
        runtime: true,
        error: event.error,
        type: event.type,
    };
    if ('use' in react_1.default) {
        const readyRuntimeError = {
            ...baseError,
            // createMemoizedPromise dedups calls to getOriginalStackFrames
            frames: createMemoizedPromise(async () => {
                return await (0, stack_frame_1.getOriginalStackFrames)(event.frames, (0, error_source_1.getErrorSource)(event.error), isAppDir);
            }),
        };
        return readyRuntimeError;
    }
    else {
        const readyRuntimeError = {
            ...baseError,
            // createMemoizedPromise dedups calls to getOriginalStackFrames
            frames: await (0, stack_frame_1.getOriginalStackFrames)(event.frames, (0, error_source_1.getErrorSource)(event.error), isAppDir),
        };
        return readyRuntimeError;
    }
}
function createMemoizedPromise(promiseFactory) {
    const cachedPromise = promiseFactory();
    return function () {
        return cachedPromise;
    };
}
