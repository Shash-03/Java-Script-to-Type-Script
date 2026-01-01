"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const get_next_error_feedback_middleware_1 = require("./get-next-error-feedback-middleware");
describe('getNextErrorFeedbackMiddleware', () => {
    const mockTelemetry = {
        record: jest.fn().mockResolvedValue({}),
    };
    let mockReq;
    let mockRes;
    let mockNext;
    beforeEach(() => {
        mockReq = {
            url: '/__nextjs_error_feedback?errorCode=TEST_ERROR&wasHelpful=true',
        };
        mockRes = {
            setHeader: jest.fn(),
            end: jest.fn(),
        };
        mockNext = jest.fn();
        jest.clearAllMocks();
    });
    it('calls next() if path does not match', async () => {
        mockReq.url = '/some-other-path';
        await (0, get_next_error_feedback_middleware_1.getNextErrorFeedbackMiddleware)(mockTelemetry)(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
        expect(mockTelemetry.record).not.toHaveBeenCalled();
    });
    it('records telemetry when feedback is submitted', async () => {
        await (0, get_next_error_feedback_middleware_1.getNextErrorFeedbackMiddleware)(mockTelemetry)(mockReq, mockRes, mockNext);
        expect(mockTelemetry.record).toHaveBeenCalledWith({
            eventName: 'NEXT_ERROR_FEEDBACK',
            payload: {
                errorCode: 'TEST_ERROR',
                wasHelpful: true,
            },
        });
        expect(mockRes.statusCode).toBe(204);
    });
    it('returns 400 if params are missing', async () => {
        mockReq.url = '/__nextjs_error_feedback';
        await (0, get_next_error_feedback_middleware_1.getNextErrorFeedbackMiddleware)(mockTelemetry)(mockReq, mockRes, mockNext);
        expect(mockRes.statusCode).toBe(400);
        expect(mockTelemetry.record).not.toHaveBeenCalled();
    });
    it('returns 500 if telemetry recording fails', async () => {
        mockTelemetry.record.mockRejectedValueOnce(new Error('Failed to record'));
        await (0, get_next_error_feedback_middleware_1.getNextErrorFeedbackMiddleware)(mockTelemetry)(mockReq, mockRes, mockNext);
        expect(mockRes.statusCode).toBe(500);
    });
});
