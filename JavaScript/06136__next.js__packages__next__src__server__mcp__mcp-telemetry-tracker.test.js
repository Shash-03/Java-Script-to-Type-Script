"use strict";
/**
 * @jest-environment node
 */
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_telemetry_tracker_1 = require("./mcp-telemetry-tracker");
describe('MCP Telemetry Tracker', () => {
    beforeEach(() => {
        // Reset tracker state before each test
        mcp_telemetry_tracker_1.mcpTelemetryTracker.reset();
    });
    afterAll(() => {
        // Clean up after all tests
        mcp_telemetry_tracker_1.mcpTelemetryTracker.reset();
    });
    it('should start with no usage', () => {
        expect(mcp_telemetry_tracker_1.mcpTelemetryTracker.hasUsage()).toBe(false);
        expect(mcp_telemetry_tracker_1.mcpTelemetryTracker.getUsages()).toEqual([]);
    });
    it('should track single tool call', () => {
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors');
        expect(mcp_telemetry_tracker_1.mcpTelemetryTracker.hasUsage()).toBe(true);
        expect(mcp_telemetry_tracker_1.mcpTelemetryTracker.getUsages()).toEqual([
            {
                featureName: 'mcp/get_errors',
                invocationCount: 1,
            },
        ]);
    });
    it('should increment invocation count for repeated calls', () => {
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors');
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors');
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors');
        const usages = mcp_telemetry_tracker_1.mcpTelemetryTracker.getUsages();
        expect(usages).toHaveLength(1);
        expect(usages[0]).toEqual({
            featureName: 'mcp/get_errors',
            invocationCount: 3,
        });
    });
    it('should track multiple different tools', () => {
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors');
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_logs');
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_page_metadata');
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors'); // Duplicate
        const usages = mcp_telemetry_tracker_1.mcpTelemetryTracker.getUsages();
        expect(usages).toHaveLength(3);
        // Find each tool in the results
        const errorsUsage = usages.find((u) => u.featureName === 'mcp/get_errors');
        const logsUsage = usages.find((u) => u.featureName === 'mcp/get_logs');
        const pageMetadataUsage = usages.find((u) => u.featureName === 'mcp/get_page_metadata');
        expect(errorsUsage).toEqual({
            featureName: 'mcp/get_errors',
            invocationCount: 2,
        });
        expect(logsUsage).toEqual({
            featureName: 'mcp/get_logs',
            invocationCount: 1,
        });
        expect(pageMetadataUsage).toEqual({
            featureName: 'mcp/get_page_metadata',
            invocationCount: 1,
        });
    });
    it('should track all 5 MCP tools', () => {
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors');
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_logs');
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_page_metadata');
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_project_metadata');
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_server_action_by_id');
        const usages = mcp_telemetry_tracker_1.mcpTelemetryTracker.getUsages();
        expect(usages).toHaveLength(5);
        const toolNames = usages.map((u) => u.featureName);
        expect(toolNames).toContain('mcp/get_errors');
        expect(toolNames).toContain('mcp/get_logs');
        expect(toolNames).toContain('mcp/get_page_metadata');
        expect(toolNames).toContain('mcp/get_project_metadata');
        expect(toolNames).toContain('mcp/get_server_action_by_id');
    });
    it('should reset tracking', () => {
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors');
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_logs');
        expect(mcp_telemetry_tracker_1.mcpTelemetryTracker.hasUsage()).toBe(true);
        expect(mcp_telemetry_tracker_1.mcpTelemetryTracker.getUsages()).toHaveLength(2);
        mcp_telemetry_tracker_1.mcpTelemetryTracker.reset();
        expect(mcp_telemetry_tracker_1.mcpTelemetryTracker.hasUsage()).toBe(false);
        expect(mcp_telemetry_tracker_1.mcpTelemetryTracker.getUsages()).toEqual([]);
    });
    it('should maintain accurate counts across multiple operations', () => {
        // Simulate realistic usage pattern
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_project_metadata'); // 1
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_page_metadata'); // 1
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors'); // 1
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors'); // 2
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_page_metadata'); // 2
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors'); // 3
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_logs'); // 1
        const usages = mcp_telemetry_tracker_1.mcpTelemetryTracker.getUsages();
        expect(usages).toHaveLength(4);
        const counts = new Map(usages.map((u) => [u.featureName, u.invocationCount]));
        expect(counts.get('mcp/get_errors')).toBe(3);
        expect(counts.get('mcp/get_page_metadata')).toBe(2);
        expect(counts.get('mcp/get_project_metadata')).toBe(1);
        expect(counts.get('mcp/get_logs')).toBe(1);
    });
});
