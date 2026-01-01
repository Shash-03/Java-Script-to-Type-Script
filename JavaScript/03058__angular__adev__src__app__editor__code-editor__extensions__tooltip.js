"use strict";
/*!
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTooltipExtension = void 0;
const view_1 = require("@codemirror/view");
const marked_1 = require("marked");
const rxjs_1 = require("rxjs");
const actions_1 = require("../workers/enums/actions");
const getTooltipExtension = (emitter, currentFile, sendRequestToTsVfs) => {
    return (0, view_1.hoverTooltip)(async (_, pos) => {
        sendRequestToTsVfs({
            action: actions_1.TsVfsWorkerActions.DISPLAY_TOOLTIP_REQUEST,
            data: {
                file: currentFile().filename,
                position: pos,
            },
        });
        const response = await new Promise((resolve) => {
            emitter
                .pipe((0, rxjs_1.filter)((event) => event.action === actions_1.TsVfsWorkerActions.DISPLAY_TOOLTIP_RESPONSE), (0, rxjs_1.take)(1))
                .subscribe((message) => {
                resolve(message.data);
            });
        });
        if (!response?.displayParts)
            return null;
        const { displayParts, tags, documentation } = response;
        return {
            pos,
            create() {
                const tooltip = document.createElement('div');
                tooltip.appendChild(getHtmlFromDisplayParts(displayParts));
                // use documentation if available as it's more informative than tags
                if (documentation?.[0]?.text) {
                    tooltip.appendChild(getMarkedHtmlFromString(documentation[0]?.text));
                }
                else if (tags?.length) {
                    tooltip.appendChild(getTagsHtml(tags));
                }
                return {
                    dom: tooltip,
                    // Note: force the tooltip to scroll to the top on mount and on position change
                    // because depending on the position of the mouse and the size of the tooltip content,
                    // the tooltip might render with its initial scroll position on the bottom
                    mount: (_) => forceTooltipScrollTop(),
                    positioned: (_) => forceTooltipScrollTop(),
                };
            },
            above: true, // always show the tooltip above the cursor
        };
    }, {
        hideOnChange: true,
    });
};
exports.getTooltipExtension = getTooltipExtension;
function forceTooltipScrollTop() {
    const activeTooltip = document.querySelector('.cm-tooltip');
    // only scroll if the tooltip is scrollable
    if (activeTooltip && activeTooltip.scrollHeight > activeTooltip.clientHeight) {
        activeTooltip.scroll(0, -activeTooltip.scrollHeight);
    }
}
function getMarkedHtmlFromString(content) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = (0, marked_1.marked)(content);
    return wrapper;
}
function getHtmlFromDisplayParts(displayParts) {
    const wrapper = document.createElement('div');
    let displayPartWrapper = document.createElement('div');
    for (const part of displayParts) {
        const span = document.createElement('span');
        span.classList.add(part.kind);
        span.textContent = part.text;
        // create new div to separate lines when a line break is found
        if (part.kind === 'lineBreak') {
            wrapper.appendChild(displayPartWrapper);
            displayPartWrapper = document.createElement('div');
        }
        else {
            displayPartWrapper.appendChild(span);
        }
    }
    wrapper.appendChild(displayPartWrapper);
    return wrapper;
}
function getTagsHtml(tags) {
    const tagsWrapper = document.createElement('div');
    let contentString = '';
    for (let tag of tags) {
        contentString += `\n@${tag.name}\n`;
        if (tag.text) {
            for (const { text } of tag.text) {
                contentString += text;
            }
        }
    }
    tagsWrapper.innerHTML = (0, marked_1.marked)(contentString);
    return tagsWrapper;
}
