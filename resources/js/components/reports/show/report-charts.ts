import type { ReportChartDefinition } from '../report-chart';
import { EXTERNAL_ATTENDANCE, STRENGTH } from './types';

/** The graph of a report. The keys of its series are columns of the report. */
export const REPORT_CHARTS: Record<string, ReportChartDefinition | undefined> =
    {
        [STRENGTH]: {
            title: 'Number of athletes',
            series: [
                { key: 'women', label: 'Women', color: '#ec4899' },
                { key: 'men', label: 'Men', color: '#3b82f6' },
            ],
            longestFirst: true,
        },
        [EXTERNAL_ATTENDANCE]: {
            title: 'Attendance',
            // Without the excused days, so present and late together are the "Attendance %" of the table.
            series: [
                { key: 'present', label: 'Present', color: '#10b981' },
                { key: 'late', label: 'Late', color: '#f59e0b' },
                { key: 'absent', label: 'Absent', color: '#ef4444' },
            ],
            asShare: true,
        },
    };
