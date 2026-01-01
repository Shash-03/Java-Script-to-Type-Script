"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parser = void 0;
exports.reducerPropsToBuilderExpression = reducerPropsToBuilderExpression;
function wrapInAddCaseExpression(j, addCaseArgs) {
    const identifier = j.identifier('builder');
    return j.expressionStatement(j.callExpression(j.memberExpression(identifier, j.identifier('addCase'), false), addCaseArgs));
}
function reducerPropsToBuilderExpression(j, defNode) {
    const caseExpressions = [];
    for (const property of defNode.properties) {
        let addCaseArgs = [];
        switch (property.type) {
            case 'ObjectMethod': {
                const { key, params, body } = property;
                if (body) {
                    addCaseArgs = [key, j.arrowFunctionExpression(params, body)];
                }
                break;
            }
            case 'ObjectProperty': {
                const { key } = property;
                switch (property.value.type) {
                    case 'ArrowFunctionExpression':
                    case 'FunctionExpression': {
                        const { params, body } = property.value;
                        if (body) {
                            addCaseArgs = [key, j.arrowFunctionExpression(params, body)];
                        }
                        break;
                    }
                    case 'Identifier':
                    case 'MemberExpression': {
                        const { value } = property;
                        addCaseArgs = [key, value];
                        break;
                    }
                }
            }
        }
        if (!addCaseArgs.length) {
            continue;
        }
        caseExpressions.push(wrapInAddCaseExpression(j, addCaseArgs));
    }
    return j.arrowFunctionExpression([j.identifier('builder')], j.blockStatement(caseExpressions));
}
const transform = (file, api) => {
    const j = api.jscodeshift;
    return j(file.source)
        .find(j.CallExpression, {
        callee: { name: 'createSlice' },
        arguments: [{ type: 'ObjectExpression' }]
    })
        .filter((path) => {
        const createSliceArgsObject = path.node.arguments[0];
        return createSliceArgsObject.properties.some((p) => p.type === 'ObjectProperty' &&
            p.key.type === 'Identifier' &&
            p.key.name === 'extraReducers' &&
            p.value.type === 'ObjectExpression');
    })
        .forEach((path) => {
        const createSliceArgsObject = path.node.arguments[0];
        j(path).replaceWith(j.callExpression(j.identifier('createSlice'), [
            j.objectExpression(createSliceArgsObject.properties.map((p) => {
                if (p.type === 'ObjectProperty' &&
                    p.key.type === 'Identifier' &&
                    p.key.name === 'extraReducers' &&
                    p.value.type === 'ObjectExpression') {
                    const expressionStatement = reducerPropsToBuilderExpression(j, p.value);
                    return j.objectProperty(p.key, expressionStatement);
                }
                return p;
            }))
        ]));
    })
        .toSource({
        arrowParensAlways: true,
        lineTerminator: '\n'
    });
};
exports.parser = 'tsx';
exports.default = transform;
