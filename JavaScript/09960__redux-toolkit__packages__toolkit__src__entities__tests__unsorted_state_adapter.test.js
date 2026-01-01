"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const create_adapter_1 = require("../create_adapter");
const book_1 = require("./fixtures/book");
const __1 = require("../..");
describe('Unsorted State Adapter', () => {
    let adapter;
    let state;
    beforeAll(() => {
        //eslint-disable-next-line
        Object.defineProperty(Array.prototype, 'unwantedField', {
            enumerable: true,
            configurable: true,
            value: 'This should not appear anywhere',
        });
    });
    afterAll(() => {
        delete Array.prototype.unwantedField;
    });
    beforeEach(() => {
        adapter = (0, create_adapter_1.createEntityAdapter)({
            selectId: (book) => book.id,
        });
        state = { ids: [], entities: {} };
    });
    it('should let you add one entity to the state', () => {
        const withOneEntity = adapter.addOne(state, book_1.TheGreatGatsby);
        expect(withOneEntity).toEqual({
            ids: [book_1.TheGreatGatsby.id],
            entities: {
                [book_1.TheGreatGatsby.id]: book_1.TheGreatGatsby,
            },
        });
    });
    it('should not change state if you attempt to re-add an entity', () => {
        const withOneEntity = adapter.addOne(state, book_1.TheGreatGatsby);
        const readded = adapter.addOne(withOneEntity, book_1.TheGreatGatsby);
        expect(readded).toBe(withOneEntity);
    });
    it('should let you add many entities to the state', () => {
        const withOneEntity = adapter.addOne(state, book_1.TheGreatGatsby);
        const withManyMore = adapter.addMany(withOneEntity, [
            book_1.AClockworkOrange,
            book_1.AnimalFarm,
        ]);
        expect(withManyMore).toEqual({
            ids: [book_1.TheGreatGatsby.id, book_1.AClockworkOrange.id, book_1.AnimalFarm.id],
            entities: {
                [book_1.TheGreatGatsby.id]: book_1.TheGreatGatsby,
                [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
                [book_1.AnimalFarm.id]: book_1.AnimalFarm,
            },
        });
    });
    it('should let you add many entities to the state from a dictionary', () => {
        const withOneEntity = adapter.addOne(state, book_1.TheGreatGatsby);
        const withManyMore = adapter.addMany(withOneEntity, {
            [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
            [book_1.AnimalFarm.id]: book_1.AnimalFarm,
        });
        expect(withManyMore).toEqual({
            ids: [book_1.TheGreatGatsby.id, book_1.AClockworkOrange.id, book_1.AnimalFarm.id],
            entities: {
                [book_1.TheGreatGatsby.id]: book_1.TheGreatGatsby,
                [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
                [book_1.AnimalFarm.id]: book_1.AnimalFarm,
            },
        });
    });
    it('should let you add the only first occurrence for duplicate ids', () => {
        const firstEntry = { id: book_1.AClockworkOrange.id, author: book_1.TheHobbit.author };
        const secondEntry = { id: book_1.AClockworkOrange.id, title: 'Zack' };
        const withOne = adapter.setAll(state, [book_1.TheGreatGatsby]);
        const withMany = adapter.addMany(withOne, [
            { ...book_1.AClockworkOrange, ...firstEntry }, { ...book_1.AClockworkOrange, ...secondEntry }
        ]);
        expect(withMany).toEqual({
            ids: [book_1.TheGreatGatsby.id, book_1.AClockworkOrange.id],
            entities: {
                [book_1.TheGreatGatsby.id]: book_1.TheGreatGatsby,
                [book_1.AClockworkOrange.id]: {
                    ...book_1.AClockworkOrange,
                    ...firstEntry,
                },
            },
        });
    });
    it('should remove existing and add new ones on setAll', () => {
        const withOneEntity = adapter.addOne(state, book_1.TheGreatGatsby);
        const withAll = adapter.setAll(withOneEntity, [
            book_1.AClockworkOrange,
            book_1.AnimalFarm,
        ]);
        expect(withAll).toEqual({
            ids: [book_1.AClockworkOrange.id, book_1.AnimalFarm.id],
            entities: {
                [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
                [book_1.AnimalFarm.id]: book_1.AnimalFarm,
            },
        });
    });
    it('should remove existing and add new ones on setAll when passing in a dictionary', () => {
        const withOneEntity = adapter.addOne(state, book_1.TheGreatGatsby);
        const withAll = adapter.setAll(withOneEntity, {
            [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
            [book_1.AnimalFarm.id]: book_1.AnimalFarm,
        });
        expect(withAll).toEqual({
            ids: [book_1.AClockworkOrange.id, book_1.AnimalFarm.id],
            entities: {
                [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
                [book_1.AnimalFarm.id]: book_1.AnimalFarm,
            },
        });
    });
    it('should let you add remove an entity from the state', () => {
        const withOneEntity = adapter.addOne(state, book_1.TheGreatGatsby);
        const withoutOne = adapter.removeOne(withOneEntity, book_1.TheGreatGatsby.id);
        expect(withoutOne).toEqual({
            ids: [],
            entities: {},
        });
    });
    it('should let you remove many entities by id from the state', () => {
        const withAll = adapter.setAll(state, [
            book_1.TheGreatGatsby,
            book_1.AClockworkOrange,
            book_1.AnimalFarm,
        ]);
        const withoutMany = adapter.removeMany(withAll, [
            book_1.TheGreatGatsby.id,
            book_1.AClockworkOrange.id,
        ]);
        expect(withoutMany).toEqual({
            ids: [book_1.AnimalFarm.id],
            entities: {
                [book_1.AnimalFarm.id]: book_1.AnimalFarm,
            },
        });
    });
    it('should let you remove all entities from the state', () => {
        const withAll = adapter.setAll(state, [
            book_1.TheGreatGatsby,
            book_1.AClockworkOrange,
            book_1.AnimalFarm,
        ]);
        const withoutAll = adapter.removeAll(withAll);
        expect(withoutAll).toEqual({
            ids: [],
            entities: {},
        });
    });
    it('should let you update an entity in the state', () => {
        const withOne = adapter.addOne(state, book_1.TheGreatGatsby);
        const changes = { title: 'A New Hope' };
        const withUpdates = adapter.updateOne(withOne, {
            id: book_1.TheGreatGatsby.id,
            changes,
        });
        expect(withUpdates).toEqual({
            ids: [book_1.TheGreatGatsby.id],
            entities: {
                [book_1.TheGreatGatsby.id]: {
                    ...book_1.TheGreatGatsby,
                    ...changes,
                },
            },
        });
    });
    it('should not change state if you attempt to update an entity that has not been added', () => {
        const withUpdates = adapter.updateOne(state, {
            id: book_1.TheGreatGatsby.id,
            changes: { title: 'A New Title' },
        });
        expect(withUpdates).toBe(state);
    });
    it('should not change ids state if you attempt to update an entity that has already been added', () => {
        const withOne = adapter.addOne(state, book_1.TheGreatGatsby);
        const changes = { title: 'A New Hope' };
        const withUpdates = adapter.updateOne(withOne, {
            id: book_1.TheGreatGatsby.id,
            changes,
        });
        expect(withOne.ids).toBe(withUpdates.ids);
    });
    it('should let you update the id of entity', () => {
        const withOne = adapter.addOne(state, book_1.TheGreatGatsby);
        const changes = { id: 'A New Id' };
        const withUpdates = adapter.updateOne(withOne, {
            id: book_1.TheGreatGatsby.id,
            changes,
        });
        expect(withUpdates).toEqual({
            ids: [changes.id],
            entities: {
                [changes.id]: {
                    ...book_1.TheGreatGatsby,
                    ...changes,
                },
            },
        });
    });
    it('should let you update many entities by id in the state', () => {
        const firstChange = { title: 'First Change' };
        const secondChange = { title: 'Second Change' };
        const withMany = adapter.setAll(state, [book_1.TheGreatGatsby, book_1.AClockworkOrange]);
        const withUpdates = adapter.updateMany(withMany, [
            { id: book_1.TheGreatGatsby.id, changes: firstChange },
            { id: book_1.AClockworkOrange.id, changes: secondChange },
        ]);
        expect(withUpdates).toEqual({
            ids: [book_1.TheGreatGatsby.id, book_1.AClockworkOrange.id],
            entities: {
                [book_1.TheGreatGatsby.id]: {
                    ...book_1.TheGreatGatsby,
                    ...firstChange,
                },
                [book_1.AClockworkOrange.id]: {
                    ...book_1.AClockworkOrange,
                    ...secondChange,
                },
            },
        });
    });
    it("doesn't break when multiple renames of one item occur", () => {
        const withA = adapter.addOne(state, { id: 'a', title: 'First' });
        const withUpdates = adapter.updateMany(withA, [
            { id: 'a', changes: { id: 'b' } },
            { id: 'a', changes: { id: 'c' } },
        ]);
        const { ids, entities } = withUpdates;
        /*
          Original code failed with a mish-mash of values, like:
          {
            ids: [ 'c' ],
            entities: { b: { id: 'b', title: 'First' }, c: { id: 'c' } }
          }
          We now expect that only 'c' will be left:
          {
            ids: [ 'c' ],
            entities: { c: { id: 'c', title: 'First' } }
          }
        */
        expect(ids.length).toBe(1);
        expect(ids).toEqual(['c']);
        expect(entities.a).toBeFalsy();
        expect(entities.b).toBeFalsy();
        expect(entities.c).toBeTruthy();
    });
    it('should let you add one entity to the state with upsert()', () => {
        const withOneEntity = adapter.upsertOne(state, book_1.TheGreatGatsby);
        expect(withOneEntity).toEqual({
            ids: [book_1.TheGreatGatsby.id],
            entities: {
                [book_1.TheGreatGatsby.id]: book_1.TheGreatGatsby,
            },
        });
    });
    it('should let you update an entity in the state with upsert()', () => {
        const withOne = adapter.addOne(state, book_1.TheGreatGatsby);
        const changes = { title: 'A New Hope' };
        const withUpdates = adapter.upsertOne(withOne, {
            ...book_1.TheGreatGatsby,
            ...changes,
        });
        expect(withUpdates).toEqual({
            ids: [book_1.TheGreatGatsby.id],
            entities: {
                [book_1.TheGreatGatsby.id]: {
                    ...book_1.TheGreatGatsby,
                    ...changes,
                },
            },
        });
    });
    it('should let you upsert many entities in the state', () => {
        const firstChange = { title: 'First Change' };
        const withMany = adapter.setAll(state, [book_1.TheGreatGatsby]);
        const withUpserts = adapter.upsertMany(withMany, [
            { ...book_1.TheGreatGatsby, ...firstChange },
            book_1.AClockworkOrange,
        ]);
        expect(withUpserts).toEqual({
            ids: [book_1.TheGreatGatsby.id, book_1.AClockworkOrange.id],
            entities: {
                [book_1.TheGreatGatsby.id]: {
                    ...book_1.TheGreatGatsby,
                    ...firstChange,
                },
                [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
            },
        });
    });
    it('should let you upsert many entities in the state when passing in a dictionary', () => {
        const firstChange = { title: 'Zack' };
        const withMany = adapter.setAll(state, [book_1.TheGreatGatsby]);
        const withUpserts = adapter.upsertMany(withMany, {
            [book_1.TheGreatGatsby.id]: { ...book_1.TheGreatGatsby, ...firstChange },
            [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
        });
        expect(withUpserts).toEqual({
            ids: [book_1.TheGreatGatsby.id, book_1.AClockworkOrange.id],
            entities: {
                [book_1.TheGreatGatsby.id]: {
                    ...book_1.TheGreatGatsby,
                    ...firstChange,
                },
                [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
            },
        });
    });
    it('should let you add a new entity then apply changes to it', () => {
        const firstChange = { author: book_1.TheHobbit.author };
        const secondChange = { title: 'Zack' };
        const withMany = adapter.setAll(state, [book_1.TheGreatGatsby]);
        const withUpserts = adapter.upsertMany(withMany, [
            { ...book_1.AClockworkOrange }, { ...book_1.AClockworkOrange, ...firstChange }, { ...book_1.AClockworkOrange, ...secondChange }
        ]);
        expect(withUpserts).toEqual({
            ids: [book_1.TheGreatGatsby.id, book_1.AClockworkOrange.id],
            entities: {
                [book_1.TheGreatGatsby.id]: book_1.TheGreatGatsby,
                [book_1.AClockworkOrange.id]: {
                    ...book_1.AClockworkOrange,
                    ...firstChange,
                    ...secondChange,
                },
            },
        });
    });
    it('should let you add a new entity in the state with setOne()', () => {
        const withOne = adapter.setOne(state, book_1.TheGreatGatsby);
        expect(withOne).toEqual({
            ids: [book_1.TheGreatGatsby.id],
            entities: {
                [book_1.TheGreatGatsby.id]: book_1.TheGreatGatsby,
            },
        });
    });
    it('should let you replace an entity in the state with setOne()', () => {
        let withOne = adapter.setOne(state, book_1.TheHobbit);
        const changeWithoutAuthor = { id: book_1.TheHobbit.id, title: 'Silmarillion' };
        withOne = adapter.setOne(withOne, changeWithoutAuthor);
        expect(withOne).toEqual({
            ids: [book_1.TheHobbit.id],
            entities: {
                [book_1.TheHobbit.id]: changeWithoutAuthor,
            },
        });
    });
    it('should let you set many entities in the state', () => {
        const changeWithoutAuthor = { id: book_1.TheHobbit.id, title: 'Silmarillion' };
        const withMany = adapter.setAll(state, [book_1.TheHobbit]);
        const withSetMany = adapter.setMany(withMany, [
            changeWithoutAuthor,
            book_1.AClockworkOrange,
        ]);
        expect(withSetMany).toEqual({
            ids: [book_1.TheHobbit.id, book_1.AClockworkOrange.id],
            entities: {
                [book_1.TheHobbit.id]: changeWithoutAuthor,
                [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
            },
        });
    });
    it('should let you set many entities in the state when passing in a dictionary', () => {
        const changeWithoutAuthor = { id: book_1.TheHobbit.id, title: 'Silmarillion' };
        const withMany = adapter.setAll(state, [book_1.TheHobbit]);
        const withSetMany = adapter.setMany(withMany, {
            [book_1.TheHobbit.id]: changeWithoutAuthor,
            [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
        });
        expect(withSetMany).toEqual({
            ids: [book_1.TheHobbit.id, book_1.AClockworkOrange.id],
            entities: {
                [book_1.TheHobbit.id]: changeWithoutAuthor,
                [book_1.AClockworkOrange.id]: book_1.AClockworkOrange,
            },
        });
    });
    it("only returns one entry for that id in the id's array", () => {
        const book1 = { id: 'a', title: 'First' };
        const book2 = { id: 'b', title: 'Second' };
        const initialState = adapter.getInitialState();
        const withItems = adapter.addMany(initialState, [book1, book2]);
        expect(withItems.ids).toEqual(['a', 'b']);
        const withUpdate = adapter.updateOne(withItems, {
            id: 'a',
            changes: { id: 'b' },
        });
        expect(withUpdate.ids).toEqual(['b']);
        expect(withUpdate.entities['b'].title).toBe(book1.title);
    });
    describe('can be used mutably when wrapped in createNextState', () => {
        test('removeAll', () => {
            const withTwo = adapter.addMany(state, [book_1.TheGreatGatsby, book_1.AnimalFarm]);
            const result = (0, __1.createNextState)(withTwo, (draft) => {
                adapter.removeAll(draft);
            });
            expect(result).toEqual({
                entities: {},
                ids: [],
            });
        });
        test('addOne', () => {
            const result = (0, __1.createNextState)(state, (draft) => {
                adapter.addOne(draft, book_1.TheGreatGatsby);
            });
            expect(result).toEqual({
                entities: {
                    tgg: {
                        id: 'tgg',
                        title: 'The Great Gatsby',
                    },
                },
                ids: ['tgg'],
            });
        });
        test('addMany', () => {
            const result = (0, __1.createNextState)(state, (draft) => {
                adapter.addMany(draft, [book_1.TheGreatGatsby, book_1.AnimalFarm]);
            });
            expect(result).toEqual({
                entities: {
                    af: {
                        id: 'af',
                        title: 'Animal Farm',
                    },
                    tgg: {
                        id: 'tgg',
                        title: 'The Great Gatsby',
                    },
                },
                ids: ['tgg', 'af'],
            });
        });
        test('setAll', () => {
            const result = (0, __1.createNextState)(state, (draft) => {
                adapter.setAll(draft, [book_1.TheGreatGatsby, book_1.AnimalFarm]);
            });
            expect(result).toEqual({
                entities: {
                    af: {
                        id: 'af',
                        title: 'Animal Farm',
                    },
                    tgg: {
                        id: 'tgg',
                        title: 'The Great Gatsby',
                    },
                },
                ids: ['tgg', 'af'],
            });
        });
        test('updateOne', () => {
            const withOne = adapter.addOne(state, book_1.TheGreatGatsby);
            const changes = { title: 'A New Hope' };
            const result = (0, __1.createNextState)(withOne, (draft) => {
                adapter.updateOne(draft, {
                    id: book_1.TheGreatGatsby.id,
                    changes,
                });
            });
            expect(result).toEqual({
                entities: {
                    tgg: {
                        id: 'tgg',
                        title: 'A New Hope',
                    },
                },
                ids: ['tgg'],
            });
        });
        test('updateMany', () => {
            const firstChange = { title: 'First Change' };
            const secondChange = { title: 'Second Change' };
            const thirdChange = { title: 'Third Change' };
            const fourthChange = { author: 'Fourth Change' };
            const withMany = adapter.setAll(state, [
                book_1.TheGreatGatsby,
                book_1.AClockworkOrange,
                book_1.TheHobbit,
            ]);
            const result = (0, __1.createNextState)(withMany, (draft) => {
                adapter.updateMany(draft, [
                    { id: book_1.TheHobbit.id, changes: firstChange },
                    { id: book_1.TheGreatGatsby.id, changes: secondChange },
                    { id: book_1.AClockworkOrange.id, changes: thirdChange },
                    { id: book_1.TheHobbit.id, changes: fourthChange },
                ]);
            });
            expect(result).toEqual({
                entities: {
                    aco: {
                        id: 'aco',
                        title: 'Third Change',
                    },
                    tgg: {
                        id: 'tgg',
                        title: 'Second Change',
                    },
                    th: {
                        author: 'Fourth Change',
                        id: 'th',
                        title: 'First Change',
                    },
                },
                ids: ['tgg', 'aco', 'th'],
            });
        });
        test('upsertOne (insert)', () => {
            const result = (0, __1.createNextState)(state, (draft) => {
                adapter.upsertOne(draft, book_1.TheGreatGatsby);
            });
            expect(result).toEqual({
                entities: {
                    tgg: {
                        id: 'tgg',
                        title: 'The Great Gatsby',
                    },
                },
                ids: ['tgg'],
            });
        });
        test('upsertOne (update)', () => {
            const withOne = adapter.upsertOne(state, book_1.TheGreatGatsby);
            const result = (0, __1.createNextState)(withOne, (draft) => {
                adapter.upsertOne(draft, {
                    id: book_1.TheGreatGatsby.id,
                    title: 'A New Hope',
                });
            });
            expect(result).toEqual({
                entities: {
                    tgg: {
                        id: 'tgg',
                        title: 'A New Hope',
                    },
                },
                ids: ['tgg'],
            });
        });
        test('upsertMany', () => {
            const withOne = adapter.upsertOne(state, book_1.TheGreatGatsby);
            const result = (0, __1.createNextState)(withOne, (draft) => {
                adapter.upsertMany(draft, [
                    {
                        id: book_1.TheGreatGatsby.id,
                        title: 'A New Hope',
                    },
                    book_1.AnimalFarm,
                ]);
            });
            expect(result).toEqual({
                entities: {
                    af: {
                        id: 'af',
                        title: 'Animal Farm',
                    },
                    tgg: {
                        id: 'tgg',
                        title: 'A New Hope',
                    },
                },
                ids: ['tgg', 'af'],
            });
        });
        test('setOne (insert)', () => {
            const result = (0, __1.createNextState)(state, (draft) => {
                adapter.setOne(draft, book_1.TheGreatGatsby);
            });
            expect(result).toEqual({
                entities: {
                    tgg: {
                        id: 'tgg',
                        title: 'The Great Gatsby',
                    },
                },
                ids: ['tgg'],
            });
        });
        test('setOne (update)', () => {
            const withOne = adapter.setOne(state, book_1.TheHobbit);
            const result = (0, __1.createNextState)(withOne, (draft) => {
                adapter.setOne(draft, {
                    id: book_1.TheHobbit.id,
                    title: 'Silmarillion',
                });
            });
            expect(result).toEqual({
                entities: {
                    th: {
                        id: 'th',
                        title: 'Silmarillion',
                    },
                },
                ids: ['th'],
            });
        });
        test('setMany', () => {
            const withOne = adapter.setOne(state, book_1.TheHobbit);
            const result = (0, __1.createNextState)(withOne, (draft) => {
                adapter.setMany(draft, [
                    {
                        id: book_1.TheHobbit.id,
                        title: 'Silmarillion',
                    },
                    book_1.AnimalFarm,
                ]);
            });
            expect(result).toEqual({
                entities: {
                    af: {
                        id: 'af',
                        title: 'Animal Farm',
                    },
                    th: {
                        id: 'th',
                        title: 'Silmarillion',
                    },
                },
                ids: ['th', 'af'],
            });
        });
        test('removeOne', () => {
            const withTwo = adapter.addMany(state, [book_1.TheGreatGatsby, book_1.AnimalFarm]);
            const result = (0, __1.createNextState)(withTwo, (draft) => {
                adapter.removeOne(draft, book_1.TheGreatGatsby.id);
            });
            expect(result).toEqual({
                entities: {
                    af: {
                        id: 'af',
                        title: 'Animal Farm',
                    },
                },
                ids: ['af'],
            });
        });
        test('removeMany', () => {
            const withThree = adapter.addMany(state, [
                book_1.TheGreatGatsby,
                book_1.AnimalFarm,
                book_1.AClockworkOrange,
            ]);
            const result = (0, __1.createNextState)(withThree, (draft) => {
                adapter.removeMany(draft, [book_1.TheGreatGatsby.id, book_1.AnimalFarm.id]);
            });
            expect(result).toEqual({
                entities: {
                    aco: {
                        id: 'aco',
                        title: 'A Clockwork Orange',
                    },
                },
                ids: ['aco'],
            });
        });
    });
});
