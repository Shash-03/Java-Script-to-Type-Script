"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportAllFrom = exports.NamedExport = exports.BindingsExport = exports.NamespaceExport = void 0;
exports.moduleExportFrom = moduleExportFrom;
exports.namedExport = namedExport;
class NamespaceExport {
    constructor(from, namespace) {
        this.from = from;
        this.namespace = namespace;
    }
    write(writer) {
        writer.write(`export * as ${this.namespace} from '${this.from}'`);
    }
}
exports.NamespaceExport = NamespaceExport;
class BindingsExport {
    constructor(from) {
        this.from = from;
        this.namedExports = [];
    }
    named(namedExport) {
        if (typeof namedExport === 'string') {
            namedExport = new NamedExport(namedExport);
        }
        this.namedExports.push(namedExport);
        return this;
    }
    write(writer) {
        writer
            .write('export ')
            .write('{ ')
            .writeJoined(', ', this.namedExports)
            .write(' }')
            .write(` from "${this.from}"`);
    }
}
exports.BindingsExport = BindingsExport;
class NamedExport {
    constructor(name) {
        this.name = name;
        this.type = false;
    }
    as(alias) {
        this.alias = alias;
        return this;
    }
    typeOnly() {
        this.type = true;
        return this;
    }
    write(writer) {
        if (this.type) {
            writer.write('type ');
        }
        writer.write(this.name);
        if (this.alias) {
            writer.write(' as ').write(this.alias);
        }
    }
}
exports.NamedExport = NamedExport;
class ExportAllFrom {
    constructor(from) {
        this.from = from;
    }
    asNamespace(namespace) {
        return new NamespaceExport(this.from, namespace);
    }
    named(binding) {
        return new BindingsExport(this.from).named(binding);
    }
    write(writer) {
        writer.write(`export * from "${this.from}"`);
    }
}
exports.ExportAllFrom = ExportAllFrom;
function moduleExportFrom(from) {
    return new ExportAllFrom(from);
}
function namedExport(name) {
    return new NamedExport(name);
}
