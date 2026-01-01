"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WithText = exports.Default = void 0;
const react_1 = __importDefault(require("react"));
const sitecore_jss_nextjs_1 = require("@sitecore-jss/sitecore-jss-nextjs");
const PromoDefaultComponent = (props) => (<div className={`component promo ${props.params.styles}`}>
    <div className="component-content">
      <span className="is-empty-hint">Promo</span>
    </div>
  </div>);
const Default = (props) => {
    const id = props.params.RenderingIdentifier;
    if (props.fields) {
        return (<div className={`component promo ${props.params.styles}`} id={id ? id : undefined}>
        <div className="component-content">
          <div className="field-promoicon">
            <sitecore_jss_nextjs_1.Image field={props.fields.PromoIcon}/>
          </div>
          <div className="promo-text">
            <div>
              <div className="field-promotext">
                <sitecore_jss_nextjs_1.RichText field={props.fields.PromoText}/>
              </div>
            </div>
            <div className="field-promolink">
              <sitecore_jss_nextjs_1.Link field={props.fields.PromoLink}/>
            </div>
          </div>
        </div>
      </div>);
    }
    return <PromoDefaultComponent {...props}/>;
};
exports.Default = Default;
const WithText = (props) => {
    const id = props.params.RenderingIdentifier;
    if (props.fields) {
        return (<div className={`component promo ${props.params.styles}`} id={id ? id : undefined}>
        <div className="component-content">
          <div className="field-promoicon">
            <sitecore_jss_nextjs_1.Image field={props.fields.PromoIcon}/>
          </div>
          <div className="promo-text">
            <div>
              <div className="field-promotext">
                <sitecore_jss_nextjs_1.Text className="promo-text" field={props.fields.PromoText}/>
              </div>
            </div>
            <div className="field-promotext">
              <sitecore_jss_nextjs_1.Text className="promo-text" field={props.fields.PromoText2}/>
            </div>
          </div>
        </div>
      </div>);
    }
    return <PromoDefaultComponent {...props}/>;
};
exports.WithText = WithText;
