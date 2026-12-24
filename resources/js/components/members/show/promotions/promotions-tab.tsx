import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { PromotionDialog } from './promotion-dialog';
import { PromotionRecordsTable } from './promotion-records-table';
import type { PromotionMode, PromotionsContext } from './types';

export function PromotionsTab(context: PromotionsContext) {
    const { t } = useTranslation();
    const { memberRank, ranks, promotions } = context;
    const [view, setView] = useState<PromotionMode>('promotion');
    const [expandedIds, setExpandedIds] = useState<number[]>([]);

    // A combined promotion and reward is listed in both views.
    const otherType = view === 'promotion' ? 'reward' : 'promotion';
    const records = promotions.filter(
        (record) => record.record_type !== otherType,
    );

    function toggleExpanded(id: number): void {
        setExpandedIds((current) =>
            current.includes(id)
                ? current.filter((expandedId) => expandedId !== id)
                : [...current, id],
        );
    }

    return (
        <div className="space-y-4 rounded-xl border bg-card p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="text-sm font-medium">
                        {t('Promotions & rewards')}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        {t('Current rank')}:{' '}
                        {resolveRankLabel(memberRank, ranks, '') ||
                            t('Unknown')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Promotion decisions based on multiple achievements and performance evidence.',
                        )}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <PromotionDialog context={context} mode={view} />
                </div>
            </div>
            <Tabs
                value={view}
                onValueChange={(value) => setView(value as PromotionMode)}
            >
                <TabsList>
                    <TabsTrigger value="promotion">
                        {t('Promotions')}
                    </TabsTrigger>
                    <TabsTrigger value="reward">{t('Rewards')}</TabsTrigger>
                </TabsList>
            </Tabs>
            {records.length === 0 ? (
                <p className="py-4 text-sm text-muted-foreground">
                    {view === 'promotion'
                        ? t('No promotions yet.')
                        : t('No rewards yet.')}
                </p>
            ) : (
                <PromotionRecordsTable
                    view={view}
                    records={records}
                    context={context}
                    expandedIds={expandedIds}
                    onToggle={toggleExpanded}
                />
            )}
        </div>
    );
}
