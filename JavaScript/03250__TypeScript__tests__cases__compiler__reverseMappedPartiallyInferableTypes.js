"use strict";
// @strict: true
Object.defineProperty(exports, "__esModule", { value: true });
const r = extend({
    props: {
        notResolved: {
            type: Object,
            validator: x => {
                return x.valid;
            }
        },
        explicit: {
            type: Object,
            validator: (x) => {
                return x.valid;
            }
        }
    }
});
r.explicit;
r.notResolved;
r.explicit.required;
r.notResolved.required;
// All properties have inferable types
const obj1 = id({
    foo: {
        contents: ""
    }
});
// Some properties have inferable types
const obj2 = id({
    foo: {
        contents: "",
        contains(k) {
            return k.length > 0;
        }
    }
});
// No properties have inferable types
const obj3 = id({
    foo: {
        contains(k) {
            return k.length > 0;
        }
    }
});
inferMapped1({
    key: [3, arg => arg.key > 5]
});
inferMapped2({
    key: [3, arg => arg.key > 5]
});
inferMappedReadonly({
    key: [3, arg => arg.key > 5]
});
