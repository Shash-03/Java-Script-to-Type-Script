"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const testing_1 = require("@nestjs/testing");
const audio_processor_1 = require("./audio.processor");
describe('AudioProcessor', () => {
    let audioProcessor;
    let loggerSpy;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [audio_processor_1.AudioProcessor],
        }).compile();
        audioProcessor = module.get(audio_processor_1.AudioProcessor);
        loggerSpy = jest.spyOn(common_1.Logger.prototype, 'debug').mockImplementation();
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    describe('handleTranscode', () => {
        it('should be defined', () => {
            expect(audioProcessor.handleTranscode).toBeDefined();
        });
        it('should process transcode job and log messages', () => {
            const mockJob = {
                data: { file: 'test-audio.mp3' },
            };
            audioProcessor.handleTranscode(mockJob);
            expect(loggerSpy).toHaveBeenCalledWith('Start transcoding...');
            expect(loggerSpy).toHaveBeenCalledWith(mockJob.data);
            expect(loggerSpy).toHaveBeenCalledWith('Transcoding completed');
        });
        it('should log exactly 3 times per job', () => {
            const mockJob = {
                data: { file: 'audio.mp3' },
            };
            audioProcessor.handleTranscode(mockJob);
            expect(loggerSpy).toHaveBeenCalledTimes(3);
        });
        it('should log start message first', () => {
            const mockJob = {
                data: { file: 'audio.mp3' },
            };
            audioProcessor.handleTranscode(mockJob);
            expect(loggerSpy).toHaveBeenNthCalledWith(1, 'Start transcoding...');
        });
        it('should log job data in the middle', () => {
            const mockJob = {
                data: { file: 'custom.mp3' },
            };
            audioProcessor.handleTranscode(mockJob);
            expect(loggerSpy).toHaveBeenNthCalledWith(2, { file: 'custom.mp3' });
        });
        it('should log completion message last', () => {
            const mockJob = {
                data: { file: 'audio.mp3' },
            };
            audioProcessor.handleTranscode(mockJob);
            expect(loggerSpy).toHaveBeenNthCalledWith(3, 'Transcoding completed');
        });
        it('should handle different file names', () => {
            const mockJob1 = { data: { file: 'song1.mp3' } };
            const mockJob2 = { data: { file: 'song2.mp3' } };
            audioProcessor.handleTranscode(mockJob1);
            audioProcessor.handleTranscode(mockJob2);
            expect(loggerSpy).toHaveBeenCalledWith({ file: 'song1.mp3' });
            expect(loggerSpy).toHaveBeenCalledWith({ file: 'song2.mp3' });
        });
        it('should process multiple jobs sequentially', () => {
            const job1 = { data: { file: 'file1.mp3' } };
            const job2 = { data: { file: 'file2.mp3' } };
            audioProcessor.handleTranscode(job1);
            audioProcessor.handleTranscode(job2);
            expect(loggerSpy).toHaveBeenCalledTimes(6); // 3 calls per job
        });
    });
});
