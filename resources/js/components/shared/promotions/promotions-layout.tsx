import type { ReactNode } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import type { PromotionMode, PromotionRecordBase } from './types';

/** Records of one view. A combined promotion and reward is listed in both. */
export function recordsInView<T extends PromotionRecordBase>(
    records: T[],
    view: PromotionMode,
): T[] {
    const otherType = view === 'promotion' ? 'reward' : 'promotion';

    return records.filter((record) => record.record_type !== otherType);
}

/** Heading, add button and the switch between promotions and rewards. */
export function PromotionsLayout({
    currentRankName,
    view,
    onViewChange,
    addButton,
    withEvidence = true,
    isEmpty,
    children,
}: {
    currentRankName: string;
    view: PromotionMode;
    onViewChange: (view: PromotionMode) => void;
    addButton: ReactNode;
    withEvidence?: boolean;
    isEmpty: boolean;
    children: ReactNode;
}) {
    const { t } = useTranslation();
    const emptyMessage =
        view === 'promotion' ? t('No promotions yet.') : t('No rewards yet.');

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
                    {withEvidence && (
                        <p className="text-xs text-muted-foreground">
                            {t(
                                'Promotion decisions based on multiple achievements and performance evidence.',
                            )}
                        </p>
                    )}
                </div>
                <div className="flex flex-wrap gap-2">{addButton}</div>
            </div>
            <Tabs
                value={view}
                onValueChange={(value) => onViewChange(value as PromotionMode)}
            >
                <TabsList>
                    <TabsTrigger value="promotion">
                        {t('Promotions')}
                    </TabsTrigger>
                    <TabsTrigger value="reward">{t('Rewards')}</TabsTrigger>
                </TabsList>
            </Tabs>
            {isEmpty ? (
                <p className="py-4 text-sm text-muted-foreground">
                    {emptyMessage}
                </p>
            ) : (
                children
            )}
        </div>
    );
}
