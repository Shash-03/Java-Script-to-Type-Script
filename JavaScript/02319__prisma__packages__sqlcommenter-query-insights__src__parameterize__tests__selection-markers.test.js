"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const parameterize_1 = require("../parameterize");
(0, vitest_1.describe)('parameterizeQuery - selection markers', () => {
    (0, vitest_1.it)('preserves $scalars marker', () => {
        const query = {
            selection: { $scalars: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            selection: { $scalars: true },
        });
    });
    (0, vitest_1.it)('preserves $composites marker', () => {
        const query = {
            selection: { $composites: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            selection: { $composites: true },
        });
    });
    (0, vitest_1.it)('preserves both markers together', () => {
        const query = {
            selection: { $scalars: true, $composites: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            selection: { $scalars: true, $composites: true },
        });
    });
    (0, vitest_1.it)('preserves false values for selection markers', () => {
        const query = {
            selection: { $scalars: false, $composites: false },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            selection: { $scalars: false, $composites: false },
        });
    });
    (0, vitest_1.it)('preserves selection markers in nested selections', () => {
        const query = {
            selection: {
                $scalars: true,
                posts: {
                    selection: {
                        $scalars: true,
                        $composites: true,
                    },
                },
            },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            selection: {
                $scalars: true,
                posts: {
                    selection: {
                        $scalars: true,
                        $composites: true,
                    },
                },
            },
        });
    });
    (0, vitest_1.it)('preserves boolean field selections alongside markers', () => {
        const query = {
            selection: {
                $scalars: true,
                id: true,
                name: true,
                email: false,
            },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            selection: {
                $scalars: true,
                id: true,
                name: true,
                email: false,
            },
        });
    });
    (0, vitest_1.it)('preserves nested relation selections with markers', () => {
        const query = {
            selection: {
                $scalars: true,
                author: {
                    selection: {
                        $scalars: true,
                    },
                },
                comments: {
                    selection: {
                        $composites: true,
                        author: {
                            selection: {
                                $scalars: true,
                            },
                        },
                    },
                },
            },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            selection: {
                $scalars: true,
                author: {
                    selection: {
                        $scalars: true,
                    },
                },
                comments: {
                    selection: {
                        $composites: true,
                        author: {
                            selection: {
                                $scalars: true,
                            },
                        },
                    },
                },
            },
        });
    });
});
