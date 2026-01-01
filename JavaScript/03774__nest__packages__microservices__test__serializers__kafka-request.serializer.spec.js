"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const kafka_headers_enum_1 = require("../../enums/kafka-headers.enum");
const kafka_request_serializer_1 = require("../../serializers/kafka-request.serializer");
describe('KafkaRequestSerializer', () => {
    let instance;
    beforeEach(() => {
        instance = new kafka_request_serializer_1.KafkaRequestSerializer();
    });
    describe('serialize', () => {
        it('undefined', async () => {
            (0, chai_1.expect)(await instance.serialize(undefined)).to.deep.eq({
                headers: {},
                value: null,
            });
        });
        it('null', async () => {
            (0, chai_1.expect)(await instance.serialize(null)).to.deep.eq({
                headers: {},
                value: null,
            });
        });
        it('string', async () => {
            (0, chai_1.expect)(await instance.serialize('string')).to.deep.eq({
                headers: {},
                value: 'string',
            });
        });
        it('number', async () => {
            (0, chai_1.expect)(await instance.serialize(12345)).to.deep.eq({
                headers: {},
                value: '12345',
            });
        });
        it('buffer', async () => {
            (0, chai_1.expect)(await instance.serialize(Buffer.from('buffer'))).to.deep.eq({
                headers: {},
                value: Buffer.from('buffer'),
            });
        });
        it('array', async () => {
            (0, chai_1.expect)(await instance.serialize([1, 2, 3, 4, 5])).to.deep.eq({
                headers: {},
                value: '[1,2,3,4,5]',
            });
        });
        it('object', async () => {
            (0, chai_1.expect)(await instance.serialize({
                prop: 'value',
            })).to.deep.eq({
                headers: {},
                value: '{"prop":"value"}',
            });
        });
        it('complex object with .toString()', async () => {
            class Complex {
                constructor() {
                    this.name = 'complex';
                }
                toString() {
                    return this.name;
                }
            }
            (0, chai_1.expect)(await instance.serialize(new Complex())).to.deep.eq({
                headers: {},
                value: 'complex',
            });
        });
        it('complex object with inherited .toString()', async () => {
            class ComplexParent {
                constructor() {
                    this.name = 'complexParent';
                }
                toString() {
                    return this.name;
                }
            }
            class ComplexChild extends ComplexParent {
            }
            (0, chai_1.expect)(await instance.serialize(new ComplexChild())).to.deep.eq({
                headers: {},
                value: 'complexParent',
            });
        });
        it('complex object without .toString()', async () => {
            class ComplexWithOutToString {
                constructor() {
                    this.name = 'complex';
                }
            }
            (0, chai_1.expect)(await instance.serialize(new ComplexWithOutToString())).to.deep.eq({
                headers: {},
                value: '{"name":"complex"}',
            });
        });
    });
    describe('serialize kafka message', () => {
        it('kafka message without key', async () => {
            (0, chai_1.expect)(await instance.serialize({
                value: 'string',
            })).to.deep.eq({
                headers: {},
                value: 'string',
            });
        });
        it('kafka message with key', async () => {
            (0, chai_1.expect)(await instance.serialize({
                key: '1',
                value: 'string',
            })).to.deep.eq({
                headers: {},
                key: '1',
                value: 'string',
            });
        });
        it('kafka message with headers', async () => {
            (0, chai_1.expect)(await instance.serialize({
                key: '1',
                value: 'string',
                headers: {
                    [kafka_headers_enum_1.KafkaHeaders.CORRELATION_ID]: '1234',
                },
            })).to.deep.eq({
                headers: {
                    [kafka_headers_enum_1.KafkaHeaders.CORRELATION_ID]: '1234',
                },
                key: '1',
                value: 'string',
            });
        });
    });
});
