import type { ReactNode } from 'react';
import { DetailItem } from '@/components/shared/detail-item';
import { useTranslation } from '@/hooks/use-translation';
import { rankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import type { Incharge } from './types';

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="space-y-3 rounded-xl border bg-card p-6">
            <h3 className="text-sm font-semibold">{title}</h3>
            {children}
        </section>
    );
}

function DetailGrid({ children }: { children: ReactNode }) {
    return (
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {children}
        </dl>
    );
}

export function InchargeOverviewTab({
    incharge,
    ranks,
    currentTeamsCount,
}: {
    incharge: Incharge;
    ranks: RankOption[];
    currentTeamsCount: number;
}) {
    const { t } = useTranslation();

    return (
        <div className="space-y-6">
            <Section title={t('Identity')}>
                <DetailGrid>
                    <DetailItem
                        label={t('Full name')}
                        value={incharge.full_name}
                    />
                    <DetailItem label={t('PNO')} value={incharge.pno} />
                    <DetailItem
                        label={t('Rank')}
                        value={rankLabel(incharge.rank, ranks)}
                    />
                    <DetailItem label={t('Mobile')} value={incharge.mobile} />
                    <DetailItem label={t('Email')} value={incharge.email} />
                </DetailGrid>
            </Section>

            <Section title={t('Service status')}>
                <DetailGrid>
                    <DetailItem
                        label={t('Status')}
                        value={incharge.is_active ? t('Active') : t('Inactive')}
                    />
                    <DetailItem
                        label={t('Current teams')}
                        value={currentTeamsCount}
                    />
                </DetailGrid>
            </Section>

            {incharge.remarks ? (
                <Section title={t('Remarks')}>
                    <p className="text-sm">{incharge.remarks}</p>
                </Section>
            ) : null}
        </div>
    );
}
