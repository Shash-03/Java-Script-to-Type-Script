"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@angular/core/testing");
const router_tree_component_1 = require("./router-tree.component");
const frame_manager_1 = require("../../application-services/frame_manager");
const protocol_1 = require("../../../../../protocol");
const application_operations_1 = require("../../application-operations");
const core_1 = require("@angular/core");
describe('RouterTreeComponent', () => {
    let messageBus;
    let applicationOperationsSpy;
    let component;
    let fixture;
    let frameManager;
    beforeEach(async () => {
        applicationOperationsSpy = jasmine.createSpyObj('_appOperations', [
            'viewSourceFromRouter',
        ]);
        messageBus = jasmine.createSpyObj('MessageBus', ['on', 'emit']);
        frameManager = jasmine.createSpyObj('FrameManager', ['selectedFrame']);
        await testing_1.TestBed.configureTestingModule({
            imports: [router_tree_component_1.RouterTreeComponent],
            providers: [
                (0, core_1.provideZoneChangeDetection)(),
                { provide: application_operations_1.ApplicationOperations, useValue: applicationOperationsSpy },
                { provide: protocol_1.MessageBus, useValue: messageBus },
                { provide: frame_manager_1.FrameManager, useValue: frameManager },
            ],
        }).compileComponents();
        fixture = testing_1.TestBed.createComponent(router_tree_component_1.RouterTreeComponent);
        fixture.componentRef.setInput('routes', [
            {
                'component': 'test-cmp',
                'path': '/',
                'children': [],
                'isAux': false,
                'isLazy': false,
                'data': [],
                'isActive': false,
            },
        ]);
        component = fixture.componentInstance;
    });
    describe('router tree apis supported', () => {
        beforeEach(async () => {
            fixture.componentRef.setInput('routerDebugApiSupport', true);
            fixture.detectChanges();
        });
        it('should create', () => {
            expect(component).toBeTruthy();
        });
        it('should call application operations viewSourceFromRouter', () => {
            component.viewSourceFromRouter('routeActiveGuard', 'guard');
            expect(applicationOperationsSpy.viewSourceFromRouter).toHaveBeenCalledTimes(1);
            expect(applicationOperationsSpy.viewSourceFromRouter).toHaveBeenCalledWith('routeActiveGuard', 'guard', frameManager.selectedFrame());
        });
        it('should call application operations viewComponentSource', () => {
            component.viewComponentSource('HomeComponent');
            expect(applicationOperationsSpy.viewSourceFromRouter).toHaveBeenCalledTimes(1);
            expect(applicationOperationsSpy.viewSourceFromRouter).toHaveBeenCalledWith('HomeComponent', 'component', frameManager.selectedFrame());
        });
        it('should call emit navigateRoute', () => {
            component.navigateRoute({
                data: {
                    path: '/home',
                },
            });
            expect(messageBus.emit).toHaveBeenCalledTimes(1);
            expect(messageBus.emit).toHaveBeenCalledWith('navigateRoute', ['/home']);
        });
    });
    describe('router tree apis not supported', () => {
        beforeEach(async () => {
            fixture.componentRef.setInput('routerDebugApiSupport', false);
            fixture.detectChanges();
        });
        it('should show unsupported version message when routerDebugApiSupport is false', () => {
            fixture.componentRef.setInput('routerDebugApiSupport', false);
            fixture.detectChanges();
            const unsupportedMsg = fixture.nativeElement.querySelector('.unsupported-version');
            expect(unsupportedMsg).toBeTruthy();
            expect(unsupportedMsg.textContent).toContain('Router tree visualization is available for Angular applications using the latest Angular 20.3.5 release and above.');
        });
    });
});
