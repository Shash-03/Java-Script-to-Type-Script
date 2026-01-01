"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const platform_fastify_1 = require("@nestjs/platform-fastify");
const testing_1 = require("@nestjs/testing");
const request = __importStar(require("supertest"));
const app_module_1 = require("../src/app.module");
describe('Custom Versioning (fastify)', () => {
    const extractor = (request) => {
        const versions = [request.headers['accept'] ?? '']
            .flatMap(v => v.split(','))
            .map(header => header.match(/v(\d+\.?\d*)\+json$/))
            .filter(match => match && match.length)
            .map(matchArray => matchArray[1])
            .sort()
            .reverse();
        return versions;
    };
    let app;
    // ======================================================================== //
    describe('without global default version', () => {
        before(async () => {
            const moduleRef = await testing_1.Test.createTestingModule({
                imports: [app_module_1.AppModule],
            }).compile();
            app = moduleRef.createNestApplication(new platform_fastify_1.FastifyAdapter());
            app.enableVersioning({
                type: common_1.VersioningType.CUSTOM,
                extractor,
            });
            await app.init();
            await app.getHttpAdapter().getInstance().ready();
        });
        describe('GET /', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Hello World V1!');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Hello World V2!');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Hello World V2!');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Hello World V2!');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer()).get('/').expect(404);
            });
        });
        describe('GET /:param', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Parameter V1!');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Parameter V2!');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Parameter V2!');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Parameter V2!');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: '',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer()).get('/').expect(404);
            });
        });
        describe('GET /multiple', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Multiple Versions 1 or 2');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Multiple Versions 1 or 2');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Multiple Versions 1 or 2');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Multiple Versions 1 or 2');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer()).get('/multiple').expect(404);
            });
        });
        describe('GET /neutral', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Neutral');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Neutral');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Neutral');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Neutral');
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(200)
                    .expect('Neutral');
            });
            it('No Header', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .expect(200)
                    .expect('Neutral');
            });
        });
        describe('GET /override', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Override Version 1');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Override Version 2');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Override Version 2');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Override Version 2');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer()).get('/override').expect(404);
            });
        });
        describe('GET /override-partial', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Override Partial Version 1');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Override Partial Version 2');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Override Partial Version 2');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Override Partial Version 2');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .expect(404);
            });
        });
        describe('GET /foo/bar', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Hello FooBar!');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Hello FooBar!');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Hello FooBar!');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Hello FooBar!');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Hello FooBar!');
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(200)
                    .expect('Hello FooBar!');
            });
            it('No Header', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .expect(200)
                    .expect('Hello FooBar!');
            });
        });
        after(async () => {
            await app.close();
        });
    });
    // ======================================================================== //
    describe('with the global default version: "1"', () => {
        before(async () => {
            const moduleRef = await testing_1.Test.createTestingModule({
                imports: [app_module_1.AppModule],
            }).compile();
            app = moduleRef.createNestApplication(new platform_fastify_1.FastifyAdapter());
            app.enableVersioning({
                type: common_1.VersioningType.CUSTOM,
                extractor,
                defaultVersion: '1',
            });
            await app.init();
            await app.getHttpAdapter().getInstance().ready();
        });
        describe('GET /', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Hello World V1!');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Hello World V2!');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Hello World V2!');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Hello World V2!');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer()).get('/').expect(404);
            });
        });
        describe('GET /:param', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Parameter V1!');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Parameter V2!');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Parameter V2!');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Parameter V2!');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/param/hello')
                    .set({
                    Accept: '',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer()).get('/').expect(404);
            });
        });
        describe('GET /multiple', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Multiple Versions 1 or 2');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Multiple Versions 1 or 2');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Multiple Versions 1 or 2');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Multiple Versions 1 or 2');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/multiple')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer()).get('/multiple').expect(404);
            });
        });
        describe('GET /neutral', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Neutral');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Neutral');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Neutral');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Neutral');
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(200)
                    .expect('Neutral');
            });
            it('No Header', () => {
                return request(app.getHttpServer())
                    .get('/neutral')
                    .expect(200)
                    .expect('Neutral');
            });
        });
        describe('GET /override', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Override Version 1');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Override Version 2');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Override Version 2');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Override Version 2');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/override')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer()).get('/override').expect(404);
            });
        });
        describe('GET /override-partial', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Override Partial Version 1');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Override Partial Version 2');
            });
            it('V2, if two versions are requested, select the highest version', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect(200)
                    .expect('Override Partial Version 2');
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json, application/foo.v3+json',
                })
                    .expect(200)
                    .expect('Override Partial Version 2');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer())
                    .get('/override-partial')
                    .expect(404);
            });
        });
        describe('GET /foo/bar', () => {
            it('V1', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/foo.v1+json',
                })
                    .expect(200)
                    .expect('Hello FooBar!');
            });
            it('V2', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/foo.v2+json',
                })
                    .expect(404);
            });
            it('V2, if a non-existent version is requested, select the highest supported version', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/foo.v1+json, application/foo.v2+json',
                })
                    .expect('Hello FooBar!');
            });
            it('V3', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/foo.v3+json',
                })
                    .expect(404);
            });
            it('No Version', () => {
                return request(app.getHttpServer())
                    .get('/foo/bar')
                    .set({
                    Accept: 'application/json',
                })
                    .expect(404);
            });
            it('No Header', () => {
                return request(app.getHttpServer()).get('/foo/bar').expect(404);
            });
        });
        after(async () => {
            await app.close();
        });
    });
});
