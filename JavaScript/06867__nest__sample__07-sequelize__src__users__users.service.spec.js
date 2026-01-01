"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("@nestjs/sequelize");
const testing_1 = require("@nestjs/testing");
const user_model_1 = require("./models/user.model");
const users_service_1 = require("./users.service");
const usersArray = [
    {
        firstName: 'firstName #1',
        lastName: 'lastName #1',
    },
    {
        firstName: 'firstName #2',
        lastName: 'lastName #2',
    },
];
const oneUser = {
    firstName: 'firstName #1',
    lastName: 'lastName #1',
};
describe('UserService', () => {
    let service;
    let model;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                users_service_1.UsersService,
                {
                    provide: (0, sequelize_1.getModelToken)(user_model_1.User),
                    useValue: {
                        findAll: jest.fn(() => usersArray),
                        findOne: jest.fn(),
                        create: jest.fn(() => oneUser),
                        remove: jest.fn(),
                        destroy: jest.fn(() => oneUser),
                    },
                },
            ],
        }).compile();
        service = module.get(users_service_1.UsersService);
        model = module.get((0, sequelize_1.getModelToken)(user_model_1.User));
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('create()', () => {
        it('should successfully insert a user', () => {
            const oneUser = {
                firstName: 'firstName #1',
                lastName: 'lastName #1',
            };
            expect(service.create({
                firstName: 'firstName #1',
                lastName: 'lastName #1',
            })).toEqual(oneUser);
        });
    });
    describe('findAll()', () => {
        it('should return an array of users', async () => {
            const users = await service.findAll();
            expect(users).toEqual(usersArray);
        });
    });
    describe('findOne()', () => {
        it('should get a single user', () => {
            const findSpy = jest.spyOn(model, 'findOne');
            expect(service.findOne('1'));
            expect(findSpy).toHaveBeenCalledWith({ where: { id: '1' } });
        });
    });
    describe('remove()', () => {
        it('should remove a user', async () => {
            const findSpy = jest.spyOn(model, 'findOne').mockReturnValue({
                destroy: jest.fn(),
            });
            const retVal = await service.remove('2');
            expect(findSpy).toHaveBeenCalledWith({ where: { id: '2' } });
            expect(retVal).toBeUndefined();
        });
    });
});
