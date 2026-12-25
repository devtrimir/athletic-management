import type { ReportRow } from './types';

/** Text for any value a report can contain, such as a name, a unit or a list of players. */
export function cellText(value: unknown): string {
    if (value === null || value === undefined) {
        return '';
    }

    if (Array.isArray(value)) {
        return value
            .map((item) => cellText(item))
            .filter(Boolean)
            .join(', ');
    }

    if (typeof value === 'object') {
        return recordText(value as ReportRow);
    }

    return String(value);
}

function recordText(record: ReportRow): string {
    // A player in a team comes as { member, role, joined_on, ... }.
    if (typeof record.member === 'object' && record.member !== null) {
        const member = record.member as ReportRow;

        return String(member.full_name ?? member.name ?? '');
    }

    const label =
        record.name ?? record.full_name ?? record.label ?? record.code;

    return label === undefined ? JSON.stringify(record) : String(label);
}
