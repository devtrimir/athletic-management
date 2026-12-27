import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import type { InchargeHistoryRow } from '../show/types';
import { InchargeLink } from './incharge-link';
import type { CurrentIncharge } from './types';

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{children}</dd>
        </div>
    );
}

function CurrentDetails({ current }: { current: CurrentIncharge }) {
    const { t } = useTranslation();

    return (
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <Detail label={t('Name')}>
                <InchargeLink
                    inchargeId={current.incharge_id}
                    text={current.full_name}
                />
            </Detail>
            <Detail label={t('PNO')}>
                <InchargeLink
                    inchargeId={current.incharge_id}
                    text={current.pno}
                />
            </Detail>
            <Detail label={t('Rank')}>{current.rank}</Detail>
            <Detail label={t('Mobile')}>{current.mobile}</Detail>
            <Detail label={t('Assigned on')}>
                {formatDate(current.assigned_at)}
            </Detail>
        </dl>
    );
}

/** Who is in charge now, the buttons to change that, and two totals from the history. */
export function CurrentInchargeCard({
    current,
    history,
    teamIsActive,
    actions,
}: {
    current: CurrentIncharge | null;
    history: InchargeHistoryRow[];
    teamIsActive: boolean;
    actions: ReactNode;
}) {
    const { t } = useTranslation();
    const currentRow = history.find((row) => row.is_current);
    const emptyMessage = teamIsActive
        ? t('No incharge is assigned to this team yet.')
        : t('Inactive teams cannot receive a new incharge assignment.');

    return (
        <div className="rounded-2xl border bg-gradient-to-br from-card via-card/95 to-muted/20 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold">
                            {t('Current team prabhari')}
                        </h3>
                        <Badge variant={current ? 'default' : 'secondary'}>
                            {current ? t('Assigned') : t('Unassigned')}
                        </Badge>
                    </div>
                    {current ? (
                        <CurrentDetails current={current} />
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            {emptyMessage}
                        </p>
                    )}
                </div>
                <div className="flex flex-wrap gap-2">{actions}</div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg border bg-background/70 p-3">
                    <p className="text-xs tracking-wide text-muted-foreground uppercase">
                        {t('Total records')}
                    </p>
                    <p className="mt-1 text-2xl font-semibold">
                        {history.length}
                    </p>
                </div>
                <div className="rounded-lg border bg-background/70 p-3">
                    <p className="text-xs tracking-wide text-muted-foreground uppercase">
                        {t('Current team prabhari')}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                        {currentRow ? currentRow.full_name : t('Unassigned')}
                    </p>
                </div>
            </div>
        </div>
    );
}
