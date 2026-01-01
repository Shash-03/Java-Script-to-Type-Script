// @strict: true
// @noEmit: true
function isA(x) {
    switch (true) {
        default:
            const never = x;
        case x.kind === "a":
            x.aProps;
            break;
        case x.kind === "b":
            x.bProps;
            break;
        case x.kind === "c":
            x.cProps;
            break;
    }
    switch (true) {
        default:
            const never = x;
        case x.kind === "a": {
            x.aProps;
            break;
        }
        case x.kind === "b": {
            x.bProps;
            break;
        }
        case x.kind === "c": {
            x.cProps;
            break;
        }
    }
    switch (true) {
        default:
            x.aProps;
            break;
        case x.kind === "b":
            x.bProps;
            break;
        case x.kind === "c":
            x.cProps;
            break;
    }
    switch (true) {
        default:
            const never = x;
        case x.kind === "a":
            x.aProps;
        // fallthrough
        case x.kind === "b":
            x.bProps;
        // fallthrough
        case x.kind === "c":
            x.cProps;
    }
}
