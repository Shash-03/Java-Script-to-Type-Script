"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Modal;
const react_1 = require("@headlessui/react");
const framer_motion_1 = require("framer-motion");
const router_1 = require("next/router");
const react_2 = require("react");
const react_use_keypress_1 = __importDefault(require("react-use-keypress"));
const SharedModal_1 = __importDefault(require("./SharedModal"));
function Modal({ images, onClose, }) {
    let overlayRef = (0, react_2.useRef)();
    const router = (0, router_1.useRouter)();
    const { photoId } = router.query;
    let index = Number(photoId);
    const [direction, setDirection] = (0, react_2.useState)(0);
    const [curIndex, setCurIndex] = (0, react_2.useState)(index);
    function handleClose() {
        router.push("/", undefined, { shallow: true });
        onClose();
    }
    function changePhotoId(newVal) {
        if (newVal > index) {
            setDirection(1);
        }
        else {
            setDirection(-1);
        }
        setCurIndex(newVal);
        router.push({
            query: { photoId: newVal },
        }, `/p/${newVal}`, { shallow: true });
    }
    (0, react_use_keypress_1.default)("ArrowRight", () => {
        if (index + 1 < images.length) {
            changePhotoId(index + 1);
        }
    });
    (0, react_use_keypress_1.default)("ArrowLeft", () => {
        if (index > 0) {
            changePhotoId(index - 1);
        }
    });
    return (<react_1.Dialog static open={true} onClose={handleClose} initialFocus={overlayRef} className="fixed inset-0 z-10 flex items-center justify-center">
      <react_1.Dialog.Overlay ref={overlayRef} as={framer_motion_1.motion.div} key="backdrop" className="fixed inset-0 z-30 bg-black/70 backdrop-blur-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }}/>
      <SharedModal_1.default index={curIndex} direction={direction} images={images} changePhotoId={changePhotoId} closeModal={handleClose} navigation={true}/>
    </react_1.Dialog>);
}
