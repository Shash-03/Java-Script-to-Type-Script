"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bull_1 = require("@nestjs/bull");
const testing_1 = require("@nestjs/testing");
const audio_controller_1 = require("./audio.controller");
describe('AudioController', () => {
    let audioController;
    let audioQueue;
    const mockQueue = {
        add: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [audio_controller_1.AudioController],
            providers: [
                {
                    provide: (0, bull_1.getQueueToken)('audio'),
                    useValue: mockQueue,
                },
            ],
        }).compile();
        audioController = module.get(audio_controller_1.AudioController);
        audioQueue = module.get((0, bull_1.getQueueToken)('audio'));
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    describe('transcode', () => {
        it('should be defined', () => {
            expect(audioController.transcode).toBeDefined();
        });
        it('should add transcode job to the queue', async () => {
            await audioController.transcode();
            expect(mockQueue.add).toHaveBeenCalledWith('transcode', {
                file: 'audio.mp3',
            });
        });
        it('should call queue.add exactly once', async () => {
            await audioController.transcode();
            expect(mockQueue.add).toHaveBeenCalledTimes(1);
        });
        it('should add job with correct job name', async () => {
            await audioController.transcode();
            const callArgs = mockQueue.add.mock.calls[0];
            expect(callArgs[0]).toBe('transcode');
        });
        it('should add job with correct data structure', async () => {
            await audioController.transcode();
            const callArgs = mockQueue.add.mock.calls[0];
            expect(callArgs[1]).toHaveProperty('file');
            expect(callArgs[1].file).toBe('audio.mp3');
        });
        it('should handle multiple calls independently', async () => {
            await audioController.transcode();
            await audioController.transcode();
            await audioController.transcode();
            expect(mockQueue.add).toHaveBeenCalledTimes(3);
        });
    });
});
