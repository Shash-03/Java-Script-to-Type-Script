"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.usePanelContext = exports.PanelRouter = void 0;
const context_1 = require("./context");
const dev_overlay_menu_1 = require("./dev-overlay-menu");
const dynamic_panel_1 = require("../panel/dynamic-panel");
const route_info_1 = require("../components/errors/dev-tools-indicator/dev-tools-info/route-info");
const segment_explorer_1 = require("../components/overview/segment-explorer");
const dev_tools_header_1 = require("../components/errors/dev-tools-indicator/dev-tools-info/dev-tools-header");
const use_delayed_render_1 = require("../hooks/use-delayed-render");
const utils_1 = require("../components/errors/dev-tools-indicator/utils");
const dev_overlay_browser_1 = require("../../dev-overlay.browser");
const react_1 = require("react");
const dev_overlay_1 = require("../dev-overlay");
const shared_1 = require("../shared");
const gear_icon_1 = __importDefault(require("../icons/gear-icon"));
const loading_icon_1 = require("../icons/loading-icon");
const user_preferences_1 = require("../components/errors/dev-tools-indicator/dev-tools-info/user-preferences");
const use_shortcuts_1 = require("../hooks/use-shortcuts");
const devtools_indicator_1 = require("../components/devtools-indicator/devtools-indicator");
const save_devtools_config_1 = require("../utils/save-devtools-config");
require("./panel-router.css");
const MenuPanel = () => {
    const { setPanel, setSelectedIndex } = (0, context_1.usePanelRouterContext)();
    const { state, dispatch } = (0, dev_overlay_browser_1.useDevOverlayContext)();
    const { totalErrorCount } = (0, dev_overlay_1.useRenderErrorContext)();
    const isAppRouter = state.routerType === 'app';
    return (<dev_overlay_menu_1.DevtoolMenu items={[
            totalErrorCount > 0 && {
                title: `${totalErrorCount} ${totalErrorCount === 1 ? 'issue' : 'issues'} found. Click to view details in the dev overlay.`,
                label: 'Issues',
                value: <dev_overlay_menu_1.IssueCount>{totalErrorCount}</dev_overlay_menu_1.IssueCount>,
                onClick: () => {
                    if (state.isErrorOverlayOpen) {
                        dispatch({
                            type: shared_1.ACTION_ERROR_OVERLAY_CLOSE,
                        });
                        setPanel(null);
                        return;
                    }
                    setPanel(null);
                    setSelectedIndex(-1);
                    if (totalErrorCount > 0) {
                        dispatch({
                            type: shared_1.ACTION_ERROR_OVERLAY_OPEN,
                        });
                    }
                },
            },
            state.staticIndicator === 'disabled'
                ? undefined
                : state.staticIndicator === 'pending'
                    ? {
                        title: 'Loading...',
                        label: 'Route',
                        value: <loading_icon_1.LoadingIcon />,
                    }
                    : {
                        title: `Current route is ${state.staticIndicator}.`,
                        label: 'Route',
                        value: state.staticIndicator === 'static' ? 'Static' : 'Dynamic',
                        onClick: () => setPanel('route-type'),
                        attributes: {
                            'data-nextjs-route-type': state.staticIndicator,
                        },
                    },
            !!process.env.TURBOPACK
                ? {
                    title: 'Turbopack is enabled.',
                    label: 'Bundler',
                    value: 'Turbopack',
                }
                : {
                    title: 'Learn about Turbopack and how to enable it in your application.',
                    label: 'Bundler',
                    value: (<a href="https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack" target="_blank" rel="noreferrer noopener" className="turbopack-upgrade-link">
                  {process.env.__NEXT_BUNDLER || 'Turbopack'}
                </a>),
                },
            !!process.env.__NEXT_CACHE_COMPONENTS && {
                title: 'Cache Components is enabled.',
                label: 'Cache Components',
                value: 'Enabled',
            },
            isAppRouter && {
                label: 'Route Info',
                value: <dev_overlay_menu_1.ChevronRight />,
                onClick: () => setPanel('segment-explorer'),
                attributes: {
                    'data-segment-explorer': true,
                },
            },
            {
                label: 'Preferences',
                value: <gear_icon_1.default />,
                onClick: () => setPanel('preferences'),
                footer: true,
                attributes: {
                    'data-preferences': true,
                },
            },
        ]}/>);
};
// a little hacky but it does the trick
const useToggleDevtoolsVisibility = () => {
    const { state, dispatch, shadowRoot } = (0, dev_overlay_browser_1.useDevOverlayContext)();
    return () => {
        dispatch({
            type: shared_1.ACTION_DEV_INDICATOR_SET,
            disabled: !state.disableDevIndicator,
        });
        const menuElement = shadowRoot.getElementById('panel-route');
        const indicatorElement = shadowRoot.getElementById('data-devtools-indicator');
        if (menuElement && menuElement.firstElementChild) {
            const firstChild = menuElement.firstElementChild;
            const isCurrentlyHidden = firstChild.style.display === 'none';
            firstChild.style.display = isCurrentlyHidden ? '' : 'none';
        }
        if (indicatorElement) {
            const isCurrentlyHidden = indicatorElement.style.display === 'none';
            indicatorElement.style.display = isCurrentlyHidden ? '' : 'none';
        }
    };
};
const PanelRouter = () => {
    const { state } = (0, dev_overlay_browser_1.useDevOverlayContext)();
    const { triggerRef } = (0, context_1.usePanelRouterContext)();
    const toggleDevtools = useToggleDevtoolsVisibility();
    const isAppRouter = state.routerType === 'app';
    (0, use_shortcuts_1.useShortcuts)(state.hideShortcut ? { [state.hideShortcut]: toggleDevtools } : {}, triggerRef);
    return (<>
      <PanelRoute name="panel-selector">
        <MenuPanel />
      </PanelRoute>

      {/* TODO: NEXT-4644 */}
      <PanelRoute name="preferences">
        <dynamic_panel_1.DynamicPanel sharePanelSizeGlobally={false} sizeConfig={{
            kind: 'fixed',
            height: 500 / state.scale,
            width: 480 + 32,
        }} closeOnClickOutside header={<dev_tools_header_1.DevToolsHeader title="Preferences"/>}>
          <UserPreferencesWrapper />
        </dynamic_panel_1.DynamicPanel>
      </PanelRoute>

      {state.staticIndicator !== 'disabled' &&
            state.staticIndicator !== 'pending' && (<PanelRoute name="route-type">
            <dynamic_panel_1.DynamicPanel key={state.staticIndicator} sharePanelSizeGlobally={false} sizeConfig={{
                kind: 'fixed',
                height: state.staticIndicator === 'static'
                    ? 300 / state.scale
                    : 325 / state.scale,
                width: 400 / state.scale,
            }} closeOnClickOutside header={<dev_tools_header_1.DevToolsHeader title={`${state.staticIndicator === 'static' ? 'Static' : 'Dynamic'} Route`}/>}>
              <div className="panel-content">
                <route_info_1.RouteInfoBody routerType={state.routerType} isStaticRoute={state.staticIndicator === 'static'}/>
                <InfoFooter href={route_info_1.learnMoreLink[state.routerType][state.staticIndicator]}/>
              </div>
            </dynamic_panel_1.DynamicPanel>
          </PanelRoute>)}

      {isAppRouter && (<PanelRoute name="segment-explorer">
          <dynamic_panel_1.DynamicPanel sharePanelSizeGlobally={false} sharePanelPositionGlobally={false} draggable sizeConfig={{
                kind: 'resizable',
                maxHeight: '90vh',
                maxWidth: '90vw',
                minHeight: 200 / state.scale,
                minWidth: 250 / state.scale,
                initialSize: {
                    height: 375 / state.scale,
                    width: 400 / state.scale,
                },
            }} header={<dev_tools_header_1.DevToolsHeader title="Route Info"/>}>
            <segment_explorer_1.PageSegmentTree page={state.page}/>
          </dynamic_panel_1.DynamicPanel>
        </PanelRoute>)}
    </>);
};
exports.PanelRouter = PanelRouter;
const InfoFooter = ({ href }) => {
    return (<div className="dev-tools-info-button-container">
      <a className="dev-tools-info-learn-more-button" href={href} target="_blank" rel="noreferrer noopener">
        Learn More
      </a>
    </div>);
};
const UserPreferencesWrapper = () => {
    const { dispatch, state } = (0, dev_overlay_browser_1.useDevOverlayContext)();
    const { setPanel, setSelectedIndex } = (0, context_1.usePanelRouterContext)();
    const updateAllPanelPositions = (0, devtools_indicator_1.useUpdateAllPanelPositions)();
    return (<div className="user-preferences-wrapper">
      <user_preferences_1.UserPreferencesBody theme={state.theme} position={state.devToolsPosition} scale={state.scale} setScale={(scale) => {
            dispatch({
                type: shared_1.ACTION_DEVTOOLS_SCALE,
                scale,
            });
        }} setPosition={(devToolsPosition) => {
            dispatch({
                type: shared_1.ACTION_DEVTOOLS_POSITION,
                devToolsPosition,
            });
            updateAllPanelPositions(devToolsPosition);
        }} hideShortcut={state.hideShortcut} setHideShortcut={(value) => {
            (0, save_devtools_config_1.saveDevToolsConfig)({ hideShortcut: value });
        }} hide={() => {
            dispatch({
                type: shared_1.ACTION_DEV_INDICATOR_SET,
                disabled: true,
            });
            setSelectedIndex(-1);
            setPanel(null);
            fetch('/__nextjs_disable_dev_indicator', {
                method: 'POST',
            });
        }}/>
    </div>);
};
const usePanelContext = () => (0, react_1.useContext)(PanelContext);
exports.usePanelContext = usePanelContext;
const PanelContext = (0, react_1.createContext)(null);
// this router can be enhanced by Activity and ViewTransition trivially when we want to use them
function PanelRoute({ children, name, }) {
    const { panel } = (0, context_1.usePanelRouterContext)();
    const { mounted, rendered } = (0, use_delayed_render_1.useDelayedRender)(name === panel, {
        enterDelay: 0,
        exitDelay: utils_1.MENU_DURATION_MS,
    });
    if (!mounted)
        return null;
    return (<PanelContext value={{
            name,
            mounted,
        }}>
      <div id="panel-route" className="panel-route" style={{
            '--panel-opacity': rendered ? 1 : 0,
            '--panel-transition': `opacity ${utils_1.MENU_DURATION_MS}ms ${utils_1.MENU_CURVE}`,
        }}>
        {children}
      </div>
    </PanelContext>);
}
