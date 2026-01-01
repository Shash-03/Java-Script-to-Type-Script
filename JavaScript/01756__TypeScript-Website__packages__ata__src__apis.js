"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDTSFileForModuleWithVersion = exports.getFiletreeForModuleWithVersion = exports.getNPMVersionForModuleReference = exports.getNPMVersionsForModule = void 0;
//  https://github.com/jsdelivr/data.jsdelivr.com
const getNPMVersionsForModule = (config, moduleName) => {
    const url = `https://data.jsdelivr.com/v1/package/npm/${moduleName}`;
    return api(config, url, { cache: "no-store" });
};
exports.getNPMVersionsForModule = getNPMVersionsForModule;
const getNPMVersionForModuleReference = (config, moduleName, reference) => {
    const url = `https://data.jsdelivr.com/v1/package/resolve/npm/${moduleName}@${reference}`;
    return api(config, url);
};
exports.getNPMVersionForModuleReference = getNPMVersionForModuleReference;
const getFiletreeForModuleWithVersion = async (config, moduleName, version) => {
    const url = `https://data.jsdelivr.com/v1/package/npm/${moduleName}@${version}/flat`;
    const res = await api(config, url);
    if (res instanceof Error) {
        return res;
    }
    else {
        return {
            ...res,
            moduleName,
            version,
        };
    }
};
exports.getFiletreeForModuleWithVersion = getFiletreeForModuleWithVersion;
const getDTSFileForModuleWithVersion = async (config, moduleName, version, file) => {
    // file comes with a prefix / 
    const url = `https://cdn.jsdelivr.net/npm/${moduleName}@${version}${file}`;
    const f = config.fetcher || fetch;
    const res = await f(url);
    if (res.ok) {
        return res.text();
    }
    else {
        return new Error("OK");
    }
};
exports.getDTSFileForModuleWithVersion = getDTSFileForModuleWithVersion;
function api(config, url, init) {
    const f = config.fetcher || fetch;
    return f(url, init).then(res => {
        if (res.ok) {
            return res.json().then(f => f);
        }
        else {
            return new Error("OK");
        }
    });
}
