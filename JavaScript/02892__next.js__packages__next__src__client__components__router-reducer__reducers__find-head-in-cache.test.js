"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const find_head_in_cache_1 = require("./find-head-in-cache");
const navigatedAt = -1;
describe('findHeadInCache', () => {
    it('should find the head', () => {
        const routerTree = [
            '',
            {
                children: [
                    'linking',
                    {
                        children: [
                            'about',
                            {
                                children: ['', {}],
                            },
                        ],
                    },
                ],
            },
            undefined,
            undefined,
            true,
        ];
        const cache = {
            navigatedAt,
            rsc: null,
            prefetchRsc: null,
            head: null,
            prefetchHead: null,
            loading: null,
            parallelRoutes: new Map([
                [
                    'children',
                    new Map([
                        [
                            'linking',
                            {
                                navigatedAt,
                                rsc: null,
                                prefetchRsc: null,
                                head: null,
                                prefetchHead: null,
                                loading: null,
                                parallelRoutes: new Map([
                                    [
                                        'children',
                                        new Map([
                                            [
                                                'about',
                                                {
                                                    navigatedAt,
                                                    head: null,
                                                    prefetchHead: null,
                                                    loading: null,
                                                    parallelRoutes: new Map([
                                                        [
                                                            'children',
                                                            new Map([
                                                                [
                                                                    '',
                                                                    {
                                                                        navigatedAt,
                                                                        rsc: null,
                                                                        prefetchRsc: null,
                                                                        prefetchHead: null,
                                                                        loading: null,
                                                                        parallelRoutes: new Map(),
                                                                        head: null,
                                                                    },
                                                                ],
                                                            ]),
                                                        ],
                                                    ]),
                                                    rsc: null,
                                                    prefetchRsc: null,
                                                },
                                            ],
                                            // TODO-APP: this segment should be preserved when creating the new cache
                                            // [
                                            //   '',
                                            //   {
                                            //     rsc: <>Page</>,
                                            //     prefetchRsc: null,
                                            //     parallelRoutes: new Map(),
                                            //   },
                                            // ],
                                        ]),
                                    ],
                                ]),
                            },
                        ],
                    ]),
                ],
            ]),
        };
        const result = (0, find_head_in_cache_1.findHeadInCache)(cache, routerTree[1]);
        expect(result).not.toBeNull();
        const [cacheNode, key] = result;
        expect(cacheNode.head).toBe(null);
        expect(key).toBe('/linking/about/');
    });
});
