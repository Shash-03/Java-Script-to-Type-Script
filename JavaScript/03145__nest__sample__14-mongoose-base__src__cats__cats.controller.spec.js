"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const cats_controller_1 = require("./cats.controller");
const cats_service_1 = require("./cats.service");
describe('CatsController', () => {
    let controller;
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [cats_controller_1.CatsController],
            providers: [
                {
                    provide: cats_service_1.CatsService,
                    useValue: {
                        findAll: jest.fn().mockResolvedValue([
                            {
                                name: 'Cat #1',
                                breed: 'Bread #1',
                                age: 4,
                            },
                            {
                                name: 'Cat #2',
                                breed: 'Breed #2',
                                age: 3,
                            },
                            {
                                name: 'Cat #3',
                                breed: 'Breed #3',
                                age: 2,
                            },
                        ]),
                        create: jest
                            .fn()
                            .mockImplementation((createCatDto) => Promise.resolve({ _id: '1', ...createCatDto })),
                    },
                },
            ],
        }).compile();
        controller = module.get(cats_controller_1.CatsController);
        service = module.get(cats_service_1.CatsService);
    });
    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
    describe('create()', () => {
        it('should create a new cat', async () => {
            const createCatDto = {
                name: 'Cat #1',
                breed: 'Breed #1',
                age: 4,
            };
            expect(controller.create(createCatDto)).resolves.toEqual({
                _id: '1',
                ...createCatDto,
            });
        });
    });
    describe('findAll()', () => {
        it('should get an array of cats', () => {
            expect(controller.findAll()).resolves.toEqual([
                {
                    name: 'Cat #1',
                    breed: 'Bread #1',
                    age: 4,
                },
                {
                    name: 'Cat #2',
                    breed: 'Breed #2',
                    age: 3,
                },
                {
                    name: 'Cat #3',
                    breed: 'Breed #3',
                    age: 2,
                },
            ]);
        });
    });
});
