"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatIssueLink = formatIssueLink;
exports.formatRelativeDate = formatRelativeDate;
exports.formatScoreBar = formatScoreBar;
exports.formatConfidence = formatConfidence;
exports.formatFlags = formatFlags;
exports.truncate = truncate;
exports.groupByCategory = groupByCategory;
exports.calculatePriority = calculatePriority;
exports.sortByPriority = sortByPriority;
/**
 * Format issue as markdown link
 */
function formatIssueLink(issue) {
    const type = issue.type === 'pr' ? 'PR' : 'Issue';
    return `[${type} #${issue.number}](${issue.url}): ${issue.title}`;
}
/**
 * Format date as relative time
 */
function formatRelativeDate(date) {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - dateObj.getTime()) / (1000 * 60 * 60 * 24));
    if (daysDiff === 0)
        return 'today';
    if (daysDiff === 1)
        return 'yesterday';
    if (daysDiff < 7)
        return `${daysDiff} days ago`;
    if (daysDiff < 30)
        return `${Math.floor(daysDiff / 7)} weeks ago`;
    if (daysDiff < 365)
        return `${Math.floor(daysDiff / 30)} months ago`;
    return `${Math.floor(daysDiff / 365)} years ago`;
}
/**
 * Format score as visual indicator
 */
function formatScoreBar(score, maxWidth = 10) {
    // Clamp score between 0 and 100
    const clampedScore = Math.max(0, Math.min(100, score));
    const filled = Math.round((clampedScore / 100) * maxWidth);
    const empty = maxWidth - filled;
    return '█'.repeat(filled) + '░'.repeat(empty);
}
/**
 * Format confidence as emoji
 */
function formatConfidence(confidence) {
    return {
        high: '🔴',
        medium: '🟡',
        low: '🟢',
    }[confidence];
}
/**
 * Format flags as badges
 */
function formatFlags(issue) {
    const flags = [];
    if (issue.flags.isUrgent)
        flags.push('🚨 urgent');
    if (issue.flags.isEasyFix)
        flags.push('✅ easy-fix');
    if (issue.flags.needsRepro)
        flags.push('🔍 needs-repro');
    if (issue.flags.isStale)
        flags.push('⏰ stale');
    if (issue.flags.hasBreakingChange)
        flags.push('⚠️ breaking-change');
    if (issue.flags.needsTriage)
        flags.push('🏷️ needs-triage');
    return flags.join(' ');
}
/**
 * Truncate text to max length
 */
function truncate(text, maxLength) {
    if (text.length <= maxLength)
        return text;
    return text.slice(0, maxLength - 3) + '...';
}
/**
 * Group issues by category
 */
function groupByCategory(issues) {
    return issues.reduce((acc, issue) => {
        const key = issue.categorization.primary;
        if (!acc[key])
            acc[key] = [];
        acc[key].push(issue);
        return acc;
    }, {});
}
/**
 * Calculate priority score with time decay
 * Recent issues get higher priority, older issues decay
 */
function calculatePriority(issue) {
    const now = new Date();
    const ageInDays = Math.floor((now.getTime() - issue.created_at.getTime()) / (1000 * 60 * 60 * 24));
    // Time decay factor: 1.0 for new issues, decays to ~0.1 after 2 years
    // Using exponential decay with half-life of ~180 days (6 months)
    const timeDecay = Math.exp(-ageInDays / 180);
    // Base priority from urgency and engagement
    const basePriority = issue.scores.urgency * issue.scores.engagement;
    // Apply time decay
    return basePriority * timeDecay;
}
/**
 * Sort issues by priority score (with time decay)
 */
function sortByPriority(issues) {
    return [...issues].sort((a, b) => {
        const priorityA = calculatePriority(a);
        const priorityB = calculatePriority(b);
        return priorityB - priorityA;
    });
}
