"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const Class_1 = require("./Class");
const GenericParameter_1 = require("./GenericParameter");
const Method_1 = require("./Method");
const NamedType_1 = require("./NamedType");
const Property_1 = require("./Property");
const stringify_1 = require("./stringify");
const A = (0, NamedType_1.namedType)('A');
(0, vitest_1.test)('empty', () => {
    const obj = (0, Class_1.classDeclaration)('MyClass');
    (0, vitest_1.expect)((0, stringify_1.stringify)(obj)).toMatchInlineSnapshot(`
    "class MyClass {}
    "
  `);
});
(0, vitest_1.test)('with property', () => {
    const obj = (0, Class_1.classDeclaration)('SomeClass').add((0, Property_1.property)('foo', A));
    (0, vitest_1.expect)((0, stringify_1.stringify)(obj)).toMatchInlineSnapshot(`
    "class SomeClass {
      foo: A
    }"
  `);
});
(0, vitest_1.test)('with method', () => {
    const obj = (0, Class_1.classDeclaration)('MyClass').add((0, Method_1.method)('doThing'));
    (0, vitest_1.expect)((0, stringify_1.stringify)(obj)).toMatchInlineSnapshot(`
    "class MyClass {
      doThing(): void
    }"
  `);
});
(0, vitest_1.test)('with generic parameter', () => {
    const obj = (0, Class_1.classDeclaration)('SomeClass')
        .addGenericParameter((0, GenericParameter_1.genericParameter)('T').extends((0, NamedType_1.namedType)('U')))
        .add((0, Property_1.property)('foo', A));
    (0, vitest_1.expect)((0, stringify_1.stringify)(obj)).toMatchInlineSnapshot(`
    "class SomeClass<T extends U> {
      foo: A
    }"
  `);
});
(0, vitest_1.test)('extending the type', () => {
    const obj = (0, Class_1.classDeclaration)('SomeClass').extends((0, NamedType_1.namedType)('Foo')).add((0, Property_1.property)('foo', A));
    (0, vitest_1.expect)((0, stringify_1.stringify)(obj)).toMatchInlineSnapshot(`
    "class SomeClass extends Foo {
      foo: A
    }"
  `);
});
(0, vitest_1.test)('extending multiple types', () => {
    const obj = (0, Class_1.classDeclaration)('SomeClass').extends((0, NamedType_1.namedType)('Foo')).extends((0, NamedType_1.namedType)('Bar')).add((0, Property_1.property)('foo', A));
    (0, vitest_1.expect)((0, stringify_1.stringify)(obj)).toMatchInlineSnapshot(`
    "class SomeClass extends Foo, Bar {
      foo: A
    }"
  `);
});
