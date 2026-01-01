"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const strict_1 = __importDefault(require("node:assert/strict"));
const node_path_1 = require("node:path");
const fs_1 = require("../../utils/fs");
const process_1 = require("../../utils/process");
const project_1 = require("../../utils/project");
function default_1() {
    // setup temp collection
    const genRoot = (0, node_path_1.join)('node_modules/fake-schematics/');
    return (Promise.resolve()
        .then(() => (0, fs_1.createDir)(genRoot))
        .then(() => (0, fs_1.writeMultipleFiles)({
        [(0, node_path_1.join)(genRoot, 'package.json')]: `
      {
        "schematics": "./collection.json"
      }`,
        [(0, node_path_1.join)(genRoot, 'collection.json')]: `
      {
        "schematics": {
          "fake": {
            "factory": "./fake",
            "description": "Fake schematic",
            "schema": "./fake-schema.json"
          },
        }
      }`,
        [(0, node_path_1.join)(genRoot, 'fake-schema.json')]: `
      {
        "$id": "FakeSchema",
        "title": "Fake Schema",
        "type": "object",
        "required": ["a"],
        "properties": {
          "b": {
            "type": "string",
            "description": "b.",
            "$default": {
              "$source": "argv",
              "index": 1
            }
          },
          "a": {
            "type": "string",
            "description": "a.",
            "$default": {
              "$source": "argv",
              "index": 0
            }
          },
          "optC": {
            "type": "string",
            "description": "optC"
          },
          "optA": {
            "type": "string",
            "description": "optA"
          },
          "optB": {
            "type": "string",
            "description": "optB"
          }
        }
      }`,
        [(0, node_path_1.join)(genRoot, 'fake.js')]: `
      function def(options) {
        return (host, context) => {
          return host;
        };
      }
      exports.default = def;
      `,
    }))
        .then(() => (0, process_1.ng)('generate', 'fake-schematics:fake', '--help'))
        .then(({ stdout }) => {
        strict_1.default.match(stdout, /ng generate fake-schematics:fake <a> \[b\]/);
        strict_1.default.match(stdout, /opt-a[\s\S]*opt-b[\s\S]*opt-c/);
    })
        // set up default collection.
        .then(() => (0, project_1.updateJsonFile)('angular.json', (json) => {
        json.cli = json.cli || {};
        json.cli.schematicCollections = ['fake-schematics'];
    }))
        .then(() => (0, process_1.ng)('generate', 'fake', '--help'))
        // verify same output
        .then(({ stdout }) => {
        strict_1.default.match(stdout, /ng generate fake <a> \[b\]/);
        strict_1.default.match(stdout, /opt-a[\s\S]*opt-b[\s\S]*opt-c/);
    })
        // should print all the available schematics in a collection
        // when a collection has more than 1 schematic
        .then(() => (0, fs_1.writeMultipleFiles)({
        [(0, node_path_1.join)(genRoot, 'collection.json')]: `
      {
        "schematics": {
          "fake": {
            "factory": "./fake",
            "description": "Fake schematic",
            "schema": "./fake-schema.json"
          },
          "fake-two": {
            "factory": "./fake",
            "description": "Fake schematic",
            "schema": "./fake-schema.json"
          },
        }
      }`,
    }))
        .then(() => (0, process_1.ng)('generate', '--help'))
        .then(({ stdout }) => {
        strict_1.default.match(stdout, /fake[\s\S]*fake-two/);
    }));
}
