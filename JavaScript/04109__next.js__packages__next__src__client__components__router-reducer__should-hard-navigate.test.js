"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const should_hard_navigate_1 = require("./should-hard-navigate");
describe('shouldHardNavigate', () => {
    it('should return false if the segments match', () => {
        const getInitialRouterStateTree = () => [
            '',
            {
                children: [
                    'linking',
                    {
                        children: ['', {}],
                    },
                ],
            },
            undefined,
            undefined,
            true,
        ];
        const initialRouterStateTree = getInitialRouterStateTree();
        const getFlightData = () => {
            return [
                [
                    'children',
                    'linking',
                    'children',
                    'about',
                    [
                        'about',
                        {
                            children: ['', {}],
                        },
                    ],
                    ['about', {}, <h1>About Page!</h1>],
                    <>
            <title>About page!</title>
          </>,
                ],
            ];
        };
        const flightData = getFlightData();
        if (typeof flightData === 'string') {
            throw new Error('invalid flight data');
        }
        // Mirrors the way router-reducer values are passed in.
        const flightDataPath = flightData[0];
        const flightSegmentPath = flightDataPath.slice(0, -4);
        const result = (0, should_hard_navigate_1.shouldHardNavigate)(['', ...flightSegmentPath], initialRouterStateTree);
        expect(result).toBe(false);
    });
    it('should return false if segments are dynamic and match', () => {
        const getInitialRouterStateTree = () => [
            '',
            {
                children: [
                    'link-hard-push',
                    {
                        children: [
                            ['id', '123', 'd'],
                            {
                                children: ['', {}],
                            },
                        ],
                    },
                ],
            },
            null,
            null,
            true,
        ];
        const initialRouterStateTree = getInitialRouterStateTree();
        const getFlightData = () => {
            return [
                [
                    'children',
                    'link-hard-push',
                    'children',
                    ['id', '123', 'd'],
                    [
                        ['id', '123', 'd'],
                        {
                            children: ['', {}],
                        },
                    ],
                    [['id', '123', 'd'], {}, null],
                    null,
                ],
            ];
        };
        const flightData = getFlightData();
        if (typeof flightData === 'string') {
            throw new Error('invalid flight data');
        }
        // Mirrors the way router-reducer values are passed in.
        const flightDataPath = flightData[0];
        const flightSegmentPath = flightDataPath.slice(0, -4);
        const result = (0, should_hard_navigate_1.shouldHardNavigate)(['', ...flightSegmentPath], initialRouterStateTree);
        expect(result).toBe(false);
    });
    it('should return true if segments are dynamic and mismatch', () => {
        const getInitialRouterStateTree = () => [
            '',
            {
                children: [
                    'link-hard-push',
                    {
                        children: [
                            ['id', '456', 'd'],
                            {
                                children: ['', {}],
                            },
                        ],
                    },
                ],
            },
            null,
            null,
            true,
        ];
        const initialRouterStateTree = getInitialRouterStateTree();
        const getFlightData = () => {
            return [
                [
                    'children',
                    'link-hard-push',
                    'children',
                    ['id', '123', 'd'],
                    [
                        ['id', '123', 'd'],
                        {
                            children: ['', {}],
                        },
                    ],
                    [['id', '123', 'd'], {}, null],
                    null,
                    false,
                ],
            ];
        };
        const flightData = getFlightData();
        if (typeof flightData === 'string') {
            throw new Error('invalid flight data');
        }
        // Mirrors the way router-reducer values are passed in.
        const flightDataPath = flightData[0];
        const flightSegmentPath = flightDataPath.slice(0, -4);
        const result = (0, should_hard_navigate_1.shouldHardNavigate)(['', ...flightSegmentPath], initialRouterStateTree);
        expect(result).toBe(true);
    });
});
