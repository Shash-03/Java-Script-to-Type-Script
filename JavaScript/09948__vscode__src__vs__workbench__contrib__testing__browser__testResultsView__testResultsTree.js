"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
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
exports.OutputPeekTree = void 0;
const dom = __importStar(require("../../../../../base/browser/dom.js"));
const actionbar_js_1 = require("../../../../../base/browser/ui/actionbar/actionbar.js");
const iconLabels_js_1 = require("../../../../../base/browser/ui/iconLabel/iconLabels.js");
const actions_js_1 = require("../../../../../base/common/actions.js");
const async_js_1 = require("../../../../../base/common/async.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const event_js_1 = require("../../../../../base/common/event.js");
const iterator_js_1 = require("../../../../../base/common/iterator.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const marshallingIds_js_1 = require("../../../../../base/common/marshallingIds.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const strings_js_1 = require("../../../../../base/common/strings.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const types_js_1 = require("../../../../../base/common/types.js");
const nls_js_1 = require("../../../../../nls.js");
const menuEntryActionViewItem_js_1 = require("../../../../../platform/actions/browser/menuEntryActionViewItem.js");
const actions_js_2 = require("../../../../../platform/actions/common/actions.js");
const listService_js_1 = require("../../../../../platform/list/browser/listService.js");
const iconRegistry_js_1 = require("../../../../../platform/theme/common/iconRegistry.js");
const constants_js_1 = require("../../common/constants.js");
const testId_js_1 = require("../../common/testId.js");
const testResult_js_1 = require("../../common/testResult.js");
const testTypes_js_1 = require("../../common/testTypes.js");
const testingContextKeys_js_1 = require("../../common/testingContextKeys.js");
const testingStates_js_1 = require("../../common/testingStates.js");
const testingUri_js_1 = require("../../common/testingUri.js");
const testItemContextOverlay_js_1 = require("../explorerProjections/testItemContextOverlay.js");
const icons = __importStar(require("../icons.js"));
const testMessageColorizer_js_1 = require("../testMessageColorizer.js");
const testResultsSubject_js_1 = require("./testResultsSubject.js");
function getTaskContext(resultId, task) {
    return { testRunName: task.name, controllerId: task.ctrlId, resultId, taskId: task.id };
}
class TestResultElement {
    get icon() {
        return icons.testingStatesToIcons.get(this.value.completedAt === undefined
            ? testTypes_js_1.TestResultState.Running
            : (0, testResult_js_1.maxCountPriority)(this.value.counts));
    }
    constructor(value) {
        this.value = value;
        this.changeEmitter = new event_js_1.Emitter();
        this.onDidChange = this.changeEmitter.event;
        this.type = 'result';
        this.id = value.id;
        this.context = value.id;
        this.label = value.name;
    }
}
const openCoverageLabel = (0, nls_js_1.localize)('openTestCoverage', 'View Test Coverage');
const closeCoverageLabel = (0, nls_js_1.localize)('closeTestCoverage', 'Close Test Coverage');
class CoverageElement {
    get label() {
        return this.isOpen ? closeCoverageLabel : openCoverageLabel;
    }
    get icon() {
        return this.isOpen ? iconRegistry_js_1.widgetClose : icons.testingCoverageReport;
    }
    get isOpen() {
        return this.coverageService.selected.get()?.fromTaskId === this.task.id;
    }
    constructor(results, task, coverageService) {
        this.task = task;
        this.coverageService = coverageService;
        this.type = 'coverage';
        this.id = `coverage-${results.id}/${task.id}`;
        this.onDidChange = event_js_1.Event.fromObservableLight(coverageService.selected);
    }
}
class OlderResultsElement {
    constructor(n) {
        this.n = n;
        this.type = 'older';
        this.onDidChange = event_js_1.Event.None;
        this.label = n === 1
            ? (0, nls_js_1.localize)('oneOlderResult', '1 older result')
            : (0, nls_js_1.localize)('nOlderResults', '{0} older results', n);
        this.id = `older-${this.n}`;
    }
}
class TestCaseElement {
    get onDidChange() {
        if (!(this.results instanceof testResult_js_1.LiveTestResult)) {
            return event_js_1.Event.None;
        }
        return event_js_1.Event.filter(this.results.onChange, e => e.item.item.extId === this.test.item.extId && e.reason !== testResult_js_1.TestResultItemChangeReason.NewMessage);
    }
    get state() {
        return this.test.tasks[this.taskIndex].state;
    }
    get label() {
        return this.test.item.label;
    }
    get labelWithIcons() {
        return (0, iconLabels_js_1.renderLabelWithIcons)(this.label);
    }
    get icon() {
        return icons.testingStatesToIcons.get(this.state);
    }
    get outputSubject() {
        return new testResultsSubject_js_1.TestOutputSubject(this.results, this.taskIndex, this.test);
    }
    constructor(results, test, taskIndex) {
        this.results = results;
        this.test = test;
        this.taskIndex = taskIndex;
        this.type = 'test';
        this.id = `${results.id}/${test.item.extId}`;
        const parentId = testId_js_1.TestId.fromString(test.item.extId).parentId;
        if (parentId) {
            this.description = '';
            for (const part of parentId.idsToRoot()) {
                if (part.isRoot) {
                    break;
                }
                const test = results.getStateById(part.toString());
                if (!test) {
                    break;
                }
                if (this.description.length) {
                    this.description += ' \u2039 ';
                }
                this.description += test.item.label;
            }
        }
        this.context = new ActionSpreadArgs([
            {
                $mid: marshallingIds_js_1.MarshalledId.TestItemContext,
                tests: [testTypes_js_1.InternalTestItem.serialize(test)],
            },
            getTaskContext(results.id, results.tasks[this.taskIndex])
        ]);
    }
}
class TaskElement {
    get icon() {
        return this.results.tasks[this.index].running ? icons.testingStatesToIcons.get(testTypes_js_1.TestResultState.Running) : undefined;
    }
    constructor(results, task, index) {
        this.results = results;
        this.task = task;
        this.index = index;
        this.changeEmitter = new event_js_1.Emitter();
        this.onDidChange = this.changeEmitter.event;
        this.type = 'task';
        this.itemsCache = new CreationCache();
        this.id = `${results.id}/${index}`;
        this.task = results.tasks[index];
        this.context = getTaskContext(results.id, this.task);
        this.label = this.task.name;
    }
}
class TestMessageElement {
    get onDidChange() {
        if (!(this.result instanceof testResult_js_1.LiveTestResult)) {
            return event_js_1.Event.None;
        }
        // rerender when the test case changes so it gets retired events
        return event_js_1.Event.filter(this.result.onChange, e => e.item.item.extId === this.test.item.extId && e.reason !== testResult_js_1.TestResultItemChangeReason.NewMessage);
    }
    get context() {
        return new ActionSpreadArgs([
            (0, testResultsSubject_js_1.getMessageArgs)(this.test, this.message),
            getTaskContext(this.result.id, this.result.tasks[this.taskIndex])
        ]);
    }
    get outputSubject() {
        return new testResultsSubject_js_1.TestOutputSubject(this.result, this.taskIndex, this.test);
    }
    constructor(result, test, taskIndex, messageIndex) {
        this.result = result;
        this.test = test;
        this.taskIndex = taskIndex;
        this.messageIndex = messageIndex;
        this.type = 'message';
        const m = this.message = test.tasks[taskIndex].messages[messageIndex];
        this.location = m.location;
        this.contextValue = m.type === testTypes_js_1.TestMessageType.Error ? m.contextValue : undefined;
        this.uri = (0, testingUri_js_1.buildTestUri)({
            type: testingUri_js_1.TestUriType.ResultMessage,
            messageIndex,
            resultId: result.id,
            taskIndex,
            testExtId: test.item.extId
        });
        this.id = this.uri.toString();
        const asPlaintext = (0, testMessageColorizer_js_1.renderTestMessageAsText)(m.message);
        const lines = (0, strings_js_1.count)(asPlaintext.trimEnd(), '\n');
        this.label = firstLine(asPlaintext);
        if (lines > 0) {
            this.description = lines > 1
                ? (0, nls_js_1.localize)('messageMoreLinesN', '+ {0} more lines', lines)
                : (0, nls_js_1.localize)('messageMoreLines1', '+ 1 more line');
        }
    }
}
class OutputPeekTree extends lifecycle_js_1.Disposable {
    constructor(container, onDidReveal, options, contextMenuService, results, instantiationService, explorerFilter, coverageService, progressService, telemetryService) {
        super();
        this.onDidReveal = onDidReveal;
        this.contextMenuService = contextMenuService;
        this.disposed = false;
        this.requestReveal = this._register(new event_js_1.Emitter());
        this.contextMenuActionRunner = this._register(new SpreadableActionRunner());
        this.onDidRequestReview = this.requestReveal.event;
        this.treeActions = instantiationService.createInstance(TreeActionsProvider, options.showRevealLocationOnMessages, this.requestReveal);
        const diffIdentityProvider = {
            getId(e) {
                return e.id;
            }
        };
        this.tree = this._register(instantiationService.createInstance(listService_js_1.WorkbenchCompressibleObjectTree, 'Test Output Peek', container, {
            getHeight: () => 22,
            getTemplateId: () => TestRunElementRenderer.ID,
        }, [instantiationService.createInstance(TestRunElementRenderer, this.treeActions)], {
            compressionEnabled: true,
            hideTwistiesOfChildlessElements: true,
            identityProvider: diffIdentityProvider,
            alwaysConsumeMouseWheel: false,
            sorter: {
                compare(a, b) {
                    if (a instanceof TestCaseElement && b instanceof TestCaseElement) {
                        return (0, testingStates_js_1.cmpPriority)(a.state, b.state);
                    }
                    return 0;
                },
            },
            accessibilityProvider: {
                getAriaLabel(element) {
                    return element.ariaLabel || element.label;
                },
                getWidgetAriaLabel() {
                    return (0, nls_js_1.localize)('testingPeekLabel', 'Test Result Messages');
                }
            }
        }));
        const cc = new CreationCache();
        const getTaskChildren = (taskElem) => {
            const { results, index, itemsCache, task } = taskElem;
            const tests = iterator_js_1.Iterable.filter(results.tests, test => test.tasks[index].state >= testTypes_js_1.TestResultState.Running || test.tasks[index].messages.length > 0);
            let result = iterator_js_1.Iterable.map(tests, test => ({
                element: itemsCache.getOrCreate(test, () => new TestCaseElement(results, test, index)),
                incompressible: true,
                children: getTestChildren(results, test, index),
            }));
            if (task.coverage.get()) {
                result = iterator_js_1.Iterable.concat(iterator_js_1.Iterable.single({
                    element: new CoverageElement(results, task, coverageService),
                    collapsible: true,
                    incompressible: true,
                }), result);
            }
            return result;
        };
        const getTestChildren = (result, test, taskIndex) => {
            return test.tasks[taskIndex].messages
                .map((m, messageIndex) => m.type === testTypes_js_1.TestMessageType.Error
                ? { element: cc.getOrCreate(m, () => new TestMessageElement(result, test, taskIndex, messageIndex)), incompressible: false }
                : undefined)
                .filter(types_js_1.isDefined);
        };
        const getResultChildren = (result) => {
            return result.tasks.map((task, taskIndex) => {
                const taskElem = cc.getOrCreate(task, () => new TaskElement(result, task, taskIndex));
                return ({
                    element: taskElem,
                    incompressible: false,
                    collapsible: true,
                    children: getTaskChildren(taskElem),
                });
            });
        };
        const getRootChildren = () => {
            let children = [];
            const older = [];
            for (const result of results.results) {
                if (!children.length && result.tasks.length) {
                    children = getResultChildren(result);
                }
                else if (children) {
                    const element = cc.getOrCreate(result, () => new TestResultElement(result));
                    older.push({
                        element,
                        incompressible: true,
                        collapsible: true,
                        collapsed: this.tree.hasElement(element) ? this.tree.isCollapsed(element) : true,
                        children: getResultChildren(result)
                    });
                }
            }
            if (!children.length) {
                return older;
            }
            if (older.length) {
                children.push({
                    element: new OlderResultsElement(older.length),
                    incompressible: true,
                    collapsible: true,
                    collapsed: true,
                    children: older,
                });
            }
            return children;
        };
        // Queued result updates to prevent spamming CPU when lots of tests are
        // completing and messaging quickly (#142514)
        const taskChildrenToUpdate = new Set();
        const taskChildrenUpdate = this._register(new async_js_1.RunOnceScheduler(() => {
            for (const taskNode of taskChildrenToUpdate) {
                if (this.tree.hasElement(taskNode)) {
                    this.tree.setChildren(taskNode, getTaskChildren(taskNode), { diffIdentityProvider });
                }
            }
            taskChildrenToUpdate.clear();
        }, 300));
        const queueTaskChildrenUpdate = (taskNode) => {
            taskChildrenToUpdate.add(taskNode);
            if (!taskChildrenUpdate.isScheduled()) {
                taskChildrenUpdate.schedule();
            }
        };
        const attachToResults = (result) => {
            const disposable = new lifecycle_js_1.DisposableStore();
            disposable.add(result.onNewTask(i => {
                this.tree.setChildren(null, getRootChildren(), { diffIdentityProvider });
                if (result.tasks.length === 1) {
                    this.requestReveal.fire(new testResultsSubject_js_1.TaskSubject(result, 0)); // reveal the first task in new runs
                }
                // note: tasks are bounded and their lifetime is equivalent to that of
                // the test result, so this doesn't leak indefinitely.
                const task = result.tasks[i];
                disposable.add((0, observable_js_1.autorun)(reader => {
                    task.coverage.read(reader); // add it to the autorun
                    queueTaskChildrenUpdate(cc.get(task));
                }));
            }));
            disposable.add(result.onEndTask(index => {
                cc.get(result.tasks[index])?.changeEmitter.fire();
            }));
            disposable.add(result.onChange(e => {
                // try updating the item in each of its tasks
                for (const [index, task] of result.tasks.entries()) {
                    const taskNode = cc.get(task);
                    if (!this.tree.hasElement(taskNode)) {
                        continue;
                    }
                    const itemNode = taskNode.itemsCache.get(e.item);
                    if (itemNode && this.tree.hasElement(itemNode)) {
                        if (e.reason === testResult_js_1.TestResultItemChangeReason.NewMessage && e.message.type === testTypes_js_1.TestMessageType.Error) {
                            this.tree.setChildren(itemNode, getTestChildren(result, e.item, index), { diffIdentityProvider });
                        }
                        return;
                    }
                    queueTaskChildrenUpdate(taskNode);
                }
            }));
            disposable.add(result.onComplete(() => {
                cc.get(result)?.changeEmitter.fire();
                disposable.dispose();
            }));
        };
        this._register(results.onResultsChanged(e => {
            // little hack here: a result change can cause the peek to be disposed,
            // but this listener will still be queued. Doing stuff with the tree
            // will cause errors.
            if (this.disposed) {
                return;
            }
            if ('completed' in e) {
                cc.get(e.completed)?.changeEmitter.fire();
            }
            else if ('started' in e) {
                attachToResults(e.started);
            }
            else {
                this.tree.setChildren(null, getRootChildren(), { diffIdentityProvider });
            }
        }));
        const revealItem = (element, preserveFocus) => {
            this.tree.setFocus([element]);
            this.tree.setSelection([element]);
            if (!preserveFocus) {
                this.tree.domFocus();
            }
        };
        this._register(onDidReveal(async ({ subject, preserveFocus = false }) => {
            if (subject instanceof testResultsSubject_js_1.TaskSubject) {
                const resultItem = this.tree.getNode(null).children.find(c => {
                    if (c.element instanceof TaskElement) {
                        return c.element.results.id === subject.result.id && c.element.index === subject.taskIndex;
                    }
                    if (c.element instanceof TestResultElement) {
                        return c.element.id === subject.result.id;
                    }
                    return false;
                });
                if (resultItem) {
                    revealItem(resultItem.element, preserveFocus);
                }
                return;
            }
            const revealElement = subject instanceof testResultsSubject_js_1.TestOutputSubject
                ? cc.get(subject.task)?.itemsCache.get(subject.test)
                : cc.get(subject.message);
            if (!revealElement || !this.tree.hasElement(revealElement)) {
                return;
            }
            const parents = [];
            for (let parent = this.tree.getParentElement(revealElement); parent; parent = this.tree.getParentElement(parent)) {
                parents.unshift(parent);
            }
            for (const parent of parents) {
                this.tree.expand(parent);
            }
            if (this.tree.getRelativeTop(revealElement) === null) {
                this.tree.reveal(revealElement, 0.5);
            }
            revealItem(revealElement, preserveFocus);
        }));
        this._register(this.tree.onDidOpen(async (e) => {
            if (e.element instanceof TestMessageElement) {
                this.requestReveal.fire(new testResultsSubject_js_1.MessageSubject(e.element.result, e.element.test, e.element.taskIndex, e.element.messageIndex));
            }
            else if (e.element instanceof TestCaseElement) {
                const t = e.element;
                const message = (0, testResultsSubject_js_1.mapFindTestMessage)(e.element.test, (_t, _m, mesasgeIndex, taskIndex) => new testResultsSubject_js_1.MessageSubject(t.results, t.test, taskIndex, mesasgeIndex));
                this.requestReveal.fire(message || new testResultsSubject_js_1.TestOutputSubject(t.results, 0, t.test));
            }
            else if (e.element instanceof CoverageElement) {
                const task = e.element.task;
                if (e.element.isOpen) {
                    return coverageService.closeCoverage();
                }
                progressService.withProgress({ location: options.locationForProgress }, () => coverageService.openCoverage(task, true));
            }
        }));
        this._register(this.tree.onDidChangeSelection(evt => {
            for (const element of evt.elements) {
                if (element && 'test' in element) {
                    explorerFilter.reveal.set(element.test.item.extId, undefined);
                    break;
                }
            }
        }));
        this._register(explorerFilter.onDidSelectTestInExplorer(testId => {
            if (this.tree.getSelection().some(e => e && 'test' in e && e.test.item.extId === testId)) {
                return;
            }
            for (const node of this.tree.getNode(null).children) {
                if (node.element instanceof TaskElement) {
                    for (const testNode of node.children) {
                        if (testNode.element instanceof TestCaseElement && testNode.element.test.item.extId === testId) {
                            this.tree.setSelection([testNode.element]);
                            if (this.tree.getRelativeTop(testNode.element) === null) {
                                this.tree.reveal(testNode.element, 0.5);
                            }
                            break;
                        }
                    }
                }
            }
        }));
        this._register(this.tree.onContextMenu(e => this.onContextMenu(e)));
        this._register(this.tree.onDidChangeCollapseState(e => {
            if (e.node.element instanceof OlderResultsElement && !e.node.collapsed) {
                telemetryService.publicLog2('testing.expandOlderResults');
            }
        }));
        this.tree.setChildren(null, getRootChildren());
        for (const result of results.results) {
            if (!result.completedAt && result instanceof testResult_js_1.LiveTestResult) {
                attachToResults(result);
            }
        }
    }
    layout(height, width) {
        this.tree.layout(height, width);
    }
    onContextMenu(evt) {
        if (!evt.element) {
            return;
        }
        const actions = this.treeActions.provideActionBar(evt.element);
        this.contextMenuService.showContextMenu({
            getAnchor: () => evt.anchor,
            getActions: () => actions.secondary.length
                ? [...actions.primary, new actions_js_1.Separator(), ...actions.secondary]
                : actions.primary,
            getActionsContext: () => evt.element?.context,
            actionRunner: this.contextMenuActionRunner,
        });
    }
    dispose() {
        super.dispose();
        this.disposed = true;
    }
}
exports.OutputPeekTree = OutputPeekTree;
class TestRunElementRenderer {
    constructor(treeActions, instantiationService) {
        this.treeActions = treeActions;
        this.instantiationService = instantiationService;
        this.templateId = TestRunElementRenderer.ID;
    }
    /** @inheritdoc */
    renderCompressedElements(node, _index, templateData) {
        const chain = node.element.elements;
        const lastElement = chain[chain.length - 1];
        if ((lastElement instanceof TaskElement || lastElement instanceof TestMessageElement) && chain.length >= 2) {
            this.doRender(chain[chain.length - 2], templateData, lastElement);
        }
        else {
            this.doRender(lastElement, templateData);
        }
    }
    /** @inheritdoc */
    renderTemplate(container) {
        const templateDisposable = new lifecycle_js_1.DisposableStore();
        container.classList.add('testing-stdtree-container');
        const icon = dom.append(container, dom.$('.state'));
        const label = dom.append(container, dom.$('.label'));
        const actionBar = new actionbar_js_1.ActionBar(container, {
            actionRunner: templateDisposable.add(new SpreadableActionRunner()),
            actionViewItemProvider: (action, options) => action instanceof actions_js_2.MenuItemAction
                ? this.instantiationService.createInstance(menuEntryActionViewItem_js_1.MenuEntryActionViewItem, action, { hoverDelegate: options.hoverDelegate })
                : undefined
        });
        const elementDisposable = new lifecycle_js_1.DisposableStore();
        templateDisposable.add(elementDisposable);
        templateDisposable.add(actionBar);
        return {
            icon,
            label,
            actionBar,
            elementDisposable,
            templateDisposable,
        };
    }
    /** @inheritdoc */
    renderElement(element, _index, templateData) {
        this.doRender(element.element, templateData);
    }
    /** @inheritdoc */
    disposeTemplate(templateData) {
        templateData.templateDisposable.dispose();
    }
    /** Called to render a new element */
    doRender(element, templateData, subjectElement) {
        templateData.elementDisposable.clear();
        templateData.elementDisposable.add(element.onDidChange(() => this.doRender(element, templateData, subjectElement)));
        this.doRenderInner(element, templateData, subjectElement);
    }
    /** Called, and may be re-called, to render or re-render an element */
    doRenderInner(element, templateData, subjectElement) {
        let { label, labelWithIcons, description } = element;
        if (subjectElement instanceof TestMessageElement) {
            description = subjectElement.label;
            if (element.description) {
                description = `${description} @ ${element.description}`;
            }
        }
        const descriptionElement = description ? dom.$('span.test-label-description', {}, description) : '';
        if (labelWithIcons) {
            dom.reset(templateData.label, ...labelWithIcons, descriptionElement);
        }
        else {
            dom.reset(templateData.label, label, descriptionElement);
        }
        const icon = element.icon;
        templateData.icon.className = `computed-state ${icon ? themables_js_1.ThemeIcon.asClassName(icon) : ''}`;
        const actions = this.treeActions.provideActionBar(element);
        templateData.actionBar.clear();
        templateData.actionBar.context = element.context;
        templateData.actionBar.push(actions.primary, { icon: true, label: false });
    }
}
TestRunElementRenderer.ID = 'testRunElementRenderer';
class TreeActionsProvider {
    constructor(showRevealLocationOnMessages, requestReveal, contextKeyService, menuService, commandService, testProfileService, editorService) {
        this.showRevealLocationOnMessages = showRevealLocationOnMessages;
        this.requestReveal = requestReveal;
        this.contextKeyService = contextKeyService;
        this.menuService = menuService;
        this.commandService = commandService;
        this.testProfileService = testProfileService;
        this.editorService = editorService;
    }
    provideActionBar(element) {
        const test = element instanceof TestCaseElement ? element.test : undefined;
        const capabilities = test ? this.testProfileService.capabilitiesForTest(test.item) : 0;
        const contextKeys = [
            ['peek', constants_js_1.Testing.OutputPeekContributionId],
            [testingContextKeys_js_1.TestingContextKeys.peekItemType.key, element.type],
        ];
        let id = actions_js_2.MenuId.TestPeekElement;
        const primary = [];
        const secondary = [];
        if (element instanceof TaskElement) {
            primary.push(new actions_js_1.Action('testing.outputPeek.showResultOutput', (0, nls_js_1.localize)('testing.showResultOutput', "Show Result Output"), themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.terminal), undefined, () => this.requestReveal.fire(new testResultsSubject_js_1.TaskSubject(element.results, element.index))));
            if (element.task.running) {
                primary.push(new actions_js_1.Action('testing.outputPeek.cancel', (0, nls_js_1.localize)('testing.cancelRun', 'Cancel Test Run'), themables_js_1.ThemeIcon.asClassName(icons.testingCancelIcon), undefined, () => this.commandService.executeCommand(constants_js_1.TestCommandId.CancelTestRunAction, element.results.id, element.task.id)));
            }
            else {
                primary.push(new actions_js_1.Action('testing.outputPeek.rerun', (0, nls_js_1.localize)('testing.reRunLastRun', 'Rerun Last Run'), themables_js_1.ThemeIcon.asClassName(icons.testingRerunIcon), undefined, () => this.commandService.executeCommand(constants_js_1.TestCommandId.ReRunLastRun, element.results.id)));
                const hasFailedTests = iterator_js_1.Iterable.some(element.results.tests, test => (0, testingStates_js_1.isFailedState)(test.ownComputedState));
                if (hasFailedTests) {
                    primary.push(new actions_js_1.Action('testing.outputPeek.rerunFailed', (0, nls_js_1.localize)('testing.reRunFailedFromLastRun', 'Rerun Failed Tests'), themables_js_1.ThemeIcon.asClassName(icons.testingRerunIcon), undefined, () => this.commandService.executeCommand(constants_js_1.TestCommandId.ReRunFailedFromLastRun, element.results.id)));
                }
                primary.push(new actions_js_1.Action('testing.outputPeek.debug', (0, nls_js_1.localize)('testing.debugLastRun', 'Debug Last Run'), themables_js_1.ThemeIcon.asClassName(icons.testingDebugIcon), undefined, () => this.commandService.executeCommand(constants_js_1.TestCommandId.DebugLastRun, element.results.id)));
                if (hasFailedTests) {
                    primary.push(new actions_js_1.Action('testing.outputPeek.debugFailed', (0, nls_js_1.localize)('testing.debugFailedFromLastRun', 'Debug Failed Tests'), themables_js_1.ThemeIcon.asClassName(icons.testingDebugIcon), undefined, () => this.commandService.executeCommand(constants_js_1.TestCommandId.DebugFailedFromLastRun, element.results.id)));
                }
            }
        }
        if (element instanceof TestResultElement) {
            // only show if there are no collapsed test nodes that have more specific choices
            if (element.value.tasks.length === 1) {
                primary.push(new actions_js_1.Action('testing.outputPeek.showResultOutput', (0, nls_js_1.localize)('testing.showResultOutput', "Show Result Output"), themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.terminal), undefined, () => this.requestReveal.fire(new testResultsSubject_js_1.TaskSubject(element.value, 0))));
            }
            primary.push(new actions_js_1.Action('testing.outputPeek.reRunLastRun', (0, nls_js_1.localize)('testing.reRunTest', "Rerun Test"), themables_js_1.ThemeIcon.asClassName(icons.testingRunIcon), undefined, () => this.commandService.executeCommand('testing.reRunLastRun', element.value.id)));
            const hasFailedTests = iterator_js_1.Iterable.some(element.value.tests, test => (0, testingStates_js_1.isFailedState)(test.ownComputedState));
            if (hasFailedTests) {
                primary.push(new actions_js_1.Action('testing.outputPeek.rerunFailedResult', (0, nls_js_1.localize)('testing.reRunFailedFromLastRun', 'Rerun Failed Tests'), themables_js_1.ThemeIcon.asClassName(icons.testingRerunIcon), undefined, () => this.commandService.executeCommand(constants_js_1.TestCommandId.ReRunFailedFromLastRun, element.value.id)));
            }
            if (capabilities & testTypes_js_1.TestRunProfileBitset.Debug) {
                primary.push(new actions_js_1.Action('testing.outputPeek.debugLastRun', (0, nls_js_1.localize)('testing.debugTest', "Debug Test"), themables_js_1.ThemeIcon.asClassName(icons.testingDebugIcon), undefined, () => this.commandService.executeCommand('testing.debugLastRun', element.value.id)));
                if (hasFailedTests) {
                    primary.push(new actions_js_1.Action('testing.outputPeek.debugFailedResult', (0, nls_js_1.localize)('testing.debugFailedFromLastRun', 'Debug Failed Tests'), themables_js_1.ThemeIcon.asClassName(icons.testingDebugIcon), undefined, () => this.commandService.executeCommand(constants_js_1.TestCommandId.DebugFailedFromLastRun, element.value.id)));
                }
            }
        }
        if (element instanceof TestCaseElement || element instanceof TestMessageElement) {
            contextKeys.push([testingContextKeys_js_1.TestingContextKeys.testResultOutdated.key, element.test.retired], [testingContextKeys_js_1.TestingContextKeys.testResultState.key, testTypes_js_1.testResultStateToContextValues[element.test.ownComputedState]], ...(0, testItemContextOverlay_js_1.getTestItemContextOverlay)(element.test, capabilities));
            const { extId, uri } = element.test.item;
            if (uri) {
                primary.push(new actions_js_1.Action('testing.outputPeek.goToTest', (0, nls_js_1.localize)('testing.goToTest', "Go to Test"), themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.goToFile), undefined, () => this.commandService.executeCommand('vscode.revealTest', extId)));
            }
            if (element.test.tasks[element.taskIndex].messages.some(m => m.type === testTypes_js_1.TestMessageType.Output)) {
                primary.push(new actions_js_1.Action('testing.outputPeek.showResultOutput', (0, nls_js_1.localize)('testing.showResultOutput', "Show Result Output"), themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.terminal), undefined, () => this.requestReveal.fire(element.outputSubject)));
            }
            secondary.push(new actions_js_1.Action('testing.outputPeek.revealInExplorer', (0, nls_js_1.localize)('testing.revealInExplorer', "Reveal in Test Explorer"), themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.listTree), undefined, () => this.commandService.executeCommand('_revealTestInExplorer', extId)));
            if (capabilities & testTypes_js_1.TestRunProfileBitset.Run) {
                primary.push(new actions_js_1.Action('testing.outputPeek.runTest', (0, nls_js_1.localize)('run test', 'Run Test'), themables_js_1.ThemeIcon.asClassName(icons.testingRunIcon), undefined, () => this.commandService.executeCommand('vscode.runTestsById', testTypes_js_1.TestRunProfileBitset.Run, extId)));
            }
            if (capabilities & testTypes_js_1.TestRunProfileBitset.Debug) {
                primary.push(new actions_js_1.Action('testing.outputPeek.debugTest', (0, nls_js_1.localize)('debug test', 'Debug Test'), themables_js_1.ThemeIcon.asClassName(icons.testingDebugIcon), undefined, () => this.commandService.executeCommand('vscode.runTestsById', testTypes_js_1.TestRunProfileBitset.Debug, extId)));
            }
        }
        if (element instanceof TestMessageElement) {
            id = actions_js_2.MenuId.TestMessageContext;
            contextKeys.push([testingContextKeys_js_1.TestingContextKeys.testMessageContext.key, element.contextValue]);
            if (this.showRevealLocationOnMessages && element.location) {
                primary.push(new actions_js_1.Action('testing.outputPeek.goToError', (0, nls_js_1.localize)('testing.goToError', "Go to Error"), themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.debugStackframe), undefined, () => this.editorService.openEditor({
                    resource: element.location.uri,
                    options: {
                        selection: element.location.range,
                        preserveFocus: true,
                    }
                })));
            }
        }
        const contextOverlay = this.contextKeyService.createOverlay(contextKeys);
        const result = { primary, secondary };
        const menu = this.menuService.getMenuActions(id, contextOverlay, { shouldForwardArgs: true });
        (0, menuEntryActionViewItem_js_1.fillInActionBarActions)(menu, result, 'inline');
        return result;
    }
}
class CreationCache {
    constructor() {
        this.v = new WeakMap();
    }
    get(key) {
        return this.v.get(key);
    }
    getOrCreate(ref, factory) {
        const existing = this.v.get(ref);
        if (existing) {
            return existing;
        }
        const fresh = factory();
        this.v.set(ref, fresh);
        return fresh;
    }
}
const firstLine = (str) => {
    const index = str.indexOf('\n');
    return index === -1 ? str : str.slice(0, index);
};
class ActionSpreadArgs {
    constructor(value) {
        this.value = value;
    }
}
class SpreadableActionRunner extends actions_js_1.ActionRunner {
    async runAction(action, context) {
        if (context instanceof ActionSpreadArgs) {
            await action.run(...context.value);
        }
        else {
            await action.run(context);
        }
    }
}
