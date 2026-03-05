export const getEscalatedQueries = (queries, rules) => {
    if (!queries || !rules || rules.length === 0) return [];

    return queries.filter(query => {
        // Only escalate active or pending queries
        if (['resolved', 'closed'].includes(query.status)) return false;

        // Find rule for this status
        const rule = rules.find(r => r.status === query.status);
        if (!rule) return false;

        const createdAt = new Date(query.createdAt || query.created_date).getTime();
        const now = new Date().getTime();
        const hoursElapsed = (now - createdAt) / (1000 * 60 * 60);

        if (hoursElapsed > rule.threshold_hours) {
            query.hoursOverdue = hoursElapsed - rule.threshold_hours;
            query.applicableRule = rule;
            return true;
        }
        return false;
    });
};

export const calculateEscalation = (query, rules) => {
    if (!query || !rules || rules.length === 0) return { isEscalated: false };

    // Only escalate active or pending queries
    if (['resolved', 'closed'].includes(query.status)) return { isEscalated: false };

    // Find rule for this status
    const rule = rules.find(r => r.status === query.status);
    if (!rule) return { isEscalated: false };

    const createdAt = new Date(query.createdAt || query.created_date).getTime();
    const now = new Date().getTime();
    const hoursElapsed = (now - createdAt) / (1000 * 60 * 60);

    if (hoursElapsed > rule.threshold_hours) {
        return {
            isEscalated: true,
            hoursOverdue: hoursElapsed - rule.threshold_hours,
            applicableRule: rule
        };
    }
    return { isEscalated: false };
};

export const getSuggestedPriority = (currentPriority, hoursOverdue) => {
    if (hoursOverdue > 48) return 'emergency';
    if (hoursOverdue > 24 && currentPriority === 'low') return 'medium';
    if (hoursOverdue > 12 && currentPriority === 'medium') return 'high';
    if (hoursOverdue > 6 && currentPriority === 'high') return 'emergency';
    return currentPriority;
};
