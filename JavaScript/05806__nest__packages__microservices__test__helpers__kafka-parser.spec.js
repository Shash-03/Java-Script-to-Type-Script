"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const kafka_headers_enum_1 = require("../../enums/kafka-headers.enum");
const kafka_parser_1 = require("../../helpers/kafka-parser");
describe('KafkaParser', () => {
    describe('parse', () => {
        let kafkaParser;
        beforeEach(() => {
            kafkaParser = new kafka_parser_1.KafkaParser();
        });
        it('undefined', () => {
            (0, chai_1.expect)(kafkaParser.parse({
                value: undefined,
            })).to.deep.eq({
                headers: {},
                value: null,
            });
        });
        it('null', () => {
            (0, chai_1.expect)(kafkaParser.parse({
                value: null,
            })).to.deep.eq({
                headers: {},
                value: null,
            });
        });
        it('buffer string', () => {
            (0, chai_1.expect)(kafkaParser.parse({
                value: Buffer.from('string'),
            })).to.deep.eq({
                headers: {},
                value: 'string',
            });
        });
        it('binary buffer using kafka schema registry preamble', () => {
            const kafkaSchemaPreambleWithSchemaId = [0x00, 0x00, 0x00, 0x00, 0x01];
            (0, chai_1.expect)(kafkaParser.parse({
                value: Buffer.from(kafkaSchemaPreambleWithSchemaId),
            })).to.deep.eq({
                headers: {},
                value: Buffer.from(kafkaSchemaPreambleWithSchemaId),
            });
        });
        it('buffer number', () => {
            (0, chai_1.expect)(kafkaParser.parse({
                value: Buffer.from('12345'),
            })).to.deep.eq({
                headers: {},
                value: '12345',
            });
        });
        it('buffer bigint', () => {
            const long = '9007199254740992';
            (0, chai_1.expect)(kafkaParser.parse({
                value: Buffer.from(long),
            })).to.deep.eq({
                headers: {},
                value: long,
            });
        });
        it('buffer json', () => {
            (0, chai_1.expect)(kafkaParser.parse({
                value: Buffer.from(JSON.stringify({ prop: 'value' })),
            })).to.deep.eq({
                headers: {},
                value: {
                    prop: 'value',
                },
            });
        });
        it('buffer json with key', () => {
            (0, chai_1.expect)(kafkaParser.parse({
                value: Buffer.from(JSON.stringify({ prop: 'value' })),
                key: Buffer.from('1'),
            })).to.deep.eq({
                headers: {},
                key: '1',
                value: {
                    prop: 'value',
                },
            });
        });
        it('buffer json with key and headers', () => {
            (0, chai_1.expect)(kafkaParser.parse({
                headers: {
                    [kafka_headers_enum_1.KafkaHeaders.CORRELATION_ID]: Buffer.from('correlation-id'),
                },
                value: Buffer.from(JSON.stringify({ prop: 'value' })),
                key: Buffer.from('1'),
            })).to.deep.eq({
                key: '1',
                value: {
                    prop: 'value',
                },
                headers: {
                    [kafka_headers_enum_1.KafkaHeaders.CORRELATION_ID]: 'correlation-id',
                },
            });
        });
        it('parse message multiple times (simulate retry)', () => {
            const message = {
                headers: {
                    [kafka_headers_enum_1.KafkaHeaders.CORRELATION_ID]: Buffer.from('correlation-id'),
                },
                value: Buffer.from(JSON.stringify({ prop: 'value' })),
                key: Buffer.from('1'),
            };
            const expectedParsedMessage = {
                key: '1',
                value: {
                    prop: 'value',
                },
                headers: {
                    [kafka_headers_enum_1.KafkaHeaders.CORRELATION_ID]: 'correlation-id',
                },
            };
            (0, chai_1.expect)(kafkaParser.parse(message)).to.deep.eq(expectedParsedMessage);
            // Parse message again and verify it still works correctly
            (0, chai_1.expect)(kafkaParser.parse(message)).to.deep.eq(expectedParsedMessage);
            // Verify message was not modified
            (0, chai_1.expect)(message).to.deep.eq({
                headers: {
                    [kafka_headers_enum_1.KafkaHeaders.CORRELATION_ID]: Buffer.from('correlation-id'),
                },
                value: Buffer.from(JSON.stringify({ prop: 'value' })),
                key: Buffer.from('1'),
            });
        });
    });
});
