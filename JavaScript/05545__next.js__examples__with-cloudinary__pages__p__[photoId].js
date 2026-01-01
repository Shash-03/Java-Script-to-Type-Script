"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStaticProps = void 0;
exports.getStaticPaths = getStaticPaths;
const head_1 = __importDefault(require("next/head"));
const router_1 = require("next/router");
const Carousel_1 = __importDefault(require("../../components/Carousel"));
const cachedImages_1 = __importDefault(require("../../utils/cachedImages"));
const cloudinary_1 = __importDefault(require("../../utils/cloudinary"));
const generateBlurPlaceholder_1 = __importDefault(require("../../utils/generateBlurPlaceholder"));
const Home = ({ currentPhoto }) => {
    const router = (0, router_1.useRouter)();
    const { photoId } = router.query;
    let index = Number(photoId);
    const currentPhotoUrl = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_scale,w_2560/${currentPhoto.public_id}.${currentPhoto.format}`;
    return (<>
      <head_1.default>
        <title>Next.js Conf 2022 Photos</title>
        <meta property="og:image" content={currentPhotoUrl}/>
        <meta name="twitter:image" content={currentPhotoUrl}/>
      </head_1.default>
      <main className="mx-auto max-w-[1960px] p-4">
        <Carousel_1.default currentPhoto={currentPhoto} index={index}/>
      </main>
    </>);
};
exports.default = Home;
const getStaticProps = async (context) => {
    const results = await (0, cachedImages_1.default)();
    let reducedResults = [];
    let i = 0;
    for (let result of results.resources) {
        reducedResults.push({
            id: i,
            height: result.height,
            width: result.width,
            public_id: result.public_id,
            format: result.format,
        });
        i++;
    }
    const currentPhoto = reducedResults.find((img) => img.id === Number(context.params.photoId));
    currentPhoto.blurDataUrl = await (0, generateBlurPlaceholder_1.default)(currentPhoto);
    return {
        props: {
            currentPhoto: currentPhoto,
        },
    };
};
exports.getStaticProps = getStaticProps;
async function getStaticPaths() {
    const results = await cloudinary_1.default.v2.search
        .expression(`folder:${process.env.CLOUDINARY_FOLDER}/*`)
        .sort_by("public_id", "desc")
        .max_results(400)
        .execute();
    let fullPaths = [];
    for (let i = 0; i < results.resources.length; i++) {
        fullPaths.push({ params: { photoId: i.toString() } });
    }
    return {
        paths: fullPaths,
        fallback: false,
    };
}
