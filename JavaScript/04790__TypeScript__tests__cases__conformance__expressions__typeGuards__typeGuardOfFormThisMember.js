// @target: es5
// @declaration: true
// There's a 'File' class in the stdlib, wrap with a namespace to avoid collision
var Test;
(function (Test) {
    class FileSystemObject {
        get isFile() {
            return this instanceof File;
        }
        set isFile(param) {
            // noop
        }
        get isDirectory() {
            return this instanceof Directory;
        }
        constructor(path) {
            this.path = path;
        }
    }
    Test.FileSystemObject = FileSystemObject;
    class File extends FileSystemObject {
        constructor(path, content) {
            super(path);
            this.content = content;
        }
    }
    Test.File = File;
    class Directory extends FileSystemObject {
    }
    Test.Directory = Directory;
    let file = new File("foo/bar.txt", "foo");
    file.isNetworked = false;
    file.isFSO = file.isFile;
    file.isFile = true;
    let x = file.isFile;
    if (file.isFile) {
        file.content;
        if (file.isNetworked) {
            file.host;
            file.content;
        }
    }
    else if (file.isDirectory) {
        file.children;
    }
    else if (file.isNetworked) {
        file.host;
    }
    let guard;
    if (guard.isLeader) {
        guard.lead();
    }
    else if (guard.isFollower) {
        guard.follow();
    }
    let general;
    if (general.isMoreSpecific) {
        general.do();
    }
})(Test || (Test = {}));
