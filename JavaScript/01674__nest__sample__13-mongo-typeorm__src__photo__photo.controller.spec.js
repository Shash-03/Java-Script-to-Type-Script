"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const photo_controller_1 = require("./photo.controller");
const photo_service_1 = require("./photo.service");
describe('Photo Controller', () => {
    let controller;
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [photo_controller_1.PhotoController],
            providers: [
                {
                    provide: photo_service_1.PhotoService,
                    useValue: {
                        findAll: jest.fn().mockResolvedValue([
                            {
                                name: 'Photo #1',
                                description: 'Description #1',
                                filename: 'Filename #1',
                                isPublish: true,
                            },
                            {
                                name: 'Photo #2',
                                description: 'Description #2',
                                filename: 'Filename #2',
                                isPublish: true,
                            },
                            {
                                name: 'Photo #3',
                                description: 'Description #3',
                                filename: 'Filename #3',
                                isPublish: false,
                            },
                        ]),
                    },
                },
            ],
        }).compile();
        controller = module.get(photo_controller_1.PhotoController);
        service = module.get(photo_service_1.PhotoService);
    });
    describe('findAll()', () => {
        it('should return an array of photos', () => {
            expect(controller.findAll()).resolves.toEqual([
                {
                    name: 'Photo #1',
                    description: 'Description #1',
                    filename: 'Filename #1',
                    isPublish: true,
                },
                {
                    name: 'Photo #2',
                    description: 'Description #2',
                    filename: 'Filename #2',
                    isPublish: true,
                },
                {
                    name: 'Photo #3',
                    description: 'Description #3',
                    filename: 'Filename #3',
                    isPublish: false,
                },
            ]);
        });
    });
});
