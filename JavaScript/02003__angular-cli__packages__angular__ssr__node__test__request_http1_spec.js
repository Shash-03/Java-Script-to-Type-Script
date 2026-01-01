"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const node_http_1 = require("node:http");
const request_1 = require("../src/request");
describe('createWebRequestFromNodeRequest (HTTP/1.1)', () => {
    let server;
    let port;
    function extractNodeRequest(makeRequest) {
        const nodeRequest = getNodeRequest();
        makeRequest();
        return nodeRequest;
    }
    async function getNodeRequest() {
        const { req, res } = await new Promise((resolve) => {
            server.once('request', (req, res) => resolve({ req, res }));
        });
        res.end();
        return req;
    }
    beforeAll((done) => {
        server = (0, node_http_1.createServer)();
        server.listen(0, () => {
            port = server.address().port;
            done();
        });
    });
    afterAll((done) => {
        server.close(done);
    });
    describe('GET handling', () => {
        it('should correctly handle a basic GET request', async () => {
            const nodeRequest = await extractNodeRequest(() => {
                (0, node_http_1.request)({
                    host: 'localhost',
                    port,
                    path: '/basic-get',
                    method: 'GET',
                }).end();
            });
            const webRequest = (0, request_1.createWebRequestFromNodeRequest)(nodeRequest);
            expect(webRequest.method).toBe('GET');
            expect(webRequest.url).toBe(`http://localhost:${port}/basic-get`);
        });
        it('should correctly handle GET request with query parameters', async () => {
            const nodeRequest = await extractNodeRequest(() => {
                (0, node_http_1.request)({
                    host: 'localhost',
                    port,
                    path: '/search?query=hello&page=2',
                    method: 'GET',
                }).end();
            });
            const webRequest = (0, request_1.createWebRequestFromNodeRequest)(nodeRequest);
            expect(webRequest.method).toBe('GET');
            expect(webRequest.url).toBe(`http://localhost:${port}/search?query=hello&page=2`);
        });
        it('should correctly handle GET request with custom headers', async () => {
            const nodeRequest = await extractNodeRequest(() => {
                (0, node_http_1.request)({
                    hostname: 'localhost',
                    port,
                    path: '/with-headers',
                    method: 'GET',
                    headers: {
                        'X-Custom-Header1': 'value1',
                        'X-Custom-Header2': 'value2',
                    },
                }).end();
            });
            const webRequest = (0, request_1.createWebRequestFromNodeRequest)(nodeRequest);
            expect(webRequest.method).toBe('GET');
            expect(webRequest.url).toBe(`http://localhost:${port}/with-headers`);
            expect(webRequest.headers.get('x-custom-header1')).toBe('value1');
            expect(webRequest.headers.get('x-custom-header2')).toBe('value2');
        });
        it('should correctly handle the referer header', async () => {
            const referer = 'http://test-referer-site.com/page';
            const nodeRequest = await extractNodeRequest(() => {
                (0, node_http_1.request)({
                    hostname: 'localhost',
                    port,
                    path: '/with-referer',
                    method: 'GET',
                    headers: {
                        referer,
                    },
                }).end();
            });
            expect(nodeRequest.headers['referer']).toBe(referer);
            const webRequest = (0, request_1.createWebRequestFromNodeRequest)(nodeRequest);
            expect(webRequest.headers.get('referer')).toBe(referer);
            expect(webRequest.referrer).toBe(referer);
        });
        it('should handle an invalid referer header gracefully', async () => {
            const invalidReferer = '/invalid-referer';
            const nodeRequest = await extractNodeRequest(() => {
                (0, node_http_1.request)({
                    hostname: 'localhost',
                    port,
                    path: '/with-invalid-referer',
                    method: 'GET',
                    headers: {
                        referer: invalidReferer,
                    },
                }).end();
            });
            expect(nodeRequest.headers['referer']).toBe(invalidReferer);
            const webRequest = (0, request_1.createWebRequestFromNodeRequest)(nodeRequest);
            expect(webRequest.headers.get('referer')).toBe(invalidReferer);
            expect(webRequest.referrer).toBe('about:client');
        });
    });
    describe('POST handling', () => {
        it('should handle POST request with JSON body and correct response', async () => {
            const postData = JSON.stringify({ message: 'Hello from POST' });
            const nodeRequest = await extractNodeRequest(() => {
                const clientRequest = (0, node_http_1.request)({
                    hostname: 'localhost',
                    port,
                    path: '/post-json',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Content-Length': Buffer.byteLength(postData),
                    },
                });
                clientRequest.write(postData);
                clientRequest.end();
            });
            const webRequest = (0, request_1.createWebRequestFromNodeRequest)(nodeRequest);
            expect(webRequest.method).toBe('POST');
            expect(webRequest.url).toBe(`http://localhost:${port}/post-json`);
            expect(webRequest.headers.get('content-type')).toBe('application/json');
            expect(await webRequest.json()).toEqual({ message: 'Hello from POST' });
        });
        it('should handle POST request with empty text body', async () => {
            const postData = '';
            const nodeRequest = await extractNodeRequest(() => {
                const clientRequest = (0, node_http_1.request)({
                    hostname: 'localhost',
                    port,
                    path: '/post-text',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'text/plain',
                        'Content-Length': Buffer.byteLength(postData),
                    },
                });
                clientRequest.write(postData);
                clientRequest.end();
            });
            const webRequest = (0, request_1.createWebRequestFromNodeRequest)(nodeRequest);
            expect(webRequest.method).toBe('POST');
            expect(webRequest.url).toBe(`http://localhost:${port}/post-text`);
            expect(webRequest.headers.get('content-type')).toBe('text/plain');
            expect(await webRequest.text()).toBe('');
        });
    });
});
