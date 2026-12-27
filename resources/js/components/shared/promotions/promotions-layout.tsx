import type { ReactNode } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import type { PromotionRecordBase, PromotionView } from './types';

/** Records of one view. A combined promotion and reward is listed in all of them. */
export function recordsInView<T extends PromotionRecordBase>(
    records: T[],
    view: PromotionView,
): T[] {
    if (view === 'medals') {
        return records;
    }

    const otherType = view === 'promotion' ? 'reward' : 'promotion';

    return records.filter((record) => record.record_type !== otherType);
}

/** Heading, add buttons and the switch between medals, promotions and rewards. */
export function PromotionsLayout({
    currentRankName,
    view,
    onViewChange,
    addButtons,
    isEmpty,
    children,
}: {
    currentRankName: string;
    view: PromotionView;
    onViewChange: (view: PromotionView) => void;
    addButtons: ReactNode;
    isEmpty: boolean;
    children: ReactNode;
}) {
    const { t } = useTranslation();
    const emptyMessages = {
        medals: t('No promotions or rewards yet.'),
        promotion: t('No promotions yet.'),
        reward: t('No rewards yet.'),
    };

    return (
        <div className="space-y-4 rounded-xl border bg-card p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="text-sm font-medium">
                        {t('Promotions & rewards')}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        {t('Current rank')}: {currentRankName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Promotion decisions based on multiple achievements and performance evidence.',
                        )}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">{addButtons}</div>
            </div>
            <Tabs
                value={view}
                onValueChange={(value) => onViewChange(value as PromotionView)}
            >
                <TabsList>
                    <TabsTrigger value="medals">{t('Medals')}</TabsTrigger>
                    <TabsTrigger value="promotion">
                        {t('Promotions')}
                    </TabsTrigger>
                    <TabsTrigger value="reward">{t('Rewards')}</TabsTrigger>
                </TabsList>
            </Tabs>
            {isEmpty ? (
                <p className="py-4 text-sm text-muted-foreground">
                    {emptyMessages[view]}
                </p>
            ) : (
                children
            )}
        </div>
    );
}
