"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const Writer_1 = require("./Writer");
(0, vitest_1.test)('write string', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer.write('A').write('B').write('C');
    (0, vitest_1.expect)(writer.toString()).toBe('ABC');
});
(0, vitest_1.test)('write builder', () => {
    const builder = {
        write(writer) {
            writer.write('hello from builder');
        },
    };
    const writer = new Writer_1.Writer(0, undefined);
    writer.write(builder);
    (0, vitest_1.expect)(writer.toString()).toBe('hello from builder');
});
(0, vitest_1.test)('newLine', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer.newLine();
    (0, vitest_1.expect)(writer.toString()).toBe('\n');
});
(0, vitest_1.test)('writeLine', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer.writeLine('A').writeLine('B').writeLine('C');
    (0, vitest_1.expect)(writer.toString()).toBe('A\nB\nC\n');
});
(0, vitest_1.test)('writeJoined with strings', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer.writeJoined(', ', ['A', 'B', 'C']);
    (0, vitest_1.expect)(writer.toString()).toBe('A, B, C');
});
(0, vitest_1.test)('writeJoined with builder values', () => {
    const writer = new Writer_1.Writer(0, undefined);
    const builder = {
        write(writer) {
            writer.write('builder');
        },
    };
    writer.writeJoined(', ', [builder, builder, builder]);
    (0, vitest_1.expect)(writer.toString()).toBe('builder, builder, builder');
});
(0, vitest_1.test)('writeJoined with builder separator', () => {
    const writer = new Writer_1.Writer(0, undefined);
    const separator = {
        write(writer) {
            writer.write('|');
        },
    };
    writer.writeJoined(separator, ['A', 'B', 'C']);
    (0, vitest_1.expect)(writer.toString()).toBe('A|B|C');
});
(0, vitest_1.test)('writeJoined empty', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer.writeJoined(', ', []);
    (0, vitest_1.expect)(writer.toString()).toBe('');
});
(0, vitest_1.test)('indent', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer.indent().write('A');
    (0, vitest_1.expect)(writer.toString()).toBe('  A');
});
(0, vitest_1.test)('indent + unindent', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer.writeLine('A').indent().writeLine('B').unindent().writeLine('C');
    (0, vitest_1.expect)(writer.toString()).toBe('A\n  B\nC\n');
});
(0, vitest_1.test)('unindent beyond 0', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer.unindent().unindent().write('A');
    (0, vitest_1.expect)(writer.toString()).toBe('A');
});
(0, vitest_1.test)('withIndent', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer
        .writeLine('A')
        .withIndent(() => writer.writeLine('B'))
        .writeLine('C');
    (0, vitest_1.expect)(writer.toString()).toBe('A\n  B\nC\n');
});
(0, vitest_1.test)('after next newline callback', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer.afterNextNewline(() => {
        writer.writeLine('---');
    });
    writer.writeLine('foo');
    writer.writeLine('bar');
    (0, vitest_1.expect)(writer.toString()).toBe('foo\n---\nbar\n');
});
(0, vitest_1.test)('margin symbol', () => {
    const writer = new Writer_1.Writer(0, undefined);
    writer
        .writeLine('{')
        .withIndent(() => {
        writer.addMarginSymbol('+').writeLine('foo').writeLine('bar');
    })
        .writeLine('}');
    (0, vitest_1.expect)(writer.toString()).toMatchInlineSnapshot(`
    "{
    + foo
      bar
    }
    "
  `);
});
