"use strict";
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
const react_1 = __importStar(require("react"));
const react_intersection_observer_1 = require("react-intersection-observer");
const imageAddStrategy = ({ lazyLoad, isSsr, isIntersectionObserverAvailable, inView, loaded, }) => {
    if (!lazyLoad) {
        return true;
    }
    if (isSsr) {
        return false;
    }
    if (isIntersectionObserverAvailable) {
        return inView || loaded;
    }
    return true;
};
const imageShowStrategy = ({ lazyLoad, isSsr, isIntersectionObserverAvailable, loaded, }) => {
    if (!lazyLoad) {
        return true;
    }
    if (isSsr) {
        return false;
    }
    if (isIntersectionObserverAvailable) {
        return loaded;
    }
    return true;
};
const Image = function ({ className, fadeInDuration, intersectionThreshold, intersectionMargin, pictureClassName, lazyLoad = true, style, pictureStyle, explicitWidth, data, }) {
    const [loaded, setLoaded] = (0, react_1.useState)(false);
    const handleLoad = (0, react_1.useCallback)(() => {
        setLoaded(true);
    }, []);
    const [ref, inView] = (0, react_intersection_observer_1.useInView)({
        threshold: intersectionThreshold || 0,
        rootMargin: intersectionMargin || "0px 0px 0px 0px",
        triggerOnce: true,
    });
    const isSsr = typeof window === "undefined";
    const isIntersectionObserverAvailable = isSsr
        ? false
        : !!window.IntersectionObserver;
    const absolutePositioning = {
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        right: 0,
    };
    const addImage = imageAddStrategy({
        lazyLoad,
        isSsr,
        isIntersectionObserverAvailable,
        inView,
        loaded,
    });
    const showImage = imageShowStrategy({
        lazyLoad,
        isSsr,
        isIntersectionObserverAvailable,
        inView,
        loaded,
    });
    const webpSource = data.webpSrcSet && (<source srcSet={data.webpSrcSet} sizes={data.sizes} type="image/webp"/>);
    const regularSource = data.srcSet && (<source srcSet={data.srcSet} sizes={data.sizes}/>);
    const placeholder = (<div style={{
            backgroundImage: data.base64 ? `url(${data.base64})` : null,
            backgroundColor: data.bgColor,
            backgroundSize: "cover",
            opacity: showImage ? 0 : 1,
            transition: !fadeInDuration || fadeInDuration > 0
                ? `opacity ${fadeInDuration || 500}ms ${fadeInDuration || 500}ms`
                : null,
            ...absolutePositioning,
        }}/>);
    const { width, aspectRatio } = data;
    const height = data.height || width / aspectRatio;
    const sizer = (<svg className={pictureClassName} style={{
            width: explicitWidth ? `${width}px` : "100%",
            height: "auto",
            display: "block",
            ...pictureStyle,
        }} height={height} width={width}/>);
    return (<div ref={ref} className={className} style={{
            display: "inline-block",
            overflow: "hidden",
            ...style,
            position: "relative",
        }}>
      {sizer}
      {placeholder}
      {addImage && (<picture style={{
                ...absolutePositioning,
                opacity: showImage ? 1 : 0,
                transition: !fadeInDuration || fadeInDuration > 0
                    ? `opacity ${fadeInDuration || 500}ms`
                    : null,
            }}>
          {webpSource}
          {regularSource}
          {data.src && (<img src={data.src} alt={data.alt} title={data.title} onLoad={handleLoad} style={{ width: "100%" }}/>)}
        </picture>)}
      <noscript>
        <picture className={pictureClassName} style={{ ...pictureStyle }}>
          {webpSource}
          {regularSource}
          {data.src && <img src={data.src} alt={data.alt} title={data.title}/>}
        </picture>
      </noscript>
    </div>);
};
exports.default = Image;
