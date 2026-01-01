// @noimplicitany: true
var a = {}["hello"];
var b = { '': 'foo' }[''];
var c = {
    get: (key) => 'foobar'
};
c['hello'];
const foo = c['hello'];
var d = {
    set: (key) => 'foobar'
};
const bar = d['hello'];
{
    let e = {
        get: (key) => 'foobar',
        set: (key) => 'foobar'
    };
    e['hello'];
    e['hello'] = 'modified';
    e['hello'] += 1;
    e['hello']++;
}
{
    let e = {
        get: (key) => 'foobar',
        set: (key, value) => 'foobar'
    };
    e['hello'];
    e['hello'] = 'modified';
    e['hello'] += 1;
    e['hello']++;
}
{
    let e = {
        get: (key) => 'foobar',
        set: (key, value) => 'foobar'
    };
    e['hello'];
    e['hello'] = 'modified';
    e['hello'] += 1;
    e['hello']++;
}
{
    ({ get: (key) => 'hello', set: (key, value) => { } })['hello'];
    ({ get: (key) => 'hello', set: (key, value) => { } })['hello'] = 'modified';
    ({ get: (key) => 'hello', set: (key, value) => { } })['hello'] += 1;
    ({ get: (key) => 'hello', set: (key, value) => { } })['hello']++;
}
{
    ({ foo: { get: (key) => 'hello', set: (key, value) => { } } }).foo['hello'];
    ({ foo: { get: (key) => 'hello', set: (key, value) => { } } }).foo['hello'] = 'modified';
    ({ foo: { get: (key) => 'hello', set: (key, value) => { } } }).foo['hello'] += 1;
    ({ foo: { get: (key) => 'hello', set: (key, value) => { } } }).foo['hello']++;
}
const o = { a: 0 };
o[k];
o[k2];
o[sym];
var NumEnum;
(function (NumEnum) {
    NumEnum[NumEnum["a"] = 0] = "a";
    NumEnum[NumEnum["b"] = 1] = "b";
})(NumEnum || (NumEnum = {}));
let numEnumKey;
o[numEnumKey];
var StrEnum;
(function (StrEnum) {
    StrEnum["a"] = "a";
    StrEnum["b"] = "b";
})(StrEnum || (StrEnum = {}));
let strEnumKey;
o[strEnumKey];
let rover = { bark() { } };
map[rover] = "Rover";
m.prop['a'];
