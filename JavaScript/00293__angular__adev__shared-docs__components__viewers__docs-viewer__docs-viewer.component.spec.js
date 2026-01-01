"use strict";
/*!
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@angular/core/testing");
const platform_browser_1 = require("@angular/platform-browser");
const router_1 = require("@angular/router");
const providers_1 = require("../../../providers");
const example_viewer_component_1 = require("../example-viewer/example-viewer.component");
const docs_viewer_component_1 = require("./docs-viewer.component");
const icon_component_1 = require("../../icon/icon.component");
const breadcrumb_component_1 = require("../../breadcrumb/breadcrumb.component");
const services_1 = require("../../../services");
const copy_source_code_button_component_1 = require("../../copy-source-code-button/copy-source-code-button.component");
const copy_link_anchor_component_1 = require("../../copy-link-anchor/copy-link-anchor.component");
const table_of_contents_component_1 = require("../../table-of-contents/table-of-contents.component");
const core_1 = require("@angular/core");
const clipboard_1 = require("@angular/cdk/clipboard");
describe('DocViewer', () => {
    let fixture;
    let exampleContentSpy;
    let navigationStateSpy;
    const exampleDocContentWithExampleViewerPlaceholders = `<div class="docs-code linenums" visibleLines="[12, 31]" expanded="true" path="hello-world/hello-world-new.ts">
    <div class="docs-code-header">A styled code example</div>
    <pre>
      <code><div class="hljs-ln-line"><span class="hljs-comment">/*!</div><div class="hljs-ln-line"> * @license</div><div class="hljs-ln-line"> * Copyright Google LLC All Rights Reserved.</div><div class="hljs-ln-line"> *</div><div class="hljs-ln-line"> * Use of this source code is governed by an MIT-style license that can be</div><div class="hljs-ln-line"> * found in the LICENSE file at https://angular.dev/license</div><div class="hljs-ln-line"> */</span></div><div class="hljs-ln-line"></div><div class="hljs-ln-line remove"><span class="hljs-keyword">import</span> {ChangeDetectorRef, Component, <span class="hljs-keyword">inject</span>, signal} <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@angular/core&#x27;</span>;</div><div class="hljs-ln-line add"><span class="hljs-keyword">import</span> {Component, signal} <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@angular/core&#x27;</span>;</div><div class="hljs-ln-line"><span class="hljs-keyword">import</span> {CommonModule} <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@angular/common&#x27;</span>;</div><div class="hljs-ln-line"></div><div class="hljs-ln-line highlighted">@Component({</div><div class="hljs-ln-line highlighted">  selector: <span class="hljs-string">&#x27;hello-world&#x27;</span>,</div><div class="hljs-ln-line highlighted">  imports: [CommonModule],</div><div class="hljs-ln-line highlighted">  templateUrl: <span class="hljs-string">&#x27;./hello-world.html&#x27;</span>,</div><div class="hljs-ln-line highlighted">  styleUrls: [<span class="hljs-string">&#x27;./hello-world.css&#x27;</span>],</div><div class="hljs-ln-line highlighted">})</div><div class="hljs-ln-line">export <span class="hljs-keyword">default</span> <span class="hljs-keyword">class</span> HelloWorldComponent {</div><div class="hljs-ln-line remove">  world = <span class="hljs-string">&#x27;World&#x27;</span>;</div><div class="hljs-ln-line add">  world = <span class="hljs-string">&#x27;World!!!&#x27;</span>;</div><div class="hljs-ln-line">  <span class="hljs-keyword">count</span> = signal(<span class="hljs-number">0</span>);</div><div class="hljs-ln-line remove">  changeDetector = <span class="hljs-keyword">inject</span>(ChangeDetectorRef);</div><div class="hljs-ln-line"></div><div class="hljs-ln-line">  increase(): <span class="hljs-keyword">void</span> {</div><div class="hljs-ln-line">    <span class="hljs-keyword">this</span>.<span class="hljs-keyword">count</span>.update((<span class="hljs-keyword">previous</span>) =&gt; {</div><div class="hljs-ln-line highlighted">      <span class="hljs-keyword">return</span> <span class="hljs-keyword">previous</span> + <span class="hljs-number">1</span>;</div><div class="hljs-ln-line">    });</div><div class="hljs-ln-line remove">    <span class="hljs-keyword">this</span>.changeDetector.detectChanges();</div><div class="hljs-ln-line">  }</div><div class="hljs-ln-line">}</div><div class="hljs-ln-line"></div></code>
    </pre>
  </div>`;
    const exampleDocContentWithExpandedExampleViewerPlaceholders = `<div class="docs-code-multifile" expanded="true" path="hello-world/hello-world-new.ts">
  <div class="docs-code" visibleLines="[12, 31]" path="hello-world/hello-world-new.ts">
    <pre>
      <code><div class="hljs-ln-line"><span class="hljs-comment">/*!</div><div class="hljs-ln-line"> * @license</div><div class="hljs-ln-line"> * Copyright Google LLC All Rights Reserved.</div><div class="hljs-ln-line"> *</div><div class="hljs-ln-line"> * Use of this source code is governed by an MIT-style license that can be</div><div class="hljs-ln-line"> * found in the LICENSE file at https://angular.dev/license</div><div class="hljs-ln-line"> */</span></div><div class="hljs-ln-line"></div><div class="hljs-ln-line remove"><span class="hljs-keyword">import</span> {ChangeDetectorRef, Component, <span class="hljs-keyword">inject</span>, signal} <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@angular/core&#x27;</span>;</div><div class="hljs-ln-line add"><span class="hljs-keyword">import</span> {Component, signal} <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@angular/core&#x27;</span>;</div><div class="hljs-ln-line"><span class="hljs-keyword">import</span> {CommonModule} <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@angular/common&#x27;</span>;</div><div class="hljs-ln-line"></div><div class="hljs-ln-line">@Component({</div><div class="hljs-ln-line">  selector: <span class="hljs-string">&#x27;hello-world&#x27;</span>,</div><div class="hljs-ln-line">  imports: [CommonModule],</div><div class="hljs-ln-line">  templateUrl: <span class="hljs-string">&#x27;./hello-world.html&#x27;</span>,</div><div class="hljs-ln-line">  styleUrls: [<span class="hljs-string">&#x27;./hello-world.css&#x27;</span>],</div><div class="hljs-ln-line">})</div><div class="hljs-ln-line">export <span class="hljs-keyword">default</span> <span class="hljs-keyword">class</span> HelloWorldComponent {</div><div class="hljs-ln-line remove">  world = <span class="hljs-string">&#x27;World&#x27;</span>;</div><div class="hljs-ln-line add">  world = <span class="hljs-string">&#x27;World!!!&#x27;</span>;</div><div class="hljs-ln-line">  <span class="hljs-keyword">count</span> = signal(<span class="hljs-number">0</span>);</div><div class="hljs-ln-line remove">  changeDetector = <span class="hljs-keyword">inject</span>(ChangeDetectorRef);</div><div class="hljs-ln-line"></div><div class="hljs-ln-line">  increase(): <span class="hljs-keyword">void</span> {</div><div class="hljs-ln-line">    <span class="hljs-keyword">this</span>.<span class="hljs-keyword">count</span>.update((<span class="hljs-keyword">previous</span>) =&gt; {</div><div class="hljs-ln-line">      <span class="hljs-keyword">return</span> <span class="hljs-keyword">previous</span> + <span class="hljs-number">1</span>;</div><div class="hljs-ln-line">    });</div><div class="hljs-ln-line remove">    <span class="hljs-keyword">this</span>.changeDetector.detectChanges();</div><div class="hljs-ln-line">  }</div><div class="hljs-ln-line">}</div><div class="hljs-ln-line"></div></code>
    </pre>
  </div>
  <div class="docs-code linenums" path="hello-world/hello-world.html">
    <pre>
      <code><div class="hljs-ln-line"><span class="language-xml"><span class="hljs-tag">&lt;<span class="hljs-name">h2</span>&gt;</span>Hello </span><span class="hljs-template-variable">{{ <span class="hljs-name">world</span> }}</span><span class="language-xml"><span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span></div><div class="hljs-ln-line"><span class="hljs-tag">&lt;<span class="hljs-name">button</span> (<span class="hljs-attr">click</span>)=<span class="hljs-string">&quot;increase()&quot;</span>&gt;</span>Increase<span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span></div><div class="hljs-ln-line"><span class="hljs-tag">&lt;<span class="hljs-name">p</span>&gt;</span>Counter: </span><span class="hljs-template-variable">{{ <span class="hljs-name">count</span>() }}</span><span class="language-xml"><span class="hljs-tag">&lt;/<span class="hljs-name">p</span>&gt;</span></div><div class="hljs-ln-line"></span></div></code>
    </pre>
  </div>
</div>`;
    const exampleContentWithIcons = `
    <p>Content</p>
    <docs-icon>light_mode</docs-icon>
    <p>More content</p>
    <docs-icon>dark_mode</docs-icon>
  `;
    const exampleContentWithBreadcrumbPlaceholder = `
    <docs-breadcrumb></docs-breadcrumb>
    <p>Content</p>
  `;
    const exampleContentWithCodeSnippet = `
    <div class="docs-code" path="forms/src/app/actor.ts" header="src/app/actor.ts">
        <code>
          <div class="hljs-ln-line"></div>
        </code>
    </div>
  `;
    const exampleContentWithHeadings = `
    <h2>Heading h2</h2>
    <h3>Heading h3</h3>
  `;
    const exampleContentWithDocsAnchor = `
    <h2 id="test-section">
      <a href="#test-section" class="docs-anchor" tabindex="-1" aria-label="Link to Test Section">Test Section</a>
    </h2>
  `;
    beforeEach(() => {
        exampleContentSpy = jasmine.createSpyObj('ExampleViewerContentLoader', ['getCodeExampleData']);
        navigationStateSpy = jasmine.createSpyObj(services_1.NavigationState, ['activeNavigationItem']);
    });
    beforeEach(async () => {
        await testing_1.TestBed.configureTestingModule({
            imports: [docs_viewer_component_1.DocViewer],
            providers: [
                (0, router_1.provideRouter)([]),
                (0, core_1.provideZonelessChangeDetection)(),
                { provide: providers_1.EXAMPLE_VIEWER_CONTENT_LOADER, useValue: exampleContentSpy },
                { provide: services_1.NavigationState, useValue: navigationStateSpy },
            ],
        });
        fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
    });
    it('should load doc into innerHTML', async () => {
        const fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
        fixture.componentRef.setInput('docContent', 'hello world');
        await fixture.whenStable();
        expect(fixture.nativeElement.innerHTML).toBe('hello world');
    });
    it('should instantiate example viewer with only a single file', async () => {
        const fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
        fixture.componentRef.setInput('docContent', exampleDocContentWithExampleViewerPlaceholders);
        await fixture.whenStable();
        const exampleViewer = fixture.debugElement.query(platform_browser_1.By.directive(example_viewer_component_1.ExampleViewer));
        expect(exampleViewer).not.toBeNull();
        const copySourceCodeButton = fixture.debugElement.query(platform_browser_1.By.directive(copy_source_code_button_component_1.CopySourceCodeButton));
        expect(copySourceCodeButton).not.toBeNull();
        const checkIcon = copySourceCodeButton.query(platform_browser_1.By.directive(icon_component_1.IconComponent));
        expect(checkIcon.nativeElement.classList).toContain(`material-symbols-outlined`);
        expect(checkIcon.nativeElement.classList).toContain(`docs-check`);
        expect(checkIcon.nativeElement.innerHTML).toBe('check');
    });
    it('should display example viewer in multi file mode when provided example is multi file snippet', async () => {
        const fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
        fixture.componentRef.setInput('docContent', exampleDocContentWithExpandedExampleViewerPlaceholders);
        await fixture.whenStable();
        const exampleViewer = fixture.debugElement.query(platform_browser_1.By.directive(example_viewer_component_1.ExampleViewer));
        expect(exampleViewer).not.toBeNull();
        expect(exampleViewer.componentInstance.tabs().length).toBe(2);
    });
    it('should render Icon component when content has <docs-icon> element', async () => {
        const fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
        const renderComponentSpy = spyOn(fixture.componentInstance, 'renderComponent');
        fixture.componentRef.setInput('docContent', exampleContentWithIcons);
        await fixture.whenStable();
        expect(renderComponentSpy).toHaveBeenCalledTimes(2);
        expect(renderComponentSpy.calls.allArgs()[0][0]).toBe(icon_component_1.IconComponent);
        expect(renderComponentSpy.calls.allArgs()[0][1].innerText).toEqual(`light_mode`);
        expect(renderComponentSpy.calls.allArgs()[1][0]).toBe(icon_component_1.IconComponent);
        expect(renderComponentSpy.calls.allArgs()[1][1].innerText).toEqual(`dark_mode`);
    });
    it('should render Breadcrumb component when content has <docs-breadcrumb> element', async () => {
        navigationStateSpy.activeNavigationItem.and.returnValue({
            label: 'Active Item',
            parent: {
                label: 'Parent Item',
            },
        });
        const fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
        const renderComponentSpy = spyOn(fixture.componentInstance, 'renderComponent');
        fixture.componentRef.setInput('docContent', exampleContentWithBreadcrumbPlaceholder);
        await fixture.whenStable();
        expect(renderComponentSpy).toHaveBeenCalledTimes(1);
        expect(renderComponentSpy.calls.allArgs()[0][0]).toBe(breadcrumb_component_1.Breadcrumb);
    });
    it('should render copy source code buttons', async () => {
        const fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
        fixture.componentRef.setInput('docContent', exampleContentWithCodeSnippet);
        await fixture.whenStable();
        const copySourceCodeButton = fixture.debugElement.query(platform_browser_1.By.directive(copy_source_code_button_component_1.CopySourceCodeButton));
        expect(copySourceCodeButton).toBeTruthy();
    });
    it('should render ToC', async () => {
        const fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
        const renderComponentSpy = spyOn(fixture.componentInstance, 'renderComponent');
        fixture.componentRef.setInput('docContent', exampleContentWithHeadings);
        fixture.componentRef.setInput('hasToc', true);
        await fixture.whenStable();
        expect(renderComponentSpy).toHaveBeenCalled();
        expect(renderComponentSpy.calls.allArgs()[0][0]).toBe(table_of_contents_component_1.TableOfContents);
    });
    it('should not render ToC when hasToc is false', async () => {
        const fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
        const renderComponentSpy = spyOn(fixture.componentInstance, 'renderComponent');
        fixture.componentRef.setInput('docContent', exampleContentWithHeadings);
        fixture.componentRef.setInput('hasToc', false);
        await fixture.whenStable();
        expect(renderComponentSpy).not.toHaveBeenCalled();
    });
    it('should setup copy link functionality for docs-anchor elements', async () => {
        const fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
        fixture.componentRef.setInput('docContent', exampleContentWithDocsAnchor);
        await fixture.whenStable();
        const copyLinkButton = fixture.debugElement.query(platform_browser_1.By.directive(copy_link_anchor_component_1.CopyLinkButton));
        expect(copyLinkButton).toBeTruthy();
        const anchor = fixture.nativeElement.querySelector('a.docs-anchor');
        expect(anchor).toBeTruthy();
        const copyButton = fixture.nativeElement.querySelector('docs-copy-link-button');
        expect(copyButton).toBeTruthy();
    });
    it('should copy link to clipboard when copy button is clicked', async () => {
        const clipboard = testing_1.TestBed.inject(clipboard_1.Clipboard);
        const clipboardSpy = spyOn(clipboard, 'copy').and.returnValue(true);
        const fixture = testing_1.TestBed.createComponent(docs_viewer_component_1.DocViewer);
        fixture.componentRef.setInput('docContent', exampleContentWithDocsAnchor);
        await fixture.whenStable();
        const copyButton = fixture.nativeElement.querySelector('docs-copy-link-button');
        copyButton.click();
        expect(clipboardSpy).toHaveBeenCalled();
        // Because the copyButton click bubbles up to an anchor tag, causing a navigation, it is
        // necessary to undo this location change by going back in the history.
        window.history.back();
    });
});
