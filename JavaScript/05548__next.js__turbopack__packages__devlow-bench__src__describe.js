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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PREVIOUS = void 0;
exports.setCurrentScenarios = setCurrentScenarios;
exports.describe = describe;
exports.withCurrent = withCurrent;
exports.measureTime = measureTime;
exports.reportMeasurement = reportMeasurement;
const compose_js_1 = __importDefault(require("./interfaces/compose.js"));
const runner_js_1 = require("./runner.js");
let currentScenarios = null;
function setCurrentScenarios(scenarios) {
    currentScenarios = scenarios;
}
function describe(name, config, fn) {
    if (currentScenarios === null) {
        const scenarios = (currentScenarios = []);
        Promise.resolve().then(async () => {
            const ifaceNames = process.env.INTERFACE || 'interactive,console';
            const ifaces = [];
            for (const ifaceName of ifaceNames.split(',').map((s) => s.trim())) {
                let iface;
                try {
                    iface = await Promise.resolve(`${`./interfaces/${ifaceName}.js`}`).then(s => __importStar(require(s)));
                }
                catch (e) {
                    iface = await Promise.resolve(`${ifaceName}`).then(s => __importStar(require(s)));
                }
                iface = (iface && iface.default) || iface;
                if (typeof iface === 'function') {
                    iface = await iface();
                }
                if (!iface) {
                    throw new Error(`Interface ${ifaceName} is not a valid interface`);
                }
                ifaces.push(iface);
            }
            (0, runner_js_1.runScenarios)(scenarios, (0, compose_js_1.default)(...ifaces));
        });
    }
    const normalizedConfig = Object.fromEntries(Object.entries(config).map(([key, value]) => [
        key,
        typeof value === 'boolean'
            ? [value, !value]
            : value,
    ]));
    currentScenarios.push({
        name,
        config: normalizedConfig,
        only: false,
        fn: fn,
    });
}
describe.only = function describeOnly(name, config, fn) {
    describe(name, config, fn);
    currentScenarios[currentScenarios.length - 1].only = true;
};
let currentScenario = null;
function withCurrent(current, fn) {
    const prev = currentScenario;
    currentScenario = current;
    return fn().finally(() => {
        currentScenario = prev;
    });
}
exports.PREVIOUS = Symbol('previous measurement with that unit');
async function measureTime(name, options = {}) {
    const end = Date.now() - (options.offset || 0);
    await reportMeasurement(name, end, 'ms', {
        relativeTo: exports.PREVIOUS,
        ...options,
    });
}
async function reportMeasurement(name, value, unit, options = {}) {
    if (!currentScenario) {
        throw new Error('reportMeasurement() must be called inside of describe()');
    }
    if (typeof name !== 'string') {
        throw new Error('reportMeasurement() must be called with a name that is a string');
    }
    if (typeof value !== 'number') {
        throw new Error('reportMeasurement() must be called with a value that is a number');
    }
    if (isNaN(value)) {
        throw new Error('reportMeasurement() must be called with a value that is not NaN');
    }
    if (!isFinite(value)) {
        throw new Error('reportMeasurement() must be called with a value that is finite');
    }
    if (typeof unit !== 'string') {
        throw new Error('reportMeasurement() must be called with a unit that is a string');
    }
    let { relativeTo, scenario, props } = options;
    if (relativeTo === exports.PREVIOUS) {
        relativeTo = 'previous';
        for (const [prevName, prev] of currentScenario.measurements) {
            if (prev.unit === unit) {
                relativeTo = prevName;
            }
        }
    }
    currentScenario.measurements.set(name, {
        value,
        unit,
    });
    let reportedValue = value;
    if (relativeTo) {
        const prev = currentScenario.measurements.get(relativeTo);
        if (!prev) {
            throw new Error(`No measurement named ${relativeTo} found`);
        }
        if (prev.unit !== unit) {
            throw new Error(`Measurement ${relativeTo} is not a "${unit}" measurement`);
        }
        reportedValue -= prev.value;
    }
    await currentScenario.iface.measurement(scenario ?? currentScenario.scenario.scenario.name, props
        ? {
            ...currentScenario.scenario.props,
            ...props,
        }
        : currentScenario.scenario.props, name, reportedValue, unit, relativeTo);
}
