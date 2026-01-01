"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksQuickAccessProvider = void 0;
const nls_js_1 = require("../../../../nls.js");
const pickerQuickAccess_js_1 = require("../../../../platform/quickinput/browser/pickerQuickAccess.js");
const filters_js_1 = require("../../../../base/common/filters.js");
const tasks_js_1 = require("../common/tasks.js");
const taskQuickPick_js_1 = require("./taskQuickPick.js");
const types_js_1 = require("../../../../base/common/types.js");
class TasksQuickAccessProvider extends pickerQuickAccess_js_1.PickerQuickAccessProvider {
    constructor(extensionService, _taskService, _configurationService, _quickInputService, _notificationService, _dialogService, _themeService, _storageService) {
        super(TasksQuickAccessProvider.PREFIX, {
            noResultsPick: {
                label: (0, nls_js_1.localize)('noTaskResults', "No matching tasks")
            }
        });
        this._taskService = _taskService;
        this._configurationService = _configurationService;
        this._quickInputService = _quickInputService;
        this._notificationService = _notificationService;
        this._dialogService = _dialogService;
        this._themeService = _themeService;
        this._storageService = _storageService;
    }
    async _getPicks(filter, disposables, token) {
        if (token.isCancellationRequested) {
            return [];
        }
        const taskQuickPick = new taskQuickPick_js_1.TaskQuickPick(this._taskService, this._configurationService, this._quickInputService, this._notificationService, this._themeService, this._dialogService, this._storageService);
        const topLevelPicks = await taskQuickPick.getTopLevelEntries();
        const taskPicks = [];
        for (const entry of topLevelPicks.entries) {
            const highlights = (0, filters_js_1.matchesFuzzy)(filter, entry.label);
            if (!highlights) {
                continue;
            }
            if (entry.type === 'separator') {
                taskPicks.push(entry);
            }
            const task = entry.task;
            const quickAccessEntry = entry;
            quickAccessEntry.highlights = { label: highlights };
            quickAccessEntry.trigger = (index) => {
                if ((index === 1) && (quickAccessEntry.buttons?.length === 2)) {
                    const key = (task && !(0, types_js_1.isString)(task)) ? task.getKey() : undefined;
                    if (key) {
                        this._taskService.removeRecentlyUsedTask(key);
                    }
                    return pickerQuickAccess_js_1.TriggerAction.REFRESH_PICKER;
                }
                else {
                    if (tasks_js_1.ContributedTask.is(task)) {
                        this._taskService.customize(task, undefined, true);
                    }
                    else if (tasks_js_1.CustomTask.is(task)) {
                        this._taskService.openConfig(task);
                    }
                    return pickerQuickAccess_js_1.TriggerAction.CLOSE_PICKER;
                }
            };
            quickAccessEntry.accept = async () => {
                if ((0, types_js_1.isString)(task)) {
                    // switch to quick pick and show second level
                    const showResult = await taskQuickPick.show((0, nls_js_1.localize)('TaskService.pickRunTask', 'Select the task to run'), undefined, task);
                    if (showResult) {
                        this._taskService.run(showResult, { attachProblemMatcher: true });
                    }
                }
                else {
                    this._taskService.run(await this._toTask(task), { attachProblemMatcher: true });
                }
            };
            taskPicks.push(quickAccessEntry);
        }
        return taskPicks;
    }
    async _toTask(task) {
        if (!tasks_js_1.ConfiguringTask.is(task)) {
            return task;
        }
        return this._taskService.tryResolveTask(task);
    }
}
exports.TasksQuickAccessProvider = TasksQuickAccessProvider;
TasksQuickAccessProvider.PREFIX = 'task ';
