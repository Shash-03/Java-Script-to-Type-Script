"use strict";
/*!
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@angular/core/testing");
const reference_scroll_handler_service_1 = require("../services/reference-scroll-handler.service");
const router_1 = require("@angular/router");
const testing_2 = require("@angular/router/testing");
const api_reference_details_page_component_1 = __importDefault(require("./api-reference-details-page.component"));
describe('ApiReferenceDetailsPage', () => {
    let component;
    let fixture;
    let fakeApiReferenceScrollHandler = {
        setupListeners: () => { },
    };
    const SAMPLE_CONTENT_WITH_SECTIONS = `<div class="docs-api">
    <div class="docs-reference-section">API</div>
    <div class="docs-reference-members"></div>
    <div class="docs-reference-section">Description</div>
    <div class="docs-reference-section">Examples</div>
    <div class="docs-reference-section">Usage Notes</div>
  </div>`;
    beforeEach(async () => {
        testing_1.TestBed.configureTestingModule({
            imports: [api_reference_details_page_component_1.default],
            providers: [
                (0, router_1.provideRouter)([
                    {
                        path: '**',
                        component: api_reference_details_page_component_1.default,
                        data: {
                            'docContent': {
                                id: 'id',
                                contents: SAMPLE_CONTENT_WITH_SECTIONS,
                            },
                        },
                    },
                ], (0, router_1.withComponentInputBinding)()),
            ],
        });
        testing_1.TestBed.overrideProvider(reference_scroll_handler_service_1.ReferenceScrollHandler, { useValue: fakeApiReferenceScrollHandler });
        const harness = await testing_2.RouterTestingHarness.create();
        fixture = harness.fixture;
        component = await harness.navigateByUrl('/', api_reference_details_page_component_1.default);
        fixture.detectChanges();
    });
    it('should create', () => {
        expect(component).toBeTruthy();
    });
    it('should load the doc content', () => {
        expect(component.docContent()?.contents).toBeTruthy();
        const docsViewer = fixture.nativeElement.querySelector('main');
        expect(docsViewer).toBeTruthy();
    });
});
