"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamicState = void 0;
exports.getDynamicHTMLPostponedState = getDynamicHTMLPostponedState;
exports.getDynamicDataPostponedState = getDynamicDataPostponedState;
exports.parsePostponedState = parsePostponedState;
exports.getPostponedFromState = getPostponedFromState;
const get_dynamic_param_1 = require("../../shared/lib/router/utils/get-dynamic-param");
const resume_data_cache_1 = require("../resume-data-cache/resume-data-cache");
const resume_data_cache_2 = require("../resume-data-cache/resume-data-cache");
var DynamicState;
(function (DynamicState) {
    /**
     * The dynamic access occurred during the RSC render phase.
     */
    DynamicState[DynamicState["DATA"] = 1] = "DATA";
    /**
     * The dynamic access occurred during the HTML shell render phase.
     */
    DynamicState[DynamicState["HTML"] = 2] = "HTML";
})(DynamicState || (exports.DynamicState = DynamicState = {}));
async function getDynamicHTMLPostponedState(postponed, preludeState, fallbackRouteParams, resumeDataCache, isCacheComponentsEnabled) {
    const data = [preludeState, postponed];
    const dataString = JSON.stringify(data);
    // If there are no fallback route params, we can just serialize the postponed
    // state as is.
    if (!fallbackRouteParams || fallbackRouteParams.size === 0) {
        // Serialized as `<postponedString.length>:<postponedString><renderResumeDataCache>`
        return `${dataString.length}:${dataString}${await (0, resume_data_cache_2.stringifyResumeDataCache)((0, resume_data_cache_1.createRenderResumeDataCache)(resumeDataCache), isCacheComponentsEnabled)}`;
    }
    const replacements = Array.from(fallbackRouteParams.entries());
    const replacementsString = JSON.stringify(replacements);
    // Serialized as `<replacements.length><replacements><data>`
    const postponedString = `${replacementsString.length}${replacementsString}${dataString}`;
    // Serialized as `<postponedString.length>:<postponedString><renderResumeDataCache>`
    return `${postponedString.length}:${postponedString}${await (0, resume_data_cache_2.stringifyResumeDataCache)(resumeDataCache, isCacheComponentsEnabled)}`;
}
async function getDynamicDataPostponedState(resumeDataCache, isCacheComponentsEnabled) {
    return `4:null${await (0, resume_data_cache_2.stringifyResumeDataCache)((0, resume_data_cache_1.createRenderResumeDataCache)(resumeDataCache), isCacheComponentsEnabled)}`;
}
function parsePostponedState(state, interpolatedParams) {
    try {
        const postponedStringLengthMatch = state.match(/^([0-9]*):/)?.[1];
        if (!postponedStringLengthMatch) {
            throw new Error(`Invariant: invalid postponed state ${state}`);
        }
        const postponedStringLength = parseInt(postponedStringLengthMatch);
        // We add a `:` to the end of the length as the first character of the
        // postponed string is the length of the replacement entries.
        const postponedString = state.slice(postponedStringLengthMatch.length + 1, postponedStringLengthMatch.length + postponedStringLength + 1);
        const renderResumeDataCache = (0, resume_data_cache_1.createRenderResumeDataCache)(state.slice(postponedStringLengthMatch.length + postponedStringLength + 1));
        try {
            if (postponedString === 'null') {
                return { type: DynamicState.DATA, renderResumeDataCache };
            }
            if (/^[0-9]/.test(postponedString)) {
                const match = postponedString.match(/^([0-9]*)/)?.[1];
                if (!match) {
                    throw new Error(`Invariant: invalid postponed state ${JSON.stringify(postponedString)}`);
                }
                // This is the length of the replacements entries.
                const length = parseInt(match);
                const replacements = JSON.parse(postponedString.slice(match.length, 
                // We then go to the end of the string.
                match.length + length));
                let postponed = postponedString.slice(match.length + length);
                for (const [segmentKey, [searchValue, dynamicParamType],] of replacements) {
                    const { treeSegment: [, 
                    // This is the same value that'll be used in the postponed state
                    // as it's part of the tree data. That's why we use it as the
                    // replacement value.
                    value,], } = (0, get_dynamic_param_1.getDynamicParam)(interpolatedParams, segmentKey, dynamicParamType, null);
                    postponed = postponed.replaceAll(searchValue, value);
                }
                return {
                    type: DynamicState.HTML,
                    data: JSON.parse(postponed),
                    renderResumeDataCache,
                };
            }
            return {
                type: DynamicState.HTML,
                data: JSON.parse(postponedString),
                renderResumeDataCache,
            };
        }
        catch (err) {
            console.error('Failed to parse postponed state', err);
            return { type: DynamicState.DATA, renderResumeDataCache };
        }
    }
    catch (err) {
        console.error('Failed to parse postponed state', err);
        return {
            type: DynamicState.DATA,
            renderResumeDataCache: (0, resume_data_cache_1.createPrerenderResumeDataCache)(),
        };
    }
}
function getPostponedFromState(state) {
    const [preludeState, postponed] = state.data;
    return { preludeState, postponed };
}
