"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateReport = generateReport;
const summary_js_1 = require("./summary.js");
const sections_js_1 = require("./sections.js");
const utils_js_1 = require("./utils.js");
function generateReport(data, options = { variant: 'full' }) {
    const sections = [];
    // Always include summary
    sections.push((0, summary_js_1.generateSummary)(data));
    switch (options.variant) {
        case 'full':
            return generateFullReport(data, sections);
        case 'priority':
            return generatePriorityReport(data, sections, options);
        case 'category':
            return generateCategoryReport(data, sections, options);
        default:
            return generateFullReport(data, sections);
    }
}
function generateFullReport(data, sections) {
    // Priority issues
    sections.push((0, sections_js_1.generatePrioritySection)(data.issues, 20));
    // Top bugs (NEW)
    sections.push((0, sections_js_1.generateTopBugsSection)(data.issues, 20));
    // Quick wins (NEW)
    sections.push((0, sections_js_1.generateQuickWinsSection)(data.issues, 15));
    // Urgent bugs
    sections.push((0, sections_js_1.generateFlaggedSection)(data.issues, 'isUrgent', '🚨 Urgent Bugs', 'Critical bugs that need immediate attention.'));
    // Easy fixes (IMPROVED)
    sections.push((0, sections_js_1.generateEasyFixesSection)(data.issues));
    // Needs attention (NEW)
    sections.push((0, sections_js_1.generateNeedsAttentionSection)(data.issues, 10));
    // Duplicates
    sections.push((0, sections_js_1.generateDuplicatesSection)(data.duplicates));
    // Work clusters (with improved reasoning)
    sections.push((0, sections_js_1.generateClustersSection)(data.clusters));
    // Category breakdown
    const byCategory = (0, utils_js_1.groupByCategory)(data.issues);
    sections.push('## 📂 All Categories');
    sections.push('');
    for (const [category, _issues] of Object.entries(byCategory).sort((a, b) => b[1].length - a[1].length)) {
        sections.push((0, sections_js_1.generateCategorySection)(data.issues, category));
    }
    return sections.join('\n');
}
function generatePriorityReport(data, sections, options) {
    const maxItems = options.maxIssuesPerSection || 50;
    sections.push((0, sections_js_1.generatePrioritySection)(data.issues, maxItems));
    sections.push((0, sections_js_1.generateTopBugsSection)(data.issues, 15));
    sections.push((0, sections_js_1.generateQuickWinsSection)(data.issues, 10));
    sections.push((0, sections_js_1.generateFlaggedSection)(data.issues, 'isUrgent', '🚨 Urgent Bugs', 'Critical bugs.'));
    sections.push((0, sections_js_1.generateClustersSection)(data.clusters.slice(0, 5)));
    return sections.join('\n');
}
function generateCategoryReport(data, sections, options) {
    if (!options.category) {
        throw new Error('Category must be specified for category report variant');
    }
    sections.push((0, sections_js_1.generateCategorySection)(data.issues, options.category));
    // Include relevant clusters
    const relevantClusters = data.clusters.filter((c) => c.category === options.category);
    if (relevantClusters.length > 0) {
        sections.push((0, sections_js_1.generateClustersSection)(relevantClusters));
    }
    return sections.join('\n');
}
