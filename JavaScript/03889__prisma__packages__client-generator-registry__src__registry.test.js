"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const registry_1 = require("./registry");
(0, vitest_1.describe)('GeneratorRegistry', () => {
    // Create a mock Generator for testing
    const createMockGenerator = (name) => ({
        name,
        generate: vitest_1.vi.fn(),
        getManifest: vitest_1.vi.fn(),
    });
    (0, vitest_1.it)('should add a generator to the registry', () => {
        const registry = new registry_1.GeneratorRegistry();
        const mockGenerator = createMockGenerator('test-generator');
        registry.add(mockGenerator);
        const internal = registry.toInternal();
        (0, vitest_1.expect)(internal).toHaveProperty('test-generator');
        (0, vitest_1.expect)(internal['test-generator']).toEqual({
            type: 'in-process',
            generator: mockGenerator,
        });
    });
    (0, vitest_1.it)('should override an existing generator with the same name', () => {
        const registry = new registry_1.GeneratorRegistry();
        const firstGenerator = createMockGenerator('duplicate-name');
        const secondGenerator = createMockGenerator('duplicate-name');
        registry.add(firstGenerator);
        registry.add(secondGenerator);
        const internal = registry.toInternal();
        (0, vitest_1.expect)(internal['duplicate-name'].generator).toBe(secondGenerator);
    });
    (0, vitest_1.it)('should convert to internal registry format correctly', () => {
        const registry = new registry_1.GeneratorRegistry();
        const generator1 = createMockGenerator('generator-1');
        const generator2 = createMockGenerator('generator-2');
        registry.add(generator1);
        registry.add(generator2);
        const internal = registry.toInternal();
        (0, vitest_1.expect)(Object.keys(internal)).toHaveLength(2);
        (0, vitest_1.expect)(internal).toEqual({
            'generator-1': {
                type: 'in-process',
                generator: generator1,
            },
            'generator-2': {
                type: 'in-process',
                generator: generator2,
            },
        });
    });
    (0, vitest_1.it)('should return an empty object when no generators are added', () => {
        const registry = new registry_1.GeneratorRegistry();
        const internal = registry.toInternal();
        (0, vitest_1.expect)(internal).toEqual({});
        (0, vitest_1.expect)(Object.keys(internal)).toHaveLength(0);
    });
});
