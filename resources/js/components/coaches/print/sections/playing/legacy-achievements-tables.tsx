import { achievementsByPeriod, teamOrIndividualLabel } from '@/lib/coach';
import { formatDate, humanize, tierLabel } from '../../helpers';
import {
    HeadCell,
    PrintTable,
    ResultCell,
    SerialCell,
    TextCell,
} from '../../print-table';
import type { PlayingAchievementRecord } from '../../types';

type Translate = (key: string) => string;

/** Achievements typed in on the coach profile, in one table per recruitment period. */
export function LegacyAchievementsTables({
    records,
    locale,
    t,
}: {
    records: PlayingAchievementRecord[];
    locale: string;
    t: Translate;
}) {
    return (
        <div className="space-y-4">
            {achievementsByPeriod(records, t).map(({ label, achievements }) => (
                <div key={label}>
                    <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase print:text-[9px]">
                        {label}
                    </div>
                    <PrintTable head={<LegacyHeadCells t={t} />}>
                        {achievements.map((record, index) => (
                            <LegacyRow
                                key={record.id}
                                record={record}
                                number={index + 1}
                                locale={locale}
                                t={t}
                            />
                        ))}
                    </PrintTable>
                </div>
            ))}
        </div>
    );
}

function LegacyHeadCells({ t }: { t: Translate }) {
    return (
        <>
            <HeadCell className="w-10">{t('S. No.')}</HeadCell>
            <HeadCell>{t('Title')}</HeadCell>
            <HeadCell>{t('Competition / Event')}</HeadCell>
            <HeadCell className="w-[14%]">{t('Venue')}</HeadCell>
            <HeadCell className="w-[12%] whitespace-nowrap">
                {t('Date')}
            </HeadCell>
            <HeadCell className="w-[10%] whitespace-nowrap">
                {t('Tier')}
            </HeadCell>
            <HeadCell className="w-[9%] whitespace-nowrap">
                {t('Event type')}
            </HeadCell>
            <HeadCell className="w-[10%]">{t('Result')}</HeadCell>
        </>
    );
}

function LegacyRow({
    record,
    number,
    locale,
    t,
}: {
    record: PlayingAchievementRecord;
    number: number;
    locale: string;
    t: Translate;
}) {
    return (
        <tr className="align-middle odd:bg-muted/10 print:break-inside-avoid">
            <SerialCell number={number} className="text-center" />
            <td className="border p-1.5 align-middle font-medium text-foreground print:p-1">
                {record.title}
            </td>
            <TextCell className="break-words">
                {[record.competition_details, record.event]
                    .filter(Boolean)
                    .join(' · ')}
            </TextCell>
            <TextCell className="break-words">{record.venue}</TextCell>
            <TextCell className="whitespace-nowrap">
                {formatDate(record.event_date)}
            </TextCell>
            <TextCell className="whitespace-nowrap">
                {tierLabel({ tier_code: record.level }, locale, t) ||
                    record.level}
            </TextCell>
            <TextCell className="whitespace-nowrap">
                {record.event_type &&
                    teamOrIndividualLabel(record.event_type, t)}
            </TextCell>
            <ResultCell>{humanize(record.medal_type)}</ResultCell>
        </tr>
    );
}
